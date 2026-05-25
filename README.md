# Enterprise AI Demo Suite

Fast prototype adapted from the open-source MIT-licensed `yashdew3/ragbot` Streamlit RAG starter.

This version is tailored for the Genesis Data Solutions interview conversation, but it now includes multiple enterprise AI demos. It demonstrates a practical "RAG plus workflow" pattern:

1. Convert each corrosion / asset integrity row into a retrievable evidence chunk.
2. Retrieve relevant rows from a natural-language query.
3. Visualize the matching evidence with risk charts and an evidence table.
4. Generate a deterministic engineer-review briefing that keeps a human expert in the loop.
5. Show adjacent enterprise agent patterns for IT operations, report drafting, approval gates, and audit trails.

No API key or hosted LLM is required. The retrieval layer uses local TF-IDF-style similarity so the demo starts quickly and is easy to explain.

## Fastest Demo

Run the live React app:

```powershell
npm install
npm run dev -- --port 5173
```

Then open:

```text
http://127.0.0.1:5173
```

The app is a Vite + React implementation with live stateful controls. Query text, filters, triage goals, report assumptions, approval states, and chat panels all update the UI.

Direct project links:

- Overview: `http://127.0.0.1:5173/#overview`
- Genesis input-data RAG: `http://127.0.0.1:5173/#corrosion`
- Cyber SOC agent: `http://127.0.0.1:5173/#cyber`
- Ops agent console: `http://127.0.0.1:5173/#ops`
- Report copilot: `http://127.0.0.1:5173/#report`
- Approval ledger: `http://127.0.0.1:5173/#approval`

For a no-dependency fallback, open this file directly in a browser:

```text
static_demo/index.html
```

The static demo has no Python or npm dependencies.

The original Genesis-only page is preserved here:

```text
static_demo/genesis-input-rag.html
```

## Live RAG Database

Recommended database: Supabase Postgres with `pgvector`.

Why this is the right prototype fit:

- free tier is enough for this small Genesis sample
- Postgres stores structured asset metadata and vector chunks in one place
- `pgvector` supports similarity retrieval without a separate vector-only vendor
- RLS can stay enabled, with no anonymous direct access to the RAG tables
- the browser never receives the service role key or database URL credentials used for writes

Start the local API and Vite together:

```powershell
npm run dev:full
```

For database setup:

1. Create or choose a Supabase project.
2. Apply `supabase/migrations/20260525_genesis_live_rag.sql`.
3. Copy `.env.example` to `.env`.
4. Set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`.
5. Restart `npm run dev:full`.
6. Open `http://127.0.0.1:5173/#corrosion`, then use **Check DB**, **Seed sample**, and **Ask live DB**.

The local API lives at `http://127.0.0.1:8787`. It creates deterministic 384-dimension embeddings server-side so the demo is free and does not send sample data to a third-party model API. This can later be swapped for OpenAI, Gemini, or a local embedding model without changing the UI.

## Included Demos

- **Overview**: the high-level capability story and call talk track.
- **Input Data RAG**: corrosion / asset-integrity evidence retrieval and visualization.
- **Cyber SOC Agent**: alert correlation, runbook retrieval, containment recommendations, and approval gates.
- **Ops Agent Console**: enterprise incident triage, runbook selection, and escalation planning.
- **Report Copilot**: draft technical report with explicit citations and assumptions.
- **Approval + Audit**: human-in-the-loop gatekeeping and decision ledger.

Each demo includes:

- a demo script panel
- live charts or visual workflow maps
- stateful controls
- a project-specific local chat assistant
- named agent avatar, role, and personality card
- evidence tables or audit trails

## Demo Story

Use this framing:

> I have not built a corrosion-domain model before, but I have built the same operational pattern: ingest structured operational data, rank the relevant evidence, surface risk factors, keep a human approval step, and produce a reviewable output. This prototype shows how that pattern could map to asset integrity data.

## Optional Streamlit Version

```powershell
cd C:\Users\THINKPAD\Documents\Codex\2026-05-06\find-more-lmia-jobs-pull-context\genesis-input-rag-visualizer
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
streamlit run app\app.py
```

## Key Screens

- Asset risk metrics
- Corrosion mechanism filters
- Natural-language retrieval over input rows
- Retrieved evidence table with similarity scores
- Engineer review briefing
- Risk matrix: corrosion rate vs wall loss
- Predicted failure-window chart
- Full evidence export
- Incident queue prioritization
- Agent plan / runbook handoff
- Citation pack for generated reports
- Approval ledger for risky actions
- Project-specific chat panels for live Q&A during the walkthrough

## Recommended Walkthrough

1. Start at **Overview** and use the 60-second capability story.
2. Move to **Input Data RAG** for the Genesis-specific corrosion/asset integrity fit.
3. Move to **Cyber SOC Agent** to show alert correlation, RAG runbooks, and containment approval.
4. Move to **Ops Agent Console** to show broader enterprise agent capability.
5. Move to **Report Copilot** to show cited generation, assumptions, and reviewability.
6. Finish with **Approval Ledger** to show governance, human review, and auditability.

## Sample Queries

- Which assets show high corrosion risk and need mitigation review?
- Find MIC-related wastewater assets with overdue inspections.
- Which pipelines have erosion-corrosion risk and short predicted failure windows?
- Show assets where wall loss and corrosion rate both look concerning.
- What evidence should an engineer review before approving a mitigation recommendation?

## Data Schema

The default sample CSV is `data/genesis_corrosion_sample.csv`.

Required columns:

- `asset_id`
- `asset_type`
- `site`
- `system`
- `material`
- `environment`
- `corrosion_mechanism`
- `corrosion_rate_mpy`
- `wall_loss_pct`
- `last_inspection_days`
- `risk_score`
- `predicted_failure_months`
- `recommendation`
- `engineer_notes`

## Next Upgrade

If Genesis wants a deeper demo, replace TF-IDF with embeddings and a vector store:

- `sentence-transformers/all-MiniLM-L6-v2` for embeddings
- FAISS for local vector search
- an LLM only for draft report generation, never final engineering authority
- source attribution for each generated paragraph
