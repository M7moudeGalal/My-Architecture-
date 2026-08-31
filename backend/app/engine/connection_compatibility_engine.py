import time
from typing import Dict, Any, List, Optional
from ..domain.models.logical_validation import (
    ValidationSeverity,
    ValidationDecision,
    ValidationCategory,
    ValidationIssue,
    ConnectionValidationResult,
    QuickFixAction,
    QuickFixActionType,
)
from ..knowledge.loader import KnowledgeLoader


class ConnectionCompatibilityEngine:
    def __init__(self):
        self.loader = KnowledgeLoader.get_instance()

    def _resolve_component_info(self, node: Dict[str, Any]) -> Dict[str, Any]:
        """Resolves rich semantic metadata for a node from knowledge base or node data."""
        data = node.get("data", {}) if isinstance(node.get("data"), dict) else {}
        node_id = str(node.get("id", ""))
        name = str(data.get("name", node.get("name", node_id))).lower()
        tech = str(data.get("technology", node.get("technology", ""))).lower()
        category = str(data.get("category", node.get("category", ""))).lower()
        cloud = str(
            data.get("cloudProvider")
            or data.get("cloud")
            or node.get("cloudProvider")
            or node.get("cloud")
            or ""
        ).lower()

        # Try semantic match in knowledge base
        kb_info = (
            self.loader.get_logical_component(node_id)
            or self.loader.get_logical_component(name)
            or self.loader.get_logical_component(tech)
            or self.loader.get_logical_component(category)
        )

        resolved = {
            "id": node_id,
            "name": data.get("name", node.get("name", node_id)),
            "category": category,
            "technology": tech,
            "cloud": cloud,
            "layer": "APPLICATION",
            "can_initiate": [],
            "can_receive": [],
            "cannot_directly_access": [],
            "accepts": [],
            "is_database": False,
            "is_client": False,
            "is_messaging": False,
            "is_cache": False,
            "is_gateway": False,
        }

        if kb_info:
            resolved.update(kb_info)
            if cloud:
                resolved["cloud"] = cloud
        else:
            # Heuristic detection if not in KB
            if any(c in name or c in tech or c in category for c in ["client", "browser", "web-app", "mobile", "frontend", "ui"]):
                resolved["category"] = "client"
                resolved["layer"] = "PRESENTATION"
                resolved["is_client"] = True
                resolved["cannot_directly_access"] = ["database", "cache", "messaging"]
            elif any(d in name or d in tech or d in category for d in ["postgres", "mysql", "database", "mongo", "db", "aurora", "rds"]):
                resolved["category"] = "database"
                resolved["layer"] = "DATA"
                resolved["is_database"] = True
                resolved["accepts"] = ["SQL"]
            elif any(k in name or k in tech or k in category for k in ["kafka", "queue", "messaging", "rabbitmq", "sqs"]):
                resolved["category"] = "messaging"
                resolved["is_messaging"] = True
                resolved["accepts"] = ["Kafka", "Event"]
            elif any(c in name or c in tech or c in category for c in ["redis", "cache", "memcached"]):
                resolved["category"] = "database"
                resolved["layer"] = "DATA"
                resolved["is_cache"] = True
                resolved["accepts"] = ["Cache"]
            elif any(g in name or g in tech or g in category for g in ["gateway", "load-balancer", "proxy", "ingress"]):
                resolved["category"] = "network"
                resolved["layer"] = "EDGE"
                resolved["is_gateway"] = True

        return resolved

    def validate_connection(
        self,
        source: Dict[str, Any],
        target: Dict[str, Any],
        protocol: Optional[str] = None,
        direction: str = "outbound",
        graph_context: Optional[Dict[str, Any]] = None,
        is_user_override: bool = False,
    ) -> ConnectionValidationResult:
        start_time = time.time()
        source_info = self._resolve_component_info(source)
        target_info = self._resolve_component_info(target)
        protocol_clean = (protocol or "").strip()
        protocol_upper = protocol_clean.upper()

        issues: List[ValidationIssue] = []
        recommended_protocols: List[str] = []
        recommended_path: Optional[List[str]] = None
        quick_fix: Optional[QuickFixAction] = None

        # -------------------------------------------------------------
        # 1. Reverse Initiation Check (Databases cannot initiate to Client)
        # -------------------------------------------------------------
        if (source_info.get("is_database") or source_info.get("category") == "database") and (
            target_info.get("is_client") or target_info.get("category") == "client" or target_info.get("layer") == "PRESENTATION"
        ):
            issues.append(
                ValidationIssue(
                    rule_id="SEC-REVERSE-DB-CLIENT-001",
                    title="Reverse database-to-client initiation",
                    severity=ValidationSeverity.BLOCKED,
                    decision=ValidationDecision.BLOCK,
                    category=ValidationCategory.DIRECTION,
                    reason=f"Databases ({source_info['name']}) are passive state stores and cannot initiate outbound network connections to client interfaces ({target_info['name']}).",
                    recommendation="Reverse the connection direction so the client or an application service initiates the query to the datastore.",
                    affected_nodes=[source_info["id"], target_info["id"]],
                    evidence=[
                        f"source_component.category = {source_info['category']}",
                        f"target_component.category = {target_info['category']}",
                        "passive_state_store_cannot_initiate = True",
                    ],
                    quick_fix=QuickFixAction(
                        action_type=QuickFixActionType.CHANGE_PROTOCOL,
                        label="Reverse Direction",
                        description="Reverses the request flow so client or backend initiates connection.",
                    ),
                )
            )

        # -------------------------------------------------------------
        # 2. Direct Client to Database Security Check (BLOCK)
        # -------------------------------------------------------------
        if (source_info.get("is_client") or source_info.get("category") == "client") and (
            target_info.get("is_database") or target_info.get("category") == "database"
        ):
            recommended_path = [
                source_info["name"],
                "API Gateway",
                "Backend Application Service",
                target_info["name"],
            ]
            quick_fix = QuickFixAction(
                action_type=QuickFixActionType.INSERT_INTERMEDIARY,
                label="Insert Backend Service",
                description="Places an API Gateway and Backend application service between the client and database.",
                intermediary_component="backend-service",
                recommended_protocol="HTTPS",
            )
            issues.append(
                ValidationIssue(
                    rule_id="SEC-CLIENT-DATA-001",
                    title="Direct client-to-database connection",
                    severity=ValidationSeverity.BLOCKED,
                    decision=ValidationDecision.BLOCK,
                    category=ValidationCategory.SECURITY,
                    reason=f"Client applications ({source_info['name']}) must not directly connect to databases ({target_info['name']}). This exposes database credentials, bypasses access controls, and violates zero-trust principles.",
                    recommendation="Insert an API Gateway and backend application service between the client and the database.",
                    affected_nodes=[source_info["id"], target_info["id"]],
                    evidence=[
                        f"source_component.layer = {source_info['layer']}",
                        f"target_component.layer = {target_info['layer']}",
                        "direct_client_data_access_forbidden = True",
                    ],
                    quick_fix=quick_fix,
                )
            )

        # -------------------------------------------------------------
        # 3. Internet / Public Direct Database Exposure Check
        # -------------------------------------------------------------
        source_name_lower = source_info["name"].lower()
        if ("internet" in source_name_lower or "external" in source_name_lower) and (
            target_info.get("is_database") or target_info.get("category") == "database"
        ):
            issues.append(
                ValidationIssue(
                    rule_id="SEC-INTERNET-DB-001",
                    title="Direct Internet exposure of database",
                    severity=ValidationSeverity.BLOCKED,
                    decision=ValidationDecision.BLOCK,
                    category=ValidationCategory.SECURITY,
                    reason=f"Databases ({target_info['name']}) must reside inside isolated private networks (VPC subnets) and must not accept direct ingress from the public internet.",
                    recommendation="Isolate the database inside a private subnet and route traffic through authenticated backend services.",
                    affected_nodes=[source_info["id"], target_info["id"]],
                    evidence=[
                        "source = public_internet",
                        f"target_component = {target_info['name']}",
                        "unprotected_database_port_exposure = True",
                    ],
                    quick_fix=QuickFixAction(
                        action_type=QuickFixActionType.MOVE_TO_PRIVATE_SUBNET,
                        label="Isolate in Private Subnet",
                        description="Removes public ingress and places the datastore behind private security boundaries.",
                    ),
                )
            )

        # -------------------------------------------------------------
        # 4. Protocol Compatibility & Specific Rule Precedence
        # -------------------------------------------------------------
        target_name_lower = target_info["name"].lower()
        target_tech_lower = target_info["technology"].lower()
        target_id_lower = str(target_info.get("id", "")).lower()
        target_accepts = [str(p).upper() for p in target_info.get("accepts", [])]

        is_relational_db = (
            any(r in target_name_lower or r in target_tech_lower or r in target_id_lower for r in ["postgres", "mysql", "aurora", "rds", "sql", "relational", "sqlite", "mariadb"])
            or target_info.get("db_type") == "relational"
            or "SQL" in target_accepts
        )
        is_document_db = (
            any(d in target_name_lower or d in target_tech_lower or d in target_id_lower for d in ["mongo", "documentdb", "couchdb"])
            or target_info.get("db_type") == "document"
        )
        is_kafka_broker = (
            any(k in target_name_lower or k in target_tech_lower or k in target_id_lower for k in ["kafka", "redpanda", "stream-processor", "flink"])
            or "KAFKA" in target_accepts
        )
        is_redis_cache = (
            any(c in target_name_lower or c in target_tech_lower or c in target_id_lower for c in ["redis", "cache", "memcached", "dragonfly"])
            or "CACHE" in target_accepts
        )
        is_vector_db = (
            any(v in target_name_lower or v in target_tech_lower or v in target_id_lower for v in ["vector", "pinecone", "milvus", "qdrant", "chroma"])
            or "VECTOR" in target_accepts
        )
        is_storage = (
            any(s in target_name_lower or s in target_tech_lower or s in target_id_lower for s in ["s3", "blob", "gcs", "minio", "storage"])
            or "STORAGE" in target_accepts
        )

        # Populate recommended protocols
        if is_relational_db:
            recommended_protocols.append("SQL")
        if is_document_db:
            recommended_protocols.extend(["REST", "TCP", "Custom"])
        if is_kafka_broker:
            recommended_protocols.extend(["Kafka", "Event"])
        if is_redis_cache:
            recommended_protocols.extend(["Cache", "TCP"])
        if is_vector_db:
            recommended_protocols.extend(["Vector", "REST", "gRPC"])
        if is_storage:
            recommended_protocols.extend(["Storage", "HTTPS", "REST"])
        if target_info.get("category") in ["compute", "network", "service"]:
            recommended_protocols.extend(["HTTPS", "REST", "gRPC", "WebSocket"])

        is_source_compute = (
            source_info.get("layer") in ["APPLICATION", "COMPUTE"]
            or source_info.get("category") in ["compute", "service", "backend-service", "microservice"]
            or not source_info.get("is_client", False)
        )

        # Explicit Compatibility Rule 1: Application Service -> Relational Database with SQL
        if is_source_compute and is_relational_db and (protocol_upper == "SQL" or not protocol_upper):
            issues.append(
                ValidationIssue(
                    rule_id="compatible-application-to-relational-db",
                    title="Compatible Application to Relational Database",
                    severity=ValidationSeverity.INFO,
                    decision=ValidationDecision.ALLOW,
                    category=ValidationCategory.COMPATIBILITY,
                    reason=f"Application service '{source_info['name']}' connects to relational database '{target_info['name']}' using valid SQL protocol.",
                    recommendation="Maintain connection pooling (e.g. PgBouncer) for high-scale concurrency.",
                    affected_nodes=[source_info["id"], target_info["id"]],
                    evidence=[
                        f"source_layer = {source_info.get('layer', 'APPLICATION')}",
                        f"target_layer = {target_info.get('layer', 'DATA')}",
                        "protocol = SQL",
                        "database_access_authorized = True",
                    ],
                )
            )

        # Explicit Compatibility Rule 2: Application Service -> Document Database (MongoDB)
        elif is_source_compute and is_document_db and (protocol_upper in ["REST", "TCP", "CUSTOM", "MONGODB"] or not protocol_upper):
            issues.append(
                ValidationIssue(
                    rule_id="compatible-application-to-document-db",
                    title="Compatible Application to Document Database",
                    severity=ValidationSeverity.INFO,
                    decision=ValidationDecision.ALLOW,
                    category=ValidationCategory.COMPATIBILITY,
                    reason=f"Application service '{source_info['name']}' connects to document database '{target_info['name']}' using valid wire protocol.",
                    recommendation="Ensure index optimization for queried fields.",
                    affected_nodes=[source_info["id"], target_info["id"]],
                    evidence=["target_type = document_db", "protocol_valid = True"],
                )
            )

        if protocol_upper:
            # SQL Protocol checks
            if protocol_upper == "SQL":
                if not is_relational_db and not target_info.get("is_database"):
                    issues.append(
                        ValidationIssue(
                            rule_id="PROTO-SQL-MISMATCH",
                            title="Invalid SQL protocol destination",
                            severity=ValidationSeverity.BLOCKED,
                            decision=ValidationDecision.BLOCK,
                            category=ValidationCategory.PROTOCOL,
                            reason=f"Target component '{target_info['name']}' does not accept relational SQL queries. SQL is only valid for relational databases (PostgreSQL, MySQL, Aurora, etc.).",
                            recommendation=f"Use a supported protocol for {target_info['name']} (e.g. {', '.join(recommended_protocols) or 'REST/Event'}).",
                            affected_nodes=[source_info["id"], target_info["id"]],
                            evidence=[
                                "protocol = SQL",
                                f"target.accepted_protocols = {target_info.get('accepts', [])}",
                            ],
                            quick_fix=QuickFixAction(
                                action_type=QuickFixActionType.CHANGE_PROTOCOL,
                                label=f"Change to {recommended_protocols[0] if recommended_protocols else 'REST'}",
                                description="Switches the connector protocol to match the target capability.",
                                recommended_protocol=recommended_protocols[0] if recommended_protocols else "REST",
                            ),
                        )
                    )

            # Kafka Protocol checks
            elif protocol_upper == "KAFKA":
                if not is_kafka_broker and not target_info.get("is_messaging"):
                    issues.append(
                        ValidationIssue(
                            rule_id="PROTO-KAFKA-MISMATCH",
                            title="Invalid Kafka protocol destination",
                            severity=ValidationSeverity.BLOCKED,
                            decision=ValidationDecision.BLOCK,
                            category=ValidationCategory.PROTOCOL,
                            reason=f"Kafka is not a valid direct database query protocol. Component '{target_info['name']}' is not a Kafka message broker or stream endpoint.",
                            recommendation=f"Use an appropriate protocol for {target_info['name']} (e.g. {', '.join(recommended_protocols) or 'SQL/REST'}).",
                            affected_nodes=[source_info["id"], target_info["id"]],
                            evidence=[
                                "protocol = Kafka",
                                f"target.category = {target_info['category']}",
                            ],
                            quick_fix=QuickFixAction(
                                action_type=QuickFixActionType.CHANGE_PROTOCOL,
                                label=f"Change to {recommended_protocols[0] if recommended_protocols else 'SQL'}",
                                description="Switches protocol to match destination capability.",
                                recommended_protocol=recommended_protocols[0] if recommended_protocols else "SQL",
                            ),
                        )
                    )

            # REST protocol to raw relational DB check
            elif protocol_upper == "REST" and is_relational_db and not source_info.get("is_client"):
                issues.append(
                    ValidationIssue(
                        rule_id="PROTO-REST-RELATIONAL-MISMATCH",
                        title="Relational database requires SQL driver protocol",
                        severity=ValidationSeverity.BLOCKED,
                        decision=ValidationDecision.BLOCK,
                        category=ValidationCategory.PROTOCOL,
                        reason=f"Relational databases do not expose native REST endpoints. Relational database '{target_info['name']}' requires SQL driver protocol for direct backend access.",
                        recommendation="Use native SQL protocol for direct backend-to-database communication or insert an API service.",
                        affected_nodes=[source_info["id"], target_info["id"]],
                        evidence=[
                            "protocol = REST",
                            f"target_is_relational_db = True",
                        ],
                        quick_fix=QuickFixAction(
                            action_type=QuickFixActionType.CHANGE_PROTOCOL,
                            label="Change protocol to SQL",
                            description="Sets the connection protocol to native SQL.",
                            recommended_protocol="SQL",
                        ),
                    )
                )

            # Cache protocol check
            elif protocol_upper == "CACHE" and not is_redis_cache and not target_info.get("is_cache"):
                issues.append(
                    ValidationIssue(
                        rule_id="PROTO-CACHE-MISMATCH",
                        title="Invalid Cache protocol destination",
                        severity=ValidationSeverity.BLOCKED,
                        decision=ValidationDecision.BLOCK,
                        category=ValidationCategory.PROTOCOL,
                        reason=f"Target component '{target_info['name']}' is not an in-memory cache store.",
                        recommendation="Use Cache protocol only when connecting to Redis, Memcached, or Dragonfly.",
                        affected_nodes=[source_info["id"], target_info["id"]],
                        evidence=["protocol = Cache", f"target = {target_info['name']}"],
                    )
                )

        # -------------------------------------------------------------
        # 5. Client Direct to Message Broker Warning (HIGH_RISK)
        # -------------------------------------------------------------
        if (source_info.get("is_client") or source_info.get("category") == "client") and (
            target_info.get("is_messaging") or target_info.get("category") == "messaging"
        ):
            issues.append(
                ValidationIssue(
                    rule_id="SEC-INTERNET-BROKER-001",
                    title="Public client direct to message broker",
                    severity=ValidationSeverity.HIGH_RISK,
                    decision=ValidationDecision.ALLOW_WITH_WARNING,
                    category=ValidationCategory.SECURITY,
                    reason=f"Exposing message broker '{target_info['name']}' directly to public client applications introduces Denial-of-Service risks and bypasses payload validation.",
                    recommendation="Route client event submissions through an API Gateway or Ingestion Proxy.",
                    affected_nodes=[source_info["id"], target_info["id"]],
                    evidence=[
                        f"source.category = {source_info['category']}",
                        f"target.category = {target_info['category']}",
                    ],
                    quick_fix=QuickFixAction(
                        action_type=QuickFixActionType.INSERT_INTERMEDIARY,
                        label="Insert Ingestion Gateway",
                        description="Places an Ingress API Gateway in front of the message broker.",
                        intermediary_component="api-gateway",
                        recommended_protocol="HTTPS",
                    ),
                )
            )

        # -------------------------------------------------------------
        # 6. Cross-Cloud Dependency Warning
        # -------------------------------------------------------------
        source_cloud = source_info.get("cloud", "")
        target_cloud = target_info.get("cloud", "")
        if (
            source_cloud
            and target_cloud
            and source_cloud not in ["generic", "on-prem", ""]
            and target_cloud not in ["generic", "on-prem", ""]
            and source_cloud != target_cloud
        ):
            issues.append(
                ValidationIssue(
                    rule_id="CLOUD-CROSS-DEPENDENCY-001",
                    title="Cross-Cloud Managed Dependency",
                    severity=ValidationSeverity.WARNING,
                    decision=ValidationDecision.ALLOW_WITH_WARNING,
                    category=ValidationCategory.CLOUD,
                    reason=f"Workload in {source_cloud.upper()} ({source_info['name']}) directly depends on a managed service in {target_cloud.upper()} ({target_info['name']}). This introduces cross-cloud latency, egress bandwidth costs, and multi-vendor operational complexity.",
                    recommendation=f"If multi-cloud is not strictly required, use the native managed equivalent in {source_cloud.upper()}.",
                    affected_nodes=[source_info["id"], target_info["id"]],
                    evidence=[
                        f"source.cloudProvider = {source_cloud}",
                        f"target.cloudProvider = {target_cloud}",
                    ],
                )
            )

        # -------------------------------------------------------------
        # Decision Synthesis
        # -------------------------------------------------------------
        has_blocks = any(i.decision == ValidationDecision.BLOCK for i in issues)
        has_high_risk = any(i.severity == ValidationSeverity.HIGH_RISK for i in issues)
        has_warnings = any(
            i.decision == ValidationDecision.ALLOW_WITH_WARNING
            or i.severity in [ValidationSeverity.WARNING, ValidationSeverity.HIGH_RISK]
            for i in issues
        )

        if has_blocks:
            decision = ValidationDecision.BLOCK
            severity = ValidationSeverity.BLOCKED
            is_valid = False
        elif has_high_risk:
            decision = ValidationDecision.ALLOW_WITH_WARNING
            severity = ValidationSeverity.HIGH_RISK
            is_valid = True
        elif has_warnings:
            decision = ValidationDecision.ALLOW_WITH_WARNING
            severity = ValidationSeverity.WARNING
            is_valid = True
        else:
            decision = ValidationDecision.ALLOW
            severity = ValidationSeverity.INFO
            is_valid = True

        execution_time_ms = round((time.time() - start_time) * 1000, 2)

        return ConnectionValidationResult(
            decision=decision,
            severity=severity,
            is_valid=is_valid,
            issues=issues,
            recommended_protocols=recommended_protocols,
            recommended_path=recommended_path,
            quick_fix=quick_fix or (issues[0].quick_fix if issues and issues[0].quick_fix else None),
            source_id=source_info["id"],
            target_id=target_info["id"],
            protocol=protocol,
            execution_time_ms=execution_time_ms,
        )
