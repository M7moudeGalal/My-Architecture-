from ..domain.models import ArchitectureGraph

def generate_mermaid_diagram(graph: ArchitectureGraph) -> str:
    lines = ["graph TD"]

    # Define Node Shapes & Labels
    for node in graph.nodes:
        clean_name = node.name.replace('"', "'")
        clean_tech = node.technology.replace('"', "'")
        label = f'"{clean_name}<br/><small>{clean_tech}</small>"'

        if node.category.value in ["database", "storage"]:
            lines.append(f"    {node.id}[({label})]")
        elif node.category.value in ["queue", "cache"]:
            lines.append(f"    {node.id}>{{{label}}}]")
        elif node.category.value == "gateway":
            lines.append(f"    {node.id}{{{{{label}}}}}")
        else:
            lines.append(f"    {node.id}[{label}]")

    # Define Edges
    for edge in graph.edges:
        edge_label = f"|{edge.label}|" if edge.label else ""
        if edge.type.value == "event":
            lines.append(f"    {edge.source} -.->{edge_label} {edge.target}")
        elif edge.type.value == "database":
            lines.append(f"    {edge.source} ==> {edge_label} {edge.target}")
        else:
            lines.append(f"    {edge.source} -->{edge_label} {edge.target}")

    return "\n".join(lines)
