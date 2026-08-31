from enum import Enum
from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field


class ArchitectureStatus(str, Enum):
    ARCHITECTURALLY_SOUND = "ARCHITECTURALLY_SOUND"
    WARNINGS = "WARNINGS"
    HIGH_RISK = "HIGH_RISK"
    BLOCKED = "BLOCKED"
    INSUFFICIENT_INFORMATION = "INSUFFICIENT_INFORMATION"


class ValidationSeverity(str, Enum):
    INFO = "INFO"
    WARNING = "WARNING"
    HIGH_RISK = "HIGH_RISK"
    BLOCKED = "BLOCKED"


class ValidationDecision(str, Enum):
    ALLOW = "ALLOW"
    ALLOW_WITH_WARNING = "ALLOW_WITH_WARNING"
    BLOCK = "BLOCK"


class ValidationCategory(str, Enum):
    COMPATIBILITY = "COMPATIBILITY"
    PROTOCOL = "PROTOCOL"
    DIRECTION = "DIRECTION"
    SECURITY = "SECURITY"
    DEPLOYMENT = "DEPLOYMENT"
    CLOUD = "CLOUD"
    RELIABILITY = "RELIABILITY"
    PERFORMANCE = "PERFORMANCE"
    COMPLEXITY = "COMPLEXITY"
    TOPOLOGY = "TOPOLOGY"


class ValidationMode(str, Enum):
    OFF = "OFF"
    ON_CONNECT = "ON_CONNECT"
    ON_DEMAND = "ON_DEMAND"
    FULL_ANALYSIS = "FULL_ANALYSIS"


class ComponentLayer(str, Enum):
    PRESENTATION = "PRESENTATION"
    EDGE = "EDGE"
    APPLICATION = "APPLICATION"
    DOMAIN = "DOMAIN"
    DATA = "DATA"
    INFRASTRUCTURE = "INFRASTRUCTURE"
    EXTERNAL = "EXTERNAL"


class QuickFixActionType(str, Enum):
    INSERT_INTERMEDIARY = "INSERT_INTERMEDIARY"
    CHANGE_PROTOCOL = "CHANGE_PROTOCOL"
    ADD_REPLICA = "ADD_REPLICA"
    MOVE_TO_PRIVATE_SUBNET = "MOVE_TO_PRIVATE_SUBNET"
    ADD_CACHE_LAYER = "ADD_CACHE_LAYER"
    ADD_MESSAGE_QUEUE = "ADD_MESSAGE_QUEUE"
    ADD_WAF_SHIELD = "ADD_WAF_SHIELD"


class QuickFixAction(BaseModel):
    action_type: QuickFixActionType
    label: str
    description: str
    intermediary_component: Optional[str] = None
    recommended_protocol: Optional[str] = None
    parameters: Dict[str, Any] = Field(default_factory=dict)


class ValidationIssue(BaseModel):
    rule_id: str
    title: str
    severity: ValidationSeverity
    decision: ValidationDecision
    category: ValidationCategory
    reason: str
    recommendation: str
    affected_nodes: List[str] = Field(default_factory=list)
    affected_edges: List[str] = Field(default_factory=list)
    evidence: List[str] = Field(default_factory=list)
    quick_fix: Optional[QuickFixAction] = None
    confidence: str = "HIGH"
    is_user_override: bool = False


class ConnectionValidationResult(BaseModel):
    decision: ValidationDecision
    severity: ValidationSeverity
    is_valid: bool
    issues: List[ValidationIssue] = Field(default_factory=list)
    recommended_protocols: List[str] = Field(default_factory=list)
    recommended_path: Optional[List[str]] = None
    quick_fix: Optional[QuickFixAction] = None
    source_id: str
    target_id: str
    protocol: Optional[str] = None
    execution_time_ms: float = 0.0


class GraphValidationSummary(BaseModel):
    total_nodes: int = 0
    total_edges: int = 0
    total_issues: int = 0
    blocked_count: int = 0
    high_risk_count: int = 0
    warning_count: int = 0
    info_count: int = 0
    detected_patterns: List[str] = Field(default_factory=list)


class GraphValidationResult(BaseModel):
    status: ArchitectureStatus
    is_valid: bool
    decision: ValidationDecision
    issues: List[ValidationIssue] = Field(default_factory=list)
    spofs: List[str] = Field(default_factory=list)
    bottlenecks: List[Dict[str, Any]] = Field(default_factory=list)
    circular_dependencies: List[List[str]] = Field(default_factory=list)
    summary: GraphValidationSummary
    detected_patterns: List[Dict[str, Any]] = Field(default_factory=list)
    execution_time_ms: float = 0.0


class FailureSimulationResult(BaseModel):
    target_component: str
    exists_in_graph: bool
    affected_components: List[str] = Field(default_factory=list)
    direct_dependencies: List[str] = Field(default_factory=list)
    indirect_dependencies: List[str] = Field(default_factory=list)
    fallback_available: bool = False
    fallback_details: Optional[str] = None
    failure_impact_severity: ValidationSeverity = ValidationSeverity.INFO
    explanation: str
    recommendations: List[str] = Field(default_factory=list)


class ScaleSimulationResult(BaseModel):
    scale_factor: str = "10x"
    ingress_path: List[str] = Field(default_factory=list)
    likely_bottlenecks: List[Dict[str, Any]] = Field(default_factory=list)
    scaling_recommendations: List[str] = Field(default_factory=list)
    unbounded_queues: List[str] = Field(default_factory=list)
    missing_information: List[str] = Field(default_factory=list)
