"""
Pydantic models for BijliCheck Investigation Reports and Agent Findings
"""

from enum import Enum
from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field
from datetime import datetime
from .bill_schema import ExtractedBillData


class FindingCategory(str, Enum):
    VERIFIED_NO_ERROR = "Verified – No Calculation Error"
    POSSIBLE_DISCREPANCY = "Possible Discrepancy"
    CONFIRMED_CALCULATION_ERROR = "Confirmed Calculation Error"
    NEEDS_TARIFF_VERIFICATION = "Needs Tariff Verification"

    @classmethod
    def _missing_(cls, value):
        # Backward compatibility with previous schema labels
        val_str = str(value).lower()
        if "no significant" in val_str or "no error" in val_str or "verified - no" in val_str or "verified – no" in val_str:
            return cls.VERIFIED_NO_ERROR
        if "potential anomaly" in val_str or "discrepancy" in val_str:
            return cls.POSSIBLE_DISCREPANCY
        if "verified calculation error" in val_str or "confirmed" in val_str:
            return cls.CONFIRMED_CALCULATION_ERROR
        if "insufficient" in val_str or "tariff" in val_str:
            return cls.NEEDS_TARIFF_VERIFICATION
        return cls.POSSIBLE_DISCREPANCY

# Backward compatibility aliases
FindingCategory.VERIFIED_CALCULATION_ERROR = FindingCategory.CONFIRMED_CALCULATION_ERROR  # type: ignore
FindingCategory.POTENTIAL_ANOMALY = FindingCategory.POSSIBLE_DISCREPANCY  # type: ignore
FindingCategory.NO_SIGNIFICANT_ISSUE_DETECTED = FindingCategory.VERIFIED_NO_ERROR  # type: ignore
FindingCategory.INSUFFICIENT_INFORMATION = FindingCategory.NEEDS_TARIFF_VERIFICATION  # type: ignore



class FindingSeverity(str, Enum):
    HIGH = "High"
    MEDIUM = "Medium"
    LOW = "Low"
    INFO = "Info"


class InvestigationFinding(BaseModel):
    id: str = Field(..., description="Unique finding ID (e.g., F-01)")
    agent_source: str = Field(..., description="Agent that produced this finding (e.g. Calculation Verification Agent)")
    category: FindingCategory = Field(..., description="One of the 4 mandatory evaluation categories")
    severity: FindingSeverity = Field(FindingSeverity.INFO, description="Impact severity")
    title: str = Field(..., description="Short descriptive title of finding")
    description: str = Field(..., description="Detailed explanation of the observation")
    discrepancy_amount: Optional[float] = Field(None, description="Discrepancy in PKR if quantifiable")
    
    # Mathematical proof and verification fields
    original_bill_value: Optional[str] = Field(None, description="Original bill value or charge")
    independently_calculated_value: Optional[str] = Field(None, description="Independently calculated value")
    difference: Optional[str] = Field(None, description="Difference between bill and calculation")
    calculation_steps: Optional[str] = Field(None, description="Formula or calculation steps used")
    bill_evidence: Optional[str] = Field(None, description="Specific bill section or line item evidence")
    tariff_rule: Optional[str] = Field(None, description="Applicable NEPRA tariff rule or regulatory citation")
    recommended_action: Optional[str] = Field(None, description="Recommended action for consumer")
    
    supporting_evidence: List[str] = Field(default_factory=list, description="Formula, readings, or regulatory clauses")
    confidence: float = Field(0.9, description="Confidence score 0.0 - 1.0")


class SlabCalculationDetail(BaseModel):
    slab_range: str = Field(..., description="E.g., '1 - 100 units'")
    units: float = Field(..., description="Units in this slab")
    rate_per_unit: float = Field(..., description="Tariff rate (PKR/unit)")
    cost: float = Field(..., description="Units * rate (PKR)")


class CalculationAuditResult(BaseModel):
    meter_reading_verified: bool = Field(True, description="Whether current - previous reading equals units consumed")
    calculated_units: float = Field(..., description="Current reading minus previous reading * multiplier")
    billed_units: float = Field(..., description="Units billed on document")
    unit_discrepancy: float = Field(0.0, description="Difference between calculated and billed units")
    
    expected_variable_charges: float = Field(..., description="Calculated base energy cost using official tariff")
    billed_variable_charges: float = Field(..., description="Base energy cost on bill")
    variable_charges_discrepancy: float = Field(0.0, description="Difference in variable cost")
    
    expected_taxes: float = Field(..., description="Recalculated taxes")
    billed_taxes: float = Field(..., description="Taxes billed on document")
    taxes_discrepancy: float = Field(0.0, description="Difference in taxes")
    
    expected_total_payable: float = Field(..., description="Expected net payable")
    billed_total_payable: float = Field(..., description="Amount billed on document")
    total_discrepancy: float = Field(0.0, description="Net difference in PKR")
    
    slab_breakdown: List[SlabCalculationDetail] = Field(default_factory=list, description="Itemized slab calculations")
    is_arithmetic_valid: bool = Field(True, description="True if no math discrepancies found")


