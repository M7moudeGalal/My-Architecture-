import pytest
from app.domain.enums import CloudProvider, Orchestration, StorageType
from app.domain.models import ProjectConfig
from app.engine.migration_engine import MigrationEngine

def test_migrate_aws_to_gcp():
    mig_engine = MigrationEngine()
    cfg = ProjectConfig(cloud=CloudProvider.AWS, orchestration=Orchestration.EKS, storage=StorageType.S3)
    new_cfg, diff, steps, risks = mig_engine.migrate_cloud(cfg, CloudProvider.GCP)
    assert new_cfg.cloud == CloudProvider.GCP
    assert new_cfg.orchestration == Orchestration.GKE
    assert new_cfg.storage == StorageType.GOOGLE_CLOUD_STORAGE
    assert len(steps) >= 3
    assert len(risks) >= 2

def test_migrate_aws_to_azure():
    mig_engine = MigrationEngine()
    cfg = ProjectConfig(cloud=CloudProvider.AWS, orchestration=Orchestration.EKS, storage=StorageType.S3)
    new_cfg, diff, steps, risks = mig_engine.migrate_cloud(cfg, CloudProvider.AZURE)
    assert new_cfg.cloud == CloudProvider.AZURE
    assert new_cfg.orchestration == Orchestration.AKS
    assert new_cfg.storage == StorageType.AZURE_BLOB
