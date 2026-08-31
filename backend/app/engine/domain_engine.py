from typing import List, Dict, Any, Union
from ..domain.enums import ProjectType
from ..knowledge.loader import knowledge_loader

class DomainEngine:
    def __init__(self):
        self.knowledge = knowledge_loader

    def discover_domains(self, project_type: Union[ProjectType, str]) -> Dict[str, Any]:
        p_val = project_type.value if hasattr(project_type, "value") else str(project_type)
        template = self.knowledge.get_domain_template(p_val)
        if not template:
            template = self.knowledge.get_domain_template(ProjectType.ECOMMERCE.value) or {}

        domains_raw = template.get("domains", [])
        core_domains = []
        supporting_domains = []
        external_domains = []

        for d in domains_raw:
            cat = d.get("category")
            if cat in ["auth", "analytics", "observability"]:
                supporting_domains.append(d)
            elif cat in ["external", "payment"]:
                external_domains.append(d)
            else:
                core_domains.append(d)

        return {
            "name": template.get("name", "Custom Application"),
            "all_domains": domains_raw,
            "core_domains": core_domains,
            "supporting_domains": supporting_domains,
            "external_domains": external_domains,
        }
