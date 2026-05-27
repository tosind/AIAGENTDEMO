import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import "./styles.css";

const corrosionRows = [
  { asset_id: "PL-104", asset_type: "Pipeline", site: "North Field", system: "Produced water line", material: "Carbon steel", environment: "Sour wet gas", corrosion_mechanism: "CO2/H2S corrosion", corrosion_rate_mpy: 17.8, wall_loss_pct: 31.4, last_inspection_days: 412, risk_score: 91, predicted_failure_months: 5, recommendation: "Schedule targeted ultrasonic inspection and review inhibitor dosage", engineer_notes: "High water cut and sour service; previous UT grid showed localized thinning near elbow.", confidence: 86 },
  { asset_id: "TK-022", asset_type: "Storage tank", site: "South Terminal", system: "Crude storage", material: "Carbon steel", environment: "External coastal exposure", corrosion_mechanism: "External atmospheric corrosion", corrosion_rate_mpy: 6.1, wall_loss_pct: 18.7, last_inspection_days: 540, risk_score: 76, predicted_failure_months: 14, recommendation: "Inspect coating breakdown and prioritize shell repair plan", engineer_notes: "Coating holiday observed during visual inspection; drainage around tank pad is poor.", confidence: 74 },
  { asset_id: "SS-318", asset_type: "Sewer main", site: "East Basin", system: "Wastewater trunk", material: "Concrete", environment: "H2S headspace", corrosion_mechanism: "MIC concrete corrosion", corrosion_rate_mpy: 9.7, wall_loss_pct: 24.2, last_inspection_days: 688, risk_score: 84, predicted_failure_months: 9, recommendation: "Collect coupon data and assess lining rehabilitation", engineer_notes: "Odor complaints and elevated sulfide readings suggest active MIC conditions.", confidence: 80 },
  { asset_id: "PL-211", asset_type: "Pipeline", site: "North Field", system: "Gas gathering line", material: "Carbon steel", environment: "Dry gas", corrosion_mechanism: "Low-risk general corrosion", corrosion_rate_mpy: 1.8, wall_loss_pct: 6.4, last_inspection_days: 210, risk_score: 38, predicted_failure_months: 44, recommendation: "Continue routine monitoring", engineer_notes: "Dry gas operation and stable pressure profile; no recent anomaly growth.", confidence: 66 },
  { asset_id: "HX-077", asset_type: "Heat exchanger", site: "Refinery Unit 2", system: "Cooling water loop", material: "Stainless steel", environment: "Chloride cooling water", corrosion_mechanism: "Chloride pitting", corrosion_rate_mpy: 12.5, wall_loss_pct: 21.6, last_inspection_days: 367, risk_score: 79, predicted_failure_months: 11, recommendation: "Perform borescope inspection and review chloride control", engineer_notes: "Temperature excursions and chloride spikes align with pitting risk.", confidence: 78 },
  { asset_id: "PL-144", asset_type: "Pipeline", site: "West Pad", system: "Injection line", material: "Carbon steel", environment: "High-velocity brine", corrosion_mechanism: "Erosion-corrosion", corrosion_rate_mpy: 22.4, wall_loss_pct: 36.9, last_inspection_days: 298, risk_score: 94, predicted_failure_months: 4, recommendation: "Reduce velocity where feasible and inspect downstream bends", engineer_notes: "Recent pressure drop and solids carryover indicate erosion-corrosion hot spot.", confidence: 91 },
  { asset_id: "TK-109", asset_type: "Storage tank", site: "South Terminal", system: "Produced water tank", material: "Carbon steel", environment: "Water bottom", corrosion_mechanism: "MIC under deposits", corrosion_rate_mpy: 14.2, wall_loss_pct: 28.1, last_inspection_days: 441, risk_score: 88, predicted_failure_months: 7, recommendation: "Clean deposits and sample microbial activity before repair decision", engineer_notes: "Sludge layer and under-deposit corrosion suspected at annular plate.", confidence: 82 },
  { asset_id: "PL-088", asset_type: "Pipeline", site: "Central Corridor", system: "Oil transfer line", material: "Carbon steel", environment: "Insulated outdoor run", corrosion_mechanism: "CUI", corrosion_rate_mpy: 8.4, wall_loss_pct: 19.8, last_inspection_days: 730, risk_score: 81, predicted_failure_months: 12, recommendation: "Remove insulation at suspect segments and run external inspection", engineer_notes: "Thermal cycling and damaged jacketing make CUI plausible.", confidence: 76 },
  { asset_id: "VL-015", asset_type: "Valve", site: "North Field", system: "Well pad manifold", material: "Carbon steel", environment: "Sour wet gas", corrosion_mechanism: "Localized sulfide corrosion", corrosion_rate_mpy: 11.3, wall_loss_pct: 16.2, last_inspection_days: 190, risk_score: 67, predicted_failure_months: 18, recommendation: "Verify wall thickness near flange and monitor inhibitor residuals", engineer_notes: "Localized corrosion near stagnant zone; not yet above critical threshold.", confidence: 70 },
  { asset_id: "SS-410", asset_type: "Sewer force main", site: "East Basin", system: "Pressurized sewer", material: "Ductile iron", environment: "High sulfide wastewater", corrosion_mechanism: "MIC internal corrosion", corrosion_rate_mpy: 13.9, wall_loss_pct: 25.5, last_inspection_days: 502, risk_score: 86, predicted_failure_months: 8, recommendation: "Increase inspection frequency and evaluate chemical dosing", engineer_notes: "Crown corrosion observed in adjacent gravity segment.", confidence: 81 },
  { asset_id: "PL-302", asset_type: "Pipeline", site: "Remote Gathering", system: "Multiphase line", material: "Carbon steel", environment: "Wet gas with sand", corrosion_mechanism: "Erosion-corrosion", corrosion_rate_mpy: 19.1, wall_loss_pct: 33.8, last_inspection_days: 624, risk_score: 93, predicted_failure_months: 5, recommendation: "Inspect high-flow bends and review sand management controls", engineer_notes: "Sand production increased after new well tie-in; high-risk bend geometry.", confidence: 88 },
  { asset_id: "PL-005", asset_type: "Pipeline", site: "North Field", system: "Legacy oil line", material: "Carbon steel", environment: "Buried soil", corrosion_mechanism: "External soil corrosion", corrosion_rate_mpy: 15.6, wall_loss_pct: 29.7, last_inspection_days: 801, risk_score: 90, predicted_failure_months: 6, recommendation: "Run close interval survey and schedule excavation at anomaly", engineer_notes: "CP interruption history and soil resistivity suggest external corrosion risk.", confidence: 83 }
];

const opsTickets = [
  { id: "INC-4412", service: "Customer API", signal: "Error rate 12%, p95 latency 4.8s", severity: "P1", runbook: "Scale read workers, inspect DB pool saturation", automation: "High", risk: 94, owner: "SRE", toil: 38 },
  { id: "SEC-1180", service: "Identity", signal: "Dormant admin token used from new ASN", severity: "P1", runbook: "Disable token, rotate secret, notify security lead", automation: "Medium", risk: 91, owner: "Security", toil: 21 },
  { id: "OPS-7721", service: "M365 endpoint fleet", signal: "Patch compliance drift on 47 laptops", severity: "P3", runbook: "Group devices, schedule Intune remediation", automation: "High", risk: 63, owner: "IT Ops", toil: 54 },
  { id: "PLT-2209", service: "Kubernetes", signal: "CrashLoopBackOff after config rollout", severity: "P2", runbook: "Diff config, roll back deployment, open RCA", automation: "High", risk: 78, owner: "Platform", toil: 29 },
  { id: "DAT-3104", service: "Reporting warehouse", signal: "Nightly load failed schema check", severity: "P2", runbook: "Validate source columns and replay job", automation: "Medium", risk: 74, owner: "Data", toil: 33 },
  { id: "SUP-8840", service: "Enterprise customer", signal: "Integration webhook retries exhausted", severity: "P2", runbook: "Replay failed events, verify signing key", automation: "High", risk: 71, owner: "Support Eng", toil: 47 }
];

const agentActions = [
  { id: "ACT-001", action: "Disable suspicious admin token", risk: "Critical", status: "Review", approver: "Security lead", evidence: "SEC-1180, new ASN, dormant token", policy: "Privileged access" },
  { id: "ACT-002", action: "Scale API read workers by 30%", risk: "High", status: "Queued", approver: "SRE on-call", evidence: "INC-4412, p95 latency, DB saturation", policy: "Production change" },
  { id: "ACT-003", action: "Generate corrosion inspection memo", risk: "Medium", status: "Approved", approver: "Integrity engineer", evidence: "PL-144, PL-302, PL-005", policy: "Expert review" },
  { id: "ACT-004", action: "Run Intune remediation group", risk: "Low", status: "Done", approver: "IT admin", evidence: "OPS-7721 patch drift", policy: "Routine endpoint ops" }
];

const cyberIncidents = [
  { id: "SOC-2401", title: "Privileged identity anomaly", user: "maria.ops@northwind.example", device: "WIN-FIN-044", severity: "Critical", status: "Needs approval", risk: 96, confidence: 91, signals: 5, owner: "Security lead", impact: "Admin session, cloud token, finance workstation", recommended: "Disable token, force reset, isolate endpoint, preserve evidence" },
  { id: "SOC-2402", title: "OAuth consent phishing", user: "jules.sales@northwind.example", device: "BYOD-MAC-118", severity: "High", status: "Triage", risk: 82, confidence: 76, signals: 4, owner: "SOC analyst", impact: "Mailbox rules, suspicious app consent, external forwarding", recommended: "Revoke app grant, remove mailbox rule, notify user" },
  { id: "SOC-2403", title: "Cloud key misuse", user: "svc-data-loader", device: "CI runner", severity: "Critical", status: "Contained", risk: 91, confidence: 84, signals: 3, owner: "Cloud platform", impact: "New API key, object store enumeration, unusual region", recommended: "Rotate key, review object access, open cloud incident" },
  { id: "SOC-2404", title: "Endpoint lateral movement", user: "liam.support@northwind.example", device: "WIN-SUP-093", severity: "High", status: "Monitoring", risk: 74, confidence: 69, signals: 4, owner: "Endpoint team", impact: "PowerShell, remote service creation, lateral auth attempts", recommended: "Collect triage package, isolate if behavior repeats" }
];

