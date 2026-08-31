from typing import Dict, Any
from ..domain.enums import (
    ArchitectureStyle,
    PriorityKey,
    DatabaseType,
    CacheType,
    MessagingType,
    Orchestration,
    ScaleLevel,
)
from ..domain.models import ProjectConfig, ArchitectureScore, ScoreMetrics
from ..knowledge.loader import knowledge_loader

class ScoringEngine:
    def __init__(self):
        self.knowledge = knowledge_loader

    def calculate_score(self, config: ProjectConfig) -> ArchitectureScore:
        rules = self.knowledge.get_scoring_rules()
        style_matrix = rules.get("style_matrix", {})

        arch_val = config.architecture.value if hasattr(config.architecture, "value") else str(config.architecture)
        scale_val = config.scale.value if hasattr(config.scale, "value") else str(config.scale)
        cloud_val = config.cloud.value if hasattr(config.cloud, "value") else str(config.cloud)
        cache_val = config.cache.value if hasattr(config.cache, "value") else str(config.cache)
        comm_val = config.communication.value if hasattr(config.communication, "value") else str(config.communication)
        msg_val = config.messaging.value if hasattr(config.messaging, "value") else str(config.messaging)
        orch_val = config.orchestration.value if hasattr(config.orchestration, "value") else str(config.orchestration)
        db_val = config.database.value if hasattr(config.database, "value") else str(config.database)

        base_metrics = style_matrix.get(
            arch_val,
            {"scalability": 80, "performance": 80, "security": 80, "maintainability": 80, "cost": 80, "complexity": 80}
        ).copy()

        # Component adjustments
        if cache_val == "redis":
            base_metrics["performance"] = min(100, base_metrics["performance"] + 10)
            base_metrics["scalability"] = min(100, base_metrics["scalability"] + 6)

        if msg_val in ["kafka", "google_pubsub"]:
            base_metrics["scalability"] = min(100, base_metrics["scalability"] + 8)
            base_metrics["complexity"] = max(30, base_metrics["complexity"] - 6)

        if orch_val in ["eks", "gke", "aks"] and arch_val == "microservices":
            base_metrics["scalability"] = min(100, base_metrics["scalability"] + 8)
            base_metrics["cost"] = max(35, base_metrics["cost"] - 8)
            base_metrics["complexity"] = max(35, base_metrics["complexity"] - 8)
        elif orch_val in ["ecs", "docker_compose", "none"]:
            base_metrics["cost"] = min(100, base_metrics["cost"] + 6)
            base_metrics["complexity"] = min(100, base_metrics["complexity"] + 6)

        if db_val in ["dynamodb", "cassandra"]:
            base_metrics["scalability"] = min(100, base_metrics["scalability"] + 8)
            base_metrics["performance"] = min(100, base_metrics["performance"] + 6)

        # Priority adjustments
        weights = {
            "scalability": 1.0,
            "performance": 1.0,
            "security": 1.0,
            "maintainability": 1.0,
            "cost": 1.0,
            "complexity": 1.0,
        }

        for p in config.priorities:
            p_val = p.value if hasattr(p, "value") else str(p)
            if p_val == "scalability":
                weights["scalability"] += 0.8
                base_metrics["scalability"] = min(100, base_metrics["scalability"] + 5)
            elif p_val == "performance":
                weights["performance"] += 0.8
                base_metrics["performance"] = min(100, base_metrics["performance"] + 5)
            elif p_val == "security":
                weights["security"] += 0.8
                base_metrics["security"] = min(100, base_metrics["security"] + 5)
            elif p_val == "maintainability":
                weights["maintainability"] += 0.8
                base_metrics["maintainability"] = min(100, base_metrics["maintainability"] + 5)
            elif p_val == "cost":
                weights["cost"] += 1.0
                base_metrics["cost"] = min(100, base_metrics["cost"] + 5)
            elif p_val == "simplicity":
                weights["complexity"] += 1.0
                base_metrics["complexity"] = min(100, base_metrics["complexity"] + 5)

        # Weighted calculation
        total_weight = sum(weights.values())
        weighted_sum = sum(base_metrics[k] * weights[k] for k in base_metrics)
        overall = int(round(weighted_sum / total_weight))

        metrics = ScoreMetrics(
            scalability=int(round(base_metrics["scalability"])),
            performance=int(round(base_metrics["performance"])),
            security=int(round(base_metrics["security"])),
            maintainability=int(round(base_metrics["maintainability"])),
            cost=int(round(base_metrics["cost"])),
            complexity=int(round(base_metrics["complexity"])),
        )

        return ArchitectureScore(
            overall=overall,
            metrics=metrics,
            breakdown_notes={
                "scalability": f"Calculated based on {arch_val} topology with {scale_val} target scale.",
                "performance": f"Boosted by {cache_val} caching and {comm_val} communication.",
                "cost": f"Evaluated for {cloud_val.upper()} managed infrastructure and resource footprint.",
            },
        )
