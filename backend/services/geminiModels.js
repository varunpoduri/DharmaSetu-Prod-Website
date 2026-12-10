/**
 * Gemini model registry (server-side only).
 *
 * The gemini-1.5 / 2.0 / 2.5 families and text-embedding-004 / embedding-001
 * are retired on the Gemini Developer API. Requests that still name a retired
 * model are mapped onto the current default so older clients keep working.
 *
 * GEMINI_MODEL (optional env) overrides the default chat model.
 */

export const DEFAULT_GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3.8-flash';

const CURRENT_MODELS = [
  'gemini-3.8-flash',
  'gemini-3.6-flash',
  'gemini-3.5-flash-lite',
  'gemini-3.1-pro-preview',
];

export const ALLOWED_GEMINI_MODELS = Array.from(new Set([DEFAULT_GEMINI_MODEL, ...CURRENT_MODELS]));

const RETIRED_MODELS = new Set([
  'gemini-2.5-flash',
  'gemini-2.5-pro',
  'gemini-2.0-flash',
  'gemini-1.5-flash',
  'gemini-1.5-pro',
]);

/**
 * Resolve a requested model name to the model actually sent to Gemini.
 * Returns null when the model is neither current nor a known retired alias.
 */
export const resolveGeminiModel = (requested) => {
  if (!requested) return DEFAULT_GEMINI_MODEL;
  if (ALLOWED_GEMINI_MODELS.includes(requested)) return requested;
  if (RETIRED_MODELS.has(requested)) return DEFAULT_GEMINI_MODEL;
  return null;
};

// Embeddings: must match the model/dimension used by backend/scripts/seed_vector_db.js.
export const GEMINI_EMBEDDING_MODEL = 'gemini-embedding-001';
export const GEMINI_EMBEDDING_DIMENSIONS = 768;
