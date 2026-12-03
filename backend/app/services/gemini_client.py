"""
Gemini client wrapper using official google-genai SDK
Supports both Google Cloud Vertex AI (via ADC/GCP project) and Google AI Studio API Key.
"""

import os
import logging
from typing import Optional, Any, Dict
from google import genai
from google.genai import types

logger = logging.getLogger("bijlicheck.services.gemini")


class GeminiService:
    def __init__(self):
        self.project_id = os.environ.get("GOOGLE_CLOUD_PROJECT") or "bijlicheck-ai"
        self.location = os.environ.get("GOOGLE_CLOUD_LOCATION", "us-central1")
        self.api_key = os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY")
        self.client: Optional[genai.Client] = None
        self.mode: str = "none"
        self.preferred_model: str = "gemini-2.5-flash"
        
        self._initialize_client()

    def _initialize_client(self):
        # 1. Prefer API Key if present
        if self.api_key:
            try:
                self.client = genai.Client(api_key=self.api_key)
                self.mode = "api_key"
                logger.info("GeminiService initialized in API_KEY mode")
                return
            except Exception as e:
                logger.warning("Failed to initialize API_KEY mode: %s", e)

        # 2. Try Vertex AI with project and location
        try:
            self.client = genai.Client(vertexai=True, project=self.project_id, location=self.location)
            self.mode = "vertex_ai"
            logger.info("GeminiService initialized in VERTEX_AI mode (project: %s, loc: %s)", self.project_id, self.location)
        except Exception as e:
            logger.warning("Failed to initialize VERTEX_AI mode: %s", e)
            self.client = None
            self.mode = "none"

    def is_configured(self) -> bool:
        return self.client is not None

    def get_status(self) -> Dict[str, Any]:
        return {
            "configured": self.is_configured(),
            "mode": self.mode,
            "project_id": self.project_id if self.mode == "vertex_ai" else None,
            "location": self.location if self.mode == "vertex_ai" else None,
            "model": self.preferred_model
        }

    def generate_content(
        self,
        contents: Any,
        system_instruction: Optional[str] = None,
        model: Optional[str] = None,
        response_schema: Optional[Any] = None
    ) -> Optional[str]:
        if not self.client:
            logger.error("Gemini client not initialized")
            return None

        target_model = model or self.preferred_model
        config = types.GenerateContentConfig()
        if system_instruction:
            config.system_instruction = system_instruction
        if response_schema:
            config.response_mime_type = "application/json"
            config.response_schema = response_schema

        try:
            response = self.client.models.generate_content(
                model=target_model,
                contents=contents,
                config=config
            )
            return response.text
        except Exception as e:
            logger.error("Gemini generate_content failed on model %s: %s", target_model, e)
            # Try fallback model if gemini-2.5-flash fails
            if target_model != "gemini-2.0-flash":
                try:
                    logger.info("Retrying with fallback model gemini-2.0-flash...")
                    response = self.client.models.generate_content(
                        model="gemini-2.0-flash",
                        contents=contents,
                        config=config
                    )
                    return response.text
                except Exception as e2:
                    logger.error("Fallback to gemini-2.0-flash failed: %s", e2)
            raise e


# Global singleton instance
gemini_service = GeminiService()
