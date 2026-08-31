import time
import networkx as nx
from typing import Dict, Any, List, Optional, Set
from ..domain.models.logical_validation import (
    ArchitectureStatus,
    ValidationSeverity,
    ValidationDecision,
    ValidationCategory,
    ValidationIssue,
    GraphValidationSummary,
    GraphValidationResult,
    FailureSimulationResult,
    ScaleSimulationResult,
    QuickFixAction,
    QuickFixActionType,
)
from .connection_compatibility_engine import ConnectionCompatibilityEngine
from ..knowledge.loader import KnowledgeLoader


class GraphValidationEngine:
    def __init__(self):
        self.connection_engine = ConnectionCompatibilityEngine()
        self.loader = KnowledgeLoader.get_instance()

    def validate_graph(
        self,
        nodes: List[Dict[str, Any]],
        edges: List[Dict[str, Any]],
        project_config: Optional[Dict[str, Any]] = None,
    ) -> GraphValidationResult:
        start_time = time.time()
        issues: List[ValidationIssue] = []
        spofs: List[str] = []
        bottlenecks: List[Dict[str, Any]] = []
        circular_dependencies: List[List[str]] = []
        detected_patterns: List[Dict[str, Any]] = []

        if not nodes:
            return GraphValidationResult(
                status=ArchitectureStatus.INSUFFICIENT_INFORMATION,
                is_valid=True,
                decision=ValidationDecision.ALLOW,
                issues=[],
                spofs=[],
                bottlenecks=[],
                circular_dependencies=[],
                summary=GraphValidationSummary(),
                detected_patterns=[],
                execution_time_ms=0.0,
            )

        # Build NetworkX directed graph for topological analytics
        G = nx.DiGraph()
        node_map: Dict[str, Dict[str, Any]] = {}
        seen_ids: Set[str] = set()

        for node in nodes:
            node_id = str(node.get("id", ""))
            if not node_id:
                continue
            
            # Check duplicate IDs
            if node_id in seen_ids:
                issues.append(
                    ValidationIssue(
                        rule_id="GRAPH-DUPLICATE-ID",
                        title="Duplicate Node ID detected",
                        severity=ValidationSeverity.BLOCKED,
                        decision=ValidationDecision.BLOCK,
                        category=ValidationCategory.TOPOLOGY,
                        reason=f"Multiple components share the identifier '{node_id}'. Node IDs must be unique across the graph.",
                        recommendation="Assign unique IDs to all graph elements.",
                        affected_nodes=[node_id],
                        evidence=[f"node_id = {node_id}"],
                    )
                )
            seen_ids.add(node_id)
            node_map[node_id] = node
            G.add_node(node_id, **node)

        # -------------------------------------------------------------
        # 1. Edge & Connection Validation (Broken Edges & Edge Rules)
        # -------------------------------------------------------------
        valid_edges: List[Dict[str, Any]] = []
        for edge in edges:
            edge_id = str(edge.get("id", ""))
            source_id = str(edge.get("source", ""))
            target_id = str(edge.get("target", ""))
            protocol = edge.get("data", {}).get("protocol") if isinstance(edge.get("data"), dict) else edge.get("protocol")

            # Check broken edge references
            if source_id not in node_map or target_id not in node_map:
                missing_id = source_id if source_id not in node_map else target_id
                issues.append(
                    ValidationIssue(
                        rule_id="GRAPH-BROKEN-EDGE",
                        title="Broken connection reference",
                        severity=ValidationSeverity.BLOCKED,
                        decision=ValidationDecision.BLOCK,
                        category=ValidationCategory.TOPOLOGY,
                        reason=f"Connection '{edge_id}' connects to non-existent component '{missing_id}'.",
                        recommendation="Remove severed connection or reconnect to an active node.",
                        affected_edges=[edge_id],
                        evidence=[f"edge_id = {edge_id}", f"missing_node_id = {missing_id}"],
                    )
                )
                continue

            valid_edges.append(edge)
            G.add_edge(source_id, target_id, id=edge_id, protocol=protocol)

            # Run connection compatibility
            conn_res = self.connection_engine.validate_connection(
                source=node_map[source_id],
                target=node_map[target_id],
                protocol=protocol,
            )
            for issue in conn_res.issues:
                issue.affected_edges.append(edge_id)
                issues.append(issue)

        # -------------------------------------------------------------
        # 2. Orphan Node Detection (excluding container boundaries & notes)
        # -------------------------------------------------------------
        for node_id, node in node_map.items():
            data = node.get("data", {}) if isinstance(node.get("data"), dict) else {}
            category = data.get("category", node.get("category", ""))
            shape_type = data.get("shapeType", node.get("shapeType", ""))
            
            # Skip containers and annotation notes
            if category in ["container", "annotation"] or shape_type in ["container", "annotation"]:
                continue

            in_deg = G.in_degree(node_id) if G.has_node(node_id) else 0
            out_deg = G.out_degree(node_id) if G.has_node(node_id) else 0

            if in_deg == 0 and out_deg == 0 and len(nodes) > 1:
                node_name = data.get("name", node.get("name", node_id))
                issues.append(
                    ValidationIssue(
                        rule_id="GRAPH-ORPHAN-NODE",
                        title="Disconnected orphan component",
                        severity=ValidationSeverity.INFO,
                        decision=ValidationDecision.ALLOW,
                        category=ValidationCategory.TOPOLOGY,
                        reason=f"Component '{node_name}' has no incoming or outgoing connections.",
                        recommendation="Connect this component into your application workflow or remove if unneeded.",
                        affected_nodes=[node_id],
                        evidence=[f"in_degree = 0", f"out_degree = 0"],
                    )
                )

        # -------------------------------------------------------------
        # 3. Circular Synchronous Dependency Detection
        # -------------------------------------------------------------
        try:
            cycles = list(nx.simple_cycles(G))
            for cycle in cycles:
                if len(cycle) >= 2:
                    cycle_names = [node_map[nid].get("data", {}).get("name", nid) for nid in cycle if nid in node_map]
                    cycle_str = " ➔ ".join(cycle_names + [cycle_names[0]])
                    circular_dependencies.append(cycle)
                    issues.append(
                        ValidationIssue(
                            rule_id="GRAPH-CIRCULAR-DEPENDENCY",
                            title="Circular dependency cycle detected",
                            severity=ValidationSeverity.HIGH_RISK,
                            decision=ValidationDecision.ALLOW_WITH_WARNING,
                            category=ValidationCategory.TOPOLOGY,
                            reason=f"Circular dependency chain detected: {cycle_str}. Synchronous circular calls cause distributed deadlocks, cascade latency spikes, and deployment coupling.",
                            recommendation="Decouple with an asynchronous message queue, event bus, or inverse dependency injection.",
                            affected_nodes=cycle,
                            evidence=[f"cycle_path = {cycle_str}"],
                            quick_fix=QuickFixAction(
                                action_type=QuickFixActionType.ADD_MESSAGE_QUEUE,
                                label="Decouple with Message Queue",
                                description="Replaces synchronous circular invocation with asynchronous event messaging.",
                                intermediary_component="kafka",
                            ),
                        )
                    )
        except Exception:
            pass

        # -------------------------------------------------------------
        # 4. SPOF (Single Point of Failure) Detection
        # -------------------------------------------------------------
        for node_id, node in node_map.items():
            data = node.get("data", {}) if isinstance(node.get("data"), dict) else {}
            name = str(data.get("name", node.get("name", node_id))).lower()
            category = str(data.get("category", node.get("category", ""))).lower()
            in_deg = G.in_degree(node_id) if G.has_node(node_id) else 0

            # Single Database with multiple dependent services
            if (category == "database" or "postgres" in name or "mysql" in name) and in_deg >= 2:
                has_replica = any(
                    "replica" in str(n.get("data", {}).get("name", "")).lower()
                    or "slave" in str(n.get("data", {}).get("name", "")).lower()
                    for n in node_map.values()
                )
                if not has_replica:
                    spofs.append(node_id)
                    issues.append(
                        ValidationIssue(
                            rule_id="SPOF-PRIMARY-DATABASE",
                            title="Single Point of Failure: Standalone Primary Database",
                            severity=ValidationSeverity.WARNING,
                            decision=ValidationDecision.ALLOW_WITH_WARNING,
                            category=ValidationCategory.RELIABILITY,
                            reason=f"Database '{data.get('name', node_id)}' handles data access for {in_deg} components without an explicitly configured read-replica or failover cluster.",
                            recommendation="Add a read replica or configure automated Multi-AZ failover replication.",
                            affected_nodes=[node_id],
                            evidence=[f"dependent_services_count = {in_deg}", "has_read_replica = False"],
                            quick_fix=QuickFixAction(
                                action_type=QuickFixActionType.ADD_REPLICA,
                                label="Add Read Replica",
                                description="Adds a read-replica node for failover and read offloading.",
                            ),
                        )
                    )

            # Single Ingress Load Balancer
            elif (category == "network" or "gateway" in name or "load-balancer" in name) and in_deg >= 2:
                spof_candidate = True
                if spof_candidate and node_id not in spofs and len(node_map) > 4:
                    spofs.append(node_id)

        # -------------------------------------------------------------
        # 5. Bottleneck Detection (High Fan-In)
        # -------------------------------------------------------------
        for node_id, node in node_map.items():
            in_deg = G.in_degree(node_id) if G.has_node(node_id) else 0
            if in_deg >= 4:
                data = node.get("data", {}) if isinstance(node.get("data"), dict) else {}
                node_name = data.get("name", node.get("name", node_id))
                bottlenecks.append({
                    "node_id": node_id,
                    "name": node_name,
                    "in_degree": in_deg,
                    "reason": f"High fan-in: {in_deg} incoming connections directly converge on {node_name}.",
                })
                issues.append(
                    ValidationIssue(
                        rule_id="PERF-HIGH-FANIN-BOTTLENECK",
                        title=f"Throughput Bottleneck: {node_name}",
                        severity=ValidationSeverity.WARNING,
                        decision=ValidationDecision.ALLOW_WITH_WARNING,
                        category=ValidationCategory.PERFORMANCE,
                        reason=f"Component '{node_name}' has {in_deg} converging incoming connections. Heavy concurrent traffic may cause connection pool exhaustion and elevated queue latency.",
                        recommendation="Introduce a distributed cache layer (Redis) or asynchronous queue to absorb burst spikes.",
                        affected_nodes=[node_id],
                        evidence=[f"in_degree = {in_deg}"],
                        quick_fix=QuickFixAction(
                            action_type=QuickFixActionType.ADD_CACHE_LAYER,
                            label="Insert Redis Cache",
                            description="Places a Redis cache in front of the component to offload repetitive read queries.",
                            intermediary_component="redis",
                        ),
                    )
                )

        # -------------------------------------------------------------
        # 6. Pattern Detection (3-Tier, Microservices, RAG, Event-Driven)
        # -------------------------------------------------------------
        categories = {n.get("data", {}).get("category", n.get("category", "")) for n in node_map.values()}
        names = {str(n.get("data", {}).get("name", n.get("name", ""))).lower() for n in node_map.values()}

        # 3-Tier Web
        if "client" in categories and "database" in categories and ("compute" in categories or "network" in categories):
            detected_patterns.append({
                "id": "PAT-3TIER",
                "name": "3-Tier Web Architecture",
                "confidence": "HIGH",
                "description": "Presentation client layer communicates via ingress/application tier to persistent datastores.",
            })

        # RAG / AI Pipeline
        if any("vector" in name or "llm" in name or "ai" in name or "rag" in name for name in names):
            detected_patterns.append({
                "id": "PAT-RAG",
                "name": "Retrieval-Augmented Generation (RAG) Pipeline",
                "confidence": "HIGH",
                "description": "AI/LLM orchestration interacting with vector embedding indices and knowledge stores.",
            })

        # Event-Driven Streaming
        if "messaging" in categories or any("kafka" in name or "rabbit" in name for name in names):
            detected_patterns.append({
                "id": "PAT-EVENT-DRIVEN",
                "name": "Event-Driven Message Topology",
                "confidence": "HIGH",
                "description": "Decoupled asynchronous communication mediated through an event log or message broker.",
            })

        # Microservices
        compute_nodes = [nid for nid, n in node_map.items() if n.get("data", {}).get("category", n.get("category", "")) == "compute"]
        if len(compute_nodes) >= 3 and ("network" in categories or any("gateway" in name for name in names)):
            detected_patterns.append({
                "id": "PAT-MICROSERVICES",
                "name": "Distributed Microservices",
                "confidence": "HIGH",
                "description": "Multiple independent application services connected through ingress routing and persistent backing services.",
            })

        # -------------------------------------------------------------
        # 7. Summary & Qualitative Architecture Status Determination
        # -------------------------------------------------------------
        blocked_count = sum(1 for i in issues if i.severity == ValidationSeverity.BLOCKED)
        high_risk_count = sum(1 for i in issues if i.severity == ValidationSeverity.HIGH_RISK)
        warning_count = sum(1 for i in issues if i.severity == ValidationSeverity.WARNING)
        info_count = sum(1 for i in issues if i.severity == ValidationSeverity.INFO)

        # Strictly Qualitative Status resolution
        if blocked_count > 0:
            status = ArchitectureStatus.BLOCKED
            decision = ValidationDecision.BLOCK
            is_valid = False
        elif high_risk_count > 0:
            status = ArchitectureStatus.HIGH_RISK
            decision = ValidationDecision.ALLOW_WITH_WARNING
            is_valid = True
        elif warning_count > 0:
            status = ArchitectureStatus.WARNINGS
            decision = ValidationDecision.ALLOW_WITH_WARNING
            is_valid = True
        else:
            status = ArchitectureStatus.ARCHITECTURALLY_SOUND
            decision = ValidationDecision.ALLOW
            is_valid = True

        summary = GraphValidationSummary(
            total_nodes=len(node_map),
            total_edges=len(valid_edges),
            total_issues=len(issues),
            blocked_count=blocked_count,
            high_risk_count=high_risk_count,
            warning_count=warning_count,
            info_count=info_count,
            detected_patterns=[p["name"] for p in detected_patterns],
        )

        execution_time_ms = round((time.time() - start_time) * 1000, 2)

        return GraphValidationResult(
            status=status,
            is_valid=is_valid,
            decision=decision,
            issues=issues,
            spofs=spofs,
            bottlenecks=bottlenecks,
            circular_dependencies=circular_dependencies,
            summary=summary,
            detected_patterns=detected_patterns,
            execution_time_ms=execution_time_ms,
        )

    def simulate_failure(
        self,
        target_component_name: str,
        nodes: List[Dict[str, Any]],
        edges: List[Dict[str, Any]],
    ) -> FailureSimulationResult:
        """Traces actual component dependency blast radius without hallucinating nodes."""
        G = nx.DiGraph()
        target_id = None
        target_name = target_component_name.strip()
        target_name_lower = target_name.lower()

        node_map: Dict[str, Dict[str, Any]] = {}
        for node in nodes:
            node_id = str(node.get("id", ""))
            name = str(node.get("data", {}).get("name", node.get("name", node_id)))
            node_map[node_id] = node
            G.add_node(node_id, name=name)

            if (
                node_id.lower() == target_name_lower
                or name.lower() == target_name_lower
                or target_name_lower in name.lower()
            ):
                target_id = node_id

        if not target_id or target_id not in node_map:
            return FailureSimulationResult(
                target_component=target_name,
                exists_in_graph=False,
                affected_components=[],
                direct_dependencies=[],
                indirect_dependencies=[],
                fallback_available=False,
                explanation=f"{target_name} is not present in the current architecture topology.",
                recommendations=["Ensure the component exists in the graph before simulating its outage."],
            )

        for edge in edges:
            source = str(edge.get("source", ""))
            target = str(edge.get("target", ""))
            if source in node_map and target in node_map:
                G.add_edge(source, target)

        # Direct dependencies (nodes that call target or target calls)
        direct_callers = list(G.predecessors(target_id)) if G.has_node(target_id) else []
        direct_callees = list(G.successors(target_id)) if G.has_node(target_id) else []
        direct_all = list(set(direct_callers + direct_callees))

        # Indirect dependencies (reverse reachability: who depends on callers)
        all_upstream = list(nx.ancestors(G, target_id)) if G.has_node(target_id) else []
        indirect_nodes = [nid for nid in all_upstream if nid not in direct_callers and nid != target_id]

        def _get_name(nid: str) -> str:
            n = node_map.get(nid, {})
            data = n.get("data", {}) if isinstance(n.get("data"), dict) else {}
            return str(data.get("name") or n.get("name") or nid)

        affected_names = [_get_name(nid) for nid in set(direct_all + all_upstream)]
        direct_names = [_get_name(nid) for nid in direct_all]
        indirect_names = [_get_name(nid) for nid in indirect_nodes]

        # Check for explicitly modeled fallbacks (e.g. read replica, secondary cache)
        fallback_available = any(
            "replica" in _get_name(nid).lower()
            or "fallback" in _get_name(nid).lower()
            for nid in node_map.keys()
        )

        target_actual_name = _get_name(target_id)

        if fallback_available:
            severity = ValidationSeverity.WARNING
            explanation = f"Outage of '{target_actual_name}' will affect {len(affected_names)} dependent components ({', '.join(direct_names) or 'none'}), but failover/replica nodes are present to mitigate complete service failure."
        else:
            severity = ValidationSeverity.HIGH_RISK if len(affected_names) > 0 else ValidationSeverity.INFO
            explanation = f"Outage of '{target_actual_name}' will directly impact {len(direct_names)} upstream services ({', '.join(direct_names) or 'none'}) and cascade to {len(indirect_names)} indirect workloads with no automated fallback detected."

        recommendations = [
            f"Implement circuit breakers and timeout policies on all services calling '{target_actual_name}'.",
            f"Provision automated multi-zone replication or secondary read-replicas for '{target_actual_name}'.",
        ]

        return FailureSimulationResult(
            target_component=target_actual_name,
            exists_in_graph=True,
            affected_components=affected_names,
            direct_dependencies=direct_names,
            indirect_dependencies=indirect_names,
            fallback_available=fallback_available,
            fallback_details="Secondary replica/failover node detected" if fallback_available else "No secondary node detected",
            failure_impact_severity=severity,
            explanation=explanation,
            recommendations=recommendations,
        )

    def simulate_scale(
        self,
        scale_factor: str,
        nodes: List[Dict[str, Any]],
        edges: List[Dict[str, Any]],
    ) -> ScaleSimulationResult:
        """Traces ingress-to-data flow to identify throughput bottlenecks under scale."""
        ingress_path: List[str] = []
        likely_bottlenecks: List[Dict[str, Any]] = []
        scaling_recommendations: List[str] = []
        missing_info: List[str] = []

        node_map = {str(n.get("id", "")): n for n in nodes}
        client_nodes = [nid for nid, n in node_map.items() if n.get("data", {}).get("category", "") == "client"]
        db_nodes = [nid for nid, n in node_map.items() if n.get("data", {}).get("category", "") == "database"]
        cache_nodes = [nid for nid, n in node_map.items() if "redis" in str(n.get("data", {}).get("name", "")).lower()]

        for nid, n in node_map.items():
            name = n.get("data", {}).get("name", nid)
            ingress_path.append(name)

        if db_nodes and not cache_nodes:
            likely_bottlenecks.append({
                "component": "Primary Relational Database",
                "reason": f"Under {scale_factor} load, direct queries from application services will saturate database connection pools without a caching layer.",
                "solution": "Add Redis caching in front of relational database reads.",
            })
            scaling_recommendations.append("Deploy a distributed Redis cluster to offload 80%+ of database read traffic.")

        scaling_recommendations.extend([
            f"Configure horizontal pod autoscaling (HPA) for compute microservices up to {scale_factor} concurrency limits.",
            "Enable connection pooling (PgBouncer / AWS RDS Proxy) to prevent backend database connection exhaustion.",
        ])

        return ScaleSimulationResult(
            scale_factor=scale_factor,
            ingress_path=ingress_path[:6],
            likely_bottlenecks=likely_bottlenecks,
            scaling_recommendations=scaling_recommendations,
            unbounded_queues=[],
            missing_information=missing_info,
        )
