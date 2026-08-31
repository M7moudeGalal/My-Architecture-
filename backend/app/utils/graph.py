from typing import List, Set, Tuple
from ..domain.models import ArchitectureGraph, ArchitectureNode, ArchitectureEdge

def validate_graph_integrity(graph: ArchitectureGraph) -> Tuple[bool, List[str]]:
    node_ids: Set[str] = set()
    errors: List[str] = []

    for n in graph.nodes:
        if n.id in node_ids:
            errors.append(f"Duplicate node ID detected: {n.id}")
        node_ids.add(n.id)

    for e in graph.edges:
        if e.source not in node_ids:
            errors.append(f"Edge source not found in nodes: {e.source}")
        if e.target not in node_ids:
            errors.append(f"Edge target not found in nodes: {e.target}")

    return len(errors) == 0, errors

def repair_graph(graph: ArchitectureGraph) -> ArchitectureGraph:
    node_ids = {n.id for n in graph.nodes}
    valid_edges = [e for e in graph.edges if e.source in node_ids and e.target in node_ids]
    return ArchitectureGraph(nodes=graph.nodes, edges=valid_edges)
