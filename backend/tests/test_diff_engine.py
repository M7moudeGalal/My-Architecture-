import pytest
from app.domain.enums import ArchitectureStyle, CloudProvider
from app.domain.models import ProjectConfig
from app.engine.architecture_engine import ArchitectureEngine
from app.engine.diff_engine import DiffEngine

def test_diff_microservices_to_monolith():
    a_engine = ArchitectureEngine()
    d_engine = DiffEngine()

    cfg_micro = ProjectConfig(architecture=ArchitectureStyle.MICROSERVICES)
    cfg_mono = ProjectConfig(architecture=ArchitectureStyle.MODULAR_MONOLITH)

    graph_micro = a_engine.generate_graph(cfg_micro)
    graph_mono = a_engine.generate_graph(cfg_mono)

    diff = d_engine.calculate_diff(graph_micro, graph_mono)
    assert len(diff.added) >= 1
    assert len(diff.removed) >= 1
