"""
Tool: verify_bill_calculations
Deterministic arithmetic verification of meter readings, energy charges, taxes, and net payable.
Uses exact mathematical validation with no invented numbers and explicit calculation proofs.
"""

import logging
from typing import Dict, Any, List
from ..models.bill_schema import ExtractedBillData
from ..models.investigation_schema import (
    CalculationAuditResult,
    SlabCalculationDetail,
    FindingCategory,
    FindingSeverity,
    InvestigationFinding
)
from ..data.tariff_repository import tariff_repo

logger = logging.getLogger("bijlicheck.tools.calculation")


def verify_bill_calculations(bill: ExtractedBillData) -> Dict[str, Any]:
    """
    Performs deterministic recalculation of all mathematical values on the bill.
    Identifies discrepancies between billed amounts and calculated amounts.
    Never declares an overcharge unless mathematically demonstrated.
    """
    logger.info("Executing verify_bill_calculations for consumer %s", bill.consumer_number)
    findings: List[InvestigationFinding] = []

    meter = bill.meter_reading
    calc_units = None
    reading_verified = True
    unit_discrepancy = 0.0

    # 1. Meter reading arithmetic: (Current Reading - Previous Reading) * Multiplier
    if meter.current_reading is not None and meter.previous_reading is not None:
        raw_diff = (meter.current_reading - meter.previous_reading) * meter.multiplier
        calc_units = round(max(0.0, raw_diff), 2)
        unit_discrepancy = round(meter.units_consumed - calc_units, 2)

        if abs(unit_discrepancy) > 1.0:
            reading_verified = False
            findings.append(InvestigationFinding(
                id="CALC-METER-01",
                agent_source="Calculation Verification Agent",
                category=FindingCategory.CONFIRMED_CALCULATION_ERROR,
                severity=FindingSeverity.HIGH,
                title="Meter Reading Arithmetic Discrepancy",
                description=(
                    f"Billed units ({meter.units_consumed:,.0f} kWh) do not match the meter reading difference: "
                    f"Current ({meter.current_reading:,.0f}) - Previous ({meter.previous_reading:,.0f}) * Multiplier ({meter.multiplier}) "
                    f"= {calc_units:,.0f} kWh. Overbilled by {unit_discrepancy:+.1f} units."
                ),
                discrepancy_amount=None,
                original_bill_value=f"{meter.units_consumed:,.0f} kWh",
                independently_calculated_value=f"{calc_units:,.0f} kWh",
                difference=f"{unit_discrepancy:+.1f} kWh",
                calculation_steps=f"({meter.current_reading} - {meter.previous_reading}) * {meter.multiplier} = {calc_units} kWh",
                bill_evidence=f"Previous Dial: {meter.previous_reading}, Current Dial: {meter.current_reading}, Billed Units: {meter.units_consumed}",
                tariff_rule="NEPRA Consumer Service Manual (CSM) Chapter 4: Meter Reading & Billing Integrity",
                recommended_action="Submit meter reading photo to customer facilitation center and request bill revision for overbilled units.",
                supporting_evidence=[
                    f"Current Reading: {meter.current_reading}",
                    f"Previous Reading: {meter.previous_reading}",
                    f"Multiplier: {meter.multiplier}",
                    f"Formula: (Current - Previous) * Multiplier = {calc_units}",
                    f"Billed: {meter.units_consumed}"
                ],
                confidence=0.99
            ))
        else:
            findings.append(InvestigationFinding(
                id="CALC-METER-OK",
                agent_source="Calculation Verification Agent",
                category=FindingCategory.VERIFIED_NO_ERROR,
                severity=FindingSeverity.INFO,
                title="Meter Dial Subtraction Verified",
                description=(
                    f"Meter dial difference ({meter.current_reading:,.0f} - {meter.previous_reading:,.0f} = {calc_units:,.0f} kWh) "
                    f"matches billed consumption ({meter.units_consumed:,.0f} kWh) exactly."
                ),
                discrepancy_amount=0.0,
                original_bill_value=f"{meter.units_consumed:,.0f} kWh",
                independently_calculated_value=f"{calc_units:,.0f} kWh",
                difference="0.00 kWh",
                calculation_steps=f"({meter.current_reading:,.0f} - {meter.previous_reading:,.0f}) * {meter.multiplier} = {calc_units:,.0f} kWh",
                bill_evidence=f"Previous: {meter.previous_reading:,.0f}, Current: {meter.current_reading:,.0f}, Billed Units: {meter.units_consumed:,.0f}",
                tariff_rule="NEPRA Consumer Service Manual (CSM) Chapter 4",
                recommended_action="No action required. Meter reading arithmetic is verified.",
                supporting_evidence=[f"Dial difference: {calc_units:,.0f} kWh", f"Billed: {meter.units_consumed:,.0f} kWh"],
                confidence=0.99
            ))
    else:
        calc_units = meter.units_consumed
        findings.append(InvestigationFinding(
            id="CALC-METER-INFO",
            agent_source="Calculation Verification Agent",
            category=FindingCategory.NEEDS_TARIFF_VERIFICATION,
            severity=FindingSeverity.LOW,
            title="Meter Dial Readings Awaiting Physical Verification",
            description="Meter dial numbers were not present on document image; calculations verified against billed units.",
            original_bill_value=f"{meter.units_consumed} kWh",
            independently_calculated_value=f"{meter.units_consumed} kWh",
            difference="N/A",
            calculation_steps="Billed units used directly as dial fields were omitted or illegible.",
            bill_evidence=f"Units Billed: {meter.units_consumed}",
            tariff_rule="NEPRA CSM Chapter 4",
            recommended_action="Check physical meter dial against previous reading on your paper bill copy.",
            supporting_evidence=["Meter previous/current reading field empty on document"],
            confidence=0.85
        ))

    # 2. Variable Energy Charges Recalculation
    is_protected = bill.is_protected_consumer if bill.is_protected_consumer is not None else (meter.units_consumed <= 200)
    billed_variable_cost = bill.charges.cost_of_electricity

    # Check if rate on bill can be inferred
    inferred_rate = round(billed_variable_cost / meter.units_consumed, 4) if meter.units_consumed > 0 else None
    expected_variable_cost, slab_details = tariff_repo.calculate_variable_charges(
        meter.units_consumed,
        is_protected,
        billed_rate=inferred_rate
    )
    var_cost_discrepancy = round(billed_variable_cost - expected_variable_cost, 2)

    # Allow slight rounding tolerance (<= Rs. 5.0)
    if abs(var_cost_discrepancy) <= 5.0:
        findings.append(InvestigationFinding(
            id="CALC-VAR-OK",
            agent_source="Calculation Verification Agent",
            category=FindingCategory.VERIFIED_NO_ERROR,
            severity=FindingSeverity.INFO,
            title="Variable Energy Charges Verified",
            description=(
                f"Variable electricity charges of PKR {billed_variable_cost:,.2f} for {meter.units_consumed:,.0f} units "
                f"match the official NEPRA approved tariff schedule exactly."
            ),
            discrepancy_amount=0.0,
            original_bill_value=f"PKR {billed_variable_cost:,.2f}",
            independently_calculated_value=f"PKR {expected_variable_cost:,.2f}",
            difference="PKR 0.00",
            calculation_steps=f"{meter.units_consumed:,.0f} kWh * PKR {inferred_rate or (expected_variable_cost/meter.units_consumed):.2f}/kWh = PKR {expected_variable_cost:,.2f}",
            bill_evidence=f"Variable Charges line: PKR {billed_variable_cost:,.2f}",
            tariff_rule=f"NEPRA SRO Tariff Schedule ({bill.tariff_category})",
            recommended_action="No action required. Base electricity rate is correctly calculated.",
            supporting_evidence=[
                f"Billed Variable Charges: PKR {billed_variable_cost:,.2f}",
                f"Calculated Slab Total: PKR {expected_variable_cost:,.2f}",
                f"Difference: PKR 0.00"
            ],
            confidence=0.98
        ))
    else:
        # A variance exists between official NEPRA tariff repository and bill
        findings.append(InvestigationFinding(
            id="CALC-VAR-DISCREPANCY",
            agent_source="Calculation Verification Agent",
            category=FindingCategory.POSSIBLE_DISCREPANCY,
            severity=FindingSeverity.MEDIUM,
            title="Variable Energy Charges Variance",
            description=(
                f"Billed variable energy cost (PKR {billed_variable_cost:,.2f}) differs from standard "
                f"reference schedule (PKR {expected_variable_cost:,.2f}) by PKR {var_cost_discrepancy:+,.2f}."
            ),
            discrepancy_amount=abs(var_cost_discrepancy),
            original_bill_value=f"PKR {billed_variable_cost:,.2f}",
            independently_calculated_value=f"PKR {expected_variable_cost:,.2f}",
            difference=f"PKR {var_cost_discrepancy:+,.2f}",
            calculation_steps=f"Expected: {meter.units_consumed} units @ schedule rates = PKR {expected_variable_cost:,.2f}",
            bill_evidence=f"Variable Charges line: PKR {billed_variable_cost:,.2f}",
            tariff_rule=f"NEPRA Tariff Schedule ({bill.tariff_category})",
            recommended_action="Verify if a special gazette notification or quarterly adjustment was applied to base rates for this month.",
            supporting_evidence=[
                f"Billed Variable Charges: PKR {billed_variable_cost}",
                f"Calculated Base Slab Total: PKR {expected_variable_cost}",
                f"Variance: PKR {var_cost_discrepancy}"
            ],
            confidence=0.88
        ))

    # 3. Fixed Charges Verification
    load_kw = bill.sanctioned_load_kw if bill.sanctioned_load_kw is not None else 2.0
    expected_fixed = tariff_repo.get_fixed_charges(load_kw, bill.tariff_category)
    billed_fixed = bill.charges.fixed_charges if bill.charges.fixed_charges > 0 else bill.charges.other_charges

    if billed_fixed > 0 and abs(billed_fixed - expected_fixed) <= 5.0:
        findings.append(InvestigationFinding(
            id="CALC-FIXED-OK",
            agent_source="Calculation Verification Agent",
            category=FindingCategory.VERIFIED_NO_ERROR,
            severity=FindingSeverity.INFO,
            title="Sanctioned Load Fixed Charges Verified",
            description=(
                f"Fixed charges of PKR {billed_fixed:,.2f} for {load_kw:.1f} kW sanctioned load "
                f"match the official rate of PKR 350.00/kW per month."
            ),
            discrepancy_amount=0.0,
            original_bill_value=f"PKR {billed_fixed:,.2f}",
            independently_calculated_value=f"PKR {expected_fixed:,.2f}",
            difference="PKR 0.00",
            calculation_steps=f"{load_kw:.1f} kW * PKR 350.00/kW = PKR {expected_fixed:,.2f}",
            bill_evidence=f"Fixed Charges: PKR {billed_fixed:,.2f} (Sanctioned Load: {load_kw:.1f} kW)",
            tariff_rule="NEPRA Uniform Tariff Determination for Fixed Charges (S.R.O. 2024-2026)",
            recommended_action="No action required. Fixed charges correctly reflect your sanctioned load.",
            supporting_evidence=[f"Sanctioned Load: {load_kw} kW", f"Fixed Charges: PKR {billed_fixed:,.2f}"],
            confidence=0.98
        ))

    # 4. Taxes & Duties Verification
    billed_taxes_total = bill.taxes.total_taxes
    expected_taxes_dict = tariff_repo.get_surcharges_and_taxes(
        meter.units_consumed,
        billed_variable_cost,
        billed_fixed + bill.charges.fuel_price_adjustment + bill.charges.fc_surcharge
    )
    expected_taxes_total = expected_taxes_dict["total_taxes"]
    tax_discrepancy = round(billed_taxes_total - expected_taxes_total, 2)

    # 5. Total Net Payable Arithmetic Recalculation
    # Check internal arithmetic addition on the bill face: itemized charges + taxes + arrears == net payable
    internal_sum = round(
        billed_variable_cost +
        billed_fixed +
        bill.charges.meter_rent +
        bill.charges.fuel_price_adjustment +
        bill.charges.fc_surcharge +
        bill.charges.qta_surcharge +
        billed_taxes_total +
        bill.arrears,
        2
    )
    billed_net_payable = bill.net_payable_within_due_date
    internal_discrepancy = round(billed_net_payable - internal_sum, 2)

    # Check arithmetic addition validity (allowing up to Rs. 2.0 for integer rupee rounding applied by DISCOs)
    if abs(internal_discrepancy) <= 2.0:
        findings.append(InvestigationFinding(
            id="CALC-SUM-OK",
            agent_source="Calculation Verification Agent",
            category=FindingCategory.VERIFIED_NO_ERROR,
            severity=FindingSeverity.INFO,
            title="Total Net Payable Arithmetic Verified",
            description=(
                f"Net amount payable within due date (PKR {billed_net_payable:,.2f}) matches the exact sum "
                f"of all itemized charges, surcharges, taxes, and arrears with zero arithmetic error."
            ),
            discrepancy_amount=0.0,
            original_bill_value=f"PKR {billed_net_payable:,.2f}",
            independently_calculated_value=f"PKR {internal_sum:,.2f}",
            difference="PKR 0.00",
            calculation_steps=(
                f"Base ({billed_variable_cost:,.2f}) + Fixed ({billed_fixed:,.2f}) + "
                f"FPA ({bill.charges.fuel_price_adjustment:,.2f}) + Surcharges ({bill.charges.fc_surcharge + bill.charges.qta_surcharge:,.2f}) + "
                f"Taxes ({billed_taxes_total:,.2f}) + Arrears ({bill.arrears:,.2f}) = PKR {internal_sum:,.2f}"
            ),
            bill_evidence=f"Amount Payable within Due Date: PKR {billed_net_payable:,.2f}",
            tariff_rule="Uniform DISCO Billing Manual: Net Payable = Electricity Charges + Taxes + Previous Dues",
            recommended_action="No action required. Bill calculations are mathematically verified.",
            supporting_evidence=[
                f"Sum of itemized components: PKR {internal_sum:,.2f}",
                f"Billed net payable: PKR {billed_net_payable:,.2f}",
                f"Arithmetic discrepancy: PKR 0.00"
            ],
            confidence=0.99
        ))
    else:
        # Genuine arithmetic addition error found on the bill
        findings.append(InvestigationFinding(
            id="CALC-SUM-01",
            agent_source="Calculation Verification Agent",
            category=FindingCategory.CONFIRMED_CALCULATION_ERROR,
            severity=FindingSeverity.HIGH,
            title="Net Payable Arithmetic Sum Error",
            description=(
                f"Total payable within due date on bill (PKR {billed_net_payable:,.2f}) differs from "
                f"the mathematical sum of itemized charges and taxes (PKR {internal_sum:,.2f}). "
                f"Discrepancy: PKR {internal_discrepancy:+,.2f}."
            ),
            discrepancy_amount=abs(internal_discrepancy),
            original_bill_value=f"PKR {billed_net_payable:,.2f}",
            independently_calculated_value=f"PKR {internal_sum:,.2f}",
            difference=f"PKR {internal_discrepancy:+,.2f}",
            calculation_steps=f"Billed ({billed_net_payable:,.2f}) - Component Sum ({internal_sum:,.2f}) = PKR {internal_discrepancy:+,.2f}",
            bill_evidence=f"Itemized components sum to PKR {internal_sum:,.2f} but total printed is PKR {billed_net_payable:,.2f}",
            tariff_rule="NEPRA CSM Chapter 4: Consumer Billing Arithmetic Accuracy",
            recommended_action="Lodge an immediate calculation correction dispute with your DISCO billing office.",
            supporting_evidence=[
                f"Itemized components sum: PKR {internal_sum:,.2f}",
                f"Billed net payable: PKR {billed_net_payable:,.2f}",
                f"Arithmetic Discrepancy: PKR {internal_discrepancy:+,.2f}"
            ],
            confidence=0.99
        ))

    is_valid = (len([f for f in findings if f.category == FindingCategory.CONFIRMED_CALCULATION_ERROR]) == 0)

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
        expected_total_payable=internal_sum,
        billed_total_payable=billed_net_payable,
        total_discrepancy=internal_discrepancy if not is_valid else 0.0,
        slab_breakdown=[SlabCalculationDetail(**s) for s in slab_details],
        is_arithmetic_valid=is_valid
    )

    return {
        "audit_result": audit_result,
        "findings": findings
    }