const cyberSignals = [
  { incident: "SOC-2401", time: "09:41", source: "Identity", entity: "admin token", signal: "Dormant privileged token used from unfamiliar ASN", weight: 29, tactic: "Credential access" },
  { incident: "SOC-2401", time: "09:44", source: "VPN", entity: "Toronto + Frankfurt", signal: "Impossible travel pattern within 11 minutes", weight: 18, tactic: "Initial access" },
  { incident: "SOC-2401", time: "09:48", source: "Endpoint", entity: "WIN-FIN-044", signal: "Encoded PowerShell launched by Office child process", weight: 24, tactic: "Execution" },
  { incident: "SOC-2401", time: "09:53", source: "Cloud", entity: "prod-storage", signal: "New access key requested for storage inventory", weight: 17, tactic: "Collection" },
  { incident: "SOC-2401", time: "09:57", source: "Email", entity: "finance inbox", signal: "External forwarding rule created", weight: 12, tactic: "Exfiltration" },
  { incident: "SOC-2402", time: "10:12", source: "Email", entity: "jules.sales", signal: "Clicked invoice lure with app consent request", weight: 22, tactic: "Phishing" },
  { incident: "SOC-2402", time: "10:17", source: "Identity", entity: "unknown app", signal: "OAuth app granted mailbox read permission", weight: 26, tactic: "Persistence" },
  { incident: "SOC-2402", time: "10:23", source: "Email", entity: "mailbox rule", signal: "Forward external messages to lookalike domain", weight: 20, tactic: "Exfiltration" },
  { incident: "SOC-2402", time: "10:29", source: "Network", entity: "consent callback", signal: "Outbound spike to new consent callback domain", weight: 14, tactic: "Command and control" },
  { incident: "SOC-2403", time: "11:05", source: "Cloud", entity: "svc-data-loader", signal: "Service key used from never-seen region", weight: 25, tactic: "Credential access" },
  { incident: "SOC-2403", time: "11:13", source: "Cloud", entity: "object store", signal: "Bucket listing spike across customer exports", weight: 31, tactic: "Discovery" },
  { incident: "SOC-2403", time: "11:19", source: "Identity", entity: "CI token", signal: "Service principal scope expanded before data access", weight: 21, tactic: "Privilege escalation" },
  { incident: "SOC-2404", time: "12:02", source: "Endpoint", entity: "WIN-SUP-093", signal: "Remote service creation attempt", weight: 20, tactic: "Lateral movement" },
  { incident: "SOC-2404", time: "12:07", source: "Identity", entity: "support account", signal: "Multiple Kerberos pre-auth failures", weight: 16, tactic: "Credential access" },
  { incident: "SOC-2404", time: "12:11", source: "Network", entity: "support subnet", signal: "SMB auth attempts across adjacent workstations", weight: 19, tactic: "Lateral movement" },
  { incident: "SOC-2404", time: "12:16", source: "Cloud", entity: "helpdesk portal", signal: "Risky admin portal login blocked by conditional access", weight: 13, tactic: "Defense evasion" }
];

const cyberRunbooks = [
  { id: "RB-001", incident: "SOC-2401", title: "Privileged access containment", source: "runbooks/privileged-access-containment.md", similarity: 0.94, owner: "IAM", summary: "Disable suspicious token, preserve session evidence, rotate affected secrets, require named approval." },
  { id: "RB-002", incident: "SOC-2401", title: "Suspicious endpoint isolation", source: "runbooks/endpoint-isolation.md", similarity: 0.88, owner: "Endpoint", summary: "Collect process tree, isolate host when confidence is high, avoid wiping evidence before capture." },
  { id: "RB-003", incident: "SOC-2402", title: "OAuth consent phishing response", source: "runbooks/oauth-consent-phishing.md", similarity: 0.91, owner: "Messaging", summary: "Revoke app grants, remove forwarding rules, search tenant for identical consent events." },
  { id: "RB-006", incident: "SOC-2402", title: "Mailbox forwarding cleanup", source: "runbooks/mailbox-forwarding-cleanup.md", similarity: 0.84, owner: "Messaging", summary: "Remove malicious rules, preserve headers, notify affected user, and inspect similar mailbox changes." },
  { id: "RB-007", incident: "SOC-2402", title: "Tenant-wide OAuth consent hunt", source: "runbooks/tenant-oauth-hunt.md", similarity: 0.8, owner: "IAM", summary: "Query consent logs, identify matching app IDs, revoke grants, and block publisher where appropriate." },
  { id: "RB-004", incident: "SOC-2403", title: "Cloud key rotation and object access review", source: "runbooks/cloud-key-misuse.md", similarity: 0.89, owner: "Cloud", summary: "Rotate service key, scope blast radius, review access logs, preserve affected object list." },
  { id: "RB-008", incident: "SOC-2403", title: "Service principal blast-radius review", source: "runbooks/service-principal-blast-radius.md", similarity: 0.86, owner: "Cloud", summary: "Inspect service principal permissions, compare recent grants, and revoke unneeded scopes before key reissue." },
  { id: "RB-009", incident: "SOC-2403", title: "Object storage audit evidence pack", source: "runbooks/object-storage-audit.md", similarity: 0.78, owner: "Data platform", summary: "Export object access logs, preserve listing activity, and prepare customer data exposure assessment." },
  { id: "RB-005", incident: "SOC-2404", title: "Lateral movement triage", source: "runbooks/lateral-movement-triage.md", similarity: 0.82, owner: "SOC", summary: "Correlate endpoint, auth, and network signals before isolation decision." },
  { id: "RB-010", incident: "SOC-2404", title: "Endpoint forensic package", source: "runbooks/endpoint-forensic-package.md", similarity: 0.81, owner: "Endpoint", summary: "Collect process tree, autoruns, network connections, and volatile artifacts before containment." },
  { id: "RB-011", incident: "SOC-2404", title: "Credential reset after lateral auth", source: "runbooks/lateral-auth-reset.md", similarity: 0.76, owner: "IAM", summary: "Force reset for affected account, revoke sessions, and check privileged group membership changes." }
];

const cyberActions = [
  { id: "CY-A1", incident: "SOC-2401", action: "Disable dormant admin token", risk: "Critical", status: "Review", approver: "Security lead", policy: "Privileged access", guardrail: "Requires named approval before execution" },
  { id: "CY-A2", incident: "SOC-2401", action: "Isolate WIN-FIN-044 from network", risk: "High", status: "Queued", approver: "Endpoint lead", policy: "Endpoint containment", guardrail: "Capture triage package first" },
  { id: "CY-A3", incident: "SOC-2401", action: "Rotate related cloud storage key", risk: "High", status: "Queued", approver: "Cloud platform", policy: "Secret rotation", guardrail: "Check production dependency owner" },
  { id: "CY-A4", incident: "SOC-2402", action: "Revoke suspicious OAuth grant", risk: "Medium", status: "Approved", approver: "Messaging admin", policy: "Mailbox security", guardrail: "Notify affected user" },
  { id: "CY-A5", incident: "SOC-2402", action: "Remove external forwarding rule", risk: "Medium", status: "Queued", approver: "Messaging admin", policy: "Mailbox security", guardrail: "Preserve rule metadata first" },
  { id: "CY-A6", incident: "SOC-2402", action: "Search tenant for matching consent events", risk: "Low", status: "Review", approver: "SOC analyst", policy: "Threat hunt", guardrail: "Read-only query scope" },
  { id: "CY-A7", incident: "SOC-2403", action: "Rotate svc-data-loader access key", risk: "Critical", status: "Done", approver: "Cloud platform", policy: "Secret rotation", guardrail: "Verify downstream job owner" },
  { id: "CY-A8", incident: "SOC-2403", action: "Restrict object store listing permissions", risk: "High", status: "Approved", approver: "Data platform", policy: "Least privilege", guardrail: "Preserve access log export" },
  { id: "CY-A9", incident: "SOC-2403", action: "Notify data owner with evidence pack", risk: "Medium", status: "Queued", approver: "Data owner", policy: "Incident communications", guardrail: "Attach object list and timeline" },
  { id: "CY-A10", incident: "SOC-2404", action: "Collect endpoint triage package", risk: "Medium", status: "Queued", approver: "Endpoint lead", policy: "Forensics", guardrail: "Capture before isolation" },
  { id: "CY-A11", incident: "SOC-2404", action: "Isolate WIN-SUP-093 if movement repeats", risk: "High", status: "Review", approver: "Endpoint lead", policy: "Endpoint containment", guardrail: "Confirm active lateral movement" },
  { id: "CY-A12", incident: "SOC-2404", action: "Force password reset and revoke sessions", risk: "Medium", status: "Approved", approver: "IAM", policy: "Credential reset", guardrail: "Check service desk coverage" }
];

const agentProfiles = {
  suite: { name: "Ari Atlas", role: "Demo guide", initials: "AA", accent: "#ff4d1d", personality: "Warm, concise, and good at turning a messy workflow into a clean story." },
  corrosion: { name: "Mira Gauge", role: "Asset integrity scout", initials: "MG", accent: "#b91c1c", personality: "Careful, evidence-first, and allergic to uncited recommendations." },
  ops: { name: "Nico Runbook", role: "Ops triage agent", initials: "NR", accent: "#0e7a4f", personality: "Calm under pressure and obsessed with the next reversible action." },
  report: { name: "Quill Vale", role: "Cited report copilot", initials: "QV", accent: "#a66a00", personality: "Plain-spoken, citation-heavy, and built for reviewable drafts." },
  approval: { name: "Vera Gate", role: "Approval steward", initials: "VG", accent: "#050505", personality: "Polite, stubborn, and very serious about audit trails." },
  cyber: { name: "Sable Shield", role: "Cyber SOC agent", initials: "SS", accent: "#ff4d1d", personality: "Fast, curious, and refuses to confuse correlation with permission to execute." }
};

const corrosionAgentSteps = [
  { label: "Parse input data", tool: "CSV evidence chunker", detail: "Normalize asset rows, inspection age, wall loss, corrosion rate, mechanism, and engineer notes.", result: "Rows are ready for retrieval.", query: "Which assets show high corrosion risk and need mitigation review?", minRisk: 0 },
  { label: "Retrieve risky assets", tool: "Local RAG scorer", detail: "Rank rows against the question and boost high-risk assets when the query asks about mitigation or failure windows.", result: "PL-144, PL-302, and PL-104 become the assets to inspect first.", query: "Which pipelines have erosion-corrosion risk and short predicted failure windows?", minRisk: 65 },
  { label: "Explain risk drivers", tool: "Risk-driver inspector", detail: "Compare wall loss, corrosion rate, mechanism, and predicted failure window before drafting.", result: "The agent can explain why an asset surfaced, not just list a score.", query: "Show assets where wall loss and corrosion rate both look concerning.", minRisk: 70 },
  { label: "Draft review note", tool: "Report copilot", detail: "Create a recommendation with source-row evidence and explicit uncertainty.", result: "Draft note is ready for a corrosion/materials engineer.", query: "What evidence should an engineer review before approving a mitigation recommendation?", minRisk: 70 },
  { label: "Stop at approval", tool: "Human review gate", detail: "Safety-critical recommendations stay advisory until a domain expert approves them.", result: "No field instruction is executed automatically.", minRisk: 70 }
];

