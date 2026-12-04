"""
API endpoints for BijliCheck
"""

import uuid
import logging
from typing import Optional, List
from fastapi import APIRouter, UploadFile, File, Form, HTTPException, status
from pydantic import BaseModel

from ..models.bill_schema import ExtractedBillData
from ..models.investigation_schema import InvestigationReport
from ..agents.coordinator_agent import investigation_coordinator
from ..agents.extraction_agent import ExtractionAgent
from ..services.storage_service import storage_service
from ..services.gemini_client import gemini_service

logger = logging.getLogger("bijlicheck.api.routes")
router = APIRouter()
extraction_agent = ExtractionAgent()


class HealthResponse(BaseModel):
    status: str
    version: str
    gemini_status: dict
    storage_type: str


class UploadBillResponse(BaseModel):
    bill_id: str
    filename: str
    size_bytes: int
    message: str


class InvestigateRequest(BaseModel):
    bill_data: ExtractedBillData
    previous_bill_data: Optional[ExtractedBillData] = None


@router.get("/health", response_model=HealthResponse)
async def health_check():
    """Returns application health and Gemini connection status."""
    return HealthResponse(
        status="healthy",
        version="1.0.0",
        gemini_status=gemini_service.get_status(),
        storage_type="Firestore (with local persistence)" if storage_service.firestore_client else "Local Persistent JSON"
    )


@router.post("/upload-bill", response_model=UploadBillResponse)
async def upload_bill(file: UploadFile = File(...)):
    """
    Validates and stores uploaded bill file.
    Accepts PDF, PNG, JPG, JPEG files up to 15MB.
    """
    valid_extensions = (".pdf", ".png", ".jpg", ".jpeg")
    if not file.filename.lower().endswith(valid_extensions):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported file format. Supported: {', '.join(valid_extensions)}"
        )

    content = await file.read()
    if len(content) > 15 * 1024 * 1024:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File size exceeds maximum permitted limit (15 MB)."
        )

    bill_id = f"BILL-{uuid.uuid4().hex[:8].upper()}"
    storage_service.save_bill(
        bill_id=bill_id,
        bill_data={},
        file_meta={"filename": file.filename, "size": len(content), "content_type": file.content_type}
    )

    return UploadBillResponse(
        bill_id=bill_id,
        filename=file.filename,
        size_bytes=len(content),
        message="Bill file uploaded successfully and queued for extraction."
    )


@router.post("/extract-bill", response_model=ExtractedBillData)
async def extract_bill(file: UploadFile = File(...)):
    """
    Directly extracts structured data from uploaded bill using Agent 1 (Bill Extraction Agent).
    """
    content = await file.read()
    if not content:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Uploaded file is empty.")

    try:
        result = extraction_agent.execute({
            "file_bytes": content,
            "filename": file.filename
        })
        extracted: ExtractedBillData = result["bill_data"]
        return extracted
    except Exception as e:
        logger.error("Extraction error: %s", e)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Extraction failed: {str(e)}"
        )


@router.post("/investigate", response_model=InvestigationReport)
async def run_investigation(req: InvestigateRequest):
    """
    Orchestrates the 5 specialized agents to investigate the electricity bill.
    Produces a complete, structured InvestigationReport.
    """
    try:
        report = investigation_coordinator.investigate_bill(
            bill_data=req.bill_data,
            previous_bill_data=req.previous_bill_data
        )
        # Save to storage
        storage_service.save_report(report.report_id, report.model_dump())
        return report
    except Exception as e:
        logger.error("Investigation error: %s", e)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Investigation failed: {str(e)}"
        )


@router.get("/report/{report_id}", response_model=InvestigationReport)
async def get_report(report_id: str):
    """Retrieves an existing investigation report by its ID."""
    report_dict = storage_service.get_report(report_id)
    if not report_dict:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Investigation report '{report_id}' not found."
        )
    return InvestigationReport(**report_dict)


@router.get("/bill-history")
async def get_bill_history(limit: int = 20):
    """Returns list of past investigated bills and summaries."""
    return storage_service.list_history(limit=limit)


@router.get("/sample-bills")
async def get_sample_bills():
    """
    Returns pre-configured sample bills for instantaneous testing:
    1. Normal Protected Bill (No issues)
    2. Calculation Error Bill (Verified Arithmetic Discrepancy)
    3. Slab Jump Anomaly Bill (Crossing 200 units threshold penalty)
    """
    return [
        {
            "id": "sample-normal",
            "title": "Normal Domestic Bill (Protected)",
            "provider": "K-Electric",
            "category": "A-1 Residential",
            "units": 145,
            "amount_pkr": 2140,
            "description": "Standard domestic consumer within protected 200-unit slab. Clean calculations and no anomalies.",
            "expected_verdict": "Verified – No Calculation Error"
        },
        {
            "id": "sample-calc-error",
            "title": "Meter Dial & Sum Error Bill",
            "provider": "K-Electric",
            "category": "A-1 Residential",
            "units": 380,
            "amount_pkr": 17500,
            "description": "Real arithmetic discrepancy: 350 actual units vs 380 billed, plus Rs. 1,465 addition mismatch.",
            "expected_verdict": "Confirmed Calculation Error"
        },
        {
            "id": "sample-slab-jump",
            "title": "Tariff Cliff / 205 Units Slab Jump",
            "provider": "K-Electric",
            "category": "A-1 Residential",
            "units": 205,
            "amount_pkr": 7030,
            "description": "Consumer crossed 200-unit protected boundary by only 5 units, triggering unprotected rates and 18% GST.",
            "expected_verdict": "Possible Discrepancy"
        }
    ]


@router.post("/sample-bills/load/{sample_id}", response_model=ExtractedBillData)
async def load_sample_bill(sample_id: str):
    """Loads a pre-parsed sample bill directly into the workflow."""
    from ..tools.bill_extractor import _fallback_bill_parser
    
    filename_map = {
        "sample-normal": "sample_normal.png",
        "sample-calc-error": "sample_calc_error.png",
        "sample-slab-jump": "sample_slab_jump.png"
    }
    
    fname = filename_map.get(sample_id, "sample_normal.png")
    bill_data = _fallback_bill_parser(b"", fname)
    return bill_data


