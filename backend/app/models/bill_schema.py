"""
Pydantic models for electricity bill data (K-Electric, LESCO, IESCO, etc.)
"""

from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field


class MeterReading(BaseModel):
    meter_number: Optional[str] = Field(None, description="Physical meter serial number")
    previous_reading: Optional[float] = Field(None, description="Previous meter reading (kWh)")
    current_reading: Optional[float] = Field(None, description="Current meter reading (kWh)")
    multiplier: float = Field(1.0, description="Meter multiplying factor (usually 1.0)")
    units_consumed: float = Field(..., description="Calculated or billed units (kWh)")
    peak_units: Optional[float] = Field(None, description="Time of Use (TOU) Peak units")
    off_peak_units: Optional[float] = Field(None, description="Time of Use (TOU) Off-Peak units")


class ItemizedCharges(BaseModel):
    cost_of_electricity: float = Field(0.0, description="Base energy charges (variable charges)")
    fixed_charges: float = Field(0.0, description="Fixed charges based on sanctioned load")
    meter_rent: float = Field(0.0, description="Monthly meter rent / service charge")
    fuel_price_adjustment: float = Field(0.0, description="FPA (Fuel Price Adjustment)")
    fc_surcharge: float = Field(0.0, description="Financing Cost Surcharge (FC Surcharge)")
    qta_surcharge: float = Field(0.0, description="Quarterly Tariff Adjustment (QTA)")
    other_charges: float = Field(0.0, description="Any other specific electricity charges")


class TaxesAndDuties(BaseModel):
    electricity_duty: float = Field(0.0, description="Electricity Duty (ED) - typically 1.5% or fixed")
    sales_tax: float = Field(0.0, description="General Sales Tax (GST) - 18%")
    income_tax: float = Field(0.0, description="Advance / Income Tax (e.g. for non-filers or > threshold)")
    tv_fee: float = Field(35.0, description="PTV / TV License Fee (typically Rs. 35)")
    extra_tax: float = Field(0.0, description="Extra Tax or further tax")
    total_taxes: float = Field(0.0, description="Sum of all taxes and duties")


class HistoricalMonth(BaseModel):
    month_year: str = Field(..., description="E.g., 'Jan 26', 'Dec 25'")
    units: float = Field(..., description="Units billed in that month")
    amount: Optional[float] = Field(None, description="Amount billed in that month")


class ExtractedBillData(BaseModel):
    # Consumer & Account Details
    consumer_name: Optional[str] = Field(None, description="Name on bill")
    consumer_number: str = Field(..., description="Account number or 13-digit consumer ID")
    reference_number: Optional[str] = Field(None, description="Bill reference number")
    provider: str = Field("K-Electric", description="Distribution Company (e.g. K-Electric, LESCO, IESCO)")
    tariff_category: str = Field("A-1 Residential", description="Tariff code (e.g., A-1 Residential, B-1 Industrial)")
    is_protected_consumer: Optional[bool] = Field(None, description="Whether customer is classified as Protected (<=200 units for 6 consecutive months)")
    sanctioned_load_kw: Optional[float] = Field(None, description="Sanctioned load in kW")
    
    # Dates
    billing_month: str = Field(..., description="E.g., 'October 2026' or '10/26'")
    issue_date: Optional[str] = Field(None, description="Bill issue date")
    due_date: str = Field(..., description="Payment due date")
    reading_date: Optional[str] = Field(None, description="Date meter was read")
    
    # Meter and Units
    meter_reading: MeterReading
    
    # Charges Breakdown
    charges: ItemizedCharges
    taxes: TaxesAndDuties
    
    # Net Totals
    current_bill_amount: float = Field(..., description="Total charges for this month")
    arrears: float = Field(0.0, description="Previous unpaid balance / arrears")
    net_payable_within_due_date: float = Field(..., description="Total amount payable by due date")
    late_payment_surcharge: float = Field(0.0, description="Late payment surcharge (LPS)")
    amount_payable_after_due_date: float = Field(..., description="Total payable after due date")
    
    # Multi-tier Late Payment Surcharge Breakdown
    late_payment_surcharge_5pct: Optional[float] = Field(None, description="5% LPS during grace period")
    amount_payable_with_5pct_lps: Optional[float] = Field(None, description="Payable during grace period with 5% LPS")
    grace_period_due_date: Optional[str] = Field(None, description="Grace period date range, e.g. 24-Sep-26 to 26-Sep-26")
    late_payment_surcharge_10pct: Optional[float] = Field(None, description="10% LPS after grace period")
    amount_payable_with_10pct_lps: Optional[float] = Field(None, description="Payable after grace period with 10% LPS")
    
    # History & Metadata
    history: List[HistoricalMonth] = Field(default_factory=list, description="Historical consumption table")
    raw_ocr_notes: Optional[str] = Field(None, description="Any unparsed or unclear text")
    extraction_confidence: float = Field(0.95, description="Confidence score 0.0 - 1.0")
    uncertain_fields: List[str] = Field(default_factory=list, description="List of fields where OCR was ambiguous")
