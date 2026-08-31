import pytest
from app.engine.connection_compatibility_engine import ConnectionCompatibilityEngine
from app.engine.graph_validation_engine import GraphValidationEngine
from app.domain.models.logical_validation import (
    ArchitectureStatus,
    ValidationSeverity,
    ValidationDecision,
)


@pytest.fixture
def conn_engine():
    return ConnectionCompatibilityEngine()


@pytest.fixture
def graph_engine():
    return GraphValidationEngine()


# -------------------------------------------------------------
# 1. Connection Compatibility Tests
# -------------------------------------------------------------

def test_browser_to_api_gateway_https_allow(conn_engine):
    """Test 1: Browser -> API Gateway via HTTPS is ALLOWED."""
    source = {"id": "browser-1", "name": "Web Browser", "category": "client"}
    target = {"id": "gw-1", "name": "API Gateway", "category": "network"}
    res = conn_engine.validate_connection(source, target, protocol="HTTPS")
    assert res.decision == ValidationDecision.ALLOW
    assert res.is_valid is True
    assert len([i for i in res.issues if i.decision == ValidationDecision.BLOCK]) == 0


def test_browser_to_postgresql_sql_block(conn_engine):
    """Test 2: Browser -> PostgreSQL via SQL is BLOCKED (SEC-CLIENT-DATA-001)."""
    source = {"id": "browser-1", "name": "Web Browser", "category": "client"}
    target = {"id": "db-1", "name": "PostgreSQL Database", "category": "database", "technology": "PostgreSQL"}
    res = conn_engine.validate_connection(source, target, protocol="SQL")
    assert res.decision == ValidationDecision.BLOCK
    assert res.severity == ValidationSeverity.BLOCKED
    assert res.is_valid is False
    assert any(i.rule_id == "SEC-CLIENT-DATA-001" for i in res.issues)
    assert res.quick_fix is not None
    assert res.quick_fix.intermediary_component == "backend-service"


def test_backend_to_postgresql_sql_allow(conn_engine):
    """Test 3: Backend Application Service -> PostgreSQL via SQL is ALLOWED with rule compatible-application-to-relational-db."""
    source = {"id": "backend-1", "name": "Backend Application Service", "category": "compute"}
    target = {"id": "db-1", "name": "PostgreSQL Database", "category": "database", "technology": "PostgreSQL"}
    res = conn_engine.validate_connection(source, target, protocol="SQL")
    assert res.decision == ValidationDecision.ALLOW
    assert res.severity == ValidationSeverity.INFO
    assert res.is_valid is True
    assert any(i.rule_id == "compatible-application-to-relational-db" for i in res.issues)


def test_application_service_to_mysql_sql_allow(conn_engine):
    """Test 3b: Application Service -> MySQL Database via SQL is ALLOWED with rule compatible-application-to-relational-db."""
    source = {"id": "srv-1", "name": "Backend Application Service", "category": "compute"}
    target = {"id": "mysql-1", "name": "MySQL Database", "category": "database", "technology": "MySQL"}
    res = conn_engine.validate_connection(source, target, protocol="SQL")
    assert res.decision == ValidationDecision.ALLOW
    assert res.severity == ValidationSeverity.INFO
    assert res.is_valid is True
    assert any(i.rule_id == "compatible-application-to-relational-db" for i in res.issues)


def test_application_service_to_mongodb_allow(conn_engine):
    """Test 3c: Application Service -> MongoDB via REST/TCP/Custom protocol is ALLOWED with rule compatible-application-to-document-db."""
    source = {"id": "srv-1", "name": "Backend Application Service", "category": "compute"}
    target = {"id": "mongo-1", "name": "MongoDB", "category": "database"}
    res = conn_engine.validate_connection(source, target, protocol="REST")
    assert res.decision == ValidationDecision.ALLOW
    assert res.severity == ValidationSeverity.INFO
    assert res.is_valid is True
    assert any(i.rule_id == "compatible-application-to-document-db" for i in res.issues)


def test_backend_to_redis_cache_allow(conn_engine):
    """Test 4: Backend Service -> Redis via Cache protocol is ALLOWED."""
    source = {"id": "srv-1", "name": "Backend Service", "category": "compute"}
    target = {"id": "cache-1", "name": "Redis Cache", "category": "database", "technology": "Redis"}
    res = conn_engine.validate_connection(source, target, protocol="Cache")
    assert res.decision == ValidationDecision.ALLOW
    assert res.is_valid is True


