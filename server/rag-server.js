import "dotenv/config";
import cors from "cors";
import express from "express";
import { createClient } from "@supabase/supabase-js";
import { embedText } from "./embeddings.js";
import { buildRagBriefing, loadSampleRows, rowsToChunks } from "./rag-data.js";

const app = express();
const port = Number(process.env.RAG_API_PORT || 8787);
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;

app.use(cors({ origin: [/^http:\/\/127\.0\.0\.1:\d+$/, /^http:\/\/localhost:\d+$/] }));
app.use(express.json({ limit: "1mb" }));

function hasSupabaseConfig() {
  return Boolean(supabaseUrl && supabaseServiceKey);
}

function getSupabase() {
  if (!hasSupabaseConfig()) return null;
  return createClient(supabaseUrl, supabaseServiceKey, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
}

function missingConfigResponse() {
  return {
    ok: false,
    configured: false,
    databaseReady: false,
    message: "Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env, then restart npm run api.",
    expectedEnv: ["SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY"]
  };
}

app.get("/api/rag/health", async (_request, response) => {
  const supabase = getSupabase();
  if (!supabase) {
    response.json({ ok: true, ...missingConfigResponse() });
    return;
  }

  const { count, error } = await supabase
    .from("genesis_rag_chunks")
    .select("id", { count: "exact", head: true });

  if (error) {
    response.json({
      ok: true,
      configured: true,
      databaseReady: false,
      chunkCount: 0,
      message: "Supabase credentials loaded, but the Genesis RAG migration has not been applied yet.",
      error: error.message
    });
    return;
  }

  response.json({
    ok: true,
    configured: true,
    databaseReady: true,
    chunkCount: count || 0,
    message: "Supabase RAG database is reachable."
  });
});

app.post("/api/rag/seed", async (_request, response) => {
  const supabase = getSupabase();
  if (!supabase) {
    response.status(409).json(missingConfigResponse());
    return;
  }

  const chunks = rowsToChunks(loadSampleRows());
  const { error } = await supabase
    .from("genesis_rag_chunks")
    .upsert(chunks, { onConflict: "chunk_key" });

  if (error) {
    response.status(500).json({
      ok: false,
      configured: true,
      databaseReady: false,
      message: "Seed failed. Confirm the migration is applied and service role key is server-side only.",
      error: error.message
    });
    return;
  }

  response.json({
    ok: true,
    configured: true,
    databaseReady: true,
    inserted: chunks.length,
    message: `Seeded ${chunks.length} Genesis corrosion evidence chunks.`
  });
});

app.post("/api/rag/query", async (request, response) => {
  const supabase = getSupabase();
  if (!supabase) {
    response.status(409).json(missingConfigResponse());
    return;
  }

  const query = String(request.body?.query || "").trim();
  const matchCount = Math.min(Math.max(Number(request.body?.topK || 6), 1), 12);
  const threshold = Number.isFinite(Number(request.body?.threshold)) ? Number(request.body.threshold) : 0.08;

  if (!query) {
    response.status(400).json({ ok: false, message: "Query is required." });
    return;
  }

  const queryEmbedding = embedText(query);
  const { data, error } = await supabase.rpc("match_genesis_rag_chunks", {
    query_embedding: queryEmbedding,
    match_threshold: threshold,
    match_count: matchCount
  });

  if (error) {
    response.status(500).json({
      ok: false,
      configured: true,
      databaseReady: false,
      message: "Query failed. Confirm the migration is applied and the RPC function exists.",
      error: error.message
    });
    return;
  }

  const matches = data || [];
  response.json({
    ok: true,
    configured: true,
    databaseReady: true,
    query,
    matches,
    answer: buildRagBriefing(query, matches)
  });
});

app.listen(port, "127.0.0.1", () => {
  console.log(`Genesis RAG API listening at http://127.0.0.1:${port}`);
});
