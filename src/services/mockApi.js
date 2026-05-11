/* ==============================================================
   Mock data + API service layer.
   In real deployment, swap api.* with fetch() calls to the
   Node/Express backend described in the proposal.
   ============================================================== */

const REQUESTERS = [
  { name: "Aisha Mensah",     team: "Network Ops" },
  { name: "Daniel Okafor",    team: "Platform" },
  { name: "Priya Sharma",     team: "Security Eng" },
  { name: "Marcus Lindqvist", team: "AppSec" },
  { name: "Rena Tanaka",      team: "Cloud Infra" },
  { name: "Olu Adeyemi",      team: "Network Ops" },
];

const REVIEWERS = [
  { name: "C. Whitfield", role: "Senior Network Architect" },
  { name: "M. Holloway",  role: "Security Lead" },
  { name: "N. Park",      role: "Change Manager" },
];

const STATUSES = [
  "submitted", "validating", "testing", "passed", "failed",
  "awaiting", "deployed", "rolledback", "rejected"
];

const STATUS_LABEL = {
  submitted:  "Submitted",
  validating: "Validating",
  testing:    "Testing in Lab",
  passed:     "Passed",
  failed:     "Failed",
  awaiting:   "Awaiting Approval",
  deployed:   "Deployed",
  rolledback: "Rolled Back",
  rejected:   "Rejected",
};

const STAGE_OF = {
  submitted:  0,
  validating: 1,
  testing:    2,
  passed:     2,
  failed:     2,
  awaiting:   3,
  deployed:   4,
  rolledback: 4,
  rejected:   3,
};

/* Steps in the lifecycle (matches proposal text + diagram) */
const STEPS = [
  { key: "submitted",  label: "Submitted" },
  { key: "validating", label: "Validating" },
  { key: "testing",    label: "Testing in Lab" },
  { key: "verdict",    label: "Passed / Failed" },
  { key: "approval",   label: "Awaiting Approval" },
  { key: "deploy",     label: "Deployed / Rolled Back" },
];

