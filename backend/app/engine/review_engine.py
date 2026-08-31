from typing import List, Dict, Any, Optional, Set
from ..domain.models import (
    ArchitectureGraph,
    ArchitectureNode,
    ArchitectureEdge,
    ProjectConfig,
    RiskFinding,
)
from ..domain.enums import Severity, NodeCategory

def get_val(item: Any) -> str:
    return item.value if hasattr(item, "value") else str(item)

class ReviewEngine:
    """
    Performs deep graph-level architectural reviews:
    - Single Points of Failure (SPOF)
    - Bottlenecks and unbuffered write congestion
    - Overengineering detection
    - Failure blast-radius tracing
    - Scale stress simulation (10x traffic)
    """

    def analyze_spofs(self, graph: ArchitectureGraph) -> List[RiskFinding]:
        risks: List[RiskFinding] = []
        node_map = {n.id: n for n in graph.nodes}

        # Check for single database without replica
        db_nodes = [n for n in graph.nodes if n.category == NodeCategory.DATABASE or "db" in n.id.lower()]
        if len(db_nodes) == 1:
            db = db_nodes[0]
            incoming = [e for e in graph.edges if e.target == db.id]
            if len(incoming) > 1:
                risks.append(
                    RiskFinding(
                        id=f"spof-{db.id}",
                        title=f"Single Point of Failure: {db.name}",
                        severity=Severity.WARNING,
                        category="RELIABILITY",
                        description=f"Primary database '{db.name}' has multiple incoming connections without a read-replica or multi-AZ failover.",
                        affected_components=[db.id],
                        mitigation_strategy="Deploy Multi-AZ standby replica with automated failover and read-replica distribution.",
                    )
                )

        # Check for single API gateway
        gw_nodes = [n for n in graph.nodes if n.category == NodeCategory.GATEWAY or "gateway" in n.id.lower()]
        if len(gw_nodes) == 1:
            gw = gw_nodes[0]
            risks.append(
                RiskFinding(
                    id=f"spof-{gw.id}",
                    title=f"Single API Gateway Ingress: {gw.name}",
                    severity=Severity.INFO,
                    category="RELIABILITY",
                    description=f"Single API Gateway '{gw.name}' routes all inbound traffic.",
                    affected_components=[gw.id],
                    mitigation_strategy="Ensure API Gateway is deployed as a managed auto-scaling multi-zone ingress (e.g. AWS ALB / Envoy).",
                )
            )

        return risks

    def detect_overengineering(self, config: ProjectConfig, graph: ArchitectureGraph) -> List[RiskFinding]:
        risks: List[RiskFinding] = []
        scale = get_val(config.scale).lower()
        priorities = [get_val(p).lower() for p in config.priorities]

        has_k8s = any("eks" in n.technology.lower() or "k8s" in n.technology.lower() or "kubernetes" in n.technology.lower() for n in graph.nodes)
        has_kafka = any("kafka" in n.technology.lower() for n in graph.nodes)

        if scale in ["<1k", "1k-10k"]:
            if has_k8s and has_kafka:
                risks.append(
                    RiskFinding(
                        id="overeng-k8s-kafka-low-scale",
                        title="Overengineering: Kubernetes + Kafka at Small Scale",
                        severity=Severity.WARNING,
                        category="MAINTAINABILITY",
                        description="Architecture deploys a Kubernetes cluster and Kafka event mesh for sub-10K users, incurring excessive operational cost and management overhead.",
                        affected_components=[n.id for n in graph.nodes if any(k in n.technology.lower() for k in ["eks", "kafka", "k8s"])],
                        mitigation_strategy="Simplify architecture to Serverless Containers (Cloud Run / Fargate) and managed queues (SQS/PubSub) until traffic warrants distributed streaming.",
                    )
                )
            elif has_k8s:
                risks.append(
                    RiskFinding(
                        id="overeng-k8s-low-scale",
                        title="Overengineering: Kubernetes at Small Scale",
                        severity=Severity.INFO,
                        category="MAINTAINABILITY",
                        description="Kubernetes cluster introduces operational overhead exceeding workload requirements for small scale (<10K users).",
                        affected_components=[n.id for n in graph.nodes if "eks" in n.technology.lower() or "k8s" in n.technology.lower()],
                        mitigation_strategy="Consider lightweight container runtimes (ECS Fargate / Cloud Run) to decrease operational maintenance.",
                    )
                )

        return risks

    def trace_failure_blast_radius(self, target_node_id: str, graph: ArchitectureGraph) -> Dict[str, Any]:
        """
        Traces downstream dependency graph when target_node_id fails.
        """
        node_map = {n.id: n for n in graph.nodes}
        if target_node_id not in node_map:
            return {"error": f"Node '{target_node_id}' not found in architecture graph."}

        affected: Set[str] = set()
        queue = [target_node_id]

        while queue:
            curr = queue.pop(0)
            callers = [e.source for e in graph.edges if e.target == curr]
            for caller in callers:
                if caller not in affected and caller != target_node_id:
                    affected.add(caller)
                    queue.append(caller)

        target_node = node_map[target_node_id]
        return {
            "failed_node": target_node_id,
            "failed_node_name": target_node.name,
            "failed_technology": target_node.technology,
            "blast_radius_count": len(affected),
            "directly_affected_nodes": [e.source for e in graph.edges if e.target == target_node_id],
            "transitively_affected_nodes": list(affected),
            "severity": "CRITICAL" if len(affected) >= max(1, len(graph.nodes) // 2) else "MODERATE",
            "impact_summary": f"Failure of {target_node.name} impacts {len(affected)} dependent services.",
            "recommended_circuit_breaker": f"Implement circuit breaker and fallback caching on connections to {target_node.name}.",
        }

    def analyze_scale_bottlenecks(self, graph: ArchitectureGraph, traffic_multiplier: int = 10) -> List[Dict[str, Any]]:
        """
        Simulates 10x traffic multiplier and pinpoints bottleneck components.
        """
        bottlenecks: List[Dict[str, Any]] = []

        for node in graph.nodes:
            tech = (node.technology or "").lower()
            incoming = [e for e in graph.edges if e.target == node.id]

            if node.category == NodeCategory.DATABASE and len(incoming) >= 2:
                bottlenecks.append({
                    "node_id": node.id,
                    "node_name": node.name,
                    "technology": node.technology,
                    "risk_type": "DATABASE_WRITE_CONTENTION",
                    "traffic_multiplier": traffic_multiplier,
                    "vulnerability": f"{node.name} will experience high connection pool exhaustion and lock contention under {traffic_multiplier}x load.",
                    "remediation": "Add read replicas, connection pooling (PgBouncer), and caching layer (Redis)."
                })
            elif node.category == NodeCategory.GATEWAY:
                bottlenecks.append({
                    "node_id": node.id,
                    "node_name": node.name,
                    "technology": node.technology,
                    "risk_type": "INGRESS_CONCURRENCY",
                    "traffic_multiplier": traffic_multiplier,
                    "vulnerability": f"{node.name} requires horizontal auto-scaling and rate-limiting to sustain {traffic_multiplier}x ingress spike.",
                    "remediation": "Enable multi-AZ auto-scaling groups and CDN edge caching."
                })

        return bottlenecks
