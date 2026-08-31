from typing import Tuple, List, Any, Optional
from ..domain.enums import (
    OptimizationTarget,
    ArchitectureStyle,
    PriorityKey,
    CacheType,
    MessagingType,
    Orchestration,
    DatabaseType,
)
from ..domain.models import (
    ProjectConfig,
    CanonicalArchitecture,
    ArchitectureDiff,
    ArchitectureConstraint,
    ConstraintLevel,
)
from .architecture_engine import ArchitectureEngine
from .scoring_engine import ScoringEngine
from .validation_engine import ValidationEngine
from .decision_engine import DecisionEngine
from .diff_engine import DiffEngine

def get_val(item: Any) -> str:
    return item.value if hasattr(item, "value") else str(item)

class OptimizationEngine:
    def __init__(self):
        self.architecture_engine = ArchitectureEngine()
        self.scoring_engine = ScoringEngine()
        self.validation_engine = ValidationEngine()
        self.decision_engine = DecisionEngine()
        self.diff_engine = DiffEngine()

    def optimize(
        self,
        current_config: ProjectConfig,
        target: OptimizationTarget,
        hard_constraints: Optional[List[ArchitectureConstraint]] = None,
    ) -> Tuple[ProjectConfig, ArchitectureDiff, str]:
        cfg_dict = current_config.model_dump()
        target_val = get_val(target)
        explanation = ""
        hard_constraints = hard_constraints or []
        hard_fields = {c.target_field: c.value.lower() for c in hard_constraints if c.level == ConstraintLevel.HARD}

        if target_val == "cost":
            # Check if orchestration is a protected HARD constraint
            orch_hard = "orchestration" in hard_fields
            if get_val(cfg_dict.get("orchestration")) == "eks" and not orch_hard:
                cfg_dict["orchestration"] = Orchestration.ECS
                explanation = "Swapped Amazon EKS for serverless ECS Fargate to eliminate idle cluster control plane charges."
            elif get_val(cfg_dict.get("architecture")) == "microservices" and "architecture" not in hard_fields:
                cfg_dict["architecture"] = ArchitectureStyle.MODULAR_MONOLITH
                explanation = "Consolidated microservices into a Modular Monolith to reduce compute instances and operational overhead."
            else:
                cfg_dict["cache"] = CacheType.NONE
                explanation = "Removed standalone in-memory cache to minimize monthly cloud infrastructure baseline costs while preserving HARD constraints."

            if PriorityKey.COST not in cfg_dict.get("priorities", []):
                cfg_dict["priorities"] = [PriorityKey.COST] + cfg_dict.get("priorities", [])[:2]

        elif target_val == "scalability":
            if "architecture" not in hard_fields:
                cfg_dict["architecture"] = ArchitectureStyle.MICROSERVICES
            if "cache" not in hard_fields:
                cfg_dict["cache"] = CacheType.REDIS
            if "messaging" not in hard_fields:
                cfg_dict["messaging"] = MessagingType.KAFKA
            if "orchestration" not in hard_fields and get_val(cfg_dict.get("cloud")) == "aws":
                cfg_dict["orchestration"] = Orchestration.EKS
            explanation = "Upgraded topology with caching and Kafka event streams for horizontal multi-region scaling."

            if PriorityKey.SCALABILITY not in cfg_dict.get("priorities", []):
                cfg_dict["priorities"] = [PriorityKey.SCALABILITY] + cfg_dict.get("priorities", [])[:2]

        elif target_val == "performance":
            if "cache" not in hard_fields:
                cfg_dict["cache"] = CacheType.REDIS
            cfg_dict["communication"] = "grpc"
            explanation = "Introduced sub-millisecond Redis caching and binary gRPC HTTP/2 multiplexing for ultra-low latency."

        elif target_val == "simplicity":
            if "architecture" not in hard_fields:
                cfg_dict["architecture"] = ArchitectureStyle.MODULAR_MONOLITH
            if "messaging" not in hard_fields:
                cfg_dict["messaging"] = MessagingType.NONE
            if "orchestration" not in hard_fields:
                cfg_dict["orchestration"] = Orchestration.ECS
            explanation = "Simplified architecture to a Modular Monolith on managed ECS, eliminating distributed queuing and cluster complexity."

        new_config = ProjectConfig(**cfg_dict)

        old_graph = self.architecture_engine.generate_graph(current_config)
        new_graph = self.architecture_engine.generate_graph(new_config)

        diff = self.diff_engine.calculate_diff(
            old_graph, new_graph, reason=f"Optimized architecture for {target_val.upper()} priority."
        )

        return new_config, diff, explanation
