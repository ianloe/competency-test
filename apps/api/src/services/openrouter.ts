import { getPool } from '../db/pool.js';

export function stripPii(text: string): string {
  return text
    .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '[REDACTED_EMAIL]')
    .replace(/\b[STFG]\d{7}[A-Z]\b/gi, '[REDACTED_NRIC]')
    .replace(/\bDT-\d{3,6}\b/gi, '[REDACTED_STAFF_ID]')
    .replace(/\b[689]\d{3}\s?\d{4}\b/g, '[REDACTED_PHONE]');
}

export function wrapUntrustedText(text: string): string {
  const cleaned = stripPii(text.slice(0, 15000))
    .replace(/<\/?untrusted_candidate_text>/gi, '');
  return `<untrusted_candidate_text>\n${cleaned}\n</untrusted_candidate_text>`;
}

export async function getAiConfig(): Promise<{ apiKey: string; model: string; configured: boolean }> {
  const apiKey = (process.env.OPENROUTER_API_KEY || '').trim();
  let model = (process.env.OPENROUTER_MODEL || '').trim();

  try {
    const pool = getPool();
    const res = await pool.query<{ value_json: { model?: string } }>(
      `SELECT value_json FROM app_settings WHERE key = 'openrouter_config'`
    );
    if (res.rows[0]?.value_json?.model) {
      model = res.rows[0].value_json.model.trim();
    }
  } catch {
    // Ignore DB lookup errors during unit tests or startup
  }

  return {
    apiKey,
    model,
    configured: Boolean(apiKey && model)
  };
}

export interface OpenRouterResult {
  available: boolean;
  content: string | null;
  modelUsed: string | null;
  reason?: string;
}

export async function callOpenRouter(
  messages: { role: 'system' | 'user'; content: string }[]
): Promise<OpenRouterResult> {
  const cfg = await getAiConfig();
  if (!cfg.apiKey) {
    return {
      available: false,
      content: null,
      modelUsed: null,
      reason: 'OpenRouter API key is not configured on the server.'
    };
  }
  if (!cfg.model) {
    return {
      available: false,
      content: null,
      modelUsed: null,
      reason: 'OpenRouter model ID is not configured.'
    };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);

  try {
    const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${cfg.apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': process.env.OPENROUTER_SITE_URL || 'http://localhost:3100',
        'X-Title': process.env.OPENROUTER_APP_NAME || 'D&T Competency Assessment Platform'
      },
      body: JSON.stringify({
        model: cfg.model,
        messages,
        temperature: 0.2,
        max_tokens: 1024,
        provider: {
          data_collection: 'deny'
        }
      })
    });

    if (!res.ok) {
      return {
        available: false,
        content: null,
        modelUsed: cfg.model,
        reason: `OpenRouter returned HTTP ${res.status}.`
      };
    }

    const json = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
      model?: string;
    };
    const content = json.choices?.[0]?.message?.content ?? null;
    return {
      available: Boolean(content),
      content,
      modelUsed: json.model || cfg.model
    };
  } catch (err) {
    return {
      available: false,
      content: null,
      modelUsed: cfg.model,
      reason: err instanceof Error ? err.message : 'OpenRouter request failed.'
    };
  } finally {
    clearTimeout(timeout);
  }
}
