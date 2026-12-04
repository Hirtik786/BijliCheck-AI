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

    def calculate_variable_charges(
        self,
        units: float,
        is_protected: bool,
        billed_rate: Optional[float] = None
    ) -> Tuple[float, List[Dict[str, Any]]]:
        """
        Calculates base energy charges for residential consumers.
        For Protected consumers: progressive slab rates (1-50 @ 3.95, 51-100 @ 7.74, 101-200 @ 10.06).
        For Unprotected consumers: In NEPRA/K-Electric tariff determination, non-TOU unprotected
        consumption in a designated slab bracket (e.g. 201-300 kWh @ 33.10) applies across all units
        or progressively depending on the billing mode.
        Returns: (total_cost, slab_breakdown)
        """
        if units <= 0:
            return 0.0, []

        breakdown = []

        if is_protected:
            # Protected consumers always use progressive slabs (1-50, 51-100, 101-200)
            slabs = self.data["residential"]["protected_slabs"]
            remaining_units = units
            total_cost = 0.0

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

        # Unprotected Consumer:
        unprotected_slabs = self.data["residential"]["unprotected_slabs"]

        # Check if single bracket rate applies (standard K-Electric A1-R Unprotected method)
        applicable_slab = None
        for slab in unprotected_slabs:
            min_u = slab["min_units"]
            max_u = slab["max_units"]
            if min_u <= units and (max_u is None or units <= max_u):
                applicable_slab = slab
                break

        if applicable_slab is not None:
            slab_rate = applicable_slab["base_rate"]
            slab_name = applicable_slab["slab_name"]
            single_bracket_cost = round(units * slab_rate, 2)

            breakdown.append({
                "slab_range": slab_name,
                "units": round(units, 2),
                "rate_per_unit": slab_rate,
                "cost": single_bracket_cost
            })
            return single_bracket_cost, breakdown

        # Fallback to progressive if no single bracket found
        remaining_units = units
        total_cost = 0.0
        for slab in unprotected_slabs:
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

    def get_fixed_charges(self, sanctioned_load_kw: Optional[float], tariff_category: str = "A-1 Residential") -> float:
        """
        Calculates official NEPRA/K-Electric fixed charges based on sanctioned load.
        Domestic A-1 (Unprotected / <= 5 kW): PKR 350.00 / kW per month.
        Commercial A-2: PKR 500.00 / kW per month.
        """
        if not sanctioned_load_kw or sanctioned_load_kw <= 0:
            return 0.0
        
        if "commercial" in tariff_category.lower() or "a-2" in tariff_category.lower():
            rate = self.data.get("commercial_a2", {}).get("fixed_charges_per_kw", 500.00)
        else:
            rate = self.data.get("residential", {}).get("fixed_charges_per_kw", 350.00)
            
        return round(sanctioned_load_kw * rate, 2)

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
