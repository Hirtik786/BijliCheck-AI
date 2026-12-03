"""
Agent 5: Investigation Coordinator
Orchestrates the entire multi-agent workflow, reconciles findings, detects anomalies,
and produces the official InvestigationReport.
"""

from typing import Dict, Any, Optional, Callable, List
from .base_agent import BaseAgent
from .extraction_agent import ExtractionAgent
from .calculation_agent import CalculationAgent
from .tariff_agent import TariffAgent
from .consumption_agent import ConsumptionAgent
from ..tools.anomaly_detector import identify_unusual_charges
from ..tools.report_generator import generate_investigation_report
from ..models.bill_schema import ExtractedBillData
from ..models.investigation_schema import InvestigationReport, InvestigationFinding


class InvestigationCoordinator(BaseAgent):
    def __init__(self):
        super().__init__(
            name="Investigation Coordinator",
            role="Multi-agent orchestration, conflict resolution, and final report synthesis"
        )
        self.extraction_agent = ExtractionAgent()
        self.calculation_agent = CalculationAgent()
        self.tariff_agent = TariffAgent()
        self.consumption_agent = ConsumptionAgent()

    def execute(self, inputs: Dict[str, Any]) -> Dict[str, Any]:
        """
        Direct execution if inputs contains pre-extracted bill or raw bytes.
        """
        bill_data: Optional[ExtractedBillData] = inputs.get("bill_data")
        prev_bill: Optional[ExtractedBillData] = inputs.get("previous_bill_data")
        
        if not bill_data and "file_bytes" in inputs:
            extract_res = self.extraction_agent.execute({
                "file_bytes": inputs["file_bytes"],
                "filename": inputs.get("filename", "bill.png")
            })
            bill_data = extract_res["bill_data"]

        report = self.investigate_bill(bill_data, prev_bill)
        return {
            "agent": self.name,
            "status": "success",
            "report": report
        }

    def investigate_bill(
        self,
        bill_data: ExtractedBillData,
        previous_bill_data: Optional[ExtractedBillData] = None,
        progress_callback: Optional[Callable[[str, int], None]] = None
    ) -> InvestigationReport:
        """
        Runs the full 6-stage investigation pipeline with live status updates.
        """
        def update_stage(stage_name: str, percent: int):
            self.logger.info("[Investigation Stage %d%%] %s", percent, stage_name)
            if progress_callback:
                progress_callback(stage_name, percent)

        # Stage 1: Reading bill
        update_stage("Reading bill", 15)

        # Stage 2: Extracting information
        update_stage("Extracting information", 30)

        # Stage 3: Verifying calculations
        update_stage("Verifying calculations", 45)
        calc_res = self.calculation_agent.execute({"bill_data": bill_data})
        calc_audit = calc_res["audit_result"]
        calc_findings = calc_res["findings"]

        # Stage 4: Checking tariff information
        update_stage("Checking tariff information", 65)
        tariff_res = self.tariff_agent.execute({"bill_data": bill_data})
        tariff_assessment = tariff_res["tariff_assessment"]
        tariff_findings = tariff_res["findings"]

        # Stage 5: Analyzing consumption
        update_stage("Analyzing consumption", 80)
        consumption_res = self.consumption_agent.execute({
            "bill_data": bill_data,
            "previous_bill_data": previous_bill_data
        })
        consumption_analysis = consumption_res["consumption_analysis"]
        consumption_findings = consumption_res["findings"]

        # Anomaly Detection & Conflict Resolution
        anomaly_findings = identify_unusual_charges(bill_data)

        # Merge and deduplicate all findings
        all_findings: List[InvestigationFinding] = []
        all_findings.extend(calc_findings)
        all_findings.extend(tariff_findings)
        all_findings.extend(consumption_findings)
        all_findings.extend(anomaly_findings)

        # Stage 6: Preparing report
        update_stage("Preparing report", 95)
        report = generate_investigation_report(
            bill=bill_data,
            calculation_audit=calc_audit,
            tariff_assessment=tariff_assessment,
            consumption_analysis=consumption_analysis,
            all_findings=all_findings
        )

        update_stage("Investigation completed", 100)
        return report


# Global coordinator instance
investigation_coordinator = InvestigationCoordinator()