/* ----- Realistic fixture set ----- */
const requests = [
  {
    id: "FW-2031",
    title: "Allow HTTPS from web-tier to payments-api",
    requester: REQUESTERS[0],
    created: "2026-05-02T09:14:00Z",
    updated: "2026-05-02T09:42:00Z",
    env: "production",
    action: "allow",
    protocol: "tcp",
    src: "10.42.18.0/24",
    srcLabel: "web-tier",
    dst: "10.60.4.21",
    dstLabel: "payments-api",
    port: "443",
    reason: "New PCI-tokenisation service requires direct egress from web-tier to payments-api.",
    ticket: "JIRA-NET-4421",
    git: { branch: "change/FW-2031", commit: "8a9c2f1", pr: "#187" },
    notes: "Coordinated with payments squad. Window: 18:00-19:00 UTC.",
    status: "awaiting",
    priority: "normal",
    validation: { ok: true, schema: true, conflict: false, policy: true, duplicate: false, durationMs: 1840 },
    lab: { ok: true, applied: true, latencyMs: 12, configBytes: 4218 },
    tests: [
      { name: "ping",   target: "10.60.4.21", expect: "blocked", got: "blocked", pass: true,  durationMs: 220 },
      { name: "curl",   target: "https://10.60.4.21/health", expect: "200",  got: "200", pass: true, durationMs: 410 },
      { name: "nmap",   target: "10.60.4.21:443", expect: "open", got: "open", pass: true, durationMs: 980 },
      { name: "ssh",    target: "10.60.4.21:22", expect: "blocked", got: "blocked", pass: true, durationMs: 180 },
    ],
    reviewer: null,
    timeline: [
      { ts: "2026-05-02T09:14:00Z", evt: "submitted",  by: "Aisha Mensah",  msg: "Change request submitted via portal." },
      { ts: "2026-05-02T09:14:11Z", evt: "validating", by: "system",        msg: "Schema valid · no conflicts · policy passed." },
      { ts: "2026-05-02T09:18:33Z", evt: "lab-deploy", by: "ci-runner-3",   msg: "Rules applied to lab pfSense (config_v.1284)." },
      { ts: "2026-05-02T09:31:02Z", evt: "test-pass",  by: "ci-runner-3",   msg: "All 4 connectivity checks passed." },
      { ts: "2026-05-02T09:31:08Z", evt: "awaiting",   by: "system",        msg: "Promoted to Approval Gate." },
    ],
  },
  {
    id: "FW-2030",
    title: "Block outbound SMB to internet from finance VLAN",
    requester: REQUESTERS[2],
    created: "2026-05-02T08:01:00Z",
    updated: "2026-05-02T08:46:00Z",
    env: "production",
    action: "deny",
    protocol: "tcp",
    src: "10.42.50.0/24",
    srcLabel: "finance-vlan",
    dst: "0.0.0.0/0",
    dstLabel: "internet",
    port: "445",
    reason: "Hardening control after last quarter's exposure assessment. SMB egress blocked at perimeter.",
    ticket: "JIRA-SEC-1198",
    git: { branch: "change/FW-2030", commit: "1d4e5b7", pr: "#186" },
    notes: "Approved compensating control per SEC-Q2-Plan.",
    status: "deployed",
    priority: "high",
    validation: { ok: true, schema: true, conflict: false, policy: true, duplicate: false, durationMs: 1402 },
    lab: { ok: true, applied: true, latencyMs: 9, configBytes: 4204 },
    tests: [
      { name: "nmap", target: "1.1.1.1:445", expect: "blocked", got: "blocked", pass: true, durationMs: 1340 },
      { name: "curl", target: "smb://files.bad.example", expect: "blocked", got: "blocked", pass: true, durationMs: 510 },
    ],
    reviewer: { ...REVIEWERS[1], decidedAt: "2026-05-02T08:42:00Z", decision: "approved", note: "Aligns with SEC-Q2-Plan. Confirmed no business break." },
    timeline: [
      { ts: "2026-05-02T08:01:00Z", evt: "submitted",  by: "Priya Sharma",   msg: "Change request submitted." },
      { ts: "2026-05-02T08:01:09Z", evt: "validating", by: "system",         msg: "Validation passed." },
      { ts: "2026-05-02T08:09:21Z", evt: "lab-deploy", by: "ci-runner-1",    msg: "Applied to lab pfSense." },
      { ts: "2026-05-02T08:22:41Z", evt: "test-pass",  by: "ci-runner-1",    msg: "Lab connectivity tests: 2/2 passed." },
      { ts: "2026-05-02T08:42:00Z", evt: "approved",   by: "M. Holloway",    msg: "Approved for production." },
      { ts: "2026-05-02T08:46:00Z", evt: "deployed",   by: "ci-runner-1",    msg: "Promoted to production pfSense." },
    ],
  },
  {
    id: "FW-2029",
    title: "Open NTP (UDP 123) for hypervisor pool",
    requester: REQUESTERS[4],
    created: "2026-05-01T16:22:00Z",
    updated: "2026-05-01T16:51:00Z",
    env: "production",
    action: "allow",
    protocol: "udp",
    src: "10.30.0.0/22",
    srcLabel: "hypervisor-pool",
    dst: "192.168.250.10",
    dstLabel: "ntp-stratum2",
    port: "123",
    reason: "Time-skew alerts on hv cluster. Approved per CHG-9921.",
    ticket: "JIRA-INF-3320",
    git: { branch: "change/FW-2029", commit: "c2f44e8", pr: "#185" },
    notes: "",
    status: "rolledback",
    priority: "normal",
    validation: { ok: true, schema: true, conflict: false, policy: true, duplicate: false, durationMs: 1611 },
    lab: { ok: true, applied: true, latencyMs: 11, configBytes: 4198 },
    tests: [
      { name: "ping",  target: "192.168.250.10", expect: "blocked", got: "blocked", pass: true, durationMs: 210 },
      { name: "ntpdate", target: "192.168.250.10", expect: "sync",  got: "timeout (no response)", pass: false, durationMs: 5020 },
    ],
    reviewer: { ...REVIEWERS[0], decidedAt: "2026-05-01T16:43:00Z", decision: "approved", note: "Approved with monitoring." },
    rollback: {
      reason: "Post-deploy monitor flagged ntp-skew increasing on hv-04..hv-07. Verified rule misrouted via VLAN trunk.",
      triggeredBy: "auto-monitor",
      triggeredAt: "2026-05-01T16:51:00Z",
      previousRev: "config_v.1281",
      currentRev: "config_v.1283 (rolled back to 1281)",
      notified: ["#netops-alerts", "ops-paging-rota"],
    },
    timeline: [
      { ts: "2026-05-01T16:22:00Z", evt: "submitted",  by: "Rena Tanaka",    msg: "Submitted." },
      { ts: "2026-05-01T16:22:10Z", evt: "validating", by: "system",         msg: "Validation passed." },
      { ts: "2026-05-01T16:30:01Z", evt: "lab-deploy", by: "ci-runner-2",    msg: "Lab apply ok." },
      { ts: "2026-05-01T16:39:48Z", evt: "test-pass",  by: "ci-runner-2",    msg: "Lab tests passed (2/2)." },
      { ts: "2026-05-01T16:43:00Z", evt: "approved",   by: "C. Whitfield",   msg: "Approved." },
      { ts: "2026-05-01T16:46:00Z", evt: "deployed",   by: "ci-runner-2",    msg: "Promoted to production." },
      { ts: "2026-05-01T16:51:00Z", evt: "rolledback", by: "auto-monitor",   msg: "Auto-rollback after time-skew breach." },
    ],
  },
  {
    id: "FW-2028",
    title: "Allow Kafka 9094 mtls from analytics-stage to broker-cluster",
    requester: REQUESTERS[1],
    created: "2026-05-02T07:12:00Z",
    updated: "2026-05-02T09:48:00Z",
    env: "staging",
    action: "allow",
    protocol: "tcp",
    src: "10.70.10.0/24",
    srcLabel: "analytics-stage",
    dst: "10.70.20.0/24",
    dstLabel: "broker-cluster",
    port: "9094",
    reason: "New analytics consumer joining staging brokers via mTLS.",
    ticket: "JIRA-DAT-2034",
    git: { branch: "change/FW-2028", commit: "9bb71ae", pr: "#184" },
    notes: "",
    status: "testing",
    priority: "normal",
    validation: { ok: true, schema: true, conflict: false, policy: true, duplicate: false, durationMs: 1322 },
    lab: { ok: true, applied: true, latencyMs: 14, configBytes: 4180 },
    tests: [
      { name: "ping",  target: "10.70.20.10", expect: "blocked", got: "blocked", pass: true, durationMs: 200 },
      { name: "nmap",  target: "10.70.20.10:9094", expect: "open", got: "running…", pass: null, durationMs: null },
    ],
    reviewer: null,
    timeline: [
      { ts: "2026-05-02T07:12:00Z", evt: "submitted",  by: "Daniel Okafor",  msg: "Submitted." },
      { ts: "2026-05-02T07:12:22Z", evt: "validating", by: "system",         msg: "Validation passed." },
      { ts: "2026-05-02T07:21:00Z", evt: "lab-deploy", by: "ci-runner-4",    msg: "Lab apply ok." },
      { ts: "2026-05-02T09:46:00Z", evt: "testing",    by: "ci-runner-4",    msg: "Test run in progress (2/4)." },
    ],
  },
  {
    id: "FW-2027",
    title: "Allow ICMP from monitoring → all hosts",
    requester: REQUESTERS[5],
    created: "2026-05-02T06:54:00Z",
    updated: "2026-05-02T07:04:00Z",
    env: "production",
    action: "allow",
    protocol: "icmp",
    src: "10.10.5.0/24",
    srcLabel: "monitoring",
    dst: "10.0.0.0/8",
    dstLabel: "all-internal",
    port: "—",
    reason: "Smokeping reachability matrix.",
    ticket: "JIRA-INF-3318",
    git: { branch: "change/FW-2027", commit: "f00fa12", pr: "#183" },
    notes: "",
    status: "failed",
    priority: "low",
    validation: { ok: true, schema: true, conflict: true, policy: true, duplicate: false, durationMs: 1840, conflictWith: "FW-1980 (deny icmp 10.0.0.0/8 inbound)" },
    lab: { ok: true, applied: true, latencyMs: 10, configBytes: 4172 },
    tests: [
      { name: "ping",  target: "10.10.20.10", expect: "reply", got: "no reply (filtered upstream)", pass: false, durationMs: 5000 },
    ],
    reviewer: null,
    timeline: [
      { ts: "2026-05-02T06:54:00Z", evt: "submitted",  by: "Olu Adeyemi",    msg: "Submitted." },
      { ts: "2026-05-02T06:54:14Z", evt: "validating", by: "system",         msg: "Validation passed with conflict warning vs FW-1980." },
      { ts: "2026-05-02T06:58:30Z", evt: "lab-deploy", by: "ci-runner-2",    msg: "Lab apply ok." },
      { ts: "2026-05-02T07:04:00Z", evt: "test-fail",  by: "ci-runner-2",    msg: "Lab tests failed (1/1). Routed to rollback logic; never reached production." },
    ],
  },
  {
    id: "FW-2026",
    title: "Allow SSH (22) from bastion → infra-mgmt VLAN",
    requester: REQUESTERS[1],
    created: "2026-05-01T14:02:00Z",
    updated: "2026-05-01T14:14:00Z",
    env: "production",
    action: "allow",
    protocol: "tcp",
    src: "10.5.0.10",
    srcLabel: "bastion-eu1",
    dst: "10.42.90.0/24",
    dstLabel: "infra-mgmt",
    port: "22",
    reason: "New bastion replacing legacy host. Same source ACL as previous.",
    ticket: "JIRA-INF-3309",
    git: { branch: "change/FW-2026", commit: "55a112e", pr: "#182" },
    notes: "",
    status: "deployed",
    priority: "normal",
    validation: { ok: true, schema: true, conflict: false, policy: true, duplicate: false, durationMs: 1101 },
    lab: { ok: true, applied: true, latencyMs: 8, configBytes: 4188 },
    tests: [
      { name: "ssh", target: "10.42.90.10:22", expect: "open",   got: "open",   pass: true, durationMs: 240 },
      { name: "nmap", target: "10.42.90.10:22", expect: "open",  got: "open",   pass: true, durationMs: 510 },
    ],
    reviewer: { ...REVIEWERS[0], decidedAt: "2026-05-01T14:11:00Z", decision: "approved", note: "Routine bastion swap. LGTM." },
    timeline: [
      { ts: "2026-05-01T14:02:00Z", evt: "submitted",  by: "Daniel Okafor",  msg: "Submitted." },
      { ts: "2026-05-01T14:02:18Z", evt: "validating", by: "system",         msg: "Validation passed." },
      { ts: "2026-05-01T14:06:11Z", evt: "lab-deploy", by: "ci-runner-1",    msg: "Lab apply ok." },
      { ts: "2026-05-01T14:09:47Z", evt: "test-pass",  by: "ci-runner-1",    msg: "Lab tests passed (2/2)." },
      { ts: "2026-05-01T14:11:00Z", evt: "approved",   by: "C. Whitfield",   msg: "Approved." },
      { ts: "2026-05-01T14:14:00Z", evt: "deployed",   by: "ci-runner-1",    msg: "Promoted to production." },
    ],
  },
  {
    id: "FW-2025",
    title: "Open Postgres (5432) staging-app → staging-db",
    requester: REQUESTERS[3],
    created: "2026-05-02T09:38:00Z",
    updated: "2026-05-02T09:38:24Z",
    env: "staging",
    action: "allow",
    protocol: "tcp",
    src: "10.71.10.0/24",
    srcLabel: "staging-app",
    dst: "10.71.20.5",
    dstLabel: "staging-db",
    port: "5432",
    reason: "Reconnect staging app to refreshed DB host.",
    ticket: "JIRA-DAT-2032",
    git: { branch: "change/FW-2025", commit: "—", pr: "—" },
    notes: "",
    status: "validating",
    priority: "normal",
    validation: { ok: null, schema: true, conflict: null, policy: null, duplicate: null, durationMs: null },
    lab: null,
    tests: [],
    reviewer: null,
    timeline: [
      { ts: "2026-05-02T09:38:00Z", evt: "submitted",  by: "Marcus Lindqvist", msg: "Submitted." },
      { ts: "2026-05-02T09:38:24Z", evt: "validating", by: "system",           msg: "Schema check in progress…" },
    ],
  },
  {
    id: "FW-2024",
    title: "Allow LDAP (636) from idp-broker → corp-ad",
    requester: REQUESTERS[2],
    created: "2026-05-01T11:12:00Z",
    updated: "2026-05-01T11:55:00Z",
    env: "production",
    action: "allow",
    protocol: "tcp",
    src: "10.10.40.20",
    srcLabel: "idp-broker",
    dst: "10.20.5.10",
    dstLabel: "corp-ad",
    port: "636",
    reason: "New SSO broker requires LDAPS to corp directory.",
    ticket: "JIRA-SEC-1192",
    git: { branch: "change/FW-2024", commit: "ab9341c", pr: "#180" },
    notes: "",
    status: "rejected",
    priority: "normal",
    validation: { ok: true, schema: true, conflict: false, policy: true, duplicate: false, durationMs: 1403 },
    lab: { ok: true, applied: true, latencyMs: 9, configBytes: 4192 },
    tests: [
      { name: "nmap", target: "10.20.5.10:636", expect: "open", got: "open", pass: true, durationMs: 432 },
    ],
    reviewer: { ...REVIEWERS[1], decidedAt: "2026-05-01T11:55:00Z", decision: "rejected", note: "Need vendor security review of broker before allowing direct AD path. Resubmit after SR." },
    timeline: [
      { ts: "2026-05-01T11:12:00Z", evt: "submitted",  by: "Priya Sharma", msg: "Submitted." },
      { ts: "2026-05-01T11:12:11Z", evt: "validating", by: "system",       msg: "Validation passed." },
      { ts: "2026-05-01T11:21:00Z", evt: "lab-deploy", by: "ci-runner-3",  msg: "Lab apply ok." },
      { ts: "2026-05-01T11:33:00Z", evt: "test-pass",  by: "ci-runner-3",  msg: "Lab tests passed." },
      { ts: "2026-05-01T11:55:00Z", evt: "rejected",   by: "M. Holloway",  msg: "Rejected pending vendor security review." },
    ],
  },
];

