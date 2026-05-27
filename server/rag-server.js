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
const localChunks = rowsToChunks(loadSampleRows());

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
    ok: true,
    configured: false,
    databaseReady: false,
    fallbackReady: true,
    chunkCount: localChunks.length,
    mode: "local-api",
    message: "Local RAG API is ready with sample evidence. Supabase pgvector can be connected later for persistent storage."
  };
}

function cosineSimilarity(left, right) {
  return left.reduce((sum, value, index) => sum + value * (right[index] || 0), 0);
}

function matchLocalChunks(query, matchCount, threshold) {
  const queryEmbedding = embedText(query);
  return localChunks
    .map((chunk, index) => ({
      id: index + 1,
      ...chunk,
      similarity: cosineSimilarity(queryEmbedding, chunk.embedding)
    }))
    .filter((chunk) => chunk.similarity > threshold)
    .sort((a, b) => b.similarity - a.similarity || Number(b.risk_score || 0) - Number(a.risk_score || 0))
    .slice(0, matchCount)
    .map(({ embedding, ...chunk }) => chunk);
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
    response.json({
      ...missingConfigResponse(),
      inserted: localChunks.length,
      message: `Local sample evidence is loaded in API memory (${localChunks.length} chunks).`
    });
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
  const query = String(request.body?.query || "").trim();
  const matchCount = Math.min(Math.max(Number(request.body?.topK || 6), 1), 12);
  const threshold = Number.isFinite(Number(request.body?.threshold)) ? Number(request.body.threshold) : 0.08;

  if (!query) {
    response.status(400).json({ ok: false, message: "Query is required." });
    return;
  }

  const supabase = getSupabase();
  if (!supabase) {
    const matches = matchLocalChunks(query, matchCount, threshold);
    response.json({
      ...missingConfigResponse(),
      query,
      matches,
      answer: buildRagBriefing(query, matches)
    });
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
