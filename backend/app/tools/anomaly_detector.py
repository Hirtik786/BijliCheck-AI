"""
Tool: identify_unusual_charges
Detects unusual surcharges, high FPA, unexpected arrears, multiplier anomalies, and irregular line items.
"""

import logging
from typing import Dict, Any, List
from ..models.bill_schema import ExtractedBillData
from ..models.investigation_schema import FindingCategory, FindingSeverity, InvestigationFinding

logger = logging.getLogger("bijlicheck.tools.anomalies")


def identify_unusual_charges(bill: ExtractedBillData) -> List[InvestigationFinding]:
    """
    Examines all itemized charges, surcharges, arrears, and penalties for statistical or regulatory anomalies.
    """
    logger.info("Executing identify_unusual_charges for consumer %s", bill.consumer_number)
    findings: List[InvestigationFinding] = []

    charges = bill.charges
    taxes = bill.taxes
    base_cost = charges.cost_of_electricity

    # 1. Fuel Price Adjustment (FPA) Proportion Check
    if base_cost > 0 and charges.fuel_price_adjustment > 0:
        fpa_ratio = (charges.fuel_price_adjustment / base_cost) * 100
        if fpa_ratio > 35.0:
            findings.append(InvestigationFinding(
                id="ANOMALY-FPA-HIGH",
                agent_source="Investigation Coordinator",
                category=FindingCategory.POTENTIAL_ANOMALY,
                severity=FindingSeverity.MEDIUM,
                title=f"Disproportionate Fuel Price Adjustment ({fpa_ratio:.1f}% of Base Cost)",
                description=(
                    f"Fuel Price Adjustment (FPA) of Rs. {charges.fuel_price_adjustment:,.2f} represents "
                    f"{fpa_ratio:.1f}% of the base energy cost (Rs. {base_cost:,.2f}). While FPA is legally "
                    f"determined by NEPRA monthly, this unusually high proportion significantly inflates your bill."
                ),
                discrepancy_amount=charges.fuel_price_adjustment,
                supporting_evidence=[
                    f"FPA: Rs. {charges.fuel_price_adjustment:,.2f}",
                    f"Base Cost: Rs. {base_cost:,.2f}",
                    f"Ratio: {fpa_ratio:.1f}%"
                ],
                confidence=0.88
            ))

    # 2. Unexpected or Substantial Arrears
    if bill.arrears > 1000.0:
        findings.append(InvestigationFinding(
            id="ANOMALY-ARREARS-HIGH",
            agent_source="Investigation Coordinator",
            category=FindingCategory.POTENTIAL_ANOMALY,
            severity=FindingSeverity.HIGH,
            title="Significant Unpaid Arrears Billed",
            description=(
                f"Bill includes Rs. {bill.arrears:,.2f} in arrears / previous balance. "
                "If previous bills were paid on time, this indicates bank reconciliation delays, "
                "uncredited payments, or a billing discrepancy."
            ),
            discrepancy_amount=bill.arrears,
            supporting_evidence=[
                f"Billed Arrears: Rs. {bill.arrears:,.2f}",
                "Consumer should check previous bank receipt/stamped challan."
            ],
            confidence=0.92
        ))

    # 3. Unspecified 'Other Charges'
    if charges.other_charges > 250.0:
        findings.append(InvestigationFinding(
            id="ANOMALY-OTHER-CHARGES",
            agent_source="Investigation Coordinator",
            category=FindingCategory.POTENTIAL_ANOMALY,
            severity=FindingSeverity.MEDIUM,
            title="Unspecified Surcharge / Other Charges",
            description=(
                f"Document lists Rs. {charges.other_charges:,.2f} under unspecified 'Other Charges' or miscellaneous debit. "
                "Request an itemized explanation from your DISCO customer facilitation center."
            ),
            discrepancy_amount=charges.other_charges,
            supporting_evidence=[f"Miscellaneous charges: Rs. {charges.other_charges:,.2f}"],
            confidence=0.85
        ))

    # 4. Multiplier Check
    if bill.meter_reading.multiplier != 1.0 and "A-1" in bill.tariff_category:
        findings.append(InvestigationFinding(
            id="ANOMALY-MULTIPLIER",
            agent_source="Investigation Coordinator",
            category=FindingCategory.POTENTIAL_ANOMALY,
            severity=FindingSeverity.HIGH,
            title=f"Non-Standard Meter Multiplying Factor ({bill.meter_reading.multiplier}x)",
            description=(
                f"The bill applies a multiplying factor of {bill.meter_reading.multiplier} to meter dial readings. "
                "While CT-operated industrial meters use multipliers, standard domestic (A-1) meters normally have MF=1.0. "
                "Verify whether an oversized CT is installed."
            ),
            supporting_evidence=[
                f"Multiplier: {bill.meter_reading.multiplier}",
                f"Tariff: {bill.tariff_category}"
            ],
            confidence=0.90
        ))

    # 5. Excessive Late Payment Surcharge (> 10%)
    if bill.current_bill_amount > 0 and bill.late_payment_surcharge > 0:
        lps_pct = (bill.late_payment_surcharge / bill.current_bill_amount) * 100
        if lps_pct > 12.0:
            findings.append(InvestigationFinding(
                id="ANOMALY-LPS-EXCESSIVE",
                agent_source="Investigation Coordinator",
                category=FindingCategory.POTENTIAL_ANOMALY,
                severity=FindingSeverity.LOW,
                title="Elevated Late Payment Surcharge",
                description=f"Late fee is {lps_pct:.1f}% of current charges (Rs. {bill.late_payment_surcharge:,.2f}).",
                supporting_evidence=[f"Current bill: {bill.current_bill_amount}", f"LPS: {bill.late_payment_surcharge}"],
                confidence=0.85
            ))

    return findings
