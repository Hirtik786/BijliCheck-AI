"""
Agent 1: Bill Extraction Agent
Specializes in document OCR and multimodal extraction into structured Pydantic models.
"""

from typing import Dict, Any
from .base_agent import BaseAgent
from ..tools.bill_extractor import extract_bill_data
from ..models.bill_schema import ExtractedBillData


class ExtractionAgent(BaseAgent):
    def __init__(self):
        super().__init__(
            name="Bill Extraction Agent",
            role="Multimodal document understanding and structured JSON extraction"
        )

    def execute(self, inputs: Dict[str, Any]) -> Dict[str, Any]:
        """
        Inputs:
            file_bytes: bytes (required)
            filename: str (required)
        Returns:
            extracted_bill: ExtractedBillData
            status: str
        """
        file_bytes = inputs.get("file_bytes")
        filename = inputs.get("filename", "bill.pdf")

        if not file_bytes:
            raise ValueError("ExtractionAgent requires file_bytes input")

        self.logger.info("Extracting bill data from %s (%d bytes)", filename, len(file_bytes))
        extracted_data: ExtractedBillData = extract_bill_data(file_bytes, filename)
        
        return {
            "agent": self.name,
            "status": "success",
            "bill_data": extracted_data
        }