const cyberAgentSteps = [
  { label: "Correlate identity anomaly", tool: "Signal graph", detail: "Pivot into identity and VPN telemetry, then load the highest-risk privileged-access case.", result: "SOC-2401 is framed as a correlated case, not a single alert.", view: "IDENTITY" },
  { label: "Retrieve runbooks", tool: "RAG match pack", detail: "Attach the closest containment and endpoint isolation runbooks with owners.", result: "The agent has cited response options before recommending action.", view: "RUNBOOKS" },
  { label: "Check cloud blast radius", tool: "Cloud key review", detail: "Move to service-key misuse and inspect cloud plus identity signals.", result: "SOC-2403 shows the data-to-runbook-to-decision path.", view: "CLOUD" },
  { label: "Route approval", tool: "Approval router", detail: "Move the data-owner notification into review so a named human can sign off.", result: "Ledger and MTTR update from live state.", actionId: "CY-A9" },
  { label: "Hold execution", tool: "Policy guardrail", detail: "The agent prepares evidence and recommendations, then stops before consequential execution.", result: "Decision support is live, but authority stays human.", view: "APPROVALS" }
];

const reportAgentSteps = [
  { label: "Gather citations", tool: "Evidence retriever", detail: "Pull the highest-risk pipeline rows and attach the source asset IDs.", result: "The draft starts from evidence instead of free-form text.", style: "Executive", includeAssumptions: true, prompt: "Draft a short integrity review for the highest risk pipeline assets, with citations and explicit assumptions." },
  { label: "Draft executive view", tool: "Report writer", detail: "Summarize business impact, failure windows, and recommended inspection priority.", result: "Executive language is concise and reviewable.", style: "Executive", includeAssumptions: true },
  { label: "Switch to engineering view", tool: "Tone controller", detail: "Retarget the same evidence for an engineering reviewer.", result: "The same facts are reframed without losing citations.", style: "Engineering", includeAssumptions: true, prompt: "Draft an engineering integrity note for the highest risk pipeline assets, including mechanism, wall loss, failure window, and citations." },
  { label: "Check assumptions", tool: "Safety checker", detail: "Keep uncertainty visible where data is sample-based or missing inspection context.", result: "Assumptions stay in the draft for reviewer trust.", includeAssumptions: true },
  { label: "Prepare handoff", tool: "Reviewer packet", detail: "Package the draft with citations, assumptions, and recommended next review step.", result: "Ready for domain expert review, not blind auto-send.", style: "Field Ops", prompt: "Prepare a field-ops handoff for the highest risk pipeline assets, keeping citations, assumptions, and engineer review language visible." }
];

const tabs = [
  ["overview", "Overview"],
  ["corrosion", "Input Data RAG"],
  ["cyber", "Cyber SOC Agent"],
  ["ops", "Ops Agent"],
  ["report", "Report Copilot"],
  ["approval", "Approval Ledger"]
];

const RAG_API_BASE = import.meta.env.VITE_RAG_API_BASE || "http://127.0.0.1:8787";

function band(score) {
  if (score >= 85) return "Critical";
  if (score >= 70) return "High";
  if (score >= 50) return "Medium";
  return "Low";
}

