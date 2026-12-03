"""
Agent 3: Tariff Investigation Agent
Specializes in verifying tariff category, protected/unprotected eligibility, and NEPRA schedule citations.
"""

from typing import Dict, Any
from .base_agent import BaseAgent
from ..tools.tariff_checker import check_tariff_information
from ..models.bill_schema import ExtractedBillData


class TariffAgent(BaseAgent):
    def __init__(self):
        super().__init__(
            name="Tariff Investigation Agent",
            role="Tariff compliance, slab boundary validation, and regulatory citation"
        )

    def execute(self, inputs: Dict[str, Any]) -> Dict[str, Any]:
        """
        Inputs:
            bill_data: ExtractedBillData (required)
        Returns:
            tariff_assessment: TariffAssessmentResult
            findings: List[InvestigationFinding]
        """
        bill_data: ExtractedBillData = inputs.get("bill_data")
        if not bill_data:
            raise ValueError("TariffAgent requires bill_data input")

        self.logger.info("Investigating tariff classification for consumer %s", bill_data.consumer_number)
        result = check_tariff_information(bill_data)
        
        return {
            "agent": self.name,
            "status": "success",
            "tariff_assessment": result["tariff_assessment"],
            "findings": result["findings"]
        }
