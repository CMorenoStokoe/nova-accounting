# Supervisory Multi-Agent Orchestration Architecture
## Production-Grade Governance, Circuit Breakers & Visual Observability

```
================================================================================
NOVA ACCOUNTING FORENSIC PLATFORM — ENTERPRISE MULTI-AGENT SWARM SPECIFICATION
================================================================================
```

---

## 1. Executive Summary & Architectural Aim

Traditional LLM workflows rely on fragile, open-ended prompt chains where multiple tasks are concatenated into a single shared chat log. In production enterprise environments—particularly within high-stakes statutory domains like **UK Corporate Insolvency (Insolvency Act 1986, SIP 2, SIP 11)**—this approach suffers from four critical failure modes:

1. **Context Collapse**: Competing subtasks pollute the prompt context, degrading precision and hallucinating nonexistent ledgers.
2. **Runaway Compute Loops**: LLMs loop indefinitely on unresolvable errors, burning token budgets and hanging processes.
3. **Subjective "LLM-as-Judge" Fallacies**: Models evaluate their own outputs with ungrounded optimism ("Everything looks good!").
4. **Blast Radius Hazards**: Autonomous agents modifying files or accounting balances without human oversight introduce catastrophic legal liability for the Insolvency Practitioner (IP).

The **Nova Accounting Supervisory Multi-Agent Architecture** replaces open-ended prompt chains with a **deterministic, observable supervisory state machine** governed by strict role partitioning, hardware-style circuit breakers, objective mathematical proofs, sandboxed blast radius containment, resumable checkpoints, and interactive visual graph observability.

---

## 2. Core Architectural Pillars

```mermaid
flowchart TD
    subgraph HumanSupervisor["Human Deliberative Oversight"]
        IP["Licensed Insolvency Practitioner<br/>(Sign-Off & Override Authority)"]
    end

    subgraph SupervisoryCore["Central Supervisory Agent"]
        DAG["Deterministic Execution Graph & Scheduler"]
        CB["Circuit Breaker Watchdog<br/>(TTL • Token Budget • Loop Detector)"]
        CP["Checkpoint Manager<br/>(State Snapshots & Node Resumption)"]
    end

    subgraph SandboxedBlastRadius["Blast Radius Containment"]
        Sandbox["Staging Quarantine Sandbox<br/>(Pending Approval ➔ Committed)"]
    end

    subgraph IsolatedWorkers["Role-Partitioned Worker Sub-Agents"]
        W1["1. SoA & Deficiency Worker<br/>(IA 1986 s.100)"]
        W2["2. Asset Valuation Worker<br/>(IA 1986 s.234)"]
        W3["3. TUV Forensics Worker<br/>(IA 1986 s.238/239)"]
        W4["4. Public Registers Worker<br/>(CH • Land Registry • Gazette s.127)"]
        W5["5. Debt Recovery Worker<br/>(Late Payment Act • s.176A)"]
    end

    subgraph ProofGate["Objective Proof Engine"]
        Math["Mathematical Invariants"]
        Schema["Strict Schema Conformance"]
        Time["Chronology Precedence Rules"]
        Hash["SHA-256 Checksums"]
    end

    IP <-->|Reviews & Approves| Sandbox
    DAG -->|Structured Delegation| W1 & W2 & W3 & W4 & W5
    W1 & W2 & W3 & W4 & W5 -->|Tool Traces & Proposals| ProofGate
    ProofGate -->|Verified Proofs| Sandbox
    CB -.->|Monitors Telemetry| W1 & W2 & W3 & W4 & W5
    CP -.->|Milestone Snapshots| DAG
```

---

## 3. Pillar-by-Pillar Technical Specification

