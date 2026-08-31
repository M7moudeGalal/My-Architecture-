from typing import List, Dict, Any
from ..domain.enums import ArchitectureStyle
from ..domain.models import (
    ProjectConfig,
    ArchitectureAlternative,
)
from .architecture_engine import ArchitectureEngine
from .scoring_engine import ScoringEngine
from .decision_engine import DecisionEngine

class TradeoffEngine:
    def __init__(self):
        self.architecture_engine = ArchitectureEngine()
        self.scoring_engine = ScoringEngine()
        self.decision_engine = DecisionEngine()

    def generate_alternatives(self, config: ProjectConfig) -> List[ArchitectureAlternative]:
        alternatives: List[ArchitectureAlternative] = []
        primary_style = config.architecture

        target_styles = [
            ArchitectureStyle.MODULAR_MONOLITH,
            ArchitectureStyle.MICROSERVICES,
            ArchitectureStyle.SERVERLESS,
        ]

        for style in target_styles:
            if style == primary_style:
                continue

            alt_config_dict = config.model_dump()
            alt_config_dict["architecture"] = style
            alt_config = ProjectConfig(**alt_config_dict)

            alt_graph = self.architecture_engine.generate_graph(alt_config)
            alt_score = self.scoring_engine.calculate_score(alt_config)
            alt_decisions = self.decision_engine.generate_decisions(alt_config)

            pros, cons, best_for, why_not = self._get_style_tradeoffs(style, primary_style)

            alternatives.append(
                ArchitectureAlternative(
                    name=f"Alternative: {style.value.replace('_', ' ').title()}",
                    style=style,
                    score=alt_score.overall,
                    metrics=alt_score.metrics,
                    graph=alt_graph,
                    decisions=alt_decisions,
                    pros=pros,
                    cons=cons,
                    best_for=best_for,
                    why_not_primary=why_not,
                )
            )

        return alternatives[:2]

    def _get_style_tradeoffs(self, style: ArchitectureStyle, primary: ArchitectureStyle):
        if style == ArchitectureStyle.MODULAR_MONOLITH:
            return (
                ["Single deployable unit", "Zero distributed network hops", "Lowest operational cost"],
                ["Resource contention under unbalanced spikes", "Shared deployment pipeline"],
                "Early stage development, rapid iterations, small teams (<10 engineers)",
                "Current scale and domain isolation requirements favor decoupled microservices.",
            )
        elif style == ArchitectureStyle.MICROSERVICES:
            return (
                ["Independent domain deployments", "Granular horizontal auto-scaling", "Fault domain isolation"],
                ["High operational overhead (K8s/Service Mesh)", "Distributed transaction complexity"],
                "Large teams (20+ engineers), multi-team autonomy, high scale",
                "Primary requirements emphasize simplicity and lower base infrastructure cost.",
            )
        elif style == ArchitectureStyle.SERVERLESS:
            return (
                ["Zero idle server costs", "Instant automatic horizontal scaling", "Zero cluster management"],
                ["Cold start latencies on burst", "Cloud vendor lock-in", "Local debugging overhead"],
                "Burst-heavy or unpredictable workloads with intermittent traffic",
                "Continuous high-throughput traffic makes managed container services more cost-effective.",
            )
        return (["Decoupled events"], ["Eventual consistency"], "High scale event streaming", "Simplicity")
