import json
from pathlib import Path
from typing import Dict, Any, List, Optional
from ..domain.models import Technology, CloudProviderInfo

class KnowledgeLoader:
    _instance: Optional["KnowledgeLoader"] = None

    def __init__(self):
        self.base_dir = Path(__file__).parent
        self._technologies: Dict[str, Dict[str, Any]] = {}
        self._cloud_providers: Dict[str, Dict[str, Any]] = {}
        self._architecture_patterns: Dict[str, Dict[str, Any]] = {}
        self._compatibility_rules: List[Dict[str, Any]] = []
        self._architecture_rules: List[Dict[str, Any]] = []
        self._scoring_rules: Dict[str, Any] = {}
        self._security_rules: List[Dict[str, Any]] = []
        self._domain_templates: Dict[str, Any] = {}
        self._logical_components: Dict[str, Dict[str, Any]] = {}
        self._protocol_rules: Dict[str, Dict[str, Any]] = {}
        self._deployment_rules: List[Dict[str, Any]] = []
        self._cloud_rules: List[Dict[str, Any]] = []
        self._load_all()

    @classmethod
    def get_instance(cls) -> "KnowledgeLoader":
        if cls._instance is None:
            cls._instance = KnowledgeLoader()
        return cls._instance

    def _read_json(self, relative_path: str) -> Any:
        file_path = self.base_dir / relative_path
        if not file_path.exists():
            return {}
        with open(file_path, "r", encoding="utf-8") as f:
            return json.load(f)

    def _load_all(self):
        # Load technologies
        tech_files = [
            "technologies/databases.json",
            "technologies/caches.json",
            "technologies/messaging.json",
            "technologies/orchestration.json",
            "technologies/containers.json",
            "technologies/communication.json",
            "technologies/authentication.json",
            "technologies/storage.json",
        ]
        for tf in tech_files:
            items = self._read_json(tf)
            if isinstance(items, list):
                for item in items:
                    self._technologies[item["id"]] = item

        # Load cloud providers
        clouds = self._read_json("technologies/cloud.json")
        if isinstance(clouds, list):
            for c in clouds:
                self._cloud_providers[c["id"]] = c

        # Load rules
        patterns = self._read_json("rules/architecture_patterns.json")
        if isinstance(patterns, list):
            for p in patterns:
                self._architecture_patterns[p["id"]] = p

        self._compatibility_rules = self._read_json("rules/compatibility_rules.json") or []
        self._architecture_rules = self._read_json("rules/architecture_rules.json") or []
        self._scoring_rules = self._read_json("rules/scoring_rules.json") or {}
        
        sec_rules = self._read_json("rules/security_rules.json") or []
        sec_rules_root = self._read_json("security_rules.json") or []
        self._security_rules = (sec_rules if isinstance(sec_rules, list) else []) + (sec_rules_root if isinstance(sec_rules_root, list) else [])

        # Load Logical Validation Knowledge
        log_comps = self._read_json("logical_components.json") or []
        if isinstance(log_comps, list):
            for lc in log_comps:
                cid = lc.get("id", "").lower()
                cname = lc.get("name", "").lower()
                if cid:
                    self._logical_components[cid] = lc
                    self._logical_components[cid.replace("-", "_")] = lc
                    self._logical_components[cid.replace("-", " ")] = lc
                if cname:
                    self._logical_components[cname] = lc
                    self._logical_components[cname.replace(" ", "-")] = lc
                    self._logical_components[cname.replace(" ", "_")] = lc

        proto_rules = self._read_json("protocol_rules.json") or []
        if isinstance(proto_rules, list):
            for pr in proto_rules:
                self._protocol_rules[pr.get("protocol", "").upper()] = pr
                self._protocol_rules[pr.get("protocol", "")] = pr

        dep_rules = self._read_json("deployment_rules.json") or []
        self._deployment_rules = dep_rules if isinstance(dep_rules, list) else []

        c_rules = self._read_json("cloud_rules.json") or []
        self._cloud_rules = c_rules if isinstance(c_rules, list) else []

        templates_raw = self._read_json("rules/domain_templates.json") or []
        self._domain_templates = {}
        if isinstance(templates_raw, list):
            for t in templates_raw:
                self._domain_templates[t["id"]] = t
        elif isinstance(templates_raw, dict):
            self._domain_templates = templates_raw

    def get_technologies(self) -> List[Technology]:
        return [
            Technology(
                id=item["id"],
                name=item["name"],
                category=item["category"],
                description=item.get("description"),
                provider=item.get("provider"),
                complexity=item.get("complexity", 50),
                scalability=item.get("scalability", 80),
                cost=item.get("cost", 50),
                requires=item.get("requires", []),
                supports=item.get("supports", []),
                incompatible_with=item.get("incompatible_with", []),
            )
            for item in self._technologies.values()
        ]

    def get_technology(self, tech_id: str) -> Optional[Dict[str, Any]]:
        return self._technologies.get(tech_id)

    def get_clouds(self) -> List[CloudProviderInfo]:
        return [
            CloudProviderInfo(
                id=c["id"],
                name=c["name"],
                services=c.get("services", [])
            )
            for c in self._cloud_providers.values()
        ]

    def get_architecture_patterns(self) -> List[Dict[str, Any]]:
        return list(self._architecture_patterns.values())

    def get_compatibility_rules(self) -> List[Dict[str, Any]]:
        return self._compatibility_rules

    def get_architecture_rules(self) -> List[Dict[str, Any]]:
        return self._architecture_rules

    def get_scoring_rules(self) -> Dict[str, Any]:
        return self._scoring_rules

    def get_security_rules(self) -> List[Dict[str, Any]]:
        return self._security_rules

    def get_logical_components(self) -> Dict[str, Dict[str, Any]]:
        return self._logical_components

    def get_logical_component(self, comp_id: str) -> Optional[Dict[str, Any]]:
        if not comp_id:
            return None
        clean = comp_id.lower().strip()
        if clean in self._logical_components:
            return self._logical_components[clean]
        
        normalized_dash = clean.replace("_", "-").replace(" ", "-")
        if normalized_dash in self._logical_components:
            return self._logical_components[normalized_dash]
            
        normalized_space = clean.replace("_", " ").replace("-", " ")
        if normalized_space in self._logical_components:
            return self._logical_components[normalized_space]
        
        # Search by token / prefix containment
        for k, v in self._logical_components.items():
            vk_id = v.get("id", "").lower()
            vk_name = v.get("name", "").lower()
            if clean == vk_id or clean == vk_name:
                return v
            if vk_id and (vk_id in clean or clean in vk_id):
                return v
            if vk_name and (vk_name in clean or clean in vk_name):
                return v
        return None

    def get_protocol_rule(self, protocol: str) -> Optional[Dict[str, Any]]:
        if not protocol:
            return None
        return self._protocol_rules.get(protocol.upper()) or self._protocol_rules.get(protocol)

    def get_deployment_rules(self) -> List[Dict[str, Any]]:
        return self._deployment_rules

    def get_cloud_rules(self) -> List[Dict[str, Any]]:
        return self._cloud_rules

    def get_domain_template(self, project_type: str) -> Optional[Dict[str, Any]]:
        return self._domain_templates.get(project_type)

knowledge_loader = KnowledgeLoader.get_instance()
