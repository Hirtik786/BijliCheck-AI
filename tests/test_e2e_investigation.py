"""
BijliCheck — End-to-End Multi-Agent Investigation Integration Tests
Verifies the full pipeline:
- Bill Extraction Agent
- Calculation Verification Agent
- Tariff Investigation Agent
- Consumption Analysis Agent
- Coordinator Agent & Finding Categorization
- FastAPI Endpoints (/health, /sample-bills, /upload-bill, /extract-bill, /investigate, /report/{id}, /bill-history)
"""

import os
import pytest
from fastapi.testclient import TestClient

from backend.app.main import app
from backend.app.agents.coordinator_agent import InvestigationCoordinator
from backend.app.models.investigation_schema import FindingCategory

client = TestClient(app)

SAMPLE_DIR = os.path.join(os.path.dirname(__file__), "..", "backend", "sample_bills")


class TestMultiAgentPipeline:
    """Tests each specialized agent and coordinator orchestration directly."""

    def test_sample_normal_bill_no_significant_issue(self):
        """A normal bill under 200 units with correct math should result in NO SIGNIFICANT ISSUE DETECTED."""
        file_path = os.path.join(SAMPLE_DIR, "sample_normal.png")
        assert os.path.exists(file_path), f"File {file_path} does not exist"

        with open(file_path, "rb") as f:
            file_bytes = f.read()

        coordinator = InvestigationCoordinator()
        result = coordinator.execute({
            "file_bytes": file_bytes,
            "filename": "sample_normal.png"
        })
        report = result["report"]

        assert report is not None
        assert report.report_id.startswith("REP-")
        assert report.consumer_number == "0400055443322"
        assert report.overall_category == FindingCategory.NO_SIGNIFICANT_ISSUE_DETECTED
        assert report.tariff_assessment.current_status_protected is True
        assert report.calculation_audit.is_arithmetic_valid is True
        assert report.total_potential_overcharge_pkr == 0.0

    def test_sample_calc_error_verified_error(self):
        """A bill with meter math discrepancies and charge subtotal errors should be VERIFIED CALCULATION ERROR."""
        file_path = os.path.join(SAMPLE_DIR, "sample_calc_error.png")
        assert os.path.exists(file_path), f"File {file_path} does not exist"

        with open(file_path, "rb") as f:
            file_bytes = f.read()

        coordinator = InvestigationCoordinator()
        result = coordinator.execute({
            "file_bytes": file_bytes,
            "filename": "sample_calc_error.png"
        })
        report = result["report"]

        assert report is not None
        assert report.overall_category == FindingCategory.VERIFIED_CALCULATION_ERROR
        assert report.calculation_audit.is_arithmetic_valid is False
        # Overcharge should capture the discrepancy
        assert report.total_potential_overcharge_pkr > 0.0
        # Check findings contain arithmetic error
        arithmetic_findings = [f for f in report.findings if f.category == FindingCategory.VERIFIED_CALCULATION_ERROR]
        assert len(arithmetic_findings) >= 1
        assert report.nepra_complaint_eligible is True

    def test_sample_slab_jump_potential_anomaly(self):
        """A bill that jumps from protected <200 units to 205 units should trigger POTENTIAL ANOMALY and slab jump flag."""
        file_path = os.path.join(SAMPLE_DIR, "sample_slab_jump.png")
        assert os.path.exists(file_path), f"File {file_path} does not exist"

        with open(file_path, "rb") as f:
            file_bytes = f.read()

        coordinator = InvestigationCoordinator()
        result = coordinator.execute({
            "file_bytes": file_bytes,
            "filename": "sample_slab_jump.png"
        })
        report = result["report"]

        assert report is not None
        assert report.overall_category == FindingCategory.POTENTIAL_ANOMALY
        assert report.tariff_assessment.current_status_protected is False
        assert report.tariff_assessment.slab_jump_detected is True
        # Check that findings contain the slab jump warning
        slab_findings = [f for f in report.findings if f.id == "TARIFF-SLAB-JUMP"]
        assert len(slab_findings) == 1


class TestFastAPIEndpoints:
    """Tests the full REST API endpoints."""

    def test_health_check(self):
        response = client.get("/health")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "healthy"
        assert "1.0.0" in data["version"]

    def test_sample_bills_endpoint(self):
        response = client.get("/sample-bills")
        assert response.status_code == 200
        data = response.json()
        assert len(data) >= 3
        ids = [item["id"] for item in data]
        assert "sample-normal" in ids
        assert "sample-calc-error" in ids
        assert "sample-slab-jump" in ids

    def test_upload_and_investigate_flow(self):
        file_path = os.path.join(SAMPLE_DIR, "sample_calc_error.png")
        with open(file_path, "rb") as f:
            # 1. Test extraction endpoint
            extract_res = client.post("/extract-bill", files={"file": ("sample_calc_error.png", f, "image/png")})
        
        assert extract_res.status_code == 200
        extracted_data = extract_res.json()
        assert extracted_data["consumer_number"] == "0400012345678"

        # 2. Test investigation endpoint
        inv_res = client.post("/investigate", json={"bill_data": extracted_data})
        assert inv_res.status_code == 200
        report = inv_res.json()
        assert report["overall_category"] in ("Confirmed Calculation Error", "Verified Calculation Error")
        assert report["total_potential_overcharge_pkr"] > 0
        report_id = report["report_id"]

        # 3. Fetch report by ID
        get_res = client.get(f"/report/{report_id}")
        assert get_res.status_code == 200
        fetched_report = get_res.json()
        assert fetched_report["report_id"] == report_id

        # 4. Verify it appears in bill history
        hist_res = client.get("/bill-history")
        assert hist_res.status_code == 200
        history = hist_res.json()
        assert any(item["report_id"] == report_id for item in history)
