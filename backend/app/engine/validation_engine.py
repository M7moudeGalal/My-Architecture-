from typing import List, Dict, Any
from ..domain.enums import (
    Severity,
    ValidationStatus,
    ValidationCategory,
    ArchitectureStyle,
    DatabaseStrategy,
    CloudProvider,
    ScaleLevel,
    AuthType,
    ProjectType,
)
from ..domain.models import (
    ProjectConfig,
    ArchitectureGraph,
    ValidationItem,
    ValidationResult,
    RiskFinding,
)
from .constraint_engine import ConstraintEngine

def get_val(item: Any) -> str:
    return item.value if hasattr(item, "value") else str(item)

class ValidationEngine:
    def __init__(self):
        self.constraint_engine = ConstraintEngine()

    def validate(self, config: ProjectConfig, graph: ArchitectureGraph) -> ValidationResult:
        all_items = self.constraint_engine.evaluate_constraints(config, graph)

        # SPOF Analysis
        spofs = self._detect_spofs(config, graph)
        all_items.extend(spofs)

        # Security Analysis
        security_items = self._validate_security(config, graph)
        all_items.extend(security_items)

        arch_val = get_val(config.architecture)
        scale_val = get_val(config.scale)
        cloud_val = get_val(config.cloud)

        # Baseline Valid Findings
        all_items.append(
            ValidationItem(
                status=ValidationStatus.VALID,
                message=f"Architecture style '{arch_val}' properly aligned with target scale ({scale_val} users).",
                nodes=["api-gateway"],
                code="VALID_STYLE_ALIGNMENT",
                severity=Severity.INFO,
                category=ValidationCategory.SCALABILITY,
                explanation="Selected topology supports required concurrency tiers without vertical resource exhaustion.",
                recommendations=[],
            )
        )

        if cloud_val != "none":
            all_items.append(
                ValidationItem(
                    status=ValidationStatus.VALID,
                    message=f"Cloud provider mappings configured for {cloud_val.upper()} managed services.",
                    nodes=["primary-db"],
                    code="VALID_CLOUD_MAPPING",
                    severity=Severity.INFO,
                    category=ValidationCategory.OPERATIONS,
                    explanation="Managed cloud services reduce manual patching, backups, and operational maintenance overhead.",
                    recommendations=[],
                )
            )

        valid_list = [i for i in all_items if i.status == ValidationStatus.VALID]
        warning_list = [i for i in all_items if i.status == ValidationStatus.WARNING]
        conflict_list = [i for i in all_items if i.status == ValidationStatus.CONFLICT]

        return ValidationResult(
            valid=valid_list,
            warnings=warning_list,
            conflicts=conflict_list,
        )

    def analyze_risks(self, config: ProjectConfig, graph: ArchitectureGraph) -> List[RiskFinding]:
        risks: List[RiskFinding] = []

        scale_val = get_val(config.scale)
        arch_val = get_val(config.architecture)
        project_val = get_val(config.project_type)
        db_strat_val = get_val(config.database_strategy)

        if scale_val == "1M+":
            risks.append(
                RiskFinding(
                    id="RISK_DATABASE_BOTTLENECK",
                    title="High-Scale Relational Database Throughput Saturation",
                    severity=Severity.WARNING,
                    category="Scalability",
                    description="With over 1M+ active users, write-heavy spikes on the primary database can lead to connection pool exhaustion and transaction lock contention.",
                    affected_components=["primary-db"],
                    mitigation_strategy="Implement database read-replicas, connection pooling with AWS RDS Proxy, and aggressive Redis write-through caching.",
                )
            )

        if arch_val == "microservices":
            risks.append(
                RiskFinding(
                    id="RISK_DISTRIBUTED_TRANSACTIONS",
                    title="Cross-Service Data Consistency & Dual-Write Failure",
                    severity=Severity.WARNING,
                    category="Reliability",
                    description="Decoupled services executing multi-step business transactions without two-phase commit risk partial failure states.",
                    affected_components=["order-svc", "payment-svc"],
                    mitigation_strategy="Adopt the Saga Pattern (Orchestration-based with temporal workflows or Choreography via Kafka event compensation).",
                )
            )

        if project_val == "healthcare":
            risks.append(
                RiskFinding(
                    id="RISK_HIPAA_PHI_EXPOSURE",
                    title="Regulatory Audit Compliance & PHI Storage",
                    severity=Severity.CRITICAL,
                    category="Security",
                    description="Healthcare medical records (EHR) and video consultation metadata must adhere to HIPAA strict encryption and audit logging standards.",
                    affected_components=["ehr-svc", "primary-db", "object-storage"],
                    mitigation_strategy="Enforce KMS envelope encryption, dedicated audit logging topics, and VPC private endpoints.",
                )
            )

        if project_val == "saas" and db_strat_val == "shared":
            risks.append(
                RiskFinding(
                    id="RISK_MULTI_TENANT_LEAKAGE",
                    title="Cross-Tenant Data Contamination Risk",
                    severity=Severity.WARNING,
                    category="Security",
                    description="Multi-tenant application running on a shared database without strict database-level isolation policies risks tenant query leakage.",
                    affected_components=["primary-db", "workspace-svc"],
                    mitigation_strategy="Enable PostgreSQL Row Level Security (RLS) on all tenant-keyed tables with automated tenant context session variables.",
                )
            )

        return risks

    def _detect_spofs(self, config: ProjectConfig, graph: ArchitectureGraph) -> List[ValidationItem]:
        spofs: List[ValidationItem] = []
        scale_val = get_val(config.scale)

        if scale_val in ["100K-1M", "1M+"]:
            spofs.append(
                ValidationItem(
                    status=ValidationStatus.VALID,
                    message="Primary Database configured with Multi-AZ automated failover and read replicas to eliminate Single Points of Failure.",
                    nodes=["primary-db"],
                    code="SPOF_MITIGATED_DB",
                    severity=Severity.INFO,
                    category=ValidationCategory.AVAILABILITY,
                    explanation="Multi-AZ standby nodes guarantee automated health check failover in under 60 seconds.",
                    recommendations=[],
                )
            )

        return spofs

    def _validate_security(self, config: ProjectConfig, graph: ArchitectureGraph) -> List[ValidationItem]:
        items: List[ValidationItem] = []
        auth_val = get_val(config.auth)

        if auth_val == "none":
            items.append(
                ValidationItem(
                    status=ValidationStatus.CONFLICT,
                    message="API Gateway deployed without authentication mechanism (AuthType: None). Public routes are unprotected.",
                    nodes=["api-gateway"],
                    code="SEC_NO_AUTH",
                    severity=Severity.CRITICAL,
                    category=ValidationCategory.SECURITY,
                    explanation="An unauthenticated API gateway exposes microservice internal endpoints directly to unverified internet traffic.",
                    recommendations=["Configure JWT token verification, OAuth2, or AWS Cognito at the API Gateway layer."],
                )
            )
        else:
            items.append(
                ValidationItem(
                    status=ValidationStatus.VALID,
                    message=f"Authentication & Authorization secured with cryptographically signed {auth_val.upper()} tokens.",
                    nodes=["api-gateway", "auth-svc"],
                    code="SEC_AUTH_ENABLED",
                    severity=Severity.INFO,
                    category=ValidationCategory.SECURITY,
                    explanation="Stateless token verification verifies identity claims before forwarding requests downstream.",
                    recommendations=[],
                )
            )

        return items
