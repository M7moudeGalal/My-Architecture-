from enum import Enum

class Severity(str, Enum):
    INFO = "INFO"
    WARNING = "WARNING"
    ERROR = "ERROR"
    CRITICAL = "CRITICAL"

class ValidationStatus(str, Enum):
    VALID = "valid"
    WARNING = "warning"
    CONFLICT = "conflict"

class RequirementState(str, Enum):
    EXPLICIT = "EXPLICIT"
    INFERRED = "INFERRED"
    ASSUMED = "ASSUMED"
    RECOMMENDED = "RECOMMENDED"
    CONFLICTING = "CONFLICTING"
    UNKNOWN = "UNKNOWN"

class ValidationCategory(str, Enum):
    COMPATIBILITY = "COMPATIBILITY"
    SCALABILITY = "SCALABILITY"
    SECURITY = "SECURITY"
    AVAILABILITY = "AVAILABILITY"
    PERFORMANCE = "PERFORMANCE"
    DATA = "DATA"
    NETWORKING = "NETWORKING"
    OPERATIONS = "OPERATIONS"
    COST = "COST"
    ARCHITECTURAL_COMPLEXITY = "ARCHITECTURAL_COMPLEXITY"