### 3.1 Structured Delegation (Role Partitioning)
* **Problem Solved**: Shared chat logs cause context collapse, semantic drift, and memory overflow.
* **Mechanism**:
  - The **Central Supervisory Agent** partitions the case dataset into isolated worker contracts (`TaskContract`).
  - Workers receive only the strict input payload required for their domain.
  - Workers output strict JSON conforming to defined schemas (`expectedOutputKeys`).
  - Sub-agent instances maintain completely isolated memory boundaries.

```typescript
export interface TaskContract {
  taskId: string;
  role: SubAgentRole;
  description: string;
  inputPayload: Record<string, unknown>;
  expectedOutputKeys: string[];
  config: CircuitBreakerConfig;
}
```

### 3.2 Autonomous Risk Mitigation (Circuit Breakers)
* **Problem Solved**: AI models hallucinate progress when stuck in circular reasoning or infinite retry loops.
* **Mechanism**:
  - **Hard TTL Timers**: Immediate execution cutoff if a worker exceeds its `ttlMs` (e.g. 15–30 seconds).
  - **Token Budgets**: Caps cumulative token usage per sub-agent pass.
  - **Repetition & Loop Detector**: Hashes consecutive tool calls and parameter signatures. If an identical action sequence is executed $\ge 3$ times or repetition score crosses threshold ($85\%$), the breaker trips to `OPEN`.
  - **States**: `CLOSED` (Healthy), `OPEN` (Tripped & Halted), `HALF_OPEN` (Testing recovery).

```typescript
export interface CircuitBreakerTelemetry {
  status: 'CLOSED' | 'OPEN' | 'HALF_OPEN';
  elapsedMs: number;
  tokensUsed: number;
  repetitionScore: number;
  retryCount: number;
  isTripped: boolean;
  trippedReason?: string;
  tripTimestamp?: string;
}
```

### 3.3 Objective Proof Gathering (Evidence-Based Evaluation)
* **Problem Solved**: LLM self-evaluations generate dangerous false positives and unwarranted confidence.
* **Mechanism**:
  - Workers must produce **hard artifacts and deterministic proofs** attached to their execution record.
  - **Mathematical Invariants**:
    - Deficiency equation: $\text{Assets} - \text{Liabilities} = \text{Deficiency}$.
    - Shortfall equation: $\text{Value Given} - \text{Consideration Received} = \text{Recovery Shortfall}$.
    - Section 176A Prescribed Part formula: $50\%$ on first $£10\text{k} + 20\%$ thereafter up to statutory cap.
  - **Schema Conformance**: Asserts zero missing or unexpected keys.
  - **Statutory Temporal Precedence**: Asserts chronological validity (e.g. Winding-Up Petition date $\le$ disbursement date for Section 127 void disposition status).
  - **Cryptographic Fingerprinting**: Each assertion carries a verifiable checksum hash.

### 3.4 Sandboxed Execution (Blast Radius Containment)
* **Problem Solved**: Unrestricted autonomous agent access risks corrupting production accounting ledgers or issuing unauthorized legal demands.
* **Mechanism**:
  - Sub-agents are restricted to a **read-only view** of base ledgers.
  - All proposed balance sheet adjustments, recovery claims, and statutory filings are quarantined in the **Staging Sandbox** (`STAGED_PENDING_APPROVAL`).
  - No change is committed to the live estate file until a Licensed Insolvency Practitioner reviews the visual diff (`[CURRENT] ➔ [PROPOSED]`) and triggers **Deliberative Sign-Off**.

### 3.5 Resumable Checkpoints
* **Problem Solved**: If a reviewer rejects a decision at step 5, restarting from step 1 wastes time and compute.
* **Mechanism**:
  - At every completed node, `CheckpointManager` serializes an immutable snapshot:
    $$\text{Checkpoint} = \{ \text{checkpointId}, \text{timestamp}, \text{nodeId}, \text{stateSnapshot}, \text{stagedActions}, \text{proofsCount} \}$$
  - Reviewers can inject manual JSON overrides into any checkpoint and call `resumeFromCheckpoint(checkpointId, overrides)`, resuming execution downstream from that exact milestone.

