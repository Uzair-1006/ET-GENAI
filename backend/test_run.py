# test_run.py

from services.orchestrator import OrchestratorService

input_text = """
Fix urgent login bug
Prepare report for client meeting tomorrow
Deploy new version
"""

tasks, logs = OrchestratorService.run(input_text)

print("\n=== TASKS ===")
for t in tasks:
    print(f"  - {t['title']} | {t['owner']} | {t['priority']} | {t['deadline']}")

print("\n=== LOGS ===")
for l in logs:
    print(f"  [{l['agent']}] {l['action']}: {l['reason'][:60]}...")