/* ----- Pipeline runners (mock fleet) ----- */
const runners = [
  { id: "ci-runner-1", host: "ci-eu1.lab.local", status: "idle",   lastSeen: "12s" },
  { id: "ci-runner-2", host: "ci-eu1.lab.local", status: "busy",   lastSeen: "now",  current: "FW-2028" },
  { id: "ci-runner-3", host: "ci-eu2.lab.local", status: "idle",   lastSeen: "1m" },
  { id: "ci-runner-4", host: "ci-eu2.lab.local", status: "busy",   lastSeen: "now",  current: "FW-2025" },
];

const policySet = {
  name: "netdevops/firewall-policy",
  version: "v0.7.3",
  rules: [
    "deny any rule that opens 0.0.0.0/0 inbound on production",
    "deny SMB (445) outbound from any non-DMZ VLAN",
    "warn on overlapping rule range with existing policy",
    "require ticket reference for env=production",
  ],
};

/* ----- Logs (parametric — generated per request) ----- */
function logsFor(r) {
  const ts = (s) => `<span class="ts">[${s}]</span>`;
  const v  = r.validation || {};
  return {
    validation: [
      `${ts("0.000s")} <span class="info">→</span> validate.start id=${r.id} branch=${r.git.branch}`,
      `${ts("0.124s")} schema-lint.................... <span class="ok">PASS</span>`,
      `${ts("0.318s")} json→YAML normalize............. <span class="ok">OK</span>`,
      v.conflict
        ? `${ts("0.812s")} conflict-detect................. <span class="warn">WARN  conflicts with ${v.conflictWith || "—"}</span>`
        : `${ts("0.812s")} conflict-detect................. <span class="ok">PASS  no conflicts</span>`,
      `${ts("1.201s")} policy.guardrails (${policySet.version})... <span class="ok">PASS  4/4 rules</span>`,
      `${ts("1.402s")} dup-check....................... <span class="ok">PASS</span>`,
      `${ts("1.640s")} <span class="info">←</span> validate.done <span class="ok">ok=true</span> elapsed=${(v.durationMs||1640)}ms`,
    ].join("\n"),
    labDeploy: r.lab ? [
      `${ts("0.000s")} <span class="info">→</span> lab.deploy.start target=lab-pfsense.lab.local`,
      `${ts("0.220s")} ssh lab-pfsense........................ <span class="ok">connected</span>`,
      `${ts("0.612s")} <span class="cmd">pfctl -nf /tmp/${r.id.toLowerCase()}.rules</span>  <span class="dim"># dry-run</span>`,
      `${ts("0.910s")} dry-run................................ <span class="ok">PASS</span>`,
      `${ts("1.331s")} <span class="cmd">pfctl -f  /tmp/${r.id.toLowerCase()}.rules</span>  <span class="dim"># apply</span>`,
      `${ts("1.580s")} apply.................................. <span class="ok">OK</span>  <span class="dim">${r.lab.configBytes}B written</span>`,
      `${ts("1.812s")} verify config_v.1284................... <span class="ok">OK</span>`,
      `${ts("2.040s")} <span class="info">←</span> lab.deploy.done <span class="ok">ok=true</span> latency=${r.lab.latencyMs}ms`,
    ].join("\n") : "<span class='dim'>(lab deployment has not started)</span>",
    tests: r.tests.length ? r.tests.map((t,i)=> {
      const tag = t.pass === true ? "<span class='ok'>PASS</span>" :
                  t.pass === false ? "<span class='err'>FAIL</span>" :
                  "<span class='warn'>RUN…</span>";
      const cmd = t.name === "ping" ? `ping -c 4 ${t.target}` :
                  t.name === "curl" ? `curl -sk -o /dev/null -w '%{http_code}' ${t.target}` :
                  t.name === "nmap" ? `nmap -p ${(t.target.split(':')[1])||''} ${(t.target.split(':')[0])}` :
                  t.name === "ssh"  ? `nc -vz ${t.target.replace(':',' ')}` :
                  `${t.name} ${t.target}`;
      return [
        `${ts((i*1.2).toFixed(3)+'s')} <span class="cmd">$ ${cmd}</span>`,
        `${ts(((i*1.2)+0.4).toFixed(3)+'s')} expect=<span class="dim">${t.expect}</span>  got=<span class="dim">${t.got}</span>  ${tag}`,
      ].join("\n");
    }).join("\n") : "<span class='dim'>(no tests run yet)</span>",
    rollback: r.rollback ? [
      `${ts("0.000s")} <span class="warn">⚠</span> rollback.triggered  reason="${r.rollback.reason}"`,
      `${ts("0.210s")} <span class="cmd">pfctl -f  /etc/pf/${r.rollback.previousRev}.rules</span>`,
      `${ts("0.602s")} restore................................. <span class="ok">OK</span>`,
      `${ts("0.911s")} verify................................. <span class="ok">OK  (active=${r.rollback.previousRev})</span>`,
      `${ts("1.140s")} notify portal........................... <span class="ok">SENT</span>  channels=${r.rollback.notified.join(', ')}`,
      `${ts("1.330s")} audit-log.append........................ <span class="ok">OK</span>`,
      `${ts("1.501s")} <span class="info">←</span> rollback.done`,
    ].join("\n") : null,
  };
}

/* ----- API ----- */
const api = {
  listRequests:   () => Promise.resolve(structuredClone(requests)),
  getRequest:     (id) => Promise.resolve(structuredClone(requests.find(r => r.id === id) || null)),
  createRequest:  (payload) => {
    const next = "FW-" + (2032 + Math.floor(Math.random()*40));
    const now = new Date().toISOString();
    const newReq = {
      id: next,
      title: payload.title || `${payload.action.toUpperCase()} ${payload.protocol.toUpperCase()} ${payload.port} ${payload.src} → ${payload.dst}`,
      requester: { name: "Aisha Mensah", team: "Network Ops" },
      created: now, updated: now,
      env: payload.env, action: payload.action, protocol: payload.protocol,
      src: payload.src, srcLabel: payload.srcLabel || payload.src,
      dst: payload.dst, dstLabel: payload.dstLabel || payload.dst,
      port: payload.port,
      reason: payload.reason, ticket: payload.ticket || "—",
      git: { branch: `change/${next}`, commit: "—", pr: "—" },
      notes: payload.notes || "",
      status: "submitted",
      priority: payload.priority || "normal",
      validation: { ok: null, schema: null, conflict: null, policy: null, duplicate: null, durationMs: null },
      lab: null,
      tests: [],
      reviewer: null,
      timeline: [
        { ts: now, evt: "submitted", by: "Aisha Mensah", msg: "Submitted." },
      ],
    };
    requests.unshift(newReq);
    return Promise.resolve(newReq);
  },
  approve: (id, note) => {
    const r = requests.find(x => x.id === id);
    if (r) {
      r.status = "deployed";
      r.reviewer = { ...REVIEWERS[0], decidedAt: new Date().toISOString(), decision: "approved", note };
      r.timeline.push(
        { ts: new Date().toISOString(), evt: "approved", by: REVIEWERS[0].name, msg: note || "Approved." },
        { ts: new Date(Date.now()+3000).toISOString(), evt: "deployed", by: "ci-runner-1", msg: "Promoted to production pfSense." },
      );
      r.updated = new Date().toISOString();
    }
    return Promise.resolve(r);
  },
  reject: (id, note) => {
    const r = requests.find(x => x.id === id);
    if (r) {
      r.status = "rejected";
      r.reviewer = { ...REVIEWERS[0], decidedAt: new Date().toISOString(), decision: "rejected", note };
      r.timeline.push({ ts: new Date().toISOString(), evt: "rejected", by: REVIEWERS[0].name, msg: note || "Rejected." });
      r.updated = new Date().toISOString();
    }
    return Promise.resolve(r);
  },
  rollback: (id, reason) => {
    const r = requests.find(x => x.id === id);
    if (r) {
      r.status = "rolledback";
      r.rollback = {
        reason, triggeredBy: "operator", triggeredAt: new Date().toISOString(),
        previousRev: "config_v.1281", currentRev: "config_v.1283 (rolled back to 1281)",
        notified: ["#netops-alerts"],
      };
      r.timeline.push({ ts: new Date().toISOString(), evt: "rolledback", by: "operator", msg: "Manual rollback: " + reason });
      r.updated = new Date().toISOString();
    }
    return Promise.resolve(r);
  },
  runners: () => Promise.resolve(structuredClone(runners)),
  policySet: () => Promise.resolve(structuredClone(policySet)),
  logsFor,
  STATUS_LABEL, STAGE_OF, STEPS, STATUSES,
};

/* ----- Utility functions ----- */
export function fmtTime(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  return d.toLocaleString(undefined, { hour: '2-digit', minute: '2-digit', month: 'short', day: '2-digit' });
}

export function fmtRel(iso) {
  if (!iso) return "—";
  const ms = Date.now() - new Date(iso).getTime();
  const m = Math.floor(ms / 60000);
  if (m < 1) return "just now";
  if (m < 60) return m + "m ago";
  const h = Math.floor(m / 60);
  if (h < 24) return h + "h ago";
  const d = Math.floor(h / 24);
  return d + "d ago";
}

/* ----- Exports ----- */
export {
  api,
  requests,
  runners,
  policySet,
  REQUESTERS,
  REVIEWERS,
  STATUS_LABEL,
  STAGE_OF,
  STEPS,
  STATUSES,
};

export default {
  api,
  requests,
  runners,
  policySet,
  REQUESTERS,
  REVIEWERS,
  STATUS_LABEL,
  STAGE_OF,
  STEPS,
  STATUSES,
};