def test_backend_to_kafka_kafka_allow(conn_engine):
    """Test 5: Backend Service -> Kafka via Kafka protocol is ALLOWED."""
    source = {"id": "srv-1", "name": "Backend Service", "category": "compute"}
    target = {"id": "kafka-1", "name": "Kafka Cluster", "category": "messaging", "technology": "Kafka"}
    res = conn_engine.validate_connection(source, target, protocol="Kafka")
    assert res.decision == ValidationDecision.ALLOW
    assert res.is_valid is True


def test_backend_to_postgresql_kafka_protocol_block(conn_engine):
    """Test 6: Backend Service -> PostgreSQL via Kafka protocol is BLOCKED (protocol mismatch)."""
    source = {"id": "srv-1", "name": "Backend Service", "category": "compute"}
    target = {"id": "db-1", "name": "PostgreSQL Database", "category": "database", "technology": "PostgreSQL"}
    res = conn_engine.validate_connection(source, target, protocol="Kafka")
    assert res.decision == ValidationDecision.BLOCK
    assert any(i.rule_id == "PROTO-KAFKA-MISMATCH" for i in res.issues)


def test_postgresql_to_browser_reverse_block(conn_engine):
    """Test 7: PostgreSQL -> Browser is BLOCKED (Passive store cannot initiate to client)."""
    source = {"id": "db-1", "name": "PostgreSQL Database", "category": "database"}
    target = {"id": "browser-1", "name": "Browser Client", "category": "client"}
    res = conn_engine.validate_connection(source, target, protocol="SQL")
    assert res.decision == ValidationDecision.BLOCK
    assert any(i.rule_id == "SEC-REVERSE-DB-CLIENT-001" for i in res.issues)


def test_internet_to_postgresql_block(conn_engine):
    """Test 8: Public Internet -> PostgreSQL is BLOCKED (SEC-INTERNET-DB-001)."""
    source = {"id": "net-1", "name": "Public Internet Ingress", "category": "client"}
    target = {"id": "db-1", "name": "PostgreSQL Database", "category": "database"}
    res = conn_engine.validate_connection(source, target, protocol="SQL")
    assert res.decision == ValidationDecision.BLOCK
    assert any(i.rule_id in ["SEC-CLIENT-DATA-001", "SEC-INTERNET-DB-001"] for i in res.issues)


def test_rest_to_postgresql_block(conn_engine):
    """Test 9: REST HTTP directly to PostgreSQL is BLOCKED."""
    source = {"id": "srv-1", "name": "Backend Service", "category": "compute"}
    target = {"id": "db-1", "name": "PostgreSQL Database", "category": "database", "technology": "PostgreSQL"}
    res = conn_engine.validate_connection(source, target, protocol="REST")
    assert res.decision == ValidationDecision.BLOCK
    assert any("REST" in i.rule_id for i in res.issues)


def test_client_to_kafka_warning(conn_engine):
    """Test 10: Client direct to Kafka triggers HIGH_RISK warning."""
    source = {"id": "client-1", "name": "Mobile Client", "category": "client"}
    target = {"id": "kafka-1", "name": "Kafka Broker", "category": "messaging"}
    res = conn_engine.validate_connection(source, target, protocol="Event")
    assert res.decision == ValidationDecision.ALLOW_WITH_WARNING
    assert res.severity == ValidationSeverity.HIGH_RISK
    assert any(i.rule_id == "SEC-INTERNET-BROKER-001" for i in res.issues)


def test_cross_cloud_dependency_warning(conn_engine):
    """Test 11: AWS compute -> Azure blob storage triggers CROSS_CLOUD warning."""
    source = {"id": "srv-1", "name": "AWS EKS Microservice", "category": "compute", "cloudProvider": "aws"}
    target = {"id": "blob-1", "name": "Azure Blob Storage", "category": "database", "cloudProvider": "azure"}
    res = conn_engine.validate_connection(source, target, protocol="Storage")
    assert res.decision == ValidationDecision.ALLOW_WITH_WARNING
    assert res.severity == ValidationSeverity.WARNING
    assert any(i.rule_id == "CLOUD-CROSS-DEPENDENCY-001" for i in res.issues)


# -------------------------------------------------------------
# 2. Graph-Level Validation Tests
# -------------------------------------------------------------

def test_circular_dependency_detection(graph_engine):
    """Test 12: Detects synchronous circular dependency cycle."""
    nodes = [
        {"id": "srv-a", "name": "Service A", "category": "compute"},
        {"id": "srv-b", "name": "Service B", "category": "compute"},
        {"id": "srv-c", "name": "Service C", "category": "compute"},
    ]
    edges = [
        {"id": "e1", "source": "srv-a", "target": "srv-b", "protocol": "REST"},
        {"id": "e2", "source": "srv-b", "target": "srv-c", "protocol": "REST"},
        {"id": "e3", "source": "srv-c", "target": "srv-a", "protocol": "REST"},
    ]
    res = graph_engine.validate_graph(nodes, edges)
    assert len(res.circular_dependencies) > 0
    assert any(i.rule_id == "GRAPH-CIRCULAR-DEPENDENCY" for i in res.issues)
    assert res.status in [ArchitectureStatus.HIGH_RISK, ArchitectureStatus.WARNINGS]