### 3.6 Visual Graph Observability & Human Audit Report
* **Problem Solved**: Black-box AI destroys institutional trust and fails statutory regulatory scrutiny (SIP 2, ICAEW/IPA audit standards).
* **Mechanism**:
  - Interactive Visual DAG Graph rendered in real time at `/orchestration`.
  - Node Inspector modal displaying:
    - **Contract & Schemas**: Inputs, outputs, and role partitioning.
    - **Circuit Breaker Watchdog**: Real-time TTL, token usage, and repetition scores.
    - **Objective Proofs**: Verified badges, mathematical assertions, and checksums.
    - **Quarantined Diffs**: Action proposals with "Approve" and "Reject" buttons.
    - **Tool Traces**: Microsecond duration, parameter payloads, and token consumption.
    - **Milestone Resumption**: One-click checkpoint rollbacks.

### 3.7 Initialization & Planning Gate (Pre-Execution Lock)
* **Problem Solved**: Unconstrained multi-agent swarms immediately dispatch tasks without prior dependency modeling, leading to conflicting work and unpredictable execution orders.
* **Mechanism**:
  - Prior to worker dispatch, `supervisory-agent.ts` executes an **"Explore & Plan"** phase via topological ACI inspection.
  - Generates a deterministic dependency graph object (`ExecutionPlan`) containing step IDs, statutory objectives, input dependencies, invariant contracts, token allocations, and an immutable SHA-256 fingerprint.
  - Imposes a **Hard Execution Lock** (`isPlanLocked: true`, `planGateStatus: 'PLAN_GENERATED_LOCKED'`).
  - The DAG scheduler strictly blocks both `executeFullPipeline()` and `executeStep()` calls with `PLANNING_GATE_LOCKED`.
  - The human operator must review the proposed dependency structure in `HumanReviewPanel.svelte` and click **"✅ Approve Plan & Initialize DAG"** (`action: 'approve_plan'`) to release the lock and authorize worker execution.

