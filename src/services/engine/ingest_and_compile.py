import os
import json
from detection_compiler import DetectionCompiler

OUTPUT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../rules/generated"))

def process_threat_feed(ioc_list):
    """
    Parses ingested CTI feeds, filters high-priority threats,
    and automatically outputs KQL and Sigma rules to the rules directory.
    """
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    generated_count = 0

    for ioc in ioc_list:
        # High-Severity Threshold: CISA KEV or EPSS > 0.80
        if ioc.get("is_kev") or ioc.get("epss", 0) > 0.80:
            compiler = DetectionCompiler(ioc)
            
            # 1. Generate & Save KQL Rule JSON
            kql_rule = compiler.generate_kql_rule()
            kql_filename = f"kql_{ioc['type']}_{ioc['value'].replace('.', '_')}.json"
            kql_path = os.path.join(OUTPUT_DIR, kql_filename)
            
            with open(kql_path, "w") as kql_file:
                json.dump(kql_rule, kql_file, indent=2)
                
            # 2. Generate & Save Sigma Rule YAML
            sigma_rule = compiler.generate_sigma_rule()
            sigma_filename = f"sigma_{ioc['type']}_{ioc['value'].replace('.', '_')}.yml"
            sigma_path = os.path.join(OUTPUT_DIR, sigma_filename)
            
            with open(sigma_path, "w") as sigma_file:
                sigma_file.write(sigma_rule)
                
            generated_count += 1
            print(f"[+] Detection Generated: {kql_filename} & {sigma_filename}")

    print(f"\n[Completed] Processed {len(ioc_list)} IoCs | Compiled {generated_count} rules to {OUTPUT_DIR}")

# --- Test Execution Run ---
if __name__ == "__main__":
    sample_feed_data = [
        {"type": "ip", "value": "198.51.100.42", "cve_id": "2026-3001", "epss": 0.91, "is_kev": True},
        {"type": "ip", "value": "192.0.2.1", "cve_id": "2026-1002", "epss": 0.12, "is_kev": False},
        {"type": "hash_sha256", "value": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855", "cve_id": "2026-8888", "epss": 0.85, "is_kev": False}
    ]
    
    process_threat_feed(sample_feed_data)