def test_spof_primary_database_detection(graph_engine):
    """Test 13: Detects standalone primary database SPOF under fan-in."""
    nodes = [
        {"id": "srv-1", "name": "Order Service", "category": "compute"},
        {"id": "srv-2", "name": "Payment Service", "category": "compute"},
        {"id": "db-1", "name": "Primary PostgreSQL", "category": "database", "technology": "PostgreSQL"},
    ]
    edges = [
        {"id": "e1", "source": "srv-1", "target": "db-1", "protocol": "SQL"},
        {"id": "e2", "source": "srv-2", "target": "db-1", "protocol": "SQL"},
    ]
    res = graph_engine.validate_graph(nodes, edges)
    assert "db-1" in res.spofs
    assert any(i.rule_id == "SPOF-PRIMARY-DATABASE" for i in res.issues)


def test_broken_edge_reference_detection(graph_engine):
    """Test 14: Detects edge pointing to non-existent node ID."""
    nodes = [
        {"id": "srv-1", "name": "API Service", "category": "compute"},
    ]
    edges = [
        {"id": "e1", "source": "srv-1", "target": "non-existent-db", "protocol": "SQL"},
    ]
    res = graph_engine.validate_graph(nodes, edges)
    assert res.status == ArchitectureStatus.BLOCKED
    assert res.is_valid is False
    assert any(i.rule_id == "GRAPH-BROKEN-EDGE" for i in res.issues)


def test_duplicate_node_id_detection(graph_engine):
    """Test 15: Detects duplicate node IDs in graph."""
    nodes = [
        {"id": "srv-dup", "name": "Service 1", "category": "compute"},
        {"id": "srv-dup", "name": "Service 2", "category": "compute"},
    ]
    edges = []
    res = graph_engine.validate_graph(nodes, edges)
    assert any(i.rule_id == "GRAPH-DUPLICATE-ID" for i in res.issues)
    assert res.status == ArchitectureStatus.BLOCKED


def test_sound_architecture_status(graph_engine):
    """Test 16: Valid 3-tier architecture returns ARCHITECTURALLY_SOUND with no scores."""
    nodes = [
        {"id": "client", "name": "Web App", "category": "client"},
        {"id": "gw", "name": "API Gateway", "category": "network"},
        {"id": "srv", "name": "App Service", "category": "compute"},
        {"id": "db", "name": "PostgreSQL", "category": "database", "technology": "PostgreSQL"},
    ]
    edges = [
        {"id": "e1", "source": "client", "target": "gw", "protocol": "HTTPS"},
        {"id": "e2", "source": "gw", "target": "srv", "protocol": "REST"},
        {"id": "e3", "source": "srv", "target": "db", "protocol": "SQL"},
    ]
    res = graph_engine.validate_graph(nodes, edges)
    assert res.is_valid is True
    assert res.decision == ValidationDecision.ALLOW
    # Verify no numeric score field is returned
    assert not hasattr(res, "score") or res.__dict__.get("score") is None


# -------------------------------------------------------------
# 3. Failure and Scale Simulation Tests
# -------------------------------------------------------------

def test_failure_simulation_existing_component(graph_engine):
    """Test 17: Simulates blast radius of existing database."""
    nodes = [
        {"id": "gw", "name": "API Gateway", "category": "network"},
        {"id": "srv", "name": "User Service", "category": "compute"},
        {"id": "db", "name": "PostgreSQL", "category": "database"},
    ]
    edges = [
        {"id": "e1", "source": "gw", "target": "srv"},
        {"id": "e2", "source": "srv", "target": "db"},
    ]
    res = graph_engine.simulate_failure("PostgreSQL", nodes, edges)
    assert res.exists_in_graph is True
    assert "User Service" in res.direct_dependencies
    assert "API Gateway" in res.affected_components


def test_failure_simulation_nonexistent_component(graph_engine):
    """Test 18: Simulates failure of non-existent Redis component."""
    nodes = [
        {"id": "srv", "name": "User Service", "category": "compute"},
    ]
    edges = []
    res = graph_engine.simulate_failure("Redis", nodes, edges)
    assert res.exists_in_graph is False
    assert "not present" in res.explanation
