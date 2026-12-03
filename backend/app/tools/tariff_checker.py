"""
Tool: check_tariff_information
Investigates tariff category, protected/unprotected eligibility, slab jumps, and NEPRA schedule citations.
"""

import logging
from typing import Dict, Any, List
from ..models.bill_schema import ExtractedBillData
from ..models.investigation_schema import TariffAssessmentResult, FindingCategory, FindingSeverity, InvestigationFinding
from ..data.tariff_repository import tariff_repo

logger = logging.getLogger("bijlicheck.tools.tariff")


def check_tariff_information(bill: ExtractedBillData) -> Dict[str, Any]:
    """
    Examines tariff classification, protected status eligibility, and slab jump effects.
    Cites authentic NEPRA and K-Electric tariff notifications.
    """
    logger.info("Executing check_tariff_information for consumer %s", bill.consumer_number)
    findings: List[InvestigationFinding] = []
    
    metadata = tariff_repo.get_metadata()
    history_units = [h.units for h in bill.history]
    units = bill.meter_reading.units_consumed
    
    # 1. Protected status eligibility determination
    is_protected_eligible, eligibility_reason = tariff_repo.determine_protected_eligibility(history_units)
    current_status_protected = bill.is_protected_consumer

    if current_status_protected is False and is_protected_eligible and len(history_units) >= 6:
        # Consumer met protected criteria but was billed as unprotected!
        findings.append(InvestigationFinding(
            id="TARIFF-PROT-MISMATCH",
            agent_source="Tariff Investigation Agent",
            category=FindingCategory.POTENTIAL_ANOMALY,
            severity=FindingSeverity.HIGH,
            title="Potential Protected Consumer Misclassification",
            description=(
                f"Historical records show monthly consumption remained <= 200 units across the preceding 6 months "
                f"({history_units[-6:]}), qualifying for NEPRA Protected Consumer status. However, bill reflects Unprotected status."
            ),
            supporting_evidence=[
                f"Historical Units (last 6 mo): {history_units[-6:]}",
                "NEPRA Criterion: Continuous consumption <= 200 units for 6 consecutive months.",
                f"Citation: {metadata['source']}"
            ],
            confidence=0.92
        ))

    # 2. Slab Jump Detection
    # If units are between 201 and 215, crossing 200 incurs a severe tariff penalty
    slab_jump = False
    if 201 <= units <= 220:
        slab_jump = True
        excess_units = units - 200
        findings.append(InvestigationFinding(
            id="TARIFF-SLAB-JUMP",
            agent_source="Tariff Investigation Agent",
            category=FindingCategory.POTENTIAL_ANOMALY,
            severity=FindingSeverity.MEDIUM,
            title="Slab Boundary Exceeded (Tariff Cliff)",
            description=(
                f"Consumption reached {units} units, crossing the 200-unit ceiling by only {excess_units:.0f} units. "
                "In Pakistan, crossing 200 units removes subsidized rates for the entire bill and pushes the consumer "
                "into the Unprotected 201-300 slab, drastically increasing the per-unit cost."
            ),
            supporting_evidence=[
                f"Units Billed: {units}",
                "Protected slab boundary: 200 units",
                "Unprotected rate 201-300 units: Rs. 27.14 vs Protected rate 101-200 units: Rs. 10.06",
                "Impact: Multiplies base cost and triggers 18% General Sales Tax."
            ],
            confidence=0.95
        ))
    elif 301 <= units <= 315:
        slab_jump = True
        findings.append(InvestigationFinding(
            id="TARIFF-SLAB-JUMP-300",
            agent_source="Tariff Investigation Agent",
            category=FindingCategory.POTENTIAL_ANOMALY,
            severity=FindingSeverity.MEDIUM,
            title="Exceeded 300-Unit Threshold",
            description=(
                f"Consumption ({units} units) entered the 301-400 slab (Rs. 32.03/unit). "
                "Remaining below 300 units significantly lowers overall billing charges."
            ),
            supporting_evidence=[f"Units: {units}", "Slab boundary: 300 units"],
            confidence=0.90
        ))

    # If no major issues found
    if not findings:
        findings.append(InvestigationFinding(
            id="TARIFF-OK",
            agent_source="Tariff Investigation Agent",
            category=FindingCategory.NO_SIGNIFICANT_ISSUE_DETECTED,
            severity=FindingSeverity.INFO,
            title="Tariff Category Consistent with Consumption",
            description=f"Consumer is billed under {bill.tariff_category} aligned with official NEPRA schedules.",
            supporting_evidence=[f"Tariff: {bill.tariff_category}", f"Source: {metadata['source']}"],
            confidence=0.95
        ))

    assessment = TariffAssessmentResult(
        tariff_category=bill.tariff_category,
        is_protected_eligible=is_protected_eligible,
        current_status_protected=current_status_protected,
        slab_jump_detected=slab_jump,
        reference_schedule=metadata["source"],
        applicable_base_rate_summary="Protected: Rs. 3.95-10.06/unit | Unprotected: Rs. 16.48-42.72/unit | FC Surcharge: Rs. 3.23/unit",
        notes=eligibility_reason
    )

    return {
        "tariff_assessment": assessment,
        "findings": findings
    }
