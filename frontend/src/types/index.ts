export type FindingCategory =
  | 'Verified – No Calculation Error'
  | 'Possible Discrepancy'
  | 'Confirmed Calculation Error'
  | 'Needs Tariff Verification'
  // Backward compatibility
  | 'Verified Calculation Error'
  | 'Potential Anomaly'
  | 'No Significant Issue Detected'
  | 'Insufficient Information';

export type FindingSeverity = 'High' | 'Medium' | 'Low' | 'Info';

export interface MeterReading {
  meter_number?: string;
  previous_reading?: number;
  current_reading?: number;
  multiplier: number;
  units_consumed: number;
  peak_units?: number;
  off_peak_units?: number;
}

export interface ItemizedCharges {
  cost_of_electricity: number;
  fixed_charges?: number;
  meter_rent: number;
  fuel_price_adjustment: number;
  fc_surcharge: number;
  qta_surcharge: number;
  other_charges: number;
}

export interface TaxesAndDuties {
  electricity_duty: number;
  sales_tax: number;
  income_tax: number;
  tv_fee: number;
  extra_tax: number;
  total_taxes: number;
}

export interface HistoricalMonth {
  month_year: string;
  units: number;
  amount?: number;
}

export interface ExtractedBillData {
  consumer_name?: string;
  consumer_number: string;
  reference_number?: string;
  provider: string;
  tariff_category: string;
  is_protected_consumer?: boolean;
  sanctioned_load_kw?: number;
  billing_month: string;
  issue_date?: string;
  due_date: string;
  reading_date?: string;
  meter_reading: MeterReading;
  charges: ItemizedCharges;
  taxes: TaxesAndDuties;
  current_bill_amount: number;
  arrears: number;
  net_payable_within_due_date: number;
  late_payment_surcharge: number;
  amount_payable_after_due_date: number;
  late_payment_surcharge_5pct?: number;
  amount_payable_with_5pct_lps?: number;
  grace_period_due_date?: string;
  late_payment_surcharge_10pct?: number;
  amount_payable_with_10pct_lps?: number;
  history: HistoricalMonth[];
  raw_ocr_notes?: string;
  extraction_confidence: number;
  uncertain_fields: string[];
}

export interface InvestigationFinding {
  id: string;
  agent_source: string;
  category: FindingCategory;
  severity: FindingSeverity;
  title: string;
  description: string;
  discrepancy_amount?: number;
  original_bill_value?: string;
  independently_calculated_value?: string;
  difference?: string;
  calculation_steps?: string;
  bill_evidence?: string;
  tariff_rule?: string;
  recommended_action?: string;
  supporting_evidence: string[];
  confidence: number;
}

export interface SlabCalculationDetail {
  slab_range: string;
  units: number;
  rate_per_unit: number;
  cost: number;
}

export interface CalculationAuditResult {
  meter_reading_verified: boolean;
  calculated_units: number;
  billed_units: number;
  unit_discrepancy: number;
  expected_variable_charges: number;
  billed_variable_charges: number;
  variable_charges_discrepancy: number;
  expected_taxes: number;
  billed_taxes: number;
  taxes_discrepancy: number;
  expected_total_payable: number;
  billed_total_payable: number;
  total_discrepancy: number;
  slab_breakdown: SlabCalculationDetail[];
  is_arithmetic_valid: boolean;
}

export interface TariffAssessmentResult {
  tariff_category: string;
  is_protected_eligible: boolean;
  current_status_protected?: boolean;
  slab_jump_detected: boolean;
  reference_schedule: string;
  applicable_base_rate_summary: string;
  notes: string;
}

export interface ConsumptionAnalysisResult {
  current_units: number;
  previous_month_units?: number;
  mom_percentage_change?: number;
  historical_average_units?: number;
  historical_min_units?: number;
  historical_max_units?: number;
  consumption_surge_detected: boolean;
  explanation: string;
}

export interface InvestigationReport {
  report_id: string;
  created_at: string;
  consumer_name?: string;
  consumer_number: string;
  reference_number?: string;
  meter_number?: string;
  sanctioned_load_kw?: number;
  provider: string;
  billing_month: string;
  issue_date?: string;
  due_date?: string;
  net_payable_within_due_date?: number;
  late_payment_surcharge?: number;
  amount_payable_after_due_date?: number;
  late_payment_surcharge_5pct?: number;
  amount_payable_with_5pct_lps?: number;
  grace_period_due_date?: string;
  late_payment_surcharge_10pct?: number;
  amount_payable_with_10pct_lps?: number;
  overall_category: FindingCategory;
  overall_confidence: number;
  executive_summary: string;
  total_potential_overcharge_pkr: number;
  calculation_audit: CalculationAuditResult;
  tariff_assessment: TariffAssessmentResult;
  consumption_analysis: ConsumptionAnalysisResult;
  findings: InvestigationFinding[];
  bill_data?: ExtractedBillData;
  recommended_next_steps: string[];
  nepra_complaint_eligible: boolean;
  limitations_and_disclaimer: string;
}

export interface SampleBillMeta {
  id: string;
  title: string;
  provider: string;
  category: string;
  units: number;
  amount_pkr: number;
  description: string;
  expected_verdict: string;
}

export interface BillHistoryItem {
  report_id: string;
  created_at: string;
  consumer_number: string;
  provider: string;
  billing_month: string;
  overall_category: FindingCategory;
  overall_confidence: number;
  total_potential_overcharge_pkr: number;
  executive_summary: string;
}


