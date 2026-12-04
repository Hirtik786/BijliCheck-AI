"""
Tool: identify_unusual_charges
Detects genuine anomalies: multiplier discrepancies, unexpected arrears, or irregular line items.
Never counts legitimate statutory charges (FPA, QTA, Fixed Charges) as overcharges.
"""

import logging
from typing import Dict, Any, List
from ..models.bill_schema import ExtractedBillData
from ..models.investigation_schema import FindingCategory, FindingSeverity, InvestigationFinding

logger = logging.getLogger("bijlicheck.tools.anomalies")


def identify_unusual_charges(bill: ExtractedBillData) -> List[InvestigationFinding]:
    """
    Examines charges, surcharges, arrears, and penalties for genuine statistical or regulatory anomalies.
    Does not declare overcharge without mathematical proof.
    """
    logger.info("Executing identify_unusual_charges for consumer %s", bill.consumer_number)
    findings: List[InvestigationFinding] = []

    charges = bill.charges
    base_cost = charges.cost_of_electricity

    # 1. Fuel Price Adjustment (FPA) Proportion Observation (Advisory only - NOT an overcharge)
    if base_cost > 0 and charges.fuel_price_adjustment > 0:
        fpa_ratio = (charges.fuel_price_adjustment / base_cost) * 100
        if fpa_ratio > 40.0:
            findings.append(InvestigationFinding(
                id="OBS-FPA-HIGH",
                agent_source="Tariff Investigation Agent",
                category=FindingCategory.POSSIBLE_DISCREPANCY,
                severity=FindingSeverity.LOW,
                title=f"Elevated Fuel Price Adjustment Ratio ({fpa_ratio:.1f}% of Base Cost)",
                description=(
                    f"Fuel Price Adjustment (FPA) of PKR {charges.fuel_price_adjustment:,.2f} represents "
                    f"{fpa_ratio:.1f}% of the base energy cost (PKR {base_cost:,.2f}). While legally determined "
                    f"by NEPRA for prior fuel costs, this regulatory surcharge significantly inflates your total bill."
                ),
                discrepancy_amount=None,  # FPA is statutory, not an arithmetic overcharge
                original_bill_value=f"PKR {charges.fuel_price_adjustment:,.2f}",
                independently_calculated_value=f"PKR {charges.fuel_price_adjustment:,.2f}",
                difference="PKR 0.00",
                calculation_steps=f"FPA ({charges.fuel_price_adjustment:,.2f}) / Base Cost ({base_cost:,.2f}) = {fpa_ratio:.1f}%",
                bill_evidence=f"FCA line: PKR {charges.fuel_price_adjustment:,.2f}",
                tariff_rule="NEPRA Monthly Fuel Charges Adjustment (FCA) Determination",
                recommended_action="Review NEPRA's monthly FCA gazette notification for the specified prior consumption month.",
                supporting_evidence=[
                    f"FPA: PKR {charges.fuel_price_adjustment:,.2f}",
                    f"Base Cost: PKR {base_cost:,.2f}",
                    f"Ratio: {fpa_ratio:.1f}%"
                ],
                confidence=0.90
            ))

    # 2. Unexpected or Substantial Arrears
    if bill.arrears > 1000.0:
        findings.append(InvestigationFinding(
            id="ANOMALY-ARREARS-HIGH",
            agent_source="Consumption Analysis Agent",
            category=FindingCategory.POSSIBLE_DISCREPANCY,
            severity=FindingSeverity.HIGH,
            title="Significant Unpaid Arrears Billed",
            description=(
                f"Bill includes PKR {bill.arrears:,.2f} in arrears / previous balance. "
                "If your previous bills were paid on time, this indicates bank reconciliation delays, "
                "an uncredited bank scroll, or a double billing issue."
            ),
            discrepancy_amount=bill.arrears,
            original_bill_value=f"PKR {bill.arrears:,.2f}",
            independently_calculated_value="PKR 0.00 (Assuming paid)",
            difference=f"PKR {bill.arrears:,.2f}",
            calculation_steps="Billed arrears compared against expected zero balance for regular payers.",
            bill_evidence=f"Previous Dues / Remaining Dues: PKR {bill.arrears:,.2f}",
            tariff_rule="NEPRA CSM Chapter 5: Billing and Payment Reconciliation",
            recommended_action="Check your previous stamped bank receipt or mobile banking transaction ID. Present receipt at customer facilitation center.",
            supporting_evidence=[
                f"Billed Arrears: PKR {bill.arrears:,.2f}",
                "Consumer should check previous bank receipt/stamped challan."
            ],
            confidence=0.92
        ))

    # 3. Multiplier Check
    if bill.meter_reading.multiplier != 1.0 and "a-1" in bill.tariff_category.lower():
        findings.append(InvestigationFinding(
            id="ANOMALY-MULTIPLIER",
            agent_source="Calculation Verification Agent",
            category=FindingCategory.POSSIBLE_DISCREPANCY,
            severity=FindingSeverity.HIGH,
            title=f"Non-Standard Meter Multiplying Factor ({bill.meter_reading.multiplier}x)",
            description=(
                f"The bill applies a multiplying factor of {bill.meter_reading.multiplier} to meter dial readings. "
                "Standard domestic (A-1) meters normally have MF=1.0. An unverified multiplier will artificially scale your billed units."
            ),
            discrepancy_amount=None,
            original_bill_value=f"{bill.meter_reading.multiplier}x",
            independently_calculated_value="1.0x",
            difference=f"{bill.meter_reading.multiplier - 1.0:.2f}x",
            calculation_steps="Billed dial reading is being multiplied by a non-unity factor.",
            bill_evidence=f"MF / Multiplier: {bill.meter_reading.multiplier}",
            tariff_rule="NEPRA CSM Chapter 4: Meter Specifications for Domestic Consumers",
            recommended_action="Request an on-site physical meter inspection from your DISCO to verify CT transformer ratio.",
            supporting_evidence=[
                f"Multiplier: {bill.meter_reading.multiplier}",
                f"Tariff: {bill.tariff_category}"
            ],
            confidence=0.95
        ))

    # 4. Multi-tier Late Payment Surcharge Verification
    if bill.current_bill_amount > 0 and bill.late_payment_surcharge > 0:
        lps_pct = (bill.late_payment_surcharge / bill.current_bill_amount) * 100
        if lps_pct > 12.0:
            findings.append(InvestigationFinding(
                id="ANOMALY-LPS-EXCESSIVE",
                agent_source="Calculation Verification Agent",
                category=FindingCategory.CONFIRMED_CALCULATION_ERROR,
                severity=FindingSeverity.MEDIUM,
                title=f"Late Payment Surcharge Exceeds Regulatory Limit ({lps_pct:.1f}%)",
                description=(
                    f"Late Payment Surcharge of PKR {bill.late_payment_surcharge:,.2f} represents {lps_pct:.1f}% "
                    "of the current bill, exceeding the maximum statutory ceiling (5% during grace period, 10% after grace period)."
                ),
                discrepancy_amount=round(bill.late_payment_surcharge - (bill.current_bill_amount * 0.10), 2),
                original_bill_value=f"PKR {bill.late_payment_surcharge:,.2f}",
                independently_calculated_value=f"PKR {bill.current_bill_amount * 0.10:,.2f}",
                difference=f"PKR {bill.late_payment_surcharge - (bill.current_bill_amount * 0.10):+,.2f}",
                calculation_steps=f"Billed LPS: {bill.late_payment_surcharge} vs Max Statutory 10%: {bill.current_bill_amount * 0.10:,.2f}",
                bill_evidence=f"Late Payment Surcharge line: PKR {bill.late_payment_surcharge:,.2f}",
                tariff_rule="NEPRA Regulations: Maximum Late Payment Surcharge is 5% in grace period and 10% post-grace",
                recommended_action="Contest excessive surcharge calculation at your DISCO billing division.",
                supporting_evidence=[
                    f"LPS Amount: PKR {bill.late_payment_surcharge:,.2f}",
                    f"Bill Amount: PKR {bill.current_bill_amount:,.2f}",
                    f"LPS %: {lps_pct:.1f}%"
                ],
                confidence=0.95
            ))

    return findings
