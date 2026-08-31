import re
from typing import List, Dict, Any, Optional
from ..domain.models import (
    ArchitectureState,
    ArchitectureGraph,
    ArchitectureNode,
    ArchitectureEdge,
    ProjectConfig,
)
from ..domain.enums import NodeCategory

def get_val(item: Any) -> str:
    return item.value if hasattr(item, "value") else str(item)

class ExplanationEngine:
    """
    Grounded Architecture Explanation Engine.
    All reasoning begins from the canonical ArchitectureState.
    Never invents unverified operational thresholds, configurations, or percentage savings.
    Strictly separates: CURRENT STATE, EVIDENCE, RECOMMENDATION, ASSUMPTION, UNKNOWN.
    """

    def explain_architecture(
        self,
        config: ProjectConfig,
        graph: ArchitectureGraph,
        state: Optional[ArchitectureState] = None
    ) -> str:
        """
        Answers: 'Why did you choose this architecture?'
        Grounded strictly in actual style, components, technologies, requirements, and constraints.
        """
        arch_style = get_val(config.architecture).replace('_', ' ').title()
        cloud_name = get_val(config.cloud).upper()
        database_name = get_val(config.database).upper()
        scale_name = get_val(config.scale)
        priorities = [get_val(p).title() for p in config.priorities]

        node_names = [f"{n.name} ({n.technology})" for n in graph.nodes]
        edge_summaries = [f"{e.source} ➡️ {e.target} [{get_val(e.protocol).upper()}]" for e in graph.edges[:6]]

        # Style explanation
        style_reason = ""
        if "Microservices" in arch_style:
            style_reason = "Microservices topology was chosen to provide autonomous deployability and independent service scaling per domain boundary."
        elif "Modular Monolith" in arch_style:
            style_reason = "Modular Monolith was chosen to enforce strict domain boundaries with zero network latency overhead and simplified deployment operations."
        elif "Event Driven" in arch_style:
            style_reason = "Event-Driven architecture was selected to decouple service producers and consumers through asynchronous event streams."
        elif "Serverless" in arch_style:
            style_reason = "Serverless architecture was chosen for on-demand autoscaling and pay-per-execution cost efficiency."
        else:
            style_reason = f"{arch_style} topology selected to match the declared project domain and scaling requirements."

        # Tradeoffs based on actual state
        tradeoffs: List[str] = []
        if "Microservices" in arch_style:
            tradeoffs.append("Increased operational complexity and distributed network latency between services.")
        elif "Modular Monolith" in arch_style:
            tradeoffs.append("Shared compute runtime requiring coordinated deployments across domain modules.")
        if any(n.category == NodeCategory.CACHE for n in graph.nodes):
            tradeoffs.append("In-memory cache introduces cache invalidation complexity and eventual consistency lag.")
        if any(n.category == NodeCategory.QUEUE for n in graph.nodes):
            tradeoffs.append("Asynchronous queues require idempotent consumer handling to prevent duplicate message processing.")

        lines = [
            f"### 🏛️ Architecture Rationale: {arch_style} on {cloud_name}",
            "",
            "**CURRENT STATE:**",
            f"- **Architecture Style:** {arch_style}",
            f"- **Cloud Platform:** {cloud_name}",
            f"- **Primary Database:** {database_name}",
            f"- **Target Scale:** {scale_name} active users",
            f"- **Active Components ({len(graph.nodes)}):** {', '.join(node_names)}",
            "",
            "**EVIDENCE & REQUIREMENT ALIGNMENT:**",
            f"- **Style Decision:** {style_reason}",
            f"- **Declared Priorities:** Supported for {', '.join(priorities) if priorities else 'Standard Web Profile'}.",
            f"- **Component Topology:** {len(graph.edges)} verified connections active: {'; '.join(edge_summaries[:4])}.",
            "",
            "**TRADEOFFS:**",
        ]
        for t in tradeoffs:
            lines.append(f"- {t}")

        lines.extend([
            "",
            "**UNKNOWN:**",
            "- Workload telemetry, query access distributions, and production resource utilization are not currently defined.",
            "",
            "**RECOMMENDATIONS (Optional Enhancements):**",
            "- If distributed tracing is required, OpenTelemetry collectors may be integrated at the API Gateway ingress.",
            "- If zero-downtime releases are required, rolling canary deployment strategies may be configured in CI/CD."
        ])

        return "\n".join(lines)

    def explain_component_or_database(
        self,
        query_term: str,
        config: ProjectConfig,
        graph: ArchitectureGraph,
        state: Optional[ArchitectureState] = None
    ) -> str:
        """
        Explains why a specific technology (e.g. PostgreSQL, Redis, Kafka) is present.
        If the component does NOT exist in the graph, returns explicit non-existence notice.
        Never invents operational metrics like '80% write IOPS' or unconfigured snapshots.
        """
        term_lower = query_term.lower()

        # Find matching nodes in current graph
        matching_nodes = [
            n for n in graph.nodes
            if ("redis" in term_lower and ("redis" in n.technology.lower() or "redis" in n.id.lower() or n.category == NodeCategory.CACHE))
            or ("kafka" in term_lower and ("kafka" in n.technology.lower() or "kafka" in n.id.lower() or n.category == NodeCategory.QUEUE))
            or (("postgres" in term_lower or "postgresql" in term_lower or "database" in term_lower or "db" in term_lower) and n.category == NodeCategory.DATABASE)
            or (term_lower in n.technology.lower() or term_lower in n.name.lower() or term_lower in n.id.lower())
        ]

        if not matching_nodes:
            cleaned_tech = re.sub(r'\b(why|is|are|the|here|did|you|choose|add|have|do|we)\b|[?]', '', query_term, flags=re.IGNORECASE).strip().title()
            tech_label = cleaned_tech if cleaned_tech else query_term.title()
            return f"**{tech_label} is not present in the current architecture.**"

        target_node = matching_nodes[0]
        tech_name = target_node.technology or target_node.name

        # Connections involving target node
        incoming = [e.source for e in graph.edges if e.target == target_node.id]
        outgoing = [e.target for e in graph.edges if e.source == target_node.id]

        evidence_lines = []
        if incoming:
            evidence_lines.append(f"Receives incoming traffic from: `{', '.join(incoming)}`")
        if outgoing:
            evidence_lines.append(f"Routes egress data to: `{', '.join(outgoing)}`")
        if not evidence_lines:
            evidence_lines.append(f"Standalone infrastructure node allocated for {target_node.category.value if hasattr(target_node.category, 'value') else target_node.category}.")

        why_reason = target_node.why_this_component.reason if target_node.why_this_component else f"Fulfills authoritative {target_node.name} requirements."

        lines = [
            f"### 🔍 Component Analysis: {target_node.name} ({tech_name})",
            "",
            "**CURRENT STATE:**",
            f"- **Component ID:** `{target_node.id}`",
            f"- **Category:** {target_node.category.value if hasattr(target_node.category, 'value') else target_node.category}",
            f"- **Technology:** {tech_name}",
            f"- **Deployment Target:** {target_node.deployment or get_val(config.cloud).upper() + ' Managed Resource'}",
            "",
            "**EVIDENCE:**",
            f"- **Architectural Rationale:** {why_reason}",
            f"- **Graph Topology:** {'; '.join(evidence_lines)}",
            "",
            "**CURRENT SCALING & REPLICATION STRATEGY:**",
            "- Insufficient Information (Not explicitly configured in active state).",
            "",
            "**UNKNOWN:**",
            "- Live CPU/memory utilization, storage IOPS, and connection pool saturation metrics are not defined.",
            "",
            "**RECOMMENDATION:**",
        ]

        if target_node.category == NodeCategory.DATABASE:
            lines.extend([
                "- Read replicas may be considered if read query volume creates database CPU/connection bottlenecks.",
                "- Multi-AZ automated failover and automated point-in-time recovery may be provisioned on the managed database service."
            ])
        elif target_node.category == NodeCategory.CACHE:
            lines.extend([
                "- Set strict Time-To-Live (TTL) policies between 60s and 300s to maintain cache freshness.",
                "- Configure memory eviction policy (e.g. allkeys-lru) to handle memory saturation safely."
            ])
        else:
            lines.extend([
                "- Configure horizontal autoscaling thresholds and health check probes."
            ])

        return "\n".join(lines)

    def explain_failure_impact(
        self,
        query_term: str,
        graph: ArchitectureGraph
    ) -> str:
        """
        Answers: 'What happens if [Component] fails?'
        If component does not exist, returns non-existence notice.
        Otherwise performs dependency blast-radius tracing.
        """
        term_lower = query_term.lower()

        matching_nodes = [
            n for n in graph.nodes
            if ("redis" in term_lower and ("redis" in n.technology.lower() or "redis" in n.id.lower() or n.category == NodeCategory.CACHE))
            or ("kafka" in term_lower and ("kafka" in n.technology.lower() or "kafka" in n.id.lower() or n.category == NodeCategory.QUEUE))
            or (("postgres" in term_lower or "postgresql" in term_lower or "database" in term_lower or "db" in term_lower) and n.category == NodeCategory.DATABASE)
            or (term_lower in n.technology.lower() or term_lower in n.name.lower() or term_lower in n.id.lower())
        ]

        if not matching_nodes:
            cleaned_tech = re.sub(r'\b(what|happens|if|fails|when|the|does)\b|[?]', '', query_term, flags=re.IGNORECASE).strip().title()
            tech_label = cleaned_tech if cleaned_tech else query_term.title()
            return f"**{tech_label} is not present in the current architecture.**"

        target_node = matching_nodes[0]

        # Trace callers (who depends on target_node)
        direct_callers = [e.source for e in graph.edges if e.target == target_node.id]
        
        # Transitive callers
        affected = set(direct_callers)
        queue = list(direct_callers)
        while queue:
            curr = queue.pop(0)
            callers = [e.source for e in graph.edges if e.target == curr]
            for c in callers:
                if c not in affected and c != target_node.id:
                    affected.add(c)
                    queue.append(c)

        lines = [
            f"### 💥 Failure Blast Radius: {target_node.name} (`{target_node.id}`)",
            "",
            "**CURRENT STATE:**",
            f"- **Failed Component:** {target_node.name} ({target_node.technology})",
            f"- **Directly Impacted Services ({len(direct_callers)}):** {', '.join([f'`{c}`' for c in direct_callers]) if direct_callers else 'None (Leaf Node)'}",
            f"- **Total Transitive Blast Radius:** {len(affected)} component(s)",
            "",
            "**EVIDENCE:**",
            f"- Inbound edges targeting `{target_node.id}` will fail or experience connection timeouts upon node failure.",
            "",
            "**RECOMMENDATION:**",
            f"- Implement circuit breakers (e.g. Resilience4j / Envoy) on callers `{', '.join(direct_callers) if direct_callers else 'upstream services'}` to degrade gracefully.",
            f"- If `{target_node.id}` is a cache, fall back directly to primary storage with rate limiting to prevent thundering herds."
        ]

        return "\n".join(lines)

    def explain_cost_optimization(
        self,
        explanation: str,
        config: ProjectConfig,
        changes: List[str]
    ) -> str:
        """
        Explains cost optimization without fabricated percentage savings.
        States 'Exact savings: Insufficient Information.'
        """
        lines = [
            "### 💰 Cost Optimization Applied",
            "",
            "**CURRENT STATE & ACTIONS TAKEN:**",
            f"- {explanation}",
            f"- Modified/Removed Components: `{', '.join(changes) if changes else 'Configuration Tuning'}`",
            "",
            "**QUALITATIVE COST IMPACT:**",
            "- Reduces baseline monthly compute and idle cluster control plane overhead.",
            "- Minimizes continuous provisioned resource footprint in favor of scalable managed tiers.",
            "",
            "**EXACT SAVINGS ESTIMATION:**",
            "- **Exact savings: Insufficient Information.**",
            "- *Reason:* Accurate percentage calculations require specific cloud provider pricing APIs, chosen instance types, regional rates, storage IOPS utilization, and monthly ingress/egress transfer volume.",
            "",
            "**RECOMMENDATIONS:**",
            "- Tag all cloud resources by environment (staging, production) to track granular cost allocation in AWS Cost Explorer / Azure Cost Management."
        ]
        return "\n".join(lines)
