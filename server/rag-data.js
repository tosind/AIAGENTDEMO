import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "csv-parse/sync";
import { embedText } from "./embeddings.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const samplePath = path.join(rootDir, "data", "genesis_corrosion_sample.csv");

const numericColumns = new Set([
  "corrosion_rate_mpy",
  "wall_loss_pct",
  "last_inspection_days",
  "risk_score",
  "predicted_failure_months"
]);

function normalizeRecord(row) {
  return Object.fromEntries(
    Object.entries(row).map(([key, value]) => [
      key,
      numericColumns.has(key) ? Number(value) : String(value || "").trim()
    ])
  );
}

export function loadSampleRows() {
  const csv = fs.readFileSync(samplePath, "utf8");
  return parse(csv, {
    columns: true,
    skip_empty_lines: true,
    trim: true
  }).map(normalizeRecord);
}

export function buildChunkText(row) {
  return [
    `Asset ${row.asset_id}`,
    `type ${row.asset_type}`,
    `site ${row.site}`,
    `system ${row.system}`,
    `material ${row.material}`,
    `environment ${row.environment}`,
    `corrosion mechanism ${row.corrosion_mechanism}`,
    `corrosion rate ${row.corrosion_rate_mpy} mpy`,
    `wall loss ${row.wall_loss_pct} percent`,
    `last inspection ${row.last_inspection_days} days ago`,
    `risk score ${row.risk_score}`,
    `predicted failure window ${row.predicted_failure_months} months`,
    `recommendation ${row.recommendation}`,
    `engineer notes ${row.engineer_notes}`
  ].join(" | ");
}

export function rowsToChunks(rows) {
  return rows.map((row) => {
    const chunkText = buildChunkText(row);
    return {
      source_name: "genesis_corrosion_sample.csv",
      chunk_key: `genesis-corrosion:${row.asset_id}`,
      chunk_text: chunkText,
      asset_id: row.asset_id,
      asset_type: row.asset_type,
      site: row.site,
      corrosion_mechanism: row.corrosion_mechanism,
      risk_score: row.risk_score,
      predicted_failure_months: row.predicted_failure_months,
      metadata: row,
      embedding: embedText(chunkText)
    };
  });
}

export function buildRagBriefing(query, matches) {
  if (!matches.length) {
    return `No database-backed evidence matched "${query}". Lower the threshold or seed the Genesis sample rows.`;
  }

  const lead = matches[0];
  const leadMeta = lead.metadata || {};
  const highRiskCount = matches.filter((match) => Number(match.risk_score || 0) >= 70).length;
  const citations = matches
    .slice(0, 4)
    .map((match) => `${match.asset_id} (${Number(match.similarity || 0).toFixed(2)})`)
    .join(", ");

  return [
    `Query: ${query}`,
    "",
    `Top retrieved asset: ${lead.asset_id} at ${lead.site}`,
    `Mechanism: ${lead.corrosion_mechanism}`,
    `Risk: ${lead.risk_score}, failure window: ${lead.predicted_failure_months} months`,
    "",
    "Why it surfaced:",
    `- ${leadMeta.engineer_notes || lead.chunk_text}`,
    `- Recommendation on source row: ${leadMeta.recommendation || "No recommendation available."}`,
    "",
    "Review path:",
    "- Validate mechanism, inspection recency, and operating conditions with a corrosion/materials engineer.",
    "- Use the retrieved rows as evidence, not as automatic field instructions.",
    `- ${highRiskCount} of ${matches.length} retrieved rows are high or critical risk.`,
    "",
    `Citations: ${citations}`
  ].join("\n");
}
