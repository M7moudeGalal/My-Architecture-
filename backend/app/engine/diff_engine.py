from typing import List, Set, Optional, Any
from ..domain.models import ArchitectureGraph, ArchitectureDiff

class DiffEngine:
    def calculate_diff(self, old_graph: ArchitectureGraph, new_graph: ArchitectureGraph, reason: str = "Architecture modified.") -> ArchitectureDiff:
        old_nodes_map = {n.id: n for n in old_graph.nodes}
        new_nodes_map = {n.id: n for n in new_graph.nodes}

        old_node_ids = set(old_nodes_map.keys())
        new_node_ids = set(new_nodes_map.keys())

        added_node_ids = new_node_ids - old_node_ids
        removed_node_ids = old_node_ids - new_node_ids
        common_node_ids = old_node_ids & new_node_ids

        added = [new_nodes_map[nid].name for nid in added_node_ids]
        removed = [old_nodes_map[nid].name for nid in removed_node_ids]
        changed = []
        changed_technologies = []

        for nid in common_node_ids:
            old_n = old_nodes_map[nid]
            new_n = new_nodes_map[nid]
            if old_n.technology != new_n.technology:
                changed.append(f"{new_n.name} (Tech updated from {old_n.technology} to {new_n.technology})")
                changed_technologies.append(f"{old_n.technology} → {new_n.technology}")
            elif old_n.deployment != new_n.deployment:
                changed.append(f"{new_n.name} (Deployment changed to {new_n.deployment})")

        old_edges_set = {f"{e.source}->{e.target}" for e in old_graph.edges}
        new_edges_set = {f"{e.source}->{e.target}" for e in new_graph.edges}

        added_edges = list(new_edges_set - old_edges_set)
        removed_edges = list(old_edges_set - new_edges_set)

        return ArchitectureDiff(
            added=added,
            removed=removed,
            changed=changed,
            reason=reason,
            added_edges=added_edges,
            removed_edges=removed_edges,
            changed_technologies=changed_technologies,
        )

    def compute_diff(
        self,
        old_graph: ArchitectureGraph,
        new_graph: ArchitectureGraph,
        old_config: Optional[Any] = None,
        new_config: Optional[Any] = None,
        reason: str = "Architecture modified.",
    ) -> ArchitectureDiff:
        return self.calculate_diff(old_graph, new_graph, reason)
