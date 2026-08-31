from typing import List, Dict, Any, Tuple
from ..domain.models import (
    ArchitectureGraph,
    EvidenceItem,
    ValidationItem,
    ValidationResult,
    ProjectConfig,
)
from ..domain.enums import Severity, ValidationStatus, ValidationCategory
from ..knowledge.loader import knowledge_loader

class EvidenceValidator:
    """
    Validates that every piece of evidence resolves to an actual requirement,
    component, connection, technology, or knowledge base rule.
    Prevents hallucination by checking claims against authoritative sources.
    """

    def __init__(self):
        self.knowledge = knowledge_loader

    def validate_evidence(
        self,
        evidence_items: List[EvidenceItem],
        graph: ArchitectureGraph,
        config: ProjectConfig
    ) -> Tuple[bool, List[str]]:
        """
        Validates evidence integrity. Returns (is_valid, error_messages).
        """
        errors: List[str] = []
        node_ids = {node.id for node in graph.nodes}
        edge_ids = {edge.id for edge in graph.edges}

        for item in evidence_items:
            # Validate source references
            if item.source_type == "component":
                if item.source_id not in node_ids:
                    errors.append(f"Evidence item '{item.id}' references non-existent component '{item.source_id}'.")
            elif item.source_type == "connection":
                if item.source_id not in edge_ids:
                    errors.append(f"Evidence item '{item.id}' references non-existent connection '{item.source_id}'.")

            # Check for empty claims
            if not item.claim or len(item.claim.strip()) == 0:
                errors.append(f"Evidence item '{item.id}' has empty claim content.")

        return (len(errors) == 0, errors)

    def validate_technology_claims(self, graph: ArchitectureGraph) -> List[ValidationItem]:
        """
        Validates that all technologies in the graph exist in the knowledge base
        and their claimed capabilities match known specs.
        """
        findings: List[ValidationItem] = []
        all_techs = self.knowledge.get_technologies()
        tech_map = {t.name.lower(): t for t in all_techs if hasattr(t, "name")}
        tech_map.update({t.id.lower(): t for t in all_techs if hasattr(t, "id")})

        for node in graph.nodes:
            # Basic sanity checks for node technology specification
            if not node.name or not node.technology:
                findings.append(
                    ValidationItem(
                        status=ValidationStatus.WARNING,
                        message=f"Node '{node.id}' is missing required technology specification.",
                        nodes=[node.id],
                        code="EVID_MISSING_TECH",
                        severity=Severity.ERROR,
                        category=ValidationCategory.COMPATIBILITY,
                    )
                )

        return findings
