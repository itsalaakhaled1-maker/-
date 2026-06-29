'use server';

import { extractJsonFromText } from './utils';

const GROQ_API_KEY = process.env.GROQ_API_KEY || '';
const MISTRAL_API_KEY = process.env.MISTRAL_API_KEY || '';
const GITHUB_TOKEN = process.env.GITHUB_TOKEN || '';

interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

interface AIPayload {
  system?: string;
  messages: Message[];
  temperature?: number;
  maxTokens?: number;
}

// Provider 1: Groq (Fast, free, no credit card)
// Sign up: https://console.groq.com/keys
// Free tier: ~1,000 requests/day
async function callGroq(payload: AIPayload): Promise<string> {
  const url = 'https://api.groq.com/openai/v1/chat/completions';

  const messages = [];
  if (payload.system) {
    messages.push({ role: 'system', content: payload.system });
  }
  for (const msg of payload.messages) {
    messages.push({ role: msg.role, content: msg.content });
  }

  const body = {
    model: 'llama-3.3-70b-versatile',
    messages,
    temperature: payload.temperature ?? 0.3,
    max_tokens: payload.maxTokens ?? 8192,
    response_format: { type: 'json_object' },
  };

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${GROQ_API_KEY}`,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(`Groq HTTP ${res.status}: ${JSON.stringify(err)}`);
  }

  const data = await res.json();
  const text = data.choices?.[0]?.message?.content || '';
  if (!text) throw new Error('Groq: Empty response');
  return text;
}

// Provider 2: Mistral (Generous free tier, no credit card)
// Sign up: https://console.mistral.ai/
// Free tier: 1B tokens/month
async function callMistral(payload: AIPayload): Promise<string> {
  const url = 'https://api.mistral.ai/v1/chat/completions';

  const messages = [];
  if (payload.system) {
    messages.push({ role: 'system', content: payload.system });
  }
  for (const msg of payload.messages) {
    messages.push({ role: msg.role, content: msg.content });
  }

  const body = {
    model: 'mistral-small-latest',
    messages,
    temperature: payload.temperature ?? 0.3,
    max_tokens: payload.maxTokens ?? 8192,
    response_format: { type: 'json_object' },
  };

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${MISTRAL_API_KEY}`,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(`Mistral HTTP ${res.status}: ${JSON.stringify(err)}`);
  }

  const data = await res.json();
  const text = data.choices?.[0]?.message?.content || '';
  if (!text) throw new Error('Mistral: Empty response');
  return text;
}

// Provider 3: GitHub Models (Free for GitHub users)
// Sign up: https://github.com/marketplace/models
// Free tier: Included with GitHub account
async function callGitHubModels(payload: AIPayload): Promise<string> {
  const url = 'https://models.inference.ai.azure.com/chat/completions';

  const messages = [];
  if (payload.system) {
    messages.push({ role: 'system', content: payload.system });
  }
  for (const msg of payload.messages) {
    messages.push({ role: msg.role, content: msg.content });
  }

  const body = {
    model: 'Meta-Llama-3.1-70B-Instruct',
    messages,
    temperature: payload.temperature ?? 0.3,
    max_tokens: payload.maxTokens ?? 8192,
  };

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${GITHUB_TOKEN}`,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(`GitHub HTTP ${res.status}: ${JSON.stringify(err)}`);
  }

  const data = await res.json();
  const text = data.choices?.[0]?.message?.content || '';
  if (!text) throw new Error('GitHub: Empty response');
  return text;
}

export async function callAI(payload: AIPayload): Promise<string> {
  const errors: string[] = [];

  console.log('=== AI Provider Status ===');
  console.log('GROQ_API_KEY:', GROQ_API_KEY ? `YES (length: ${GROQ_API_KEY.length})` : 'NO');
  console.log('MISTRAL_API_KEY:', MISTRAL_API_KEY ? `YES (length: ${MISTRAL_API_KEY.length})` : 'NO');
  console.log('GITHUB_TOKEN:', GITHUB_TOKEN ? `YES (length: ${GITHUB_TOKEN.length})` : 'NO');

  // Try Groq first (fastest)
  if (GROQ_API_KEY && GROQ_API_KEY.startsWith('gsk_')) {
    try {
      console.log('Trying Groq...');
      const result = await callGroq(payload);
      console.log('Groq SUCCESS!');
      return result;
    } catch (e: any) {
      errors.push(`Groq: ${e.message}`);
      console.log(`Groq failed: ${e.message}`);
    }
  } else {
    errors.push('Groq: No valid API key (must start with gsk_)');
  }

  // Try Mistral (most generous)
  if (MISTRAL_API_KEY) {
    try {
      console.log('Trying Mistral...');
      const result = await callMistral(payload);
      console.log('Mistral SUCCESS!');
      return result;
    } catch (e: any) {
      errors.push(`Mistral: ${e.message}`);
      console.log(`Mistral failed: ${e.message}`);
    }
  } else {
    errors.push('Mistral: No API key');
  }

  // Try GitHub Models
  if (GITHUB_TOKEN) {
    try {
      console.log('Trying GitHub Models...');
      const result = await callGitHubModels(payload);
      console.log('GitHub Models SUCCESS!');
      return result;
    } catch (e: any) {
      errors.push(`GitHub: ${e.message}`);
      console.log(`GitHub failed: ${e.message}`);
    }
  } else {
    errors.push('GitHub: No token');
  }

  throw new Error(`All AI providers failed. Details: ${errors.join(' | ')}`);
}

export async function callAIWithFallback(payload: AIPayload): Promise<any> {
  const text = await callAI(payload);
  const parsed = extractJsonFromText(text);
  if (!parsed) {
    throw new Error('Failed to parse AI response as JSON. Response: ' + text.substring(0, 500));
  }
  return parsed;
}
