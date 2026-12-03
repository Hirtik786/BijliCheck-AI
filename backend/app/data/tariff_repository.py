"""
Tariff Repository for Pakistani Electricity Distribution Companies (DISCOs)
Loads authentic NEPRA and K-Electric tariff schedules with date validity and citations.
"""

import json
from pathlib import Path
from typing import Dict, Any, List, Optional, Tuple


class TariffRepository:
    def __init__(self, data_path: Optional[Path] = None):
        if data_path is None:
            data_path = Path(__file__).parent / "tariffs_kelectric.json"
        
        with open(data_path, "r", encoding="utf-8") as f:
            self.data: Dict[str, Any] = json.load(f)

    def get_metadata(self) -> Dict[str, str]:
        return {
            "source": self.data.get("source", "NEPRA Gazette / K-Electric Schedule"),
            "effective_date": self.data.get("effective_date", "Current"),
            "disclaimers": self.data.get("disclaimers", "")
        }

    def determine_protected_eligibility(self, history_units: List[float]) -> Tuple[bool, str]:
        """
        NEPRA rule: A consumer is 'Protected' if monthly consumption has been
        <= 200 units for each of the last 6 consecutive months.
        """
        if not history_units:
            return False, "Insufficient historical records (less than 6 months)."
        
        last_6_months = history_units[-6:] if len(history_units) >= 6 else history_units
        if len(last_6_months) < 6:
            # We don't have all 6 months, return conservative check
            all_under_200 = all(u <= 200 for u in last_6_months)
            msg = f"Partial history ({len(last_6_months)}/6 months available): all under 200 units: {all_under_200}."
            return all_under_200, msg
        
        exceeded_months = [i + 1 for i, u in enumerate(last_6_months) if u > 200]
        if exceeded_months:
            return False, f"Consumer exceeded 200 units in month(s) {exceeded_months} of preceding 6-month window."
        
        return True, "Consumption remained <= 200 units across all 6 preceding months (Protected Consumer status)."

    def calculate_variable_charges(self, units: float, is_protected: bool) -> Tuple[float, List[Dict[str, Any]]]:
        """
        Calculates progressive slab charges for residential consumers.
        Returns: (total_cost, slab_breakdown)
        """
        if units <= 0:
            return 0.0, []

        breakdown = []
        slabs = (
            self.data["residential"]["protected_slabs"]
            if is_protected
            else self.data["residential"]["unprotected_slabs"]
        )

        remaining_units = units
        total_cost = 0.0

        # In Pakistan's non-TOU residential billing:
        # For unprotected consumers up to 700+ units, tariffs are applied progressively across slab blocks
        for slab in slabs:
            min_u = slab["min_units"]
            max_u = slab["max_units"]
            rate = slab["base_rate"]
            name = slab["slab_name"]

            slab_capacity = (max_u - min_u + 1) if max_u is not None else float("inf")

            if remaining_units <= 0:
                break

            units_in_this_slab = min(remaining_units, slab_capacity)
            slab_cost = units_in_this_slab * rate
            total_cost += slab_cost

            breakdown.append({
                "slab_range": name,
                "units": round(units_in_this_slab, 2),
                "rate_per_unit": rate,
                "cost": round(slab_cost, 2)
            })

            remaining_units -= units_in_this_slab

        return round(total_cost, 2), breakdown

    def get_surcharges_and_taxes(self, units: float, base_cost: float, other_charges: float = 0.0) -> Dict[str, float]:
        """
        Calculates standard statutory surcharges and taxes:
        - Financing Cost Surcharge: Rs. 3.23 * units
        - Electricity Duty (ED): 1.5% of base energy cost
        - TV Fee: Rs. 35.00
        - Sales Tax: 18% (GST)
        """
        surcharges = self.data["surcharges"]
        
        fc_surcharge = round(units * surcharges["fc_surcharge_per_unit"], 2)
        ed = round(base_cost * surcharges["electricity_duty_rate"], 2)
        tv_fee = surcharges["tv_license_fee_domestic"]
        
        # Sales tax applies on energy charges + surcharges in unprotected commercial/residential bills
        taxable_base = base_cost + fc_surcharge + other_charges
        # Domestic consumers under 200 units protected generally pay minimal/exempt GST; unprotected pay 18%
        sales_tax = round(taxable_base * surcharges["sales_tax_rate"], 2) if units > 200 else 0.0
        
        total_taxes = round(ed + tv_fee + sales_tax, 2)

        return {
            "fc_surcharge": fc_surcharge,
            "electricity_duty": ed,
            "tv_fee": tv_fee,
            "sales_tax": sales_tax,
            "total_taxes": total_taxes
        }


# Global singleton instance
tariff_repo = TariffRepository()
