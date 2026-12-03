"""
Agent 2: Calculation Verification Agent
Specializes in deterministic arithmetic verification of units, charges, taxes, and net totals.
"""

from typing import Dict, Any
from .base_agent import BaseAgent
from ..tools.calculation_verifier import verify_bill_calculations
from ..models.bill_schema import ExtractedBillData


class CalculationAgent(BaseAgent):
    def __init__(self):
        super().__init__(
            name="Calculation Verification Agent",
            role="Mathematical verification of meter reading arithmetic and billing itemizations"
        )

    def execute(self, inputs: Dict[str, Any]) -> Dict[str, Any]:
        """
        Inputs:
            bill_data: ExtractedBillData (required)
        Returns:
            audit_result: CalculationAuditResult
            findings: List[InvestigationFinding]
        """
        bill_data: ExtractedBillData = inputs.get("bill_data")
        if not bill_data:
            raise ValueError("CalculationAgent requires bill_data input")

        self.logger.info("Verifying arithmetic calculations for consumer %s", bill_data.consumer_number)
        result = verify_bill_calculations(bill_data)
        
        return {
            "agent": self.name,
            "status": "success",
            "audit_result": result["audit_result"],
            "findings": result["findings"]
        }