### 3.8 Agent-Computer Interface (ACI) for Ledger Access
* **Problem Solved**: Unbounded CSV or database dumps blow context windows, cause hallucinated numbers, and degrade reasoning.
* **Mechanism**:
  - All worker sub-agents are stripped of raw database or entire-file query capabilities.
  - Interaction occurs strictly through the **`LedgerACI`** class ([`src/lib/orchestrator/ledger-aci.ts`](file:///c:/Users/chris/Documents/GitHub/nova-accounting/src/lib/orchestrator/ledger-aci.ts)).
  - **Programmatic Pagination**: `read_ledger_chunk<T>(dataset, page, pageSize)` enforces a strict maximum ceiling of 50 records per request (`MAX_PAGE_SIZE = 50`).
  - **Granular Active Retrieval Tools**:
    - `query_ledger_by_date_range(dataset, { startDate, endDate, page, pageSize })`: Bounded temporal filtering (e.g. 2-year lookback or post-petition window).
    - `search_transactions_by_entity({ entityQuery, caseSensitive, page, pageSize })`: Targeted counterparty and narrative search.
    - `get_ledger_schema_summary(dataset)`: Topological ledger metadata (record counts, column sets, date bounds, monetary bounds) without loading raw records.

### 3.9 Test-Driven Agent Development (TDAD) Feedback Loop & Circuit Breakers
* **Problem Solved**: Open-ended agent execution either repeats identical errors infinitely or silently fails when outputs are invalid.
* **Mechanism**:
  - **Deterministic Error Traces**: `ProofEngine` outputs rich delta diagnostics on failure rather than booleans:
    $$\text{Math Invariant Failed: Total Variance} = \text{Sum(Line Variances)}.\; \text{Expected: } £486,300.00,\; \text{Actual: } £-486,300.00,\; \text{Delta: } £972,600.00$$
  - **Autonomous Reflection Loop**: Workers wrap execution in a `while (!verified && attempt < maxAttempts)` loop. Upon proof failure, the exact error trace is injected into the worker's `reflectionHistory` context array to prompt autonomous mathematical/formula correction.
  - **Circuit Breaker Binding**: Every pass consumes tokens, increments loop counters, and registers with `CircuitBreaker`. If 3 attempts fail or token/TTL budgets exhaust, the breaker trips `OPEN`, halts execution, and stages an `ACT-STALLED` alert in the sandbox for human practitioner intervention.

---

## 4. Sub-Agent Role Partitioning Directory

| Node ID | Sub-Agent Role | Statutory Authority | Primary Responsibility | ACI Tools Used |
| :--- | :--- | :--- | :--- | :--- |
| `NODE-SUPERVISOR-START` | `SUPERVISORY_AGENT` | Insolvency Rules 2016 | Plan generation, execution lock enforcement, DAG dispatch. | `get_ledger_schema_summary` |
| `NODE-WORKER-SOA` | `SOA_RECONCILIATION` | IA 1986 s.100; SIP 2 | Compares balance sheet to SoA; isolates £486k unexplained deficiency gap. | `read_ledger_chunk` (50 rows) |
| `NODE-WORKER-ASSET` | `ASSET_VALUATION` | IA 1986 s.234 / s.238 | Flags plant/machinery write-downs >20%; stages RICS reappraisal. | `read_ledger_chunk` (50 rows) |
| `NODE-WORKER-TUV` | `TUV_FORENSICS` | IA 1986 ss.238 / 239 / 435 | Screens 2-year lookback transactions; stages £57.5k preference claim. | `query_ledger_by_date_range`, `search_transactions_by_entity` |
| `NODE-WORKER-REGISTERS` | `PUBLIC_REGISTERS` | IA 1986 ss.127 / 216; CDDA s.6 | Synchronizes Companies House, Land Registry, Gazette; stages £64.2k s.127 clawback & £45k land claim. | `query_ledger_by_date_range` |
| `NODE-WORKER-DEBT` | `DEBT_RECOVERY` | Late Payment Act 1998; s.176A | Quantifies statutory commercial debt interest (£296k) & Prescribed Part (£93k). | Bounded calculation contracts |

---

## 5. Live Operating Instructions

### Web Workspace
- Navigate to: **[http://127.0.0.1:5173/orchestration](http://127.0.0.1:5173/orchestration)**
- Review the proposed **Execution Plan & Dependency Graph**.
- Click **"✅ Approve Plan & Initialize DAG"** to unlock the scheduler.
- Click **"▶ Run Full Multi-Agent Swarm"** or **"Step Next Agent"** to execute.
- Click any node card in the DAG to launch the **Node Inspector**:
  - View TDAD **Reflection Passes** and deterministic error traces.
  - Inspect **Objective Proofs** with exact mathematical deltas.
  - Review and sign off on quarantined proposals in the **Sandbox**.

### REST API Endpoints
- `GET /api/orchestrate`: Fetches current swarm state, plan lock status, checkpoints, telemetry, and sandbox actions.
- `POST /api/orchestrate`:
  - `{"action": "approve_plan", "operator": "...", "notes": "..."}`: Unlocks the DAG scheduler.
  - `{"action": "run"}`: Executes full pipeline (blocked if plan is locked).
  - `{"action": "step", "nodeId": "..."}`: Steps an individual node (blocked if plan is locked).
  - `{"action": "commit_action", "actionId": "ACT-S127-CLAWBACK-01"}`: Deliberative human sign-off.
  - `{"action": "reject_action", "actionId": "..."}`: Rejects quarantined proposal.
  - `{"action": "commit_all"}`: Bulk human sign-off.
  - `{"action": "resume", "checkpointId": "...", "manualOverrides": {...}}`: Resumes from checkpoint.
  - `{"action": "reset"}`: Reinitializes swarm state and re-engages planning gate.
