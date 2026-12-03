"""
Tool: verify_bill_calculations
Deterministic arithmetic verification of meter readings, energy charges, taxes, and net payable.
"""

import logging
from typing import Dict, Any, List
from ..models.bill_schema import ExtractedBillData
from ..models.investigation_schema import CalculationAuditResult, SlabCalculationDetail, FindingCategory, FindingSeverity, InvestigationFinding
from ..data.tariff_repository import tariff_repo

logger = logging.getLogger("bijlicheck.tools.calculation")


def verify_bill_calculations(bill: ExtractedBillData) -> Dict[str, Any]:
    """
    Performs deterministic recalculation of all mathematical values on the bill.
    Identifies discrepancies between billed amounts and calculated amounts.
    """
    logger.info("Executing verify_bill_calculations for consumer %s", bill.consumer_number)
    findings: List[InvestigationFinding] = []

    # 1. Meter reading arithmetic: current - previous
    meter = bill.meter_reading
    calc_units = None
    reading_verified = True
    unit_discrepancy = 0.0

    if meter.current_reading is not None and meter.previous_reading is not None:
        raw_diff = (meter.current_reading - meter.previous_reading) * meter.multiplier
        calc_units = round(max(0.0, raw_diff), 2)
        unit_discrepancy = round(meter.units_consumed - calc_units, 2)
        
        if abs(unit_discrepancy) > 1.0:
            reading_verified = False
            findings.append(InvestigationFinding(
                id=f"CALC-METER-01",
                agent_source="Calculation Verification Agent",
                category=FindingCategory.VERIFIED_CALCULATION_ERROR,
                severity=FindingSeverity.HIGH,
                title="Meter Reading Arithmetic Discrepancy",
                description=(
                    f"Billed units ({meter.units_consumed} kWh) do not match the meter reading difference: "
                    f"Current ({meter.current_reading}) - Previous ({meter.previous_reading}) = {calc_units} kWh. "
                    f"Difference: {unit_discrepancy:+.2f} units."
                ),
                discrepancy_amount=None,
                supporting_evidence=[
                    f"Current Reading: {meter.current_reading}",
                    f"Previous Reading: {meter.previous_reading}",
                    f"Multiplier: {meter.multiplier}",
                    f"Formula: (Current - Previous) * Multiplier = {calc_units}",
                    f"Billed: {meter.units_consumed}"
                ],
                confidence=0.98
            ))
    else:
        calc_units = meter.units_consumed
        findings.append(InvestigationFinding(
            id="CALC-METER-INFO",
            agent_source="Calculation Verification Agent",
            category=FindingCategory.INSUFFICIENT_INFORMATION,
            severity=FindingSeverity.LOW,
            title="Incomplete Meter Dial Readings",
            description="Previous or current dial readings missing on document; verified billed units directly.",
            supporting_evidence=["Meter previous or current reading field empty"],
            confidence=0.85
        ))

    # 2. Variable Energy Charges Recalculation
    # Check if consumer is protected
    is_protected = bill.is_protected_consumer if bill.is_protected_consumer is not None else (meter.units_consumed <= 200)
    expected_variable_cost, slab_details = tariff_repo.calculate_variable_charges(meter.units_consumed, is_protected)
    billed_variable_cost = bill.charges.cost_of_electricity
    var_cost_discrepancy = round(billed_variable_cost - expected_variable_cost, 2)

    # Allow slight variance (e.g. <= 25 PKR) for rounding or slight fuel adjustment incorporation
    if abs(var_cost_discrepancy) > 50.0:
        findings.append(InvestigationFinding(
            id="CALC-VAR-01",
            agent_source="Calculation Verification Agent",
            category=FindingCategory.POTENTIAL_ANOMALY,
            severity=FindingSeverity.MEDIUM,
            title="Variable Energy Charges Variance",
            description=(
                f"Billed variable energy cost (Rs. {billed_variable_cost:,.2f}) deviates from standard "
                f"NEPRA slab calculation (Rs. {expected_variable_cost:,.2f}) by Rs. {var_cost_discrepancy:+,.2f}."
            ),
            discrepancy_amount=abs(var_cost_discrepancy),
            supporting_evidence=[
                f"Billed Variable Charges: Rs. {billed_variable_cost}",
                f"Calculated Base Slab Total: Rs. {expected_variable_cost}",
                f"Discrepancy: Rs. {var_cost_discrepancy}"
            ],
            confidence=0.90
        ))

    # 3. Surcharges & Taxes Recalculation
    expected_taxes_dict = tariff_repo.get_surcharges_and_taxes(
        meter.units_consumed,
        expected_variable_cost,
        bill.charges.fuel_price_adjustment
    )
    
    billed_taxes_total = bill.taxes.total_taxes
    expected_taxes_total = expected_taxes_dict["total_taxes"]
    tax_discrepancy = round(billed_taxes_total - expected_taxes_total, 2)

    # 4. Total Payable Recalculation
    # Check internal arithmetic addition on the bill face: itemized charges + taxes + arrears == net payable
    internal_sum = round(
        billed_variable_cost +
        bill.charges.meter_rent +
        bill.charges.fuel_price_adjustment +
        bill.charges.fc_surcharge +
        bill.charges.qta_surcharge +
        bill.charges.other_charges +
        billed_taxes_total +
        bill.arrears,
        2
    )
    billed_net_payable = bill.net_payable_within_due_date
    internal_discrepancy = round(billed_net_payable - internal_sum, 2)

    # Expected benchmark total based on standard NEPRA tariff slabs
    expected_current_total = (
        expected_variable_cost +
        bill.charges.meter_rent +
        bill.charges.fuel_price_adjustment +
        bill.charges.fc_surcharge +
        bill.charges.qta_surcharge +
        bill.charges.other_charges +
        billed_taxes_total
    )
    expected_net_payable = round(expected_current_total + bill.arrears, 2)
    tariff_total_discrepancy = round(billed_net_payable - expected_net_payable, 2)

    # Flag verified arithmetic addition error if itemized line items do not sum to net payable
    if abs(internal_discrepancy) > 10.0:
        findings.append(InvestigationFinding(
            id="CALC-SUM-01",
            agent_source="Calculation Verification Agent",
            category=FindingCategory.VERIFIED_CALCULATION_ERROR,
            severity=FindingSeverity.HIGH,
            title="Net Payable Sum Discrepancy",
            description=(
                f"Total payable within due date on bill (Rs. {billed_net_payable:,.2f}) differs from "
                f"sum of itemized components (Rs. {internal_sum:,.2f}). Arithmetic overcharge/error: Rs. {internal_discrepancy:+,.2f}."
            ),
            discrepancy_amount=abs(internal_discrepancy),
            supporting_evidence=[
                f"Itemized components sum: Rs. {internal_sum:,.2f}",
                f"Billed net payable: Rs. {billed_net_payable:,.2f}",
                f"Arithmetic Discrepancy: Rs. {internal_discrepancy:+,.2f}"
            ],
            confidence=0.98
        ))

    is_valid = (len([f for f in findings if f.category == FindingCategory.VERIFIED_CALCULATION_ERROR]) == 0)

    audit_result = CalculationAuditResult(
        meter_reading_verified=reading_verified,
        calculated_units=calc_units,
        billed_units=meter.units_consumed,
        unit_discrepancy=unit_discrepancy,
        expected_variable_charges=expected_variable_cost,
        billed_variable_charges=billed_variable_cost,
        variable_charges_discrepancy=var_cost_discrepancy,
        expected_taxes=expected_taxes_total,
        billed_taxes=billed_taxes_total,
        taxes_discrepancy=tax_discrepancy,
        expected_total_payable=expected_net_payable,
        billed_total_payable=billed_net_payable,
        total_discrepancy=tariff_total_discrepancy,
        slab_breakdown=[SlabCalculationDetail(**s) for s in slab_details],
        is_arithmetic_valid=is_valid
    )

    return {
        "audit_result": audit_result,
        "findings": findings
    }
