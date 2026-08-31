import pytest
from app.services.document_service import document_service

@pytest.mark.asyncio
async def test_analyze_image_document():
    fake_png_bytes = b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01\x08\x06\x00\x00\x00\x1f\x15c4\x00\x00\x00\nIDATx\x9cc\x00\x01\x00\x00\x05\x00\x01\r\n-\xb4\x00\x00\x00\x00IEND\xaeB`\x82"
    res = await document_service.analyze_document_bytes("architecture_diagram.png", fake_png_bytes)
    assert res["filename"] == "architecture_diagram.png"
    assert "graph" in res
    assert len(res["graph"].nodes) >= 4
    assert res["confidence"] >= 0.85

@pytest.mark.asyncio
async def test_analyze_json_document():
    json_bytes = b'{"project_type": "fintech", "architecture": "event_driven"}'
    res = await document_service.analyze_document_bytes("spec.json", json_bytes)
    assert res["architecture_style"] == "event_driven"
    assert len(res["detected_technologies"]) >= 2
