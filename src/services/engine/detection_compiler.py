import json
from datetime import datetime

class DetectionCompiler:
    """
    Translates raw ApexIntel threat intelligence data into actionable 
    SIEM queries (KQL) and universal detection formats (Sigma).
    """

    def __init__(self, raw_ioc_data):
        self.ioc_data = raw_ioc_data
        self.timestamp = datetime.utcnow().isoformat()

    def generate_kql_rule(self) -> dict:
        """Compiles Elastic Security KQL query based on IoC type."""
        ioc_type = self.ioc_data.get("type")
        value = self.ioc_data.get("value")
        cve_id = self.ioc_data.get("cve_id", "N/A")
        
        if ioc_type == "ip":
            kql_query = f'destination.ip : "{value}" OR source.ip : "{value}"'
            rule_name = f"ApexIntel CTI - Malicious IP Match: {value}"
        elif ioc_type == "hash_sha256":
            kql_query = f'file.hash.sha256 : "{value}" or process.pe.file_hash.sha256 : "{value}"'
            rule_name = f"ApexIntel CTI - Malicious SHA256 Match: {value}"
        elif ioc_type == "cve":
            kql_query = f'vulnerability.id : "{cve_id}"'
            rule_name = f"ApexIntel CTI - Exploited Vulnerability Activity: {cve_id}"
        else:
            raise ValueError(f"Unsupported IoC type: {ioc_type}")

        return {
            "name": rule_name,
            "enabled": True,
            "risk_score": 75 if self.ioc_data.get("epss", 0) > 0.85 else 50,
            "severity": "high",
            "query": kql_query,
            "tags": ["ApexIntel", "CTI-Automated", f"CVE-{cve_id}"],
            "updated_at": self.timestamp
        }

    def generate_sigma_rule(self) -> str:
        """Generates universal Sigma rule in YAML format."""
        value = self.ioc_data.get("value")
        cve_id = self.ioc_data.get("cve_id", "CVE-UNKNOWN")
        
        sigma_template = f"""title: Automated CTI Detection - {value}
id: apexintel-{hash(value) & 0xffffffff:08x}
status: experimental
description: Auto-generated detection rule from ApexIntel feed for high-risk IoC ({value}).
references:
    - https://nvd.nist.gov/vuln/detail/{cve_id}
author: ApexIntel Detection Engine
date: {self.timestamp[:10]}
tags:
    - attack.initial_access
    - cti.apexintel
logsource:
    category: network_connection
    product: any
detection:
    selection:
        DestinationIp: '{value}'
    condition: selection
falsepositives:
    - Known benign business partners
level: high
"""
        return sigma_template

# --- Execution Example ---
if __name__ == "__main__":
    sample_ioc = {
        "type": "ip",
        "value": "192.0.2.145",
        "cve_id": "2026-1124",
        "epss": 0.92,
        "is_kev": True
    }

    compiler = DetectionCompiler(sample_ioc)
    print("--- GENERATED KQL RULE ---")
    print(json.dumps(compiler.generate_kql_rule(), indent=2))
    print("\n--- GENERATED SIGMA RULE ---")
    print(compiler.generate_sigma_rule())