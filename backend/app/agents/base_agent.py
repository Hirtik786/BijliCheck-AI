"""
Base Agent Interface for BijliCheck Multi-Agent System
"""

import abc
import logging
from typing import Dict, Any, List

logger = logging.getLogger("bijlicheck.agents.base")


class BaseAgent(abc.ABC):
    def __init__(self, name: str, role: str):
        self.name = name
        self.role = role
        self.logger = logging.getLogger(f"bijlicheck.agents.{name.lower().replace(' ', '_')}")

    @abc.abstractmethod
    def execute(self, inputs: Dict[str, Any]) -> Dict[str, Any]:
        """
        Executes the agent's specialized task with concrete tool calls.
        Returns a dictionary containing structured results and findings.
        """
        pass
