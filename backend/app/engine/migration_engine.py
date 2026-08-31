from typing import Tuple, List, Dict, Any
from ..domain.enums import (
    CloudProvider,
    ArchitectureStyle,
    Orchestration,
    MessagingType,
    StorageType,
    DatabaseType,
)
from ..domain.models import (
    ProjectConfig,
    ArchitectureDiff,
)
from .architecture_engine import ArchitectureEngine
from .diff_engine import DiffEngine

def get_val(item: Any) -> str:
    return item.value if hasattr(item, "value") else str(item)

class MigrationEngine:
    def __init__(self):
        self.architecture_engine = ArchitectureEngine()
        self.diff_engine = DiffEngine()

    def migrate_cloud(
        self, current_config: ProjectConfig, target_cloud: CloudProvider
    ) -> Tuple[ProjectConfig, ArchitectureDiff, List[str], List[str]]:
        cfg_dict = current_config.model_dump()
        source_cloud_val = get_val(current_config.cloud)
        target_cloud_val = get_val(target_cloud)
        cfg_dict["cloud"] = target_cloud

        # Adjust orchestration & storage mappings
        if target_cloud_val == "gcp":
            if get_val(cfg_dict.get("orchestration")) in ["eks", "aks"]:
                cfg_dict["orchestration"] = Orchestration.GKE
            cfg_dict["storage"] = StorageType.GOOGLE_CLOUD_STORAGE
            if get_val(cfg_dict.get("messaging")) in ["aws_sqs", "azure_service_bus"]:
                cfg_dict["messaging"] = MessagingType.GOOGLE_PUBSUB

        elif target_cloud_val == "azure":
            if get_val(cfg_dict.get("orchestration")) in ["eks", "gke"]:
                cfg_dict["orchestration"] = Orchestration.AKS
            cfg_dict["storage"] = StorageType.AZURE_BLOB
            if get_val(cfg_dict.get("messaging")) in ["aws_sqs", "google_pubsub"]:
                cfg_dict["messaging"] = MessagingType.AZURE_SERVICE_BUS

        elif target_cloud_val == "aws":
            if get_val(cfg_dict.get("orchestration")) in ["gke", "aks"]:
                cfg_dict["orchestration"] = Orchestration.EKS
            cfg_dict["storage"] = StorageType.S3
            if get_val(cfg_dict.get("messaging")) in ["google_pubsub", "azure_service_bus"]:
                cfg_dict["messaging"] = MessagingType.AWS_SQS

        new_config = ProjectConfig(**cfg_dict)

        old_graph = self.architecture_engine.generate_graph(current_config)
        new_graph = self.architecture_engine.generate_graph(new_config)

        diff = self.diff_engine.calculate_diff(
            old_graph,
            new_graph,
            reason=f"Migrated cloud infrastructure from {source_cloud_val.upper()} to {target_cloud_val.upper()}."
        )

        steps = [
            f"1. Provision {target_cloud_val.upper()} VPC and IAM access policies with least-privilege roles.",
            f"2. Deploy managed {get_val(new_config.database).upper()} instance on {target_cloud_val.upper()} and configure asynchronous replication from source DB.",
            f"3. Migrate OCI container manifests and Helm charts to {target_cloud_val.upper()} managed cluster ({get_val(new_config.orchestration).upper()}).",
            f"4. Reconfigure DNS routing via Cloudflare/Route53 with zero downtime canary cutover.",
        ]

        risks = [
            "Data synchronization lag during live cutover window.",
            "Cross-cloud egress bandwidth costs during initial database seeding.",
            "IAM role permission translation discrepancies between cloud providers.",
        ]

        return new_config, diff, steps, risks
