import re
from typing import List, Dict, Any, Optional
from ..domain.models import (
    ProjectConfig,
    ArchitectureGraph,
    ValidationItem,
    ArchitectureConstraint,
    ConstraintLevel,
    RequirementConflict,
    HardConstraintConflictResolution,
)
from ..domain.enums import (
    Severity,
    ValidationStatus,
    ValidationCategory,
    ArchitectureStyle,
    DatabaseStrategy,
    Orchestration,
    Containerization,
    MessagingType,
    CommunicationType,
    ScaleLevel,
    PriorityKey,
)
from ..knowledge.loader import knowledge_loader

def get_val(item: Any) -> str:
    return item.value if hasattr(item, "value") else str(item)

class ConstraintEngine:
    def __init__(self):
        self.knowledge = knowledge_loader

    def evaluate_constraints(self, config: ProjectConfig, graph: ArchitectureGraph) -> List[ValidationItem]:
        findings: List[ValidationItem] = []

        orch_val = get_val(config.orchestration)
        cont_val = get_val(config.containerization)
        arch_val = get_val(config.architecture)
        db_strat_val = get_val(config.database_strategy)
        scale_val = get_val(config.scale)
        priorities_val = [get_val(p) for p in config.priorities]
        comm_val = get_val(config.communication)
        msg_val = get_val(config.messaging)

        # 1. EKS / GKE / AKS requires containerization
        if orch_val in ["eks", "gke", "aks"]:
            if cont_val == "none":
                findings.append(
                    ValidationItem(
                        status=ValidationStatus.WARNING,
                        message=f"{orch_val.upper()} orchestration requires a container runtime (Docker / Podman).",
                        nodes=[f"cluster-{orch_val}"],
                        code="COMPAT_K8S_CONTAINER_REQUIRED",
                        severity=Severity.WARNING,
                        category=ValidationCategory.COMPATIBILITY,
                        explanation="Kubernetes schedules and runs OCI container images; without containerization, workloads cannot be deployed.",
                        recommendations=["Configure Docker or Podman as the container packaging layer."],
                    )
                )

        # 2. Microservices + Shared DB anti-pattern
        if arch_val == "microservices" and db_strat_val == "shared":
            findings.append(
                ValidationItem(
                    status=ValidationStatus.WARNING,
                    message="Shared database across microservices creates tight schema coupling and single point of failure bottlenecks.",
                    nodes=["primary-db"],
                    code="COMPAT_MICROSERVICES_SHARED_DB",
                    severity=Severity.WARNING,
                    category=ValidationCategory.DATA,
                    explanation="A shared database breaks autonomous deployments and allows cross-service schema corruption.",
                    recommendations=["Adopt Database-Per-Service or isolate schemas with bounded context permissions."],
                )
            )

        # 3. Small Scale + EKS High Cost Warning
        if scale_val in ["<1K", "1K-10K"] and orch_val in ["eks", "aks", "gke"]:
            if "cost" in priorities_val or "simplicity" in priorities_val:
                findings.append(
                    ValidationItem(
                        status=ValidationStatus.WARNING,
                        message=f"{orch_val.upper()} may be unnecessarily complex and costly for small scale workloads (<10k users).",
                        nodes=[f"cluster-{orch_val}"],
                        code="COMPAT_LOW_SCALE_K8S_COST",
                        severity=Severity.WARNING,
                        category=ValidationCategory.COST,
                        explanation="Managed Kubernetes clusters impose high minimum baseline costs ($75+/mo cluster fee + node pools) and operational overhead for small scale workloads.",
                        recommendations=["Consider ECS Fargate, Cloud Run, or Container Apps to minimize operational complexity and idle costs."],
                    )
                )

        # 4. gRPC Ingress Requirement
        if comm_val == "grpc":
            findings.append(
                ValidationItem(
                    status=ValidationStatus.VALID,
                    message="gRPC configured for internal service mesh RPC over HTTP/2 multiplexing.",
                    nodes=["api-gateway"],
                    code="INFO_GRPC_MULTIPLEXING",
                    severity=Severity.INFO,
                    category=ValidationCategory.NETWORKING,
                    explanation="gRPC provides ultra-low latency and binary protobuf serialization between microservices.",
                    recommendations=["Ensure API Gateway supports HTTP/2 gRPC proxy routing."],
                )
            )

        # 5. Kafka Message Broker without Event communication
        if msg_val == "kafka" and comm_val == "rest":
            findings.append(
                ValidationItem(
                    status=ValidationStatus.VALID,
                    message="Kafka deployed for asynchronous event streaming alongside synchronous REST API ingress.",
                    nodes=["kafka-cluster"],
                    code="INFO_KAFKA_HYBRID",
                    severity=Severity.INFO,
                    category=ValidationCategory.COMPATIBILITY,
                    explanation="Hybrid REST + Kafka architectures provide clean client ingress with decoupled background processing.",
                    recommendations=["Ensure consumer microservices implement idempotency for replayed events."],
                )
            )

        return findings

    def extract_constraints(self, config: ProjectConfig, explicit_text: str = "") -> List[ArchitectureConstraint]:
        constraints: List[ArchitectureConstraint] = []
        lower_text = explicit_text.lower() if explicit_text else ""

        # Cloud constraint
        cloud_val = get_val(config.cloud)
        if "must use aws" in lower_text or "must be on aws" in lower_text or "aws" in lower_text:
            constraints.append(
                ArchitectureConstraint(
                    id="constraint-cloud-aws",
                    level=ConstraintLevel.HARD,
                    target_field="cloud",
                    value="aws",
                    reason="Explicit mandate for Amazon Web Services infrastructure.",
                    source_requirement=explicit_text or "User prompt specified AWS",
                )
            )
        elif "must use azure" in lower_text or "must be on azure" in lower_text or "azure" in lower_text:
            constraints.append(
                ArchitectureConstraint(
                    id="constraint-cloud-azure",
                    level=ConstraintLevel.HARD,
                    target_field="cloud",
                    value="azure",
                    reason="Explicit mandate for Microsoft Azure infrastructure.",
                    source_requirement=explicit_text or "User prompt specified Azure",
                )
            )
        elif "must use gcp" in lower_text or "must be on gcp" in lower_text or "gcp" in lower_text or "google cloud" in lower_text:
            constraints.append(
                ArchitectureConstraint(
                    id="constraint-cloud-gcp",
                    level=ConstraintLevel.HARD,
                    target_field="cloud",
                    value="gcp",
                    reason="Explicit mandate for Google Cloud Platform infrastructure.",
                    source_requirement=explicit_text or "User prompt specified GCP",
                )
            )
        elif cloud_val and cloud_val != "agnostic":
            constraints.append(
                ArchitectureConstraint(
                    id=f"constraint-cloud-{cloud_val}",
                    level=ConstraintLevel.HARD if "must" in lower_text else ConstraintLevel.SOFT,
                    target_field="cloud",
                    value=cloud_val,
                    reason=f"Target deployment platform set to {cloud_val.upper()}.",
                    source_requirement=explicit_text,
                )
            )

        # Orchestration constraint
        orch_val = get_val(config.orchestration)
        if "eks" in lower_text or orch_val == "eks":
            is_hard = "eks" in lower_text or "must" in lower_text
            constraints.append(
                ArchitectureConstraint(
                    id="constraint-orch-eks",
                    level=ConstraintLevel.HARD if is_hard else ConstraintLevel.SOFT,
                    target_field="orchestration",
                    value="eks",
                    reason="Managed Kubernetes via AWS EKS.",
                    source_requirement=explicit_text or "Configured orchestration: EKS",
                )
            )
        elif "aks" in lower_text or orch_val == "aks":
            constraints.append(
                ArchitectureConstraint(
                    id="constraint-orch-aks",
                    level=ConstraintLevel.HARD if "aks" in lower_text else ConstraintLevel.SOFT,
                    target_field="orchestration",
                    value="aks",
                    reason="Managed Kubernetes via Azure AKS.",
                    source_requirement=explicit_text or "Configured orchestration: AKS",
                )
            )
        elif "gke" in lower_text or orch_val == "gke":
            constraints.append(
                ArchitectureConstraint(
                    id="constraint-orch-gke",
                    level=ConstraintLevel.HARD if "gke" in lower_text else ConstraintLevel.SOFT,
                    target_field="orchestration",
                    value="gke",
                    reason="Managed Kubernetes via Google GKE.",
                    source_requirement=explicit_text or "Configured orchestration: GKE",
                )
            )

        # Database constraint
        db_val = get_val(config.database)
        if "postgres" in lower_text or "postgresql" in lower_text:
            constraints.append(
                ArchitectureConstraint(
                    id="constraint-db-postgres",
                    level=ConstraintLevel.HARD,
                    target_field="database",
                    value="postgresql",
                    reason="Explicit mandate for PostgreSQL relational storage.",
                    source_requirement=explicit_text,
                )
            )
        elif "mongo" in lower_text or "mongodb" in lower_text:
            constraints.append(
                ArchitectureConstraint(
                    id="constraint-db-mongo",
                    level=ConstraintLevel.HARD,
                    target_field="database",
                    value="mongodb",
                    reason="Explicit mandate for MongoDB document store.",
                    source_requirement=explicit_text,
                )
            )

        return constraints

    def detect_requirement_conflicts(self, config: ProjectConfig) -> List[RequirementConflict]:
        conflicts: List[RequirementConflict] = []
        priorities = [get_val(p).lower() for p in config.priorities]
        arch = get_val(config.architecture).lower()
        scale = get_val(config.scale).lower()
        orch = get_val(config.orchestration).lower()

        # Microservices + Simplicity priority tension
        if arch == "microservices" and "simplicity" in priorities:
            conflicts.append(
                RequirementConflict(
                    id="conflict-microservices-simplicity",
                    conflicting_requirements=["Architecture: Microservices", "Priority: Simplicity"],
                    tension_summary="Microservices introduce distributed system complexity, service discovery, and network latency which directly opposes the Simplicity priority.",
                    tradeoffs=[
                        "Microservices increase development decoupling at the expense of deployment and monitoring overhead.",
                        "Modular Monolith provides high cohesion with near-zero distributed operational burden."
                    ],
                    recommendations=[
                        "Adopt a Modular Monolith or Clean Architecture initially, splitting to microservices only after domain boundaries stabilize.",
                        "Use lightweight container orchestration (e.g. ECS Fargate or Cloud Run) to minimize ops burden."
                    ]
                )
            )

        # Low scale + K8s EKS/AKS/GKE + Cost priority tension
        if scale in ["<1k", "1k-10k"] and orch in ["eks", "aks", "gke"] and "cost" in priorities:
            conflicts.append(
                RequirementConflict(
                    id="conflict-low-scale-k8s-cost",
                    conflicting_requirements=[f"Scale: {scale}", f"Orchestration: {orch.upper()}", "Priority: Cost"],
                    tension_summary="Managed Kubernetes clusters incur fixed control plane fees and minimum worker node costs that are suboptimal for low traffic workloads.",
                    tradeoffs=[
                        "Kubernetes provides portability and declarative scaling but has a high minimum monthly cost floor.",
                        "Serverless container platforms (Cloud Run, Fargate) scale to zero with lower baseline costs."
                    ],
                    recommendations=[
                        "Switch orchestration to Serverless Containers for sub-10K workloads to optimize cost.",
                        "If Kubernetes is a strict requirement, share clusters across multiple environments/tenants."
                    ]
                )
            )

        return conflicts

    def detect_hard_constraint_conflict(
        self,
        existing_constraints: List[ArchitectureConstraint],
        new_request: str,
        proposed_config: Optional[ProjectConfig] = None
    ) -> Optional[HardConstraintConflictResolution]:
        """
        HARD Constraint Conflict Resolution Protocol:
        1. Never silently override the HARD constraint.
        2. Detect and report the conflict.
        3. Explain which requirement conflicts with which constraint.
        4. Ask the user whether the original HARD constraint should be replaced.
        5. Only modify the HARD constraint after explicit user confirmation.
        """
        if not existing_constraints or not new_request:
            return None

        req_lower = new_request.lower()

        # Check for Cloud conflicts
        for constraint in existing_constraints:
            if constraint.level != ConstraintLevel.HARD:
                continue

            # AWS constraint conflict with Azure/GCP request
            if constraint.target_field in ["cloud", "orchestration"] and "aws" in constraint.value.lower() or "eks" in constraint.value.lower():
                if "azure" in req_lower or "aks" in req_lower:
                    constraint_label = "AWS EKS" if "eks" in constraint.value.lower() or constraint.target_field == "orchestration" else "AWS"
                    explanation = "Moving to Azure would require replacing EKS with AKS." if "eks" in constraint.value.lower() or constraint_label == "AWS EKS" else "Moving to Azure requires migrating AWS cloud services to Azure equivalents."
                    
                    response_msg = (
                        f"These requirements conflict:\n"
                        f"- Existing HARD constraint: {constraint_label}\n"
                        f"- New request: Azure\n\n"
                        f"{explanation}\n\n"
                        f"Should I replace the existing HARD constraint?"
                    )
                    return HardConstraintConflictResolution(
                        conflict_detected=True,
                        conflicting_hard_constraint=constraint,
                        new_request="Azure",
                        explanation=explanation,
                        response_message=response_msg,
                        replacement_target="azure"
                    )

                if "gcp" in req_lower or "google cloud" in req_lower or "gke" in req_lower:
                    constraint_label = "AWS EKS" if "eks" in constraint.value.lower() else "AWS"
                    explanation = "Moving to GCP would require replacing EKS with GKE." if "eks" in constraint.value.lower() else "Moving to GCP requires migrating AWS cloud services to GCP equivalents."
                    response_msg = (
                        f"These requirements conflict:\n"
                        f"- Existing HARD constraint: {constraint_label}\n"
                        f"- New request: GCP\n\n"
                        f"{explanation}\n\n"
                        f"Should I replace the existing HARD constraint?"
                    )
                    return HardConstraintConflictResolution(
                        conflict_detected=True,
                        conflicting_hard_constraint=constraint,
                        new_request="GCP",
                        explanation=explanation,
                        response_message=response_msg,
                        replacement_target="gcp"
                    )

            # Azure constraint conflict with AWS/GCP request
            elif constraint.target_field in ["cloud", "orchestration"] and ("azure" in constraint.value.lower() or "aks" in constraint.value.lower()):
                if "aws" in req_lower or "eks" in req_lower:
                    constraint_label = "Azure AKS" if "aks" in constraint.value.lower() else "Azure"
                    explanation = "Moving to AWS would require replacing AKS with EKS."
                    response_msg = (
                        f"These requirements conflict:\n"
                        f"- Existing HARD constraint: {constraint_label}\n"
                        f"- New request: AWS\n\n"
                        f"{explanation}\n\n"
                        f"Should I replace the existing HARD constraint?"
                    )
                    return HardConstraintConflictResolution(
                        conflict_detected=True,
                        conflicting_hard_constraint=constraint,
                        new_request="AWS",
                        explanation=explanation,
                        response_message=response_msg,
                        replacement_target="aws"
                    )

            # Database constraint conflict
            elif constraint.target_field == "database":
                if "postgres" in constraint.value.lower() and ("mongo" in req_lower or "mongodb" in req_lower):
                    response_msg = (
                        f"These requirements conflict:\n"
                        f"- Existing HARD constraint: PostgreSQL\n"
                        f"- New request: MongoDB\n\n"
                        f"Switching to MongoDB would replace ACID relational transactions with document collections.\n\n"
                        f"Should I replace the existing HARD constraint?"
                    )
                    return HardConstraintConflictResolution(
                        conflict_detected=True,
                        conflicting_hard_constraint=constraint,
                        new_request="MongoDB",
                        explanation="Replacing PostgreSQL with MongoDB changes the fundamental data model.",
                        response_message=response_msg,
                        replacement_target="mongodb"
                    )

        return None
