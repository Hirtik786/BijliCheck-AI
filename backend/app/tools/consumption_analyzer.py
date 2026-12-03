"""
Tool: analyze_consumption & compare_previous_bills
Analyzes consumption patterns, surges, seasonal trends, and historical bill comparisons.
"""

import logging
from typing import Dict, Any, List, Optional
from ..models.bill_schema import ExtractedBillData, HistoricalMonth
from ..models.investigation_schema import ConsumptionAnalysisResult, FindingCategory, FindingSeverity, InvestigationFinding

logger = logging.getLogger("bijlicheck.tools.consumption")


def analyze_consumption(bill: ExtractedBillData) -> Dict[str, Any]:
    """
    Evaluates current consumption against historical months on the bill.
    Identifies sudden surges, drops, and seasonal anomalies.
    """
    logger.info("Executing analyze_consumption for consumer %s", bill.consumer_number)
    findings: List[InvestigationFinding] = []
    
    current_units = bill.meter_reading.units_consumed
    history = bill.history

    if not history:
        findings.append(InvestigationFinding(
            id="CONS-HIST-EMPTY",
            agent_source="Consumption Analysis Agent",
            category=FindingCategory.INSUFFICIENT_INFORMATION,
            severity=FindingSeverity.LOW,
            title="No Consumption History Available",
            description="The document does not contain historical consumption data to perform trend comparisons.",
            supporting_evidence=["Historical table is empty on bill"],
            confidence=0.8
        ))
        
        result = ConsumptionAnalysisResult(
            current_units=current_units,
            previous_month_units=None,
            mom_percentage_change=None,
            historical_average_units=None,
            historical_min_units=None,
            historical_max_units=None,
            consumption_surge_detected=False,
            explanation="Single-month data available. Cannot compute historical variance."
        )
        return {"consumption_analysis": result, "findings": findings}

    units_list = [h.units for h in history]
    prev_units = history[-1].units if history else None
    avg_units = round(sum(units_list) / len(units_list), 2)
    min_units = min(units_list)
    max_units = max(units_list)

    mom_change = None
    surge_detected = False

    if prev_units is not None and prev_units > 0:
        mom_change = round(((current_units - prev_units) / prev_units) * 100, 2)
        
        if mom_change >= 40.0:
            surge_detected = True
            findings.append(InvestigationFinding(
                id="CONS-SURGE-01",
                agent_source="Consumption Analysis Agent",
                category=FindingCategory.POTENTIAL_ANOMALY,
                severity=FindingSeverity.HIGH if mom_change > 70 else FindingSeverity.MEDIUM,
                title=f"Significant Consumption Surge (+{mom_change}%)",
                description=(
                    f"Consumption jumped from {prev_units} units last month to {current_units} units this month "
                    f"(an increase of {mom_change}%). Check for faulty appliances, heavy AC usage, meter defects, "
                    f"or potential meter reading estimation errors."
                ),
                supporting_evidence=[
                    f"Current Month: {current_units} units",
                    f"Previous Month ({history[-1].month_year}): {prev_units} units",
                    f"Historical Average: {avg_units} units",
                    f"Increase: {current_units - prev_units:+.1f} units ({mom_change:+0.1f}%)"
                ],
                confidence=0.92
            ))
        elif mom_change <= -40.0:
            findings.append(InvestigationFinding(
                id="CONS-DROP-01",
                agent_source="Consumption Analysis Agent",
                category=FindingCategory.POTENTIAL_ANOMALY,
                severity=FindingSeverity.LOW,
                title=f"Sharp Consumption Drop ({mom_change}%)",
                description=f"Consumption decreased by {abs(mom_change):.1f}% compared to previous month ({prev_units} -> {current_units} units).",
                supporting_evidence=[f"Previous: {prev_units}", f"Current: {current_units}"],
                confidence=0.88
            ))

    # Check if current units exceed historic peak
    if current_units > max_units and len(units_list) >= 3:
        findings.append(InvestigationFinding(
            id="CONS-HIST-PEAK",
            agent_source="Consumption Analysis Agent",
            category=FindingCategory.POTENTIAL_ANOMALY,
            severity=FindingSeverity.MEDIUM,
            title="All-Time Consumption High",
            description=(
                f"Current consumption ({current_units} units) exceeds the highest recorded consumption "
                f"over the available historical window (historic peak: {max_units} units)."
            ),
            supporting_evidence=[
                f"Current: {current_units} units",
                f"Historic Peak: {max_units} units",
                f"Historical Range: {min_units} - {max_units} units"
            ],
            confidence=0.90
        ))

    if not findings:
        findings.append(InvestigationFinding(
            id="CONS-NORMAL",
            agent_source="Consumption Analysis Agent",
            category=FindingCategory.NO_SIGNIFICANT_ISSUE_DETECTED,
            severity=FindingSeverity.INFO,
            title="Normal Consumption Pattern",
            description=f"Current consumption of {current_units} units aligns with historical monthly range ({min_units} - {max_units} units).",
            supporting_evidence=[f"Current: {current_units}", f"Average: {avg_units}"],
            confidence=0.95
        ))

    explanation = (
        f"Consumption is {current_units} kWh. "
        f"Previous month was {prev_units} kWh ({mom_change:+0.1f}%). "
        f"12-month average is {avg_units} kWh. "
        + ("Unusual surge detected." if surge_detected else "Within expected variance.")
    )

    result = ConsumptionAnalysisResult(
        current_units=current_units,
        previous_month_units=prev_units,
        mom_percentage_change=mom_change,
        historical_average_units=avg_units,
        historical_min_units=min_units,
        historical_max_units=max_units,
        consumption_surge_detected=surge_detected,
        explanation=explanation
    )

    return {"consumption_analysis": result, "findings": findings}


def compare_previous_bills(current_bill: ExtractedBillData, previous_bill: ExtractedBillData) -> Dict[str, Any]:
    """
    Direct pairwise comparison between two distinct bill uploads.
    """
    logger.info("Executing compare_previous_bills for consumer %s", current_bill.consumer_number)
    c_units = current_bill.meter_reading.units_consumed
    p_units = previous_bill.meter_reading.units_consumed
    
    unit_diff = c_units - p_units
    pct_change = round((unit_diff / p_units * 100), 2) if p_units > 0 else 0.0
    
    amount_diff = round(current_bill.net_payable_within_due_date - previous_bill.net_payable_within_due_date, 2)
    amount_pct = round((amount_diff / previous_bill.net_payable_within_due_date * 100), 2) if previous_bill.net_payable_within_due_date > 0 else 0.0

    return {
        "current_bill_month": current_bill.billing_month,
        "previous_bill_month": previous_bill.billing_month,
        "current_units": c_units,
        "previous_units": p_units,
        "unit_change": unit_diff,
        "unit_change_percent": pct_change,
        "amount_change_pkr": amount_diff,
        "amount_change_percent": amount_pct,
        "summary": (
            f"Bill changed by Rs. {amount_diff:+,.2f} ({amount_pct:+.1f}%) "
            f"corresponding to a unit change of {unit_diff:+.1f} units ({pct_change:+.1f}%)."
        )
    }