function cls(value) {
  return String(value).toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

function tokens(text) {
  return String(text).toLowerCase().replace(/[^a-z0-9/\s-]/g, " ").split(/\s+/).filter((token) => token.length > 2);
}

function scoreText(text, query) {
  const queryTokens = tokens(query);
  const docTokens = new Set(tokens(text));
  let hits = 0;
  queryTokens.forEach((token) => {
    if (docTokens.has(token)) hits += 1;
  });
  return hits / Math.max(queryTokens.length, 1);
}

function corrosionDoc(row) {
  return `${row.asset_id} ${row.asset_type} ${row.site} ${row.system} ${row.material} ${row.environment} ${row.corrosion_mechanism} ${row.recommendation} ${row.engineer_notes} risk ${row.risk_score} wall loss ${row.wall_loss_pct} corrosion rate ${row.corrosion_rate_mpy}`;
}

async function ragRequest(path, options = {}) {
  const response = await fetch(`${RAG_API_BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.message || payload.error || `RAG API returned ${response.status}`);
  }
  return payload;
}

function Metric({ label, value, detail }) {
  return (
    <div className="metric">
      <div className="metricLabel">{label}</div>
      <div className="metricValue">{value}</div>
      <div className="metricDetail">{detail}</div>
    </div>
  );
}

function Badge({ children, tone }) {
  return <span className={`badge ${cls(tone || children)}`}>{children}</span>;
}

function AgentCard({ profile, compact = false, className = "" }) {
  return (
    <section className={`panel agentCard ${compact ? "compact" : ""} ${className}`} style={{ "--agent-accent": profile.accent }}>
      <div className="avatar">
        <span>{profile.initials}</span>
      </div>
      <div>
        <div className="sectionKicker">{profile.role}</div>
        <h2>{profile.name}</h2>
        <p>{profile.personality}</p>
      </div>
    </section>
  );
}

function Table({ rows, columns }) {
  return (
    <div className="tableWrap">
      <table>
        <thead>
          <tr>{columns.map((column) => <th key={column.key}>{column.label}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={row.id || row.asset_id || index}>
              {columns.map((column) => (
                <td key={column.key}>{column.render ? column.render(row) : row[column.key]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function HorizontalBars({ rows, labelKey, valueKey, max = 100, toneKey }) {
  return (
    <div className="bars">
      {rows.map((row) => {
        const tone = toneKey ? toneKey(row) : "High";
        return (
          <div className="barRow" key={row.id || row.asset_id || row[labelKey]}>
            <strong>{row[labelKey]}</strong>
            <div className="barTrack">
              <div className={`barFill ${cls(tone)}`} style={{ width: `${Math.max(6, Math.min(100, (row[valueKey] / max) * 100))}%` }} />
            </div>
            <span>{row[valueKey]}</span>
          </div>
        );
      })}
    </div>
  );
}

function Donut({ segments, center, label }) {
  let cursor = 0;
  const stops = segments.map((segment) => {
    const start = cursor;
    cursor += segment.value;
    return `${segment.color} ${start}% ${cursor}%`;
  }).join(", ");
  return (
    <div className="donutWrap">
      <div className="donut" style={{ background: `conic-gradient(${stops})` }}>
        <div className="donutCenter">
          <strong>{center}</strong>
          <span>{label}</span>
        </div>
      </div>
      <div className="legend">
        {segments.map((segment) => (
          <span key={segment.label}><i style={{ background: segment.color }} />{segment.label}</span>
        ))}
      </div>
    </div>
  );
}

function RiskExposureAreaChart({ rows }) {
  const chartData = useMemo(() => {
    const windows = [
      { label: "0-6 mo", max: 6 },
      { label: "7-12 mo", max: 12 },
      { label: "13-18 mo", max: 18 },
      { label: "19-36 mo", max: 36 },
      { label: "37+ mo", max: 60 }
    ];
    return windows.map((window, index) => {
      const min = index === 0 ? 0 : windows[index - 1].max + 1;
      const inWindow = rows.filter((row) => row.predicted_failure_months >= min && row.predicted_failure_months <= window.max);
      const riskLoad = inWindow.reduce((sum, row) => sum + row.risk_score, 0);
      const wallLossLoad = Math.round(inWindow.reduce((sum, row) => sum + row.wall_loss_pct, 0));
      return {
        window: window.label,
        riskLoad,
        wallLossLoad,
        assets: inWindow.length
      };
    });
  }, [rows]);

  return (
    <div className="chartShell">
      <div className="chartMeta">
        <span>Failure-window exposure</span>
        <strong>{chartData.reduce((sum, item) => sum + item.assets, 0)} assets</strong>
      </div>
      <ResponsiveContainer width="100%" height={270}>
        <AreaChart data={chartData} margin={{ left: 2, right: 8, top: 16, bottom: 0 }}>
          <defs>
            <linearGradient id="riskLoad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#ff4d1d" stopOpacity={0.48} />
              <stop offset="95%" stopColor="#ff4d1d" stopOpacity={0.04} />
            </linearGradient>
            <linearGradient id="wallLossLoad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#050505" stopOpacity={0.28} />
              <stop offset="95%" stopColor="#050505" stopOpacity={0.03} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="#dfdfd8" />
          <XAxis dataKey="window" tickLine={false} axisLine={false} tickMargin={10} />
          <YAxis tickLine={false} axisLine={false} width={38} />
          <Tooltip
            cursor={{ stroke: "#050505", strokeWidth: 1 }}
            contentStyle={{
              border: "1px solid #dfdfd8",
              borderRadius: 8,
              boxShadow: "none",
              fontFamily: "Aptos, Segoe UI, sans-serif"
            }}
          />
          <Area type="monotone" dataKey="riskLoad" name="Risk load" stroke="#ff4d1d" strokeWidth={2} fill="url(#riskLoad)" />
          <Area type="monotone" dataKey="wallLossLoad" name="Wall-loss load" stroke="#050505" strokeWidth={2} fill="url(#wallLossLoad)" />
        </AreaChart>
      </ResponsiveContainer>
      <div className="chartLegendInline">
        <span><i className="accentSwatch" /> Risk load</span>
        <span><i className="inkSwatch" /> Wall-loss load</span>
      </div>
    </div>
  );
}

function DemoScript({ title, steps }) {
  return (
    <section className="panel scriptPanel">
      <div className="sectionKicker">Demo script</div>
      <h2>{title}</h2>
      <ol>
        {steps.map((step) => <li key={step}>{step}</li>)}
      </ol>
    </section>
  );
}

function EvidenceFlow({ items }) {
  return (
    <div className="flow">
      {items.map((item, index) => (
        <React.Fragment key={item.title}>
          <div className="flowNode">
            <span>{String(index + 1).padStart(2, "0")}</span>
            <strong>{item.title}</strong>
            <small>{item.detail}</small>
          </div>
          {index < items.length - 1 && <div className="flowArrow">→</div>}
        </React.Fragment>
      ))}
    </div>
  );
}

function ChatPanel({ title, seed, suggestions, responder, profile }) {
  const [messages, setMessages] = useState(seed);
  const [draft, setDraft] = useState("");

  function send(text = draft) {
    const clean = text.trim();
    if (!clean) return;
    const reply = responder(clean);
    setMessages((current) => [...current, { role: "user", text: clean }, { role: "agent", text: reply }]);
    setDraft("");
  }

  return (
    <section className="panel chatPanel">
      <div className="sectionKicker">Live chat</div>
      <h2>{title}</h2>
      <div className="chatLog">
        {messages.map((message, index) => (
          <div className={`message ${message.role}`} key={`${message.role}-${index}`}>
            <div className="messageHead">
              {message.role === "agent" && profile && <i className="miniAvatar" style={{ "--agent-accent": profile.accent }}>{profile.initials}</i>}
              <span>{message.role === "agent" ? (profile?.name || "Agent") : "You"}</span>
            </div>
            <p>{message.text}</p>
          </div>
        ))}
      </div>
      <div className="suggestions">
        {suggestions.map((suggestion) => <button key={suggestion} onClick={() => send(suggestion)}>{suggestion}</button>)}
      </div>
      <form className="chatInput" onSubmit={(event) => { event.preventDefault(); send(); }}>
        <input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Ask this demo a question..." />
        <button>Send</button>
      </form>
    </section>
  );
}

function LiveAgentConsole({ title, objective, profile, steps, onStep, className = "", surfaceClass = "panel" }) {
  const [running, setRunning] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [events, setEvents] = useState([]);
  const completed = stepIndex >= steps.length;
  const activeStep = steps[Math.min(stepIndex, steps.length - 1)];
  const progress = Math.round((Math.min(stepIndex, steps.length) / Math.max(steps.length, 1)) * 100);

  useEffect(() => {
    if (!running) return undefined;
    if (stepIndex >= steps.length) {
      setRunning(false);
      return undefined;
    }

    const timer = window.setTimeout(() => {
      const step = steps[stepIndex];
      onStep?.(step, stepIndex);
      setEvents((current) => [{
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        ...step
      }, ...current].slice(0, 6));
      setStepIndex((current) => current + 1);
    }, stepIndex === 0 ? 320 : 1150);

    return () => window.clearTimeout(timer);
  }, [running, stepIndex, steps, onStep]);

  function start() {
    setEvents([]);
    setStepIndex(0);
    setRunning(true);
  }

  function pause() {
    setRunning(false);
  }

  function reset() {
    setRunning(false);
    setStepIndex(0);
    setEvents([]);
  }

  return (
    <section className={`${surfaceClass} liveAgentConsole ${className}`} style={{ "--agent-accent": profile.accent }}>
      <div className="liveAgentTop">
        <i className="miniAvatar" style={{ "--agent-accent": profile.accent }}>{profile.initials}</i>
        <div>
          <div className="sectionKicker">Live agent runner</div>
          <h2>{title}</h2>
        </div>
        <span className={`agentRunState ${running ? "running" : completed ? "done" : "idle"}`}>{running ? "Running" : completed ? "Complete" : "Ready"}</span>
      </div>
      <p className="agentObjective">{objective}</p>
      <div className="agentProgress" aria-label={`${progress}% complete`}>
        <span style={{ width: `${progress}%` }} />
      </div>
      <div className="agentControls">
        <button type="button" className="smallButton primary" onClick={start} disabled={running}>Run agent</button>
        <button type="button" className="smallButton" onClick={pause} disabled={!running}>Pause</button>
        <button type="button" className="smallButton" onClick={reset}>Reset</button>
      </div>
      <div className="agentNow">
        <span>{running ? `Step ${Math.min(stepIndex + 1, steps.length)} of ${steps.length}` : completed ? "Run complete" : "Next run"}</span>
        <strong>{activeStep?.label}</strong>
        <small>{activeStep?.detail}</small>
      </div>
      <div className="agentEventLog">
        {events.length === 0 && (
          <div className="agentEvent empty">
            <b>Waiting</b>
            <span>Press Run agent to watch tool calls update this demo.</span>
          </div>
        )}
        {events.map((event, index) => (
          <div className="agentEvent" key={`${event.label}-${event.time}-${index}`}>
            <b>{event.time}</b>
            <span>{event.tool}</span>
            <strong>{event.label}</strong>
            <p>{event.result}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function LiveRagPanel({ fallbackQuery }) {
  const [health, setHealth] = useState(null);
  const [query, setQuery] = useState(fallbackQuery);
  const [result, setResult] = useState(null);
  const [message, setMessage] = useState("Checking live RAG backend...");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setQuery(fallbackQuery);
  }, [fallbackQuery]);

  async function checkHealth() {
    setBusy(true);
    try {
      const payload = await ragRequest("/api/rag/health");
      setHealth(payload);
      setMessage(payload.message || "Live RAG backend responded.");
    } catch (error) {
      setHealth({ ok: false, configured: false, databaseReady: false });
      setMessage(`Backend offline: ${error.message}`);
    } finally {
      setBusy(false);
    }
  }

  async function seedDatabase() {
    setBusy(true);
    try {
      const payload = await ragRequest("/api/rag/seed", { method: "POST" });
      setHealth((current) => ({
        ...(current || {}),
        configured: Boolean(payload.configured),
        databaseReady: Boolean(payload.databaseReady),
        fallbackReady: Boolean(payload.fallbackReady),
        chunkCount: payload.inserted || payload.chunkCount
      }));
      setMessage(payload.message);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function queryDatabase(event) {
    event?.preventDefault();
    if (!query.trim()) return;
    setBusy(true);
    try {
      const payload = await ragRequest("/api/rag/query", {
        method: "POST",
        body: JSON.stringify({ query, topK: 6, threshold: 0.04 })
      });
      setResult(payload);
      setHealth((current) => ({
        ...(current || {}),
        configured: Boolean(payload.configured),
        databaseReady: Boolean(payload.databaseReady),
        fallbackReady: Boolean(payload.fallbackReady),
        chunkCount: payload.chunkCount || current?.chunkCount
      }));
      setMessage(`Retrieved ${payload.matches.length} ${payload.databaseReady ? "Supabase chunks" : "local API chunks"}.`);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    checkHealth();
  }, []);

  const status = health?.databaseReady
    ? "Connected"
    : health?.configured
      ? "Migration needed"
      : health?.fallbackReady
        ? "Local API"
      : health
        ? "API offline"
        : "Checking";
  const matches = result?.matches || [];
  const isDatabaseMode = Boolean(health?.databaseReady);

  return (
    <section className="panel span12 liveRagPanel">
      <div className="sectionKicker">{isDatabaseMode ? "Live database RAG" : "Live local RAG API"}</div>
      <div className="liveRagHeader">
        <h2>{isDatabaseMode ? "Supabase evidence search" : "Local evidence search"}</h2>
        <div className={`liveStatus ${cls(status)}`}>{status}</div>
      </div>
      <div className="liveRagMeta">
        <span><b>API</b>{RAG_API_BASE}</span>
        <span><b>Chunks</b>{health?.chunkCount ?? "Unknown"}</span>
        <span><b>Mode</b>{isDatabaseMode ? "Supabase pgvector" : "Server-side local index"}</span>
      </div>
      <p>{message}</p>
      <form className="liveRagQuery" onSubmit={queryDatabase}>
        <textarea value={query} onChange={(event) => setQuery(event.target.value)} />
        <div className="liveRagActions">
          <button type="button" className="smallButton" onClick={checkHealth} disabled={busy}>Check RAG</button>
          <button type="button" className="smallButton" onClick={seedDatabase} disabled={busy}>Seed sample</button>
          <button type="submit" disabled={busy}>{busy ? "Working..." : "Ask RAG API"}</button>
        </div>
      </form>
      {result?.answer && <pre className="brief liveBrief">{result.answer}</pre>}
      {matches.length > 0 && (
        <Table rows={matches} columns={[
          { key: "similarity", label: "Similarity", render: (row) => Number(row.similarity).toFixed(2) },
          { key: "asset_id", label: "Asset" },
          { key: "site", label: "Site" },
          { key: "corrosion_mechanism", label: "Mechanism" },
          { key: "risk_score", label: "Risk", render: (row) => <Badge tone={band(Number(row.risk_score))}>{row.risk_score}</Badge> },
          { key: "predicted_failure_months", label: "Window" },
          { key: "chunk_text", label: "Evidence chunk" }
        ]} />
      )}
    </section>
  );
}

function CyberEntityGraph({ incident }) {
  const nodes = [
    { key: "user", label: "User", value: incident.user, x: 12, y: 18, tone: "critical" },
    { key: "device", label: "Device", value: incident.device, x: 58, y: 16, tone: "high" },
    { key: "identity", label: "Identity", value: "privileged token", x: 35, y: 43, tone: "critical" },
    { key: "cloud", label: "Cloud", value: "prod-storage", x: 76, y: 53, tone: "medium" },
    { key: "mail", label: "Mailbox", value: "forwarding rule", x: 17, y: 72, tone: "high" },
    { key: "soc", label: "Case", value: incident.id, x: 52, y: 76, tone: "low" }
  ];
  const lines = [
    ["user", "identity"],
    ["identity", "device"],
    ["identity", "cloud"],
    ["user", "mail"],
    ["device", "soc"],
    ["cloud", "soc"],
    ["mail", "soc"]
  ];
  const byKey = Object.fromEntries(nodes.map((node) => [node.key, node]));

  return (
    <div className="entityGraph">
      <svg viewBox="0 0 100 100" aria-hidden="true">
        {lines.map(([from, to]) => (
          <line key={`${from}-${to}`} x1={byKey[from].x} y1={byKey[from].y} x2={byKey[to].x} y2={byKey[to].y} />
        ))}
      </svg>
      {nodes.map((node) => (
        <div key={node.key} className={`graphNode ${node.tone}`} style={{ left: `${node.x}%`, top: `${node.y}%` }}>
          <b>{node.label}</b>
          <span>{node.value}</span>
        </div>
      ))}
    </div>
  );
}

function SignalTimeline({ signals }) {
  return (
    <div className="signalTimeline">
      {signals.map((signal) => (
        <div className="signalStep" key={`${signal.incident}-${signal.time}-${signal.source}`}>
          <strong>{signal.time}</strong>
          <div>
            <b>{signal.source}</b>
            <span>{signal.signal}</span>
            <small>{signal.tactic} / {signal.entity}</small>
          </div>
          <em>{signal.weight}</em>
        </div>
      ))}
    </div>
  );
}

const cyberSourceColors = {
  Identity: "#d6006f",
  VPN: "#8a3ffc",
  Endpoint: "#ff365c",
  Cloud: "#27d9ff",
  Email: "#ffd43b",
  Network: "#15c75f",
  RAG: "#27d9ff"
};

const socViews = [
  {
    id: "OVERVIEW",
    rail: "OV",
    query: "Which runbook applies to a dormant admin token, impossible travel, and suspicious PowerShell?",
    focusSources: null,
    preferredIncident: "SOC-2401"
  },
  {
    id: "IDENTITY",
    rail: "ID",
    query: "Which identity controls apply to privileged token use, impossible travel, and risky OAuth consent?",
    focusSources: ["Identity", "VPN"],
    preferredIncident: "SOC-2401"
  },
  {
    id: "ENDPOINT",
    rail: "ED",
    query: "Which endpoint containment runbook applies to suspicious PowerShell, service creation, and lateral movement?",
    focusSources: ["Endpoint", "Network"],
    preferredIncident: "SOC-2404"
  },
  {
    id: "CLOUD",
    rail: "CL",
    query: "Which cloud key rotation and object storage review runbooks apply to a service key used from a new region?",
    focusSources: ["Cloud", "Identity"],
    preferredIncident: "SOC-2403"
  },
  {
    id: "EMAIL",
    rail: "EM",
    query: "Which mailbox and OAuth phishing response applies to suspicious consent, forwarding rules, and user notification?",
    focusSources: ["Email", "Identity", "Network"],
    preferredIncident: "SOC-2402"
  },
  {
    id: "RUNBOOKS",
    rail: "RB",
    query: "Which cited runbooks should be attached before containment and what evidence do they require?",
    focusSources: null,
    preferredIncident: null
  },
  {
    id: "APPROVALS",
    rail: "AP",
    query: "Which actions require named human approval before execution and which guardrails should be shown?",
    focusSources: null,
    preferredIncident: null
  }
];

const socSourceOrder = ["Identity", "Endpoint", "Cloud", "Email", "Network", "VPN"];

function makeSparkPoints(weight, index = 0) {
  const base = Math.max(1, Math.round(weight / 5));
  return [0, 1, 1, 2, 3, 5, 8, 13, 10, 12].map((point, pointIndex) => Math.max(0, Math.round(base + point + index - (pointIndex % 3))));
}

function nextCyberStatus(status) {
  if (status === "Review") return "Approved";
  if (status === "Queued") return "Review";
  if (status === "Approved") return "Done";
  if (status === "Done") return "Queued";
  return "Review";
}

function deriveIncidentStatus(incidentId, nextActions) {
  const incidentActions = nextActions.filter((action) => action.incident === incidentId);
  if (!incidentActions.length) return "Monitoring";
  if (incidentActions.some((action) => action.status === "Review")) return "Needs approval";
  if (incidentActions.some((action) => action.status === "Queued")) return "Queued";
  if (incidentActions.some((action) => action.status === "Approved")) return "Approved";
  return "Contained";
}

function actionStatusCounts(actionRows) {
  return ["Review", "Queued", "Approved", "Done"].reduce((counts, status) => ({
    ...counts,
    [status]: actionRows.filter((action) => action.status === status).length
  }), {});
}

function MiniSparkline({ points, color = "#d6006f" }) {
  const max = Math.max(...points, 1);
  const min = Math.min(...points, 0);
  const range = Math.max(max - min, 1);
  const d = points.map((point, index) => {
    const x = (index / Math.max(points.length - 1, 1)) * 100;
    const y = 36 - ((point - min) / range) * 30;
    return `${index === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(" ");

  return (
    <svg className="miniSparkline" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
      <path d={`${d} L 100 40 L 0 40 Z`} fill={color} opacity=".16" />
      <path d={d} fill="none" stroke={color} strokeWidth="2.4" />
    </svg>
  );
}

function SocMetric({ label, value, detail, tone = "magenta" }) {
  return (
    <div className={`socMetric ${tone}`}>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{detail}</small>
    </div>
  );
}

function SocLiveTile({ label, value, unit, detail, color, points }) {
  return (
    <div className="socLiveTile" style={{ "--tile-accent": color }}>
      <span>{label}</span>
      <div><strong>{value}</strong>{unit && <em>{unit}</em>}</div>
      <small>{detail}</small>
      <MiniSparkline points={points} color={color} />
    </div>
  );
}

function SocSourceDonut({ signals }) {
  const sourceGroups = signals.reduce((groups, signal) => {
    const current = groups[signal.source] || { source: signal.source, weight: 0 };
    return { ...groups, [signal.source]: { ...current, weight: current.weight + signal.weight } };
  }, {});
  const segmentsData = Object.values(sourceGroups);
  const total = Math.max(segmentsData.reduce((sum, signal) => sum + signal.weight, 0), 1);
  let cursor = 0;
  const segments = segmentsData.map((signal) => {
    const start = cursor;
    const width = (signal.weight / total) * 100;
    cursor += width;
    const color = cyberSourceColors[signal.source] || "#d6006f";
    return `${color} ${start}% ${cursor}%`;
  }).join(", ");

  return (
      <div className="socDonutWrap">
      <div className="socDonut" style={{ background: `conic-gradient(${segments})` }}>
        <div><strong>{total}</strong><span>signal weight</span></div>
      </div>
      <div className="socLegend">
        {segmentsData.map((signal) => (
          <span key={signal.source}>
            <i style={{ background: cyberSourceColors[signal.source] || "#d6006f" }} />
            {signal.source} {signal.weight}
          </span>
        ))}
      </div>
    </div>
  );
}

function CyberSankeyFlow({ incident, signals, runbooks, actions }) {
  const sourceNodes = signals.map((signal, index) => ({
    ...signal,
    x: 58,
    y: 42 + index * 45,
    color: cyberSourceColors[signal.source] || "#d6006f"
  }));
  const destinations = [
    { label: "Runbooks", value: `${runbooks.length} matches`, x: 790, y: 78, color: "#27d9ff" },
    { label: "Containment", value: `${actions.length} actions`, x: 790, y: 170, color: "#ff365c" },
    { label: "Approval Queue", value: "named owners", x: 790, y: 262, color: "#15c75f" }
  ];

  return (
    <div className="socSankey">
      <svg viewBox="0 0 980 330" role="img" aria-label="Incident signal flow">
        <defs>
          <filter id="socGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {sourceNodes.map((node, index) => (
          <path
            key={`${node.source}-${node.time}`}
            d={`M ${node.x + 145} ${node.y + 15} C 330 ${node.y + 15}, 380 ${158 + index * 2}, 468 166`}
            fill="none"
            stroke={node.color}
            strokeWidth={Math.max(8, node.weight / 1.4)}
            strokeOpacity=".55"
            filter="url(#socGlow)"
          />
        ))}
        {destinations.map((node, index) => (
          <path
            key={node.label}
            d={`M 602 166 C 675 ${166}, 706 ${node.y + 18}, ${node.x - 18} ${node.y + 18}`}
            fill="none"
            stroke={node.color}
            strokeWidth={index === 0 ? 20 : index === 1 ? 26 : 16}
            strokeOpacity=".5"
            filter="url(#socGlow)"
          />
        ))}
      </svg>
      <div className="socSankeySources">
        {sourceNodes.map((node) => (
          <button key={`${node.source}-${node.time}`} className="socFlowNode" style={{ "--flow-color": node.color }}>
            <b>{node.source}</b>
            <span>{node.signal}</span>
            <em>{node.weight}</em>
          </button>
        ))}
      </div>
      <div className="socIncidentNode">
        <span>Correlated case</span>
        <strong>{incident.id}</strong>
        <small>{incident.title}</small>
      </div>
      <div className="socSankeyDestinations">
        {destinations.map((node) => (
          <div key={node.label} className="socFlowNode destination" style={{ "--flow-color": node.color }}>
            <b>{node.label}</b>
            <span>{node.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Overview() {
  const flow = [
    { title: "Ingest", detail: "CSV, tickets, logs, docs" },
    { title: "Retrieve", detail: "Evidence-ranked context" },
    { title: "Reason", detail: "Risk, confidence, runbook" },
    { title: "Review", detail: "Human approval gates" },
    { title: "Audit", detail: "Decision trail" }
  ];
  return (
    <div className="grid">
      <section className="panel span8 heroPanel">
        <div className="sectionKicker">Capability map</div>
        <h2>Enterprise agents that show their work.</h2>
        <p>
          This is a live local demo suite for showing how AI automation should work in serious environments:
          retrieve evidence, visualize risk, draft useful outputs, and keep risky actions behind review.
        </p>
        <EvidenceFlow items={flow} />
      </section>
      <AgentCard profile={agentProfiles.suite} className="span4" />
      <aside className="panel blackPanel span4">
        <div className="sectionKicker">Call script</div>
        <p>
          "I can show the operating pattern: structure the data, retrieve the evidence, visualize risk,
          draft a reviewable recommendation, and keep the domain expert in the loop. The same pattern
          works for corrosion, IT ops, security, and implementation workflows."
        </p>
      </aside>
      <Metric label="Demos" value="5" detail="Live project modules" />
      <Metric label="Charts" value="16" detail="Risk, queues, timelines, approvals" />
      <Metric label="Chat" value="6" detail="Context-aware local panels" />
      <Metric label="Setup" value="Local" detail="No API keys required" />
      <section className="panel span7">
        <h2>What to show first</h2>
        <div className="capabilityGrid">
          {[
            ["Genesis fit", "Input Data RAG tab: corrosion evidence, risk matrix, engineer note."],
            ["Cybersec fit", "Cyber SOC tab: correlate alerts, retrieve runbooks, route containment approvals."],
            ["Enterprise agents", "Ops Agent tab: queue triage, runbooks, escalation controls."],
            ["LLM discipline", "Report Copilot tab: citations, assumptions, reviewable output."],
            ["Governance", "Approval Ledger tab: human gates and auditable decisions."]
          ].map(([title, copy]) => (
            <div className="capability" key={title}>
              <strong>{title}</strong>
              <span>{copy}</span>
            </div>
          ))}
        </div>
      </section>
      <ChatPanel
        title="Suite guide"
        profile={agentProfiles.suite}
        seed={[{ role: "agent", text: "I can help you rehearse. Ask what to demo for Genesis, enterprise agents, report quality, or approval controls." }]}
        suggestions={["What should I show Genesis first?", "How do I explain this is enterprise-grade?", "Give me the 60-second pitch"]}
        responder={(text) => {
          if (/genesis|corrosion|first/i.test(text)) return "Start with Input Data RAG. Change the query to 'erosion corrosion short failure window', show PL-144 and PL-302 surfacing, then point to the engineer review note and human validation language.";
          if (/enterprise|grade|serious/i.test(text)) return "Use the pattern: evidence retrieval, risk ranking, runbook or recommendation, human approval, audit ledger. That is the difference between a chatbot and an enterprise agent.";
          return "Pitch: this suite shows practical AI agents that retrieve evidence, visualize risk, draft reviewable outputs, and keep humans in control before action.";
        }}
      />
    </div>
  );
}

function CorrosionDemo() {
  const [query, setQuery] = useState("Which assets show high corrosion risk and need mitigation review?");
  const [site, setSite] = useState("All");
  const [minRisk, setMinRisk] = useState(0);
  const sites = ["All", ...new Set(corrosionRows.map((row) => row.site))];
  const filtered = corrosionRows.filter((row) => (site === "All" || row.site === site) && row.risk_score >= minRisk);
  const matches = useMemo(() => filtered
    .map((row) => ({
      ...row,
      retrieval_score: scoreText(corrosionDoc(row), query) + (row.risk_score >= 85 && /risk|high|mitigation|failure|review/i.test(query) ? 0.35 : 0)
    }))
    .sort((a, b) => b.retrieval_score - a.retrieval_score || b.risk_score - a.risk_score)
    .slice(0, 5), [filtered, query]);
  const lead = matches[0] || filtered[0];
  const maxRate = Math.max(...filtered.map((row) => row.corrosion_rate_mpy), 1);
  const maxLoss = Math.max(...filtered.map((row) => row.wall_loss_pct), 1);
  const bandCounts = ["Critical", "High", "Medium", "Low"].map((name) => ({ label: name, count: filtered.filter((row) => band(row.risk_score) === name).length }));

  function runCorrosionAgentStep(step) {
    if (step.query) setQuery(step.query);
    if (typeof step.minRisk === "number") setMinRisk(step.minRisk);
    if (step.site) setSite(step.site);
  }

  return (
    <div className="grid">
      <DemoScript title="Input Data RAG" steps={[
        "Run the live agent and show the query/risk filters update.",
        "Point at the risk matrix: retrieval is tied to visual evidence.",
        "Use the briefing to explain AI drafts, engineers validate.",
        "Close with the evidence table and provenance story."
      ]} />
      <AgentCard profile={agentProfiles.corrosion} compact className="span3" />
      <Metric label="Assets" value={filtered.length} detail="Rows in active filter" />
      <Metric label="High / Critical" value={filtered.filter((row) => row.risk_score >= 70).length} detail="Need review prioritization" />
      <Metric label="Avg Risk" value={(filtered.reduce((sum, row) => sum + row.risk_score, 0) / Math.max(filtered.length, 1)).toFixed(1)} detail="Decision support score" />

      <section className="panel span5">
        <div className="sectionKicker">Live retrieval</div>
        <h2>Ask the asset data</h2>
        <textarea value={query} onChange={(event) => setQuery(event.target.value)} />
        <div className="controls">
          <label>Site<select value={site} onChange={(event) => setSite(event.target.value)}>{sites.map((option) => <option key={option}>{option}</option>)}</select></label>
          <label>Minimum risk<input type="range" min="0" max="95" value={minRisk} onChange={(event) => setMinRisk(Number(event.target.value))} /><span className="rangeValue">{minRisk}</span></label>
        </div>
      </section>

      <LiveAgentConsole
        className="span7"
        title="AI-ACRIM agent run"
        objective="Watch the agent retrieve corrosion evidence, explain risk drivers, draft a review note, and stop at domain-expert approval."
        profile={agentProfiles.corrosion}
        steps={corrosionAgentSteps}
        onStep={runCorrosionAgentStep}
      />

      <section className="panel span7">
        <div className="sectionKicker">Generated briefing</div>
        <h2>Engineer review note</h2>
        <pre className="brief">{lead ? `Most relevant asset: ${lead.asset_id} at ${lead.site}

Why it surfaced:
- Risk score ${lead.risk_score}, wall loss ${lead.wall_loss_pct}%, corrosion rate ${lead.corrosion_rate_mpy} mpy.
- Mechanism: ${lead.corrosion_mechanism}.
- Confidence: ${lead.confidence}% based on sample evidence completeness.
- Field context: ${lead.engineer_notes}

Human review:
- Validate with a corrosion/materials engineer.
- Confirm mitigation against latest inspection and operating conditions.
- Route safety-critical actions through approval before execution.` : "No matching evidence for current filters."}</pre>
      </section>

      <section className="panel span7">
        <h2>Retrieved evidence</h2>
        <Table rows={matches} columns={[
          { key: "retrieval_score", label: "Score", render: (row) => row.retrieval_score.toFixed(2) },
          { key: "asset_id", label: "Asset" },
          { key: "site", label: "Site" },
          { key: "corrosion_mechanism", label: "Mechanism" },
          { key: "risk_score", label: "Risk", render: (row) => <Badge tone={band(row.risk_score)}>{row.risk_score} {band(row.risk_score)}</Badge> },
          { key: "predicted_failure_months", label: "Window" },
          { key: "recommendation", label: "Recommendation" }
        ]} />
      </section>

      <section className="panel span5">
        <h2>Risk distribution</h2>
        <Donut
          center={filtered.length}
          label="assets"
          segments={bandCounts.map((item) => ({ label: `${item.label} ${item.count}`, value: (item.count / Math.max(filtered.length, 1)) * 100, color: item.label === "Critical" ? "#b91c1c" : item.label === "High" ? "#ff4d1d" : item.label === "Medium" ? "#a66a00" : "#0e7a4f" }))}
        />
      </section>

      <LiveRagPanel fallbackQuery={query} />

      <section className="panel span12">
        <div className="sectionKicker">shadcn-style area chart</div>
        <h2>Risk exposure timeline</h2>
        <RiskExposureAreaChart rows={filtered} />
      </section>

      <section className="panel span6">
        <h2>Risk matrix</h2>
        <div className="scatter">
          {filtered.map((row) => (
            <span key={row.asset_id} className={`dot ${cls(band(row.risk_score))}`} title={`${row.asset_id}: ${row.corrosion_mechanism}`} style={{ left: `${(row.corrosion_rate_mpy / maxRate) * 94}%`, bottom: `${(row.wall_loss_pct / maxLoss) * 92}%` }} />
          ))}
        </div>
        <div className="axisLine"><span>Corrosion rate</span><span>Wall loss</span></div>
      </section>

      <section className="panel span6">
        <h2>Shortest failure windows</h2>
        <HorizontalBars rows={[...filtered].sort((a, b) => a.predicted_failure_months - b.predicted_failure_months).slice(0, 8).map((row) => ({ ...row, inverseWindow: Math.max(5, 48 - row.predicted_failure_months) }))} labelKey="asset_id" valueKey="inverseWindow" max={48} toneKey={(row) => band(row.risk_score)} />
      </section>

      <ChatPanel
        title="Corrosion data assistant"
        profile={agentProfiles.corrosion}
        seed={[{ role: "agent", text: "Ask about high-risk assets, MIC, erosion-corrosion, overdue inspections, or how to explain this to Genesis." }]}
        suggestions={["Which assets should I show first?", "Explain the RAG angle", "What should the engineer validate?"]}
        responder={(text) => {
          const top = matches[0] || corrosionRows[0];
          if (/rag|retrieval|evidence/i.test(text)) return `This demo treats each asset row as an evidence chunk. The query ranks rows like ${top.asset_id}, then the briefing cites risk, mechanism, notes, and recommendation instead of inventing an answer.`;
          if (/engineer|validate|review/i.test(text)) return `The engineer should validate ${top.asset_id}'s inspection recency, corrosion mechanism, operating conditions, and mitigation action before any field instruction is issued.`;
          return `Show ${top.asset_id} first: ${top.corrosion_mechanism}, risk ${top.risk_score}, ${top.predicted_failure_months}-month failure window, and a clear recommendation.`;
        }}
      />

      <section className="panel span7">
        <h2>Evidence table</h2>
        <Table rows={[...filtered].sort((a, b) => b.risk_score - a.risk_score)} columns={[
          { key: "asset_id", label: "Asset" },
          { key: "asset_type", label: "Type" },
          { key: "site", label: "Site" },
          { key: "corrosion_mechanism", label: "Mechanism" },
          { key: "risk_score", label: "Risk", render: (row) => <Badge tone={band(row.risk_score)}>{row.risk_score}</Badge> },
          { key: "confidence", label: "Confidence", render: (row) => `${row.confidence}%` }
        ]} />
      </section>
    </div>
  );
}

function CyberDemo({ onNavigate }) {
  const [incidents, setIncidents] = useState(() => cyberIncidents.map((incident) => ({
    ...incident,
    status: deriveIncidentStatus(incident.id, cyberActions)
  })));
  const [selectedId, setSelectedId] = useState("SOC-2401");
  const [socScope, setSocScope] = useState("OVERVIEW");
  const [query, setQuery] = useState("Which runbook applies to a dormant admin token, impossible travel, and suspicious PowerShell?");
  const [actions, setActions] = useState(cyberActions);
  const [ledger, setLedger] = useState([
    ["09:58", "SOC-2401 opened", "Identity, endpoint, cloud, and email signals correlated"],
    ["09:59", "Runbooks retrieved", "Privileged access and endpoint isolation policies attached"],
    ["10:01", "Human approval required", "Token disable and endpoint isolation queued for named owners"]
  ]);

  const currentView = socViews.find((view) => view.id === socScope) || socViews[0];
  const selected = incidents.find((incident) => incident.id === selectedId) || incidents[0];
  const selectedSignals = cyberSignals.filter((signal) => signal.incident === selected.id);
  const focusedSignals = currentView.focusSources
    ? selectedSignals.filter((signal) => currentView.focusSources.includes(signal.source))
    : selectedSignals;
  const visibleSignals = focusedSignals.length ? focusedSignals : selectedSignals;
  const signalWeight = visibleSignals.reduce((sum, signal) => sum + signal.weight, 0);
  const runbookContext = `${query} ${currentView.id} ${selected.title} ${selected.impact} ${selected.recommended} ${visibleSignals.map((signal) => `${signal.source} ${signal.entity} ${signal.signal} ${signal.tactic}`).join(" ")}`;
  const runbookMatches = cyberRunbooks
    .map((runbook) => ({
      ...runbook,
      score: runbook.incident === selected.id
        ? runbook.similarity + scoreText(`${runbook.title} ${runbook.summary} ${runbook.source} ${runbook.owner}`, runbookContext) * 0.18
        : scoreText(`${runbook.title} ${runbook.summary} ${runbook.source} ${runbook.owner}`, runbookContext) * 0.55
    }))
    .filter((runbook) => runbook.score > 0.08)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);
  const scopedActions = actions.filter((action) => action.incident === selected.id);
  const statusCounts = actionStatusCounts(scopedActions);
  const liveTiles = [
    ...socSourceOrder.map((source, index) => {
      const sourceSignals = visibleSignals.filter((signal) => signal.source === source);
      const sourceWeight = sourceSignals.reduce((sum, signal) => sum + signal.weight, 0);
      const topSignal = [...sourceSignals].sort((a, b) => b.weight - a.weight)[0];
      return {
        label: source,
        value: sourceWeight,
        unit: "risk",
        detail: topSignal ? topSignal.entity : "no active signal",
        color: cyberSourceColors[source] || "#d6006f",
        points: makeSparkPoints(sourceWeight, index)
      };
    }),
    {
      label: "RAG Retrieval",
      value: runbookMatches.length,
      unit: "docs",
      detail: `${Math.round((runbookMatches[0]?.score || 0) * 100)}% top match`,
      color: cyberSourceColors.RAG,
      points: makeSparkPoints(runbookMatches.length * 8, 2)
    }
  ];

  function pushLedger(title, detail) {
    setLedger((current) => [[new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }), title, detail], ...current].slice(0, 7));
  }

  function changeSocScope(viewId) {
    const nextView = socViews.find((view) => view.id === viewId) || socViews[0];
    setSocScope(nextView.id);
    if (nextView.preferredIncident) setSelectedId(nextView.preferredIncident);
    setQuery(nextView.query);
    pushLedger(`${nextView.id} view opened`, nextView.preferredIncident ? `Focused ${nextView.preferredIncident} with ${nextView.focusSources?.join(", ") || "all"} signals` : "Kept the current case and refreshed the RAG prompt");
  }

  function selectCyberIncident(id) {
    const incident = incidents.find((item) => item.id === id) || incidents[0];
    const incidentSignals = cyberSignals.filter((signal) => signal.incident === incident.id);
    const sourceList = [...new Set(incidentSignals.map((signal) => signal.source))].join(", ");
    setSelectedId(incident.id);
    setQuery(`Which runbook applies to ${incident.title.toLowerCase()} involving ${sourceList} signals and this recommendation: ${incident.recommended}?`);
    pushLedger(`${incident.id} selected`, `${incident.title} loaded with ${incidentSignals.length} correlated signals`);
  }

  function advanceCyberAction(id) {
    const target = actions.find((action) => action.id === id);
    if (!target) return;
    const nextStatus = nextCyberStatus(target.status);
    const nextActions = actions.map((action) => (action.id === id ? { ...action, status: nextStatus } : action));
    const nextIncidentStatus = deriveIncidentStatus(target.incident, nextActions);
    setActions(nextActions);
    setIncidents((currentIncidents) => currentIncidents.map((incident) => (
      incident.id === target.incident ? { ...incident, status: nextIncidentStatus } : incident
    )));
    pushLedger(`${target.id} ${nextStatus}`, `${target.action} routed through ${target.approver}`);
  }

  function runCyberAgentStep(step) {
    if (step.view) changeSocScope(step.view);
    if (step.incident) selectCyberIncident(step.incident);
    if (step.query) setQuery(step.query);
    if (step.actionId) advanceCyberAction(step.actionId);
  }

  return (
    <div className="socDashboard">
      <aside className="socRail" aria-label="SOC dashboard rail">
        <button className="socRailMark" onClick={() => onNavigate?.("overview")}>AI</button>
        {socViews.map((view) => (
          <button key={view.id} className={socScope === view.id ? "active" : ""} onClick={() => changeSocScope(view.id)}>{view.rail}</button>
        ))}
      </aside>

      <section className="socMain">
        <nav className="socTopNav" aria-label="SOC views">
          {socViews.map((view) => (
            <button key={view.id} data-testid={`soc-view-${view.id}`} className={socScope === view.id ? "active" : ""} onClick={() => changeSocScope(view.id)}>{view.id}</button>
          ))}
        </nav>

        <header className="socHeader">
          <div>
            <span className="socEyebrow">Enterprise security automation</span>
            <h2>Cyber SOC Flow</h2>
            <p>Correlate alerts, retrieve runbooks, approve containment.</p>
          </div>
          <div className="socHeaderBadges">
            <span>{selected.id}</span>
            <span>RAG {Math.round((runbookMatches[0]?.score || 0) * 100)}%</span>
            <span>{selected.status}</span>
          </div>
        </header>

        <section className="socHero">
          <div className="socPanel socFlowPanel">
            <div className="socPanelHead">
              <span>Signal correlation flow</span>
              <strong>{selected.title}</strong>
            </div>
            <CyberSankeyFlow incident={selected} signals={visibleSignals} runbooks={runbookMatches} actions={scopedActions} />
          </div>

          <aside className="socPanel socCaseQueue">
            <div className="socPanelHead">
              <span>Incident queue</span>
              <strong>{incidents.length} cases</strong>
            </div>
            {incidents.map((incident) => (
              <button key={incident.id} className={incident.id === selected.id ? "selected" : ""} onClick={() => selectCyberIncident(incident.id)}>
                <b>{incident.id}</b>
                <span>{incident.title}</span>
                <em>{incident.risk}</em>
              </button>
            ))}
          </aside>
        </section>

        <section className="socMetricRow">
          <SocMetric label="Risk" value={selected.risk} detail={selected.severity} tone="red" />
          <SocMetric label="Confidence" value={`${selected.confidence}%`} detail="evidence match" tone="green" />
          <SocMetric label="Signals" value={visibleSignals.length} detail={`${signalWeight} ${currentView.id.toLowerCase()} weight`} tone="cyan" />
          <SocMetric label="Actions" value={scopedActions.length} detail={`${statusCounts.Review} review, ${statusCounts.Queued} queued`} tone="yellow" />
          <SocMetric label="Est. MTTR" value={statusCounts.Review ? "24m" : "14m"} detail="with approved playbook" tone="purple" />
        </section>

        <section className="socLowerGrid">
          <div className="socPanel socSourcePanel">
            <div className="socPanelHead">
              <span>Alert source share</span>
              <strong>{visibleSignals.length} streams</strong>
            </div>
            <SocSourceDonut signals={visibleSignals} />
          </div>

          <div className="socPanel socTilesPanel">
            <div className="socPanelHead">
              <span>Live tiles</span>
              <strong>{currentView.id}</strong>
            </div>
            <div className="socTileGrid">
              {liveTiles.map((tile) => <SocLiveTile key={tile.label} {...tile} />)}
            </div>
          </div>

          <LiveAgentConsole
            surfaceClass="socPanel"
            className="socAgentPanel"
            title="SOC agent run"
            objective="Run a visible security agent loop: correlate signals, retrieve runbooks, route approval, then stop before execution."
            profile={agentProfiles.cyber}
            steps={cyberAgentSteps}
            onStep={runCyberAgentStep}
          />

          <div className="socPanel socRunbookPanel">
            <div className="socPanelHead">
              <span>Supabase RAG match pack</span>
              <strong>{runbookMatches.length} citations</strong>
            </div>
            <textarea value={query} onChange={(event) => setQuery(event.target.value)} />
            <table className="socTable">
              <thead><tr><th>Score</th><th>Runbook</th><th>Owner</th><th>Citation</th></tr></thead>
              <tbody>
                {runbookMatches.map((runbook) => (
                  <tr key={runbook.id}>
                    <td>{runbook.score.toFixed(2)}</td>
                    <td>{runbook.title}</td>
                    <td>{runbook.owner}</td>
                    <td>{runbook.source}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="socPanel socApprovalPanel">
            <div className="socPanelHead">
              <span>Approval queue</span>
              <strong>human gated</strong>
            </div>
            <div className="socActionList">
              {scopedActions.map((action) => (
                <button key={action.id} onClick={() => advanceCyberAction(action.id)}>
                  <span>{action.id}</span>
                  <b>{action.action}</b>
                  <em className={cls(action.status)}>{action.status}</em>
                </button>
              ))}
            </div>
            <pre className="socBrief">{`Recommended first move:
${selected.recommended}

Guardrail:
Preserve evidence first. High-impact action requires named approval.`}</pre>
          </div>

          <div className="socPanel socTimelinePanel">
            <div className="socPanelHead">
              <span>Evidence timeline</span>
              <strong>{selected.user}</strong>
            </div>
            <div className="socTimeline">
              {visibleSignals.map((signal) => (
                <div key={`${signal.time}-${signal.source}`}>
                  <b>{signal.time}</b>
                  <span>{signal.source}</span>
                  <p>{signal.signal}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="socPanel socLedgerPanel">
            <div className="socPanelHead">
              <span>Decision ledger</span>
              <strong>audit trail</strong>
            </div>
            <div className="socLedger">
              {ledger.map(([time, title, detail], index) => (
                <div key={`${time}-${index}`}>
                  <b>{time}</b>
                  <span>{title}</span>
                  <p>{detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </section>
    </div>
  );
}

function OpsDemo() {
  const [goal, setGoal] = useState("Reduce customer-facing incident risk");
  const [onlyAutomatable, setOnlyAutomatable] = useState(false);
  const ranked = useMemo(() => opsTickets
    .filter((ticket) => !onlyAutomatable || ticket.automation === "High")
    .map((ticket) => ({ ...ticket, score: ticket.risk + (ticket.automation === "High" ? 8 : 0) + (ticket.severity === "P1" ? 10 : 0) }))
    .sort((a, b) => b.score - a.score), [onlyAutomatable]);
  const top = ranked[0];
  const severitySegments = ["P1", "P2", "P3"].map((severity) => ({ label: `${severity} ${ranked.filter((ticket) => ticket.severity === severity).length}`, value: (ranked.filter((ticket) => ticket.severity === severity).length / Math.max(ranked.length, 1)) * 100, color: severity === "P1" ? "#b91c1c" : severity === "P2" ? "#ff4d1d" : "#a66a00" }));

  return (
    <div className="grid">
      <DemoScript title="Ops Agent Console" steps={[
        "Choose a goal and show the queue reprioritize.",
        "Explain score = risk + severity + automation fit.",
        "Walk through the runbook handoff and approval guardrails.",
        "Use chat to answer an incident-specific question live."
      ]} />
      <AgentCard profile={agentProfiles.ops} compact className="span3" />
      <Metric label="Queue" value={ranked.length} detail="Tickets in active scope" />
      <Metric label="P1" value={ranked.filter((ticket) => ticket.severity === "P1").length} detail="Immediate attention" />
      <Metric label="Runbook Fit" value={ranked.filter((ticket) => ticket.automation === "High").length} detail="Automation-ready" />

      <section className="panel span5">
        <div className="sectionKicker">Live triage</div>
        <h2>Set the agent goal</h2>
        <select value={goal} onChange={(event) => setGoal(event.target.value)}>
          <option>Reduce customer-facing incident risk</option>
          <option>Find security-sensitive automation work</option>
          <option>Prioritize tickets that need human escalation</option>
        </select>
        <label className="toggle"><input type="checkbox" checked={onlyAutomatable} onChange={(event) => setOnlyAutomatable(event.target.checked)} />Show only high automation-fit tickets</label>
      </section>

      <section className="panel span7">
        <div className="sectionKicker">Runbook plan</div>
        <h2>{top?.id} intervention path</h2>
        <EvidenceFlow items={[
          { title: "Detect", detail: top?.signal || "No ticket" },
          { title: "Retrieve", detail: top?.runbook || "No runbook" },
          { title: "Draft", detail: "Action + rollback" },
          { title: "Approve", detail: top?.owner || "Owner" },
          { title: "Execute", detail: "Logged result" }
        ]} />
      </section>

      <section className="panel span8">
        <h2>Prioritized queue</h2>
        <Table rows={ranked} columns={[
          { key: "id", label: "Ticket" },
          { key: "service", label: "Service" },
          { key: "signal", label: "Signal" },
          { key: "severity", label: "Severity" },
          { key: "automation", label: "Fit" },
          { key: "score", label: "Score" },
          { key: "owner", label: "Owner" }
        ]} />
      </section>

      <section className="panel span4">
        <h2>Severity mix</h2>
        <Donut center={ranked.length} label="tickets" segments={severitySegments} />
      </section>

      <section className="panel span6">
        <h2>Automation candidates</h2>
        <HorizontalBars rows={ranked} labelKey="id" valueKey="score" max={112} toneKey={(ticket) => ticket.risk >= 85 ? "Critical" : ticket.risk >= 70 ? "High" : "Medium"} />
      </section>

      <section className="panel span6">
        <h2>Toil removed</h2>
        <HorizontalBars rows={[...ranked].sort((a, b) => b.toil - a.toil)} labelKey="service" valueKey="toil" max={60} toneKey={() => "High"} />
      </section>

      <ChatPanel
        title="Ops agent chat"
        profile={agentProfiles.ops}
        seed={[{ role: "agent", text: "Ask me to explain the top incident, automation candidate, owner handoff, or risk controls." }]}
        suggestions={["Why is the top ticket first?", "What should be automated?", "What needs approval?"]}
        responder={(text) => {
          if (/autom/i.test(text)) return `Strong automation candidates are ${ranked.filter((ticket) => ticket.automation === "High").map((ticket) => ticket.id).join(", ")} because they have clear runbooks and repeatable actions.`;
          if (/approval|approve|human/i.test(text)) return `${top?.id} needs approval if the action changes production capacity, access, customer impact, or security posture. The agent drafts; the owner approves.`;
          return `${top?.id} is first because it combines severity ${top?.severity}, risk ${top?.risk}, and a clear runbook: ${top?.runbook}.`;
        }}
      />
    </div>
  );
}

function ReportDemo() {
  const [prompt, setPrompt] = useState("Draft a short integrity review for the highest risk pipeline assets, with citations and explicit assumptions.");
  const [includeAssumptions, setIncludeAssumptions] = useState(true);
  const [style, setStyle] = useState("Executive");
  const citations = corrosionRows.filter((row) => row.asset_type === "Pipeline").sort((a, b) => b.risk_score - a.risk_score).slice(0, 4);
  const citationRows = citations.map((row) => ({ ...row, citation_strength: Math.round((row.risk_score + row.confidence) / 2) }));

  function runReportAgentStep(step) {
    if (step.prompt) setPrompt(step.prompt);
    if (step.style) setStyle(step.style);
    if (typeof step.includeAssumptions === "boolean") setIncludeAssumptions(step.includeAssumptions);
  }

  return (
    <div className="grid">
      <DemoScript title="Report Copilot" steps={[
        "Run the live report agent and show tone/citation controls update.",
        "Toggle assumptions and show governance language appear/disappear.",
        "Point to citations: every claim has source evidence.",
        "Use chat to explain why this is safer than a generic LLM answer."
      ]} />
      <AgentCard profile={agentProfiles.report} compact className="span3" />
      <Metric label="Citations" value={citations.length} detail="Evidence rows attached" />
      <Metric label="Avg Strength" value={Math.round(citationRows.reduce((sum, row) => sum + row.citation_strength, 0) / citationRows.length)} detail="Risk + confidence" />
      <Metric label="Review Mode" value={style} detail="Audience-specific draft" />

      <section className="panel span5">
        <div className="sectionKicker">Cited drafting</div>
        <h2>Report request</h2>
        <textarea value={prompt} onChange={(event) => setPrompt(event.target.value)} />
        <div className="controls">
          <label>Style<select value={style} onChange={(event) => setStyle(event.target.value)}><option>Executive</option><option>Engineering</option><option>Field Ops</option></select></label>
          <label className="toggle"><input type="checkbox" checked={includeAssumptions} onChange={(event) => setIncludeAssumptions(event.target.checked)} />Include assumptions</label>
        </div>
      </section>

      <LiveAgentConsole
        className="span7"
        title="Report agent run"
        objective="Watch the agent gather citations, draft for a target audience, preserve assumptions, and prepare a reviewer handoff."
        profile={agentProfiles.report}
        steps={reportAgentSteps}
        onStep={runReportAgentStep}
      />

      <section className="panel span7">
        <div className="sectionKicker">Generated output</div>
        <h2>{style} draft</h2>
        <pre className="brief">{`Request: ${prompt}

Draft:
The highest-risk pipeline assets are ${citations.map((row) => row.asset_id).join(", ")}. The dominant concerns are elevated wall loss, short predicted failure windows, and mechanisms such as erosion-corrosion, sour-service corrosion, and external soil corrosion.

Recommended next step:
Prioritize targeted inspection for the shortest failure-window assets, then validate mitigation recommendations with a corrosion/materials engineer before issuing operational instructions.
${includeAssumptions ? `
Assumptions:
- Risk scores are sample decision-support scores, not certified engineering calculations.
- Recommendations are draft outputs and require domain expert validation.
- Missing inspection history should lower confidence and increase review priority.` : ""}`}</pre>
      </section>

      <section className="panel span7">
        <h2>Citation pack</h2>
        <Table rows={citationRows} columns={[
          { key: "asset_id", label: "Asset" },
          { key: "site", label: "Site" },
          { key: "corrosion_mechanism", label: "Mechanism" },
          { key: "wall_loss_pct", label: "Wall loss" },
          { key: "risk_score", label: "Risk", render: (row) => <Badge tone={band(row.risk_score)}>{row.risk_score}</Badge> },
          { key: "citation_strength", label: "Strength" },
          { key: "recommendation", label: "Recommendation" }
        ]} />
      </section>

      <section className="panel span5">
        <h2>Citation strength</h2>
        <HorizontalBars rows={citationRows} labelKey="asset_id" valueKey="citation_strength" max={100} toneKey={(row) => band(row.risk_score)} />
      </section>

      <ChatPanel
        title="Report copilot chat"
        profile={agentProfiles.report}
        seed={[{ role: "agent", text: "Ask about citations, assumptions, report tone, or how to explain this module." }]}
        suggestions={["Why are citations important?", "Make this sound safer", "What is the demo story?"]}
        responder={(text) => {
          if (/safe|safer|assumption|limit/i.test(text)) return "The safe framing is: the copilot drafts from cited evidence, flags assumptions, and requires engineer validation before operational decisions.";
          if (/citation|source|evidence/i.test(text)) return `The draft cites ${citations.map((row) => row.asset_id).join(", ")} so a reviewer can inspect the exact source rows behind the recommendation.`;
          return "Demo story: this is not a generic text generator. It is a report layer over retrieved evidence, with citations, assumptions, and review controls.";
        }}
      />
    </div>
  );
}

function ApprovalDemo() {
  const [actions, setActions] = useState(agentActions);
  const [ledger, setLedger] = useState([
    ["09:12", "Agent retrieved evidence", "Rows and tickets ranked by risk"],
    ["09:13", "Draft recommendation created", "No external action executed"],
    ["09:15", "Human review required", "Critical action routed to owner"]
  ]);
  const statusCounts = ["Review", "Queued", "Approved", "Done"].map((status) => ({ label: `${status} ${actions.filter((action) => action.status === status).length}`, value: (actions.filter((action) => action.status === status).length / actions.length) * 100, color: status === "Review" ? "#b91c1c" : status === "Queued" ? "#ff4d1d" : status === "Approved" ? "#a66a00" : "#0e7a4f" }));

  function advance(id) {
    const target = actions.find((action) => action.id === id);
    setActions((current) => current.map((action) => {
      if (action.id !== id) return action;
      const next = action.status === "Review" ? "Approved" : action.status === "Queued" ? "Review" : action.status === "Approved" ? "Done" : action.status;
      return { ...action, status: next };
    }));
    setLedger((current) => [[new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }), `${target?.id} advanced`, `Status changed by human reviewer`], ...current].slice(0, 7));
  }

  return (
    <div className="grid">
      <DemoScript title="Approval + Audit" steps={[
        "Advance an action and show the ledger update.",
        "Explain that the agent cannot silently execute risky actions.",
        "Point to policy, approver, and evidence fields.",
        "Use chat to describe enterprise governance."
      ]} />
      <AgentCard profile={agentProfiles.approval} compact className="span3" />
      <Metric label="Actions" value={actions.length} detail="Queued agent recommendations" />
      <Metric label="Needs Human" value={actions.filter((action) => ["Review", "Queued"].includes(action.status)).length} detail="Not auto-executed" />
      <Metric label="Policies" value={new Set(actions.map((action) => action.policy)).size} detail="Decision gates" />

      <section className="panel span5">
        <div className="sectionKicker">Governed execution</div>
        <h2>Approval controls</h2>
        <p>Consequential actions stay gated. The agent prepares evidence and draft actions, while policy decides who can approve execution.</p>
        <Donut center={actions.length} label="actions" segments={statusCounts} />
      </section>

      <section className="panel span7">
        <h2>Decision ledger</h2>
        <div className="timeline">
          {ledger.map(([time, title, detail], index) => (
            <div className="step" key={`${time}-${index}`}>
              <strong>{time}</strong>
              <div><b>{title}</b><span>{detail}</span></div>
              <Badge tone="Info">Logged</Badge>
            </div>
          ))}
        </div>
      </section>

      <section className="panel span8">
        <h2>Queued agent actions</h2>
        <Table rows={actions} columns={[
          { key: "id", label: "Action" },
          { key: "action", label: "Recommendation" },
          { key: "risk", label: "Risk", render: (row) => <Badge tone={row.risk}>{row.risk}</Badge> },
          { key: "status", label: "Status", render: (row) => <Badge tone={row.status}>{row.status}</Badge> },
          { key: "policy", label: "Policy" },
          { key: "approver", label: "Approver" },
          { key: "advance", label: "Control", render: (row) => <button className="smallButton" onClick={() => advance(row.id)}>Advance</button> }
        ]} />
      </section>

      <ChatPanel
        title="Governance chat"
        profile={agentProfiles.approval}
        seed={[{ role: "agent", text: "Ask about human approval, auditability, policy gates, or why this matters for enterprise AI." }]}
        suggestions={["Why not auto-execute?", "What does audit prove?", "How do I demo this?"]}
        responder={(text) => {
          if (/auto|execute|why/i.test(text)) return "High-impact actions can change access, production behavior, customer impact, or safety posture. The agent can prepare the action, but policy requires a named approver.";
          if (/audit|prove|log/i.test(text)) return "The ledger proves what evidence was retrieved, what recommendation was drafted, who approved it, and when the state changed.";
          return "Demo this by clicking Advance on ACT-001. The status changes and the decision ledger updates immediately.";
        }}
      />
    </div>
  );
}

function App() {
  const initialTab = tabs.some(([id]) => id === window.location.hash.slice(1))
    ? window.location.hash.slice(1)
    : "overview";
  const [active, setActive] = useState(initialTab);

  useEffect(() => {
    function handleHashChange() {
      const hashTab = window.location.hash.slice(1);
      if (tabs.some(([id]) => id === hashTab)) setActive(hashTab);
    }
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  useEffect(() => {
    document.body.dataset.demoTab = active;
    return () => {
      delete document.body.dataset.demoTab;
    };
  }, [active]);

  function openTab(id) {
    setActive(id);
    window.history.replaceState(null, "", `#${id}`);
  }

  return (
    <>
      <header className="shellHeader">
        <div className="identity">
          <span className="mark">AI</span>
          <div>
            <h1>Enterprise AI Demo Suite</h1>
            <p>Live prototypes for evidence retrieval, operations agents, cited reports, approval-led automation, and project-specific chat.</p>
          </div>
        </div>
        <nav className="tabs" aria-label="Demo sections">
          {tabs.map(([id, label]) => <button key={id} className={active === id ? "active" : ""} onClick={() => openTab(id)}>{label}</button>)}
        </nav>
      </header>
      <main>
        {active === "overview" && <Overview />}
        {active === "corrosion" && <CorrosionDemo />}
        {active === "cyber" && <CyberDemo onNavigate={openTab} />}
        {active === "ops" && <OpsDemo />}
        {active === "report" && <ReportDemo />}
        {active === "approval" && <ApprovalDemo />}
      </main>
    </>
  );
}

createRoot(document.getElementById("root")).render(<App />);
