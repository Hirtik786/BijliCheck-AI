"""
Storage Service for BijliCheck
Persists bills, investigations, and reports with Firestore and local JSON fallback.
"""

import os
import json
import logging
from pathlib import Path
from typing import Dict, Any, List, Optional
from datetime import datetime

logger = logging.getLogger("bijlicheck.services.storage")


class StorageService:
    def __init__(self, local_dir: Optional[Path] = None):
        self.local_dir = local_dir or (Path(__file__).parent.parent.parent / "storage_data")
        self.local_dir.mkdir(parents=True, exist_ok=True)
        
        self.bills_file = self.local_dir / "bills.json"
        self.reports_file = self.local_dir / "reports.json"
        
        self._init_local_files()
        self.firestore_client = None
        self._init_firestore()

    def _init_local_files(self):
        if not self.bills_file.exists():
            with open(self.bills_file, "w", encoding="utf-8") as f:
                json.dump({}, f)
        if not self.reports_file.exists():
            with open(self.reports_file, "w", encoding="utf-8") as f:
                json.dump({}, f)

    def _init_firestore(self):
        try:
            from google.cloud import firestore
            project_id = os.environ.get("GOOGLE_CLOUD_PROJECT") or "bijlicheck-ai"
            self.firestore_client = firestore.Client(project=project_id)
            logger.info("Firestore client initialized for project %s", project_id)
        except Exception as e:
            logger.warning("Firestore initialization skipped: %s. Using persistent local storage.", e)
            self.firestore_client = None

    def save_bill(self, bill_id: str, bill_data: Dict[str, Any], file_meta: Optional[Dict[str, Any]] = None) -> str:
        record = {
            "bill_id": bill_id,
            "created_at": datetime.now().isoformat(),
            "bill_data": bill_data,
            "file_meta": file_meta or {}
        }

        # Save to local
        with open(self.bills_file, "r+", encoding="utf-8") as f:
            data = json.load(f)
            data[bill_id] = record
            f.seek(0)
            json.dump(data, f, indent=2)
            f.truncate()

        # Save to Firestore if available
        if self.firestore_client:
            try:
                self.firestore_client.collection("bills").document(bill_id).set(record)
            except Exception as e:
                logger.warning("Failed to write bill to Firestore: %s", e)

        return bill_id

    def get_bill(self, bill_id: str) -> Optional[Dict[str, Any]]:
        if self.firestore_client:
            try:
                doc = self.firestore_client.collection("bills").document(bill_id).get()
                if doc.exists:
                    return doc.to_dict()
            except Exception as e:
                logger.warning("Firestore read failed: %s", e)

        with open(self.bills_file, "r", encoding="utf-8") as f:
            data = json.load(f)
            return data.get(bill_id)

    def save_report(self, report_id: str, report_data: Dict[str, Any]) -> str:
        record = {
            "report_id": report_id,
            "saved_at": datetime.now().isoformat(),
            "report": report_data
        }

        with open(self.reports_file, "r+", encoding="utf-8") as f:
            data = json.load(f)
            data[report_id] = record
            f.seek(0)
            json.dump(data, f, indent=2, default=str)
            f.truncate()

        if self.firestore_client:
            try:
                self.firestore_client.collection("investigations").document(report_id).set(record)
            except Exception as e:
                logger.warning("Failed to write report to Firestore: %s", e)

        return report_id

    def get_report(self, report_id: str) -> Optional[Dict[str, Any]]:
        if self.firestore_client:
            try:
                doc = self.firestore_client.collection("investigations").document(report_id).get()
                if doc.exists:
                    return doc.to_dict().get("report")
            except Exception as e:
                logger.warning("Firestore read report failed: %s", e)

        with open(self.reports_file, "r", encoding="utf-8") as f:
            data = json.load(f)
            record = data.get(report_id)
            return record.get("report") if record else None

    def list_history(self, limit: int = 20) -> List[Dict[str, Any]]:
        history = []
        with open(self.reports_file, "r", encoding="utf-8") as f:
            data = json.load(f)
            for r_id, item in data.items():
                rep = item.get("report", {})
                history.append({
                    "report_id": r_id,
                    "created_at": item.get("saved_at"),
                    "consumer_number": rep.get("consumer_number"),
                    "provider": rep.get("provider"),
                    "billing_month": rep.get("billing_month"),
                    "overall_category": rep.get("overall_category"),
                    "overall_confidence": rep.get("overall_confidence"),
                    "total_potential_overcharge_pkr": rep.get("total_potential_overcharge_pkr", 0.0),
                    "executive_summary": rep.get("executive_summary")
                })
        # Sort newest first
        history.sort(key=lambda x: x.get("created_at") or "", reverse=True)
        return history[:limit]


# Global singleton instance
storage_service = StorageService()