class TariffAssessmentResult(BaseModel):
    tariff_category: str = Field(..., description="Assigned tariff (e.g. A-1 Residential)")
    is_protected_eligible: bool = Field(..., description="Based on historical units, should consumer be protected?")
    current_status_protected: Optional[bool] = Field(None, description="Current status according to bill")
    slab_jump_detected: bool = Field(False, description="Did units cross into a punitive tariff slab (e.g. 201+ or 301+)?")
    reference_schedule: str = Field(..., description="Source reference (e.g. NEPRA Tariff Schedule SRO)")
    applicable_base_rate_summary: str = Field(..., description="Summary of applicable rates")
    notes: str = Field(..., description="Contextual analysis on tariff categorization")


class ConsumptionAnalysisResult(BaseModel):
    current_units: float = Field(..., description="Units in this bill")
    previous_month_units: Optional[float] = Field(None, description="Units in immediately preceding month")
    mom_percentage_change: Optional[float] = Field(None, description="Month-over-month % change")
    historical_average_units: Optional[float] = Field(None, description="Average consumption over available months")
    historical_min_units: Optional[float] = Field(None, description="Minimum units in history")
    historical_max_units: Optional[float] = Field(None, description="Maximum units in history")
    consumption_surge_detected: bool = Field(False, description="Whether units increased by > 30% without seasonal precedent")
    explanation: str = Field(..., description="Context on weather, seasonality, and appliance usage")


class InvestigationReport(BaseModel):
    report_id: str = Field(..., description="Unique report identifier")
    created_at: datetime = Field(default_factory=datetime.now)
    consumer_name: Optional[str] = Field(None, description="Consumer full name")
    consumer_number: str = Field(..., description="Account or consumer number")
    reference_number: Optional[str] = Field(None, description="Billing reference number")
    meter_number: Optional[str] = Field(None, description="Physical meter serial number")
    sanctioned_load_kw: Optional[float] = Field(None, description="Sanctioned connected load in kW")
    provider: str = Field(..., description="Utility provider (K-Electric, LESCO, IESCO, etc.)")
    billing_month: str = Field(..., description="Billing period / month")
    issue_date: Optional[str] = Field(None, description="Bill issue date")
    due_date: Optional[str] = Field(None, description="Payment due date")
    net_payable_within_due_date: Optional[float] = Field(None, description="Net amount payable within due date")
    late_payment_surcharge: Optional[float] = Field(None, description="Late payment surcharge amount")
    amount_payable_after_due_date: Optional[float] = Field(None, description="Total amount payable after due date")
    
    # Multi-tier Late Payment Breakdown
    late_payment_surcharge_5pct: Optional[float] = Field(None, description="5% LPS during grace period")
    amount_payable_with_5pct_lps: Optional[float] = Field(None, description="Payable during grace period with 5% LPS")
    grace_period_due_date: Optional[str] = Field(None, description="Grace period date range, e.g. 24-Sep-26 to 26-Sep-26")
    late_payment_surcharge_10pct: Optional[float] = Field(None, description="10% LPS after grace period")
    amount_payable_with_10pct_lps: Optional[float] = Field(None, description="Payable after grace period with 10% LPS")
    
    # Core Verdict
    overall_category: FindingCategory = Field(..., description="Dominant classification")
    overall_confidence: float = Field(..., description="Overall confidence (0.0 to 1.0)")
    executive_summary: str = Field(..., description="Clear, plain-language summary for the consumer")
    total_potential_overcharge_pkr: float = Field(0.0, description="Quantified discrepancy if any")
    
    # Sub-Agent Outputs
    calculation_audit: CalculationAuditResult
    tariff_assessment: TariffAssessmentResult
    consumption_analysis: ConsumptionAnalysisResult
    
    # Detailed Findings
    findings: List[InvestigationFinding] = Field(default_factory=list)
    
    # Complete extracted bill data for full audit transparency
    bill_data: Optional[ExtractedBillData] = Field(None, description="Full extracted bill details")
    
    # Actionable Consumer Guidance
    recommended_next_steps: List[str] = Field(default_factory=list, description="Practical steps (NEPRA, DISCO dispute, meter test)")
    nepra_complaint_eligible: bool = Field(False, description="Whether a formal dispute can be lodged with NEPRA")
    limitations_and_disclaimer: str = Field(
        "BijliCheck provides an algorithmic investigation based on available bill data and published NEPRA tariffs. "
        "It does not constitute a legal determination. Always verify meter serials directly with your DISCO."
    )
