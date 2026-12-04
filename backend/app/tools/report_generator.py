"""
Tool: generate_investigation_report
Synthesizes sub-agent results and findings into a structured, validated InvestigationReport.
Strictly adheres to the 4 official audit categories:
1. Verified – No Calculation Error
2. Possible Discrepancy
3. Confirmed Calculation Error
4. Needs Tariff Verification
"""

import uuid
import logging
from datetime import datetime
from typing import List, Dict, Any
from ..models.bill_schema import ExtractedBillData
from ..models.investigation_schema import (
    InvestigationReport,
    InvestigationFinding,
    CalculationAuditResult,
    TariffAssessmentResult,
    ConsumptionAnalysisResult,
    FindingCategory,
    FindingSeverity
)

logger = logging.getLogger("bijlicheck.tools.report")


def generate_investigation_report(
    bill: ExtractedBillData,
    calculation_audit: CalculationAuditResult,
    tariff_assessment: TariffAssessmentResult,
    consumption_analysis: ConsumptionAnalysisResult,
    all_findings: List[InvestigationFinding]
) -> InvestigationReport:
    """
    Synthesizes findings into the final InvestigationReport with practical consumer guidance.
    """
    report_id = f"REP-{datetime.now().strftime('%Y%m%d')}-{uuid.uuid4().hex[:6].upper()}"
    logger.info("Generating report %s for bill %s", report_id, bill.consumer_number)

    # Determine Overall Category:
    # Hierarchy:
    # 1. Any CONFIRMED_CALCULATION_ERROR -> Confirmed Calculation Error
    # 2. Any POSSIBLE_DISCREPANCY (high or medium severity) -> Possible Discrepancy
    # 3. Any NEEDS_TARIFF_VERIFICATION -> Needs Tariff Verification
    # 4. Otherwise -> Verified – No Calculation Error

    has_calc_error = any(
        f.category == FindingCategory.CONFIRMED_CALCULATION_ERROR
        for f in all_findings
    )
    has_possible_discrepancy = any(
        f.category == FindingCategory.POSSIBLE_DISCREPANCY
        and f.severity in (FindingSeverity.HIGH, FindingSeverity.MEDIUM)
        for f in all_findings
    )
    has_tariff_verification = any(
        f.category == FindingCategory.NEEDS_TARIFF_VERIFICATION
        for f in all_findings
    )

    # Calculate total quantifiable overcharge ONLY from confirmed calculation errors
    total_confirmed_discrepancy = 0.0
    for f in all_findings:
        if f.category == FindingCategory.CONFIRMED_CALCULATION_ERROR:
            if f.discrepancy_amount is not None and f.discrepancy_amount > 0:
                total_confirmed_discrepancy += f.discrepancy_amount

    if has_calc_error:
        overall_category = FindingCategory.CONFIRMED_CALCULATION_ERROR
        severity_summary = "Calculation discrepancies were mathematically demonstrated on this bill."
    elif has_possible_discrepancy:
        overall_category = FindingCategory.POSSIBLE_DISCREPANCY
        severity_summary = "Potential billing anomalies or tariff threshold crossings were identified for review."
    elif has_tariff_verification:
        overall_category = FindingCategory.NEEDS_TARIFF_VERIFICATION
        severity_summary = "The calculation depends on a tariff, consumer category, or billing rule that requires verification."
    else:
        overall_category = FindingCategory.VERIFIED_NO_ERROR
        severity_summary = "No mathematical or tariff calculation errors were detected in this bill."
        total_confirmed_discrepancy = 0.0

    # Generate Executive Summary
    consumer_label = f"{bill.consumer_name} (Account #{bill.consumer_number})" if bill.consumer_name else f"{bill.provider} consumer #{bill.consumer_number}"
    summary_parts = [
        f"Investigation for {consumer_label} ({bill.billing_month}):",
        severity_summary,
        f"Units billed: {bill.meter_reading.units_consumed} kWh across tariff category '{bill.tariff_category}'.",
        f"Total amount payable within due date: PKR {bill.net_payable_within_due_date:,.2f}."
    ]
    
    if tariff_assessment.slab_jump_detected:
        summary_parts.append("Note: Consumption crossed a critical tariff threshold, resulting in higher marginal slab rates.")
    if consumption_analysis.consumption_surge_detected:
        summary_parts.append(f"Consumption increased ({consumption_analysis.mom_percentage_change:+0.1f}%) compared to previous month.")
    if total_confirmed_discrepancy > 0:
        summary_parts.append(f"Total confirmed mathematical overcharge: PKR {total_confirmed_discrepancy:,.2f}.")

    executive_summary = " ".join(summary_parts)

    # Next steps recommendations
    next_steps: List[str] = []
    nepra_eligible = False

    if overall_category == FindingCategory.CONFIRMED_CALCULATION_ERROR:
        nepra_eligible = True
        next_steps.extend([
            f"Lodge an immediate billing dispute at your nearest {bill.provider} Customer Facilitation Center (IBC) with this report.",
            "Request a corrected bill before the due date to avoid paying disputed amounts and late fees.",
            "If the DISCO does not rectify the calculation within 5 working days, submit a formal complaint to the NEPRA Consumer Affairs Division (toll-free 051-2013200 or online at nepra.org.pk) citing Regulation 13 of the Consumer Service Manual (CSM)."
        ])
    elif overall_category == FindingCategory.POSSIBLE_DISCREPANCY:
        if tariff_assessment.slab_jump_detected:
            next_steps.append(
                "Monitor daily meter readings. Keeping monthly consumption strictly under 200 units preserves Protected status (saving up to 60% on unit rates and avoiding 18% GST)."
            )
        if consumption_analysis.consumption_surge_detected:
            next_steps.extend([
                f"Verify your physical meter reading against the reading on this bill ({bill.meter_reading.current_reading}). If physical is lower, submit a photo to {bill.provider} 118 Helpline.",
                "Conduct an appliance audit: check for faulty refrigerator thermostats, inverter AC compressor issues, or internal earth leakage."
            ])
        if bill.arrears > 0:
            next_steps.append(
                "Bring your previous paid bank receipt / banking app transaction ID to your DISCO IBC to get uncredited arrears removed."
            )
    elif overall_category == FindingCategory.NEEDS_TARIFF_VERIFICATION:
        next_steps.extend([
            f"Contact {bill.provider} or visit your local IBC to verify your exact sanctioned load ({bill.sanctioned_load_kw} kW) and tariff classification.",
            "Confirm whether your connection qualifies for Protected category status (requires consumption under 200 units for 6 consecutive months)."
        ])
    else:
        next_steps.extend([
            "Your bill's mathematical calculations, meter readings, and tariff rates align with official NEPRA schedules.",
            f"Pay within the due date ({bill.due_date}) of PKR {bill.net_payable_within_due_date:,.2f} to avoid late payment surcharges.",
            "To keep electricity costs manageable, stagger heavy appliance use (irons, water pumps, washing machines) away from peak hours (6 PM - 10 PM)."
        ])

    # Calculate overall confidence
    finding_confidences = [f.confidence for f in all_findings] if all_findings else [0.95]
    avg_confidence = round(sum(finding_confidences) / len(finding_confidences), 2)
    overall_confidence = min(bill.extraction_confidence, avg_confidence)

    return InvestigationReport(
        report_id=report_id,
        consumer_name=bill.consumer_name,
        consumer_number=bill.consumer_number,
        reference_number=bill.reference_number,
        meter_number=bill.meter_reading.meter_number,
        sanctioned_load_kw=bill.sanctioned_load_kw,
        provider=bill.provider,
        billing_month=bill.billing_month,
        issue_date=bill.issue_date,
        due_date=bill.due_date,
        net_payable_within_due_date=bill.net_payable_within_due_date,
        late_payment_surcharge=bill.late_payment_surcharge,
        amount_payable_after_due_date=bill.amount_payable_after_due_date,
        late_payment_surcharge_5pct=bill.late_payment_surcharge_5pct,
        amount_payable_with_5pct_lps=bill.amount_payable_with_5pct_lps,
        grace_period_due_date=bill.grace_period_due_date,
        late_payment_surcharge_10pct=bill.late_payment_surcharge_10pct,
        amount_payable_with_10pct_lps=bill.amount_payable_with_10pct_lps,
        overall_category=overall_category,
        overall_confidence=overall_confidence,
        executive_summary=executive_summary,
        total_potential_overcharge_pkr=round(total_confirmed_discrepancy, 2),
        calculation_audit=calculation_audit,
        tariff_assessment=tariff_assessment,
        consumption_analysis=consumption_analysis,
        findings=all_findings,
        bill_data=bill,
        recommended_next_steps=next_steps,
        nepra_complaint_eligible=nepra_eligible
    )
