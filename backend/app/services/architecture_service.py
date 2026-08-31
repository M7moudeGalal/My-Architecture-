import uuid
from typing import Dict, Any, Optional
from ..domain.models import (
    ProjectConfig,
    ArchitectureResult,
    RegenerateResult,
    ValidationResult,
    ArchitectureDiff,
    ArchitectureGraph,
)
from ..engine.requirement_engine import RequirementEngine
from ..engine.architecture_engine import ArchitectureEngine
from ..engine.validation_engine import ValidationEngine
from ..engine.scoring_engine import ScoringEngine
from ..engine.assessment_engine import AssessmentEngine
from ..engine.decision_engine import DecisionEngine
from ..engine.tradeoff_engine import TradeoffEngine
from ..engine.diff_engine import DiffEngine
from ..utils.mermaid import generate_mermaid_diagram
from ..utils.graph import repair_graph

class ArchitectureService:
    def __init__(self):
        self.requirement_engine = RequirementEngine()
        self.architecture_engine = ArchitectureEngine()
        self.validation_engine = ValidationEngine()
        self.scoring_engine = ScoringEngine()
        self.assessment_engine = AssessmentEngine()
        self.decision_engine = DecisionEngine()
        self.tradeoff_engine = TradeoffEngine()
        self.diff_engine = DiffEngine()

    def generate(self, raw_config: ProjectConfig) -> ArchitectureResult:
        config = self.requirement_engine.normalize_config(raw_config)
        graph = self.architecture_engine.generate_graph(config)
        graph = repair_graph(graph)

        score = self.scoring_engine.calculate_score(config)
        validation = self.validation_engine.validate(config, graph)
        risks = self.validation_engine.analyze_risks(config, graph)
        assessment = self.assessment_engine.assess_architecture(config, graph, validation, risks)
        decisions = self.decision_engine.generate_decisions(config)
        alternatives = self.tradeoff_engine.generate_alternatives(config)

        arch_id = f"arch-{uuid.uuid4().hex[:8]}"

        return ArchitectureResult(
            id=arch_id,
            graph=graph,
            score=score,
            assessment=assessment,
            decisions=decisions,
            validation=validation,
            alternatives=alternatives,
            config=config,
        )

    def regenerate(self, current_config: ProjectConfig, changed_keys: Optional[Dict[str, Any]] = None) -> RegenerateResult:
        old_config = self.requirement_engine.normalize_config(current_config)
        old_graph = self.architecture_engine.generate_graph(old_config)

        new_config_dict = old_config.model_dump()
        if changed_keys:
            new_config_dict.update(changed_keys)

        new_config = self.requirement_engine.normalize_config(ProjectConfig(**new_config_dict))
        new_graph = self.architecture_engine.generate_graph(new_config)
        new_graph = repair_graph(new_graph)

        score = self.scoring_engine.calculate_score(new_config)
        validation = self.validation_engine.validate(new_config, new_graph)
        risks = self.validation_engine.analyze_risks(new_config, new_graph)
        assessment = self.assessment_engine.assess_architecture(new_config, new_graph, validation, risks)
        decisions = self.decision_engine.generate_decisions(new_config)
        diff = self.diff_engine.calculate_diff(old_graph, new_graph, reason="Configuration parameter changed by user.")

        return RegenerateResult(
            graph=new_graph,
            score=score,
            assessment=assessment,
            decisions=decisions,
            validation=validation,
            diff=diff,
        )

    def validate(self, config: ProjectConfig, graph: Optional[ArchitectureGraph] = None) -> ValidationResult:
        norm_config = self.requirement_engine.normalize_config(config)
        if not graph:
            graph = self.architecture_engine.generate_graph(norm_config)
        return self.validation_engine.validate(norm_config, graph)

    def diff(self, graph_a: ArchitectureGraph, graph_b: ArchitectureGraph) -> ArchitectureDiff:
        return self.diff_engine.calculate_diff(graph_a, graph_b)

architecture_service = ArchitectureService()
