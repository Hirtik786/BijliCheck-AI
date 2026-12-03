"""
Agent 4: Consumption Analysis Agent
Specializes in consumption trend modeling, surge detection, and historical bill comparisons.
"""

from typing import Dict, Any, Optional
from .base_agent import BaseAgent
from ..tools.consumption_analyzer import analyze_consumption, compare_previous_bills
from ..models.bill_schema import ExtractedBillData


class ConsumptionAgent(BaseAgent):
    def __init__(self):
        super().__init__(
            name="Consumption Analysis Agent",
            role="Trend analysis, surge detection, and multi-bill comparative audit"
        )

    def execute(self, inputs: Dict[str, Any]) -> Dict[str, Any]:
        """
        Inputs:
            bill_data: ExtractedBillData (required)
            previous_bill_data: Optional[ExtractedBillData]
        Returns:
            consumption_analysis: ConsumptionAnalysisResult
            findings: List[InvestigationFinding]
            comparison: Optional[Dict[str, Any]]
        """
        bill_data: ExtractedBillData = inputs.get("bill_data")
        prev_bill: Optional[ExtractedBillData] = inputs.get("previous_bill_data")

        if not bill_data:
            raise ValueError("ConsumptionAgent requires bill_data input")

        self.logger.info("Analyzing consumption trends for consumer %s", bill_data.consumer_number)
        analysis_res = analyze_consumption(bill_data)

        comparison_res = None
        if prev_bill:
            self.logger.info("Performing pairwise comparison with previous bill (%s)", prev_bill.billing_month)
            comparison_res = compare_previous_bills(bill_data, prev_bill)

        return {
            "agent": self.name,
            "status": "success",
            "consumption_analysis": analysis_res["consumption_analysis"],
            "findings": analysis_res["findings"],
            "previous_bill_comparison": comparison_res
        }
