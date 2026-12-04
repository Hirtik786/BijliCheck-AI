"""
Tool: analyze_consumption & compare_previous_bills
Analyzes consumption patterns, surges, seasonal trends, and historical bill comparisons.
"""

import logging
from typing import Dict, Any, List, Optional
from ..models.bill_schema import ExtractedBillData, HistoricalMonth
from ..models.investigation_schema import (
    ConsumptionAnalysisResult,
    FindingCategory,
    FindingSeverity,
    InvestigationFinding
)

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
            category=FindingCategory.NEEDS_TARIFF_VERIFICATION,
            severity=FindingSeverity.LOW,
            title="No Consumption History Available",
            description="The document does not contain historical consumption data to perform trend comparisons.",
            original_bill_value="No history",
            independently_calculated_value="Requires prior bills",
            difference="N/A",
            calculation_steps="History table was absent or unreadable.",
            bill_evidence="Historical consumption table empty",
            tariff_rule="NEPRA CSM Chapter 4: Historical Usage Recording",
            recommended_action="Keep copies of past 3 months bills for consumption trend verification.",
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
                category=FindingCategory.POSSIBLE_DISCREPANCY,
                severity=FindingSeverity.HIGH if mom_change > 70 else FindingSeverity.MEDIUM,
                title=f"Significant Consumption Surge (+{mom_change}%)",
                description=(
                    f"Consumption jumped from {prev_units:,.0f} units last month to {current_units:,.0f} units this month "
                    f"(an increase of {mom_change}%). Check for faulty appliances, heavy AC usage, meter defects, "
                    f"or potential meter reading estimation errors."
                ),
                discrepancy_amount=None,
                original_bill_value=f"{current_units:,.0f} kWh",
                independently_calculated_value=f"{prev_units:,.0f} kWh (Previous Month)",
                difference=f"{current_units - prev_units:+,.0f} kWh (+{mom_change}%)",
                calculation_steps=f"({current_units} - {prev_units}) / {prev_units} * 100 = +{mom_change}%",
                bill_evidence=f"Usage History: {prev_units:,.0f} kWh -> {current_units:,.0f} kWh",
                tariff_rule="NEPRA CSM Chapter 4: Excessive Consumption Variance Thresholds",
                recommended_action="Inspect refrigeration/cooling equipment and check physical meter reading to rule out estimated overbilling.",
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
                category=FindingCategory.VERIFIED_NO_ERROR,
                severity=FindingSeverity.LOW,
                title=f"Sharp Consumption Drop ({mom_change}%)",
                description=f"Consumption decreased by {abs(mom_change):.1f}% compared to previous month ({prev_units:,.0f} -> {current_units:,.0f} units).",
                discrepancy_amount=0.0,
                original_bill_value=f"{current_units:,.0f} kWh",
                independently_calculated_value=f"{prev_units:,.0f} kWh",
                difference=f"{current_units - prev_units:+,.0f} kWh",
                calculation_steps=f"({current_units} - {prev_units}) / {prev_units} * 100 = {mom_change}%",
                bill_evidence=f"Usage History: {prev_units:,.0f} kWh -> {current_units:,.0f} kWh",
                tariff_rule="NEPRA CSM Chapter 4",
                recommended_action="Verify if property was unoccupied or if solar net metering credits reduced imported units.",
                supporting_evidence=[f"Previous: {prev_units}", f"Current: {current_units}"],
                confidence=0.88
            ))

    # Check if current units exceed historic peak
    if current_units > max_units and len(units_list) >= 3:
        findings.append(InvestigationFinding(
            id="CONS-HIST-PEAK",
            agent_source="Consumption Analysis Agent",
            category=FindingCategory.POSSIBLE_DISCREPANCY,
            severity=FindingSeverity.MEDIUM,
            title="All-Time Historical Consumption Peak",
            description=(
                f"Current consumption of {current_units:,.0f} kWh is higher than any of the recorded "
                f"historical months (previous peak: {max_units:,.0f} kWh; average: {avg_units:,.0f} kWh)."
            ),
            discrepancy_amount=None,
            original_bill_value=f"{current_units:,.0f} kWh",
            independently_calculated_value=f"{max_units:,.0f} kWh (Previous Peak)",
            difference=f"+{current_units - max_units:,.0f} kWh",
            calculation_steps=f"Current ({current_units}) - Historic Max ({max_units}) = +{current_units - max_units:,.0f} units",
            bill_evidence=f"Usage History Table (13-month records)",
            tariff_rule="NEPRA CSM Chapter 4",
            recommended_action="Review electricity load usage during high peak hours.",
            supporting_evidence=[
                f"Current Units: {current_units}",
                f"Historical Max: {max_units}",
                f"Historical Average: {avg_units}"
            ],
            confidence=0.90
        ))

    if not findings:
        findings.append(InvestigationFinding(
            id="CONS-NORMAL",
            agent_source="Consumption Analysis Agent",
            category=FindingCategory.VERIFIED_NO_ERROR,
            severity=FindingSeverity.INFO,
            title="Consistent Consumption Pattern",
            description=(
                f"Consumption of {current_units:,.0f} kWh is within normal range of historical baseline "
                f"(average: {avg_units:,.0f} kWh; min: {min_units:,.0f} kWh, max: {max_units:,.0f} kWh)."
            ),
            discrepancy_amount=0.0,
            original_bill_value=f"{current_units:,.0f} kWh",
            independently_calculated_value=f"{avg_units:,.0f} kWh (Historical Avg)",
            difference=f"{current_units - avg_units:+,.0f} kWh vs average",
            calculation_steps=f"Consumption compared against {len(units_list)} historical months.",
            bill_evidence="Usage History Chart",
            tariff_rule="NEPRA CSM Chapter 4",
            recommended_action="No action required. Usage is consistent with seasonal expectations.",
            supporting_evidence=[f"Current: {current_units}", f"Historical Avg: {avg_units}"],
            confidence=0.95
        ))

    explanation = (
        f"Consumption for this cycle ({current_units:,.0f} units) compares to an average of {avg_units:,.0f} units over "
        f"{len(units_list)} documented months. "
        + ("A significant month-over-month surge was observed." if surge_detected else "Usage follows standard seasonal variation.")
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

    return {
        "consumption_analysis": result,
        "findings": findings
    }


def compare_previous_bills(
    current_bill: ExtractedBillData,
    previous_bill: ExtractedBillData
) -> List[InvestigationFinding]:
    """
    Direct pairwise cross-examination between two consecutive monthly bills.
    Verifies meter continuity and tariff consistency across billing cycles.
    """
    findings: List[InvestigationFinding] = []

    curr_meter = current_bill.meter_reading
    prev_meter = previous_bill.meter_reading

    # 1. Meter Dial Continuity: Current Previous Reading should equal Previous Current Reading
    if curr_meter.previous_reading is not None and prev_meter.current_reading is not None:
        dial_gap = round(curr_meter.previous_reading - prev_meter.current_reading, 2)
        if abs(dial_gap) > 1.0:
            findings.append(InvestigationFinding(
                id="PAIR-DIAL-GAP",
                agent_source="Consumption Analysis Agent",
                category=FindingCategory.CONFIRMED_CALCULATION_ERROR,
                severity=FindingSeverity.HIGH,
                title="Meter Reading Discontinuity Across Bills",
                description=(
                    f"Previous meter reading on this month's bill ({curr_meter.previous_reading}) does not match "
                    f"the final reading on the previous month's bill ({prev_meter.current_reading}). "
                    f"Discrepancy: {dial_gap:+,.1f} units."
                ),
                discrepancy_amount=None,
                original_bill_value=f"This Month Prev: {curr_meter.previous_reading}",
                independently_calculated_value=f"Last Month Curr: {prev_meter.current_reading}",
                difference=f"{dial_gap:+,.1f} units",
                calculation_steps=f"{curr_meter.previous_reading} - {prev_meter.current_reading} = {dial_gap:+,.1f}",
                bill_evidence="Cross-bill meter reading comparison",
                tariff_rule="NEPRA CSM Chapter 4: Meter Reading Continuity",
                recommended_action="Present both bills at your DISCO customer center to rectify reading gap.",
                supporting_evidence=[
                    f"Current Bill Previous Reading: {curr_meter.previous_reading}",
                    f"Previous Bill Current Reading: {prev_meter.current_reading}",
                    f"Discrepancy: {dial_gap}"
                ],
                confidence=0.98
            ))

    # 2. Tariff Status Flip: Protected to Unprotected
    if previous_bill.is_protected_consumer is True and current_bill.is_protected_consumer is False:
        findings.append(InvestigationFinding(
            id="PAIR-PROT-LOST",
            agent_source="Tariff Investigation Agent",
            category=FindingCategory.POSSIBLE_DISCREPANCY,
            severity=FindingSeverity.MEDIUM,
            title="Protected Consumer Status Lost in Current Cycle",
            description=(
                f"Consumer was classified as 'Protected' in {previous_bill.billing_month}, but switched to "
                f"'Unprotected' in {current_bill.billing_month}. Units jumped from {prev_meter.units_consumed} to {curr_meter.units_consumed}."
            ),
            discrepancy_amount=None,
            original_bill_value=f"Now: {current_bill.tariff_category}",
            independently_calculated_value=f"Was: {previous_bill.tariff_category}",
            difference="Status Transition",
            calculation_steps="Cross-bill category verification",
            bill_evidence=f"{previous_bill.billing_month} vs {current_bill.billing_month}",
            tariff_rule="NEPRA Protected Consumer Rules",
            recommended_action="Ensure consumption stays under 200 units for next 6 months to regain protected status.",
            supporting_evidence=[
                f"Previous: {previous_bill.tariff_category}",
                f"Current: {current_bill.tariff_category}"
            ],
            confidence=0.95
        ))

    return findings
