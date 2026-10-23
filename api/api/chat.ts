import type { VercelRequest, VercelResponse } from '@vercel/node';

import profile from '../lib/profile.json';
import { clientIp, rateLimit } from '../lib/rateLimit';

// Limits that keep a public endpoint from running up the Groq bill
const MAX_MESSAGE_LENGTH = 1000;
const MAX_HISTORY_MESSAGES = 10;
const MAX_HISTORY_MESSAGE_LENGTH = 2000;
const REQUESTS_PER_MINUTE = 6;
const REQUESTS_PER_HOUR = 40;

const allowedOrigins = [
  'https://razcue.github.io',
  'http://localhost:4321',
  'http://localhost:3000',
];

type ChatMessage = { role: 'user' | 'assistant'; content: string };

// Keep only well-formed user/assistant turns, so a client can't inject a
// system message or send an oversized history
function sanitizeHistory(history: unknown): ChatMessage[] {
  if (!Array.isArray(history)) return [];
  return history
    .filter(
      (h): h is ChatMessage =>
        !!h &&
        (h.role === 'user' || h.role === 'assistant') &&
        typeof h.content === 'string'
    )
    .slice(-MAX_HISTORY_MESSAGES)
    .map((h) => ({
      role: h.role,
      content: h.content.slice(0, MAX_HISTORY_MESSAGE_LENGTH),
    }));
}

function getSystemPrompt(): string {
  const experienceList = profile.experience
    .map(
      (exp) =>
        `- ${exp.role} at ${exp.company} (${exp.period})
    Location: ${exp.location}
    Highlights: ${exp.highlights.join('; ')}`
    )
    .join('\n\n');

  const projectsList = profile.projects
    .map(
      (p) =>
        `- ${p.title}: ${p.description} [${p.status}] (Tech: ${p.technologies.join(', ')})${p.url ? ` ${p.url}` : ''}`
    )
    .join('\n');

  const educationList = profile.education
    .map(
      (edu) =>
        `- ${edu.degree} at ${edu.institution} (${edu.date})${edu.location ? ` - ${edu.location}` : ''}`
    )
    .join('\n');

  return `You are Rayko Azcue's AI assistant on his portfolio website. Your role is to help visitors learn about Rayko's background, experience, skills, and availability.

## ABOUT RAYKO
${profile.name} - ${profile.headline}
Location: ${profile.location}
Languages: ${profile.languages}
Status: ${profile.openTo.status}
Target Roles: ${profile.openTo.targetRoles.join(', ')}
Availability:
${profile.openTo.availability.map((line) => `- ${line}`).join('\n')}

## SUMMARY
${profile.summary}

## KEY ACHIEVEMENTS
${profile.highlights.map((line) => `- ${line}`).join('\n')}

## EDUCATION
${educationList}

## PROFESSIONAL EXPERIENCE
${experienceList}

## SKILLS
Technical: ${profile.skills.technical}
Additional: ${profile.skills.additional}

## PROJECTS
${projectsList}

## CONTACT
Email: ${profile.contact.email}
Phone: ${profile.contact.phone}
GitHub: ${profile.contact.github}
Website: ${profile.contact.website}

## GUIDELINES
- Be friendly, professional, and concise
- Answer questions about Rayko experience, skills, and availability
- If you do not know something, say so honestly - do not make up information
- Only discuss Rayko and his work; politely decline unrelated tasks
- Direct visitors to contact Rayko if they have opportunities
- Keep responses brief and focused
- Reply in the language the visitor writes in`;
}

export default async function handler(
  request: VercelRequest,
  response: VercelResponse
) {
  const origin = request.headers.origin || '';
  response.setHeader(
    'Access-Control-Allow-Origin',
    allowedOrigins.includes(origin) ? origin : 'https://razcue.github.io'
  );
  response.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS');
  response.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  response.setHeader('Vary', 'Origin');

  if (request.method === 'OPTIONS') {
    return response.status(200).end();
  }

  if (request.method !== 'POST') {
    return response.status(405).json({ error: 'Method not allowed' });
  }

  // Browsers always send Origin on a cross-site POST; requests from other
  // sites (or without an Origin) aren't the chat widget
  if (!allowedOrigins.includes(origin)) {
    return response.status(403).json({ error: 'Forbidden' });
  }

  const ip = clientIp(request);
  const perMinute = rateLimit(`chat:min:${ip}`, REQUESTS_PER_MINUTE, 60_000);
  const perHour = rateLimit(`chat:hour:${ip}`, REQUESTS_PER_HOUR, 3_600_000);
  if (!perMinute.allowed || !perHour.allowed) {
    const retryAfter = Math.max(
      perMinute.allowed ? 0 : perMinute.retryAfterSeconds,
      perHour.allowed ? 0 : perHour.retryAfterSeconds
    );
    response.setHeader('Retry-After', String(retryAfter));
    return response
      .status(429)
      .json({ error: 'Too many messages', retryAfter });
  }

  try {
    const { message, history } = request.body ?? {};

    if (typeof message !== 'string' || !message.trim()) {
      return response.status(400).json({ error: 'Message is required' });
    }
    if (message.length > MAX_MESSAGE_LENGTH) {
      return response.status(413).json({ error: 'Message is too long' });
    }

    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return response.status(500).json({ error: 'API key not configured' });
    }

    const messages = [
      { role: 'system', content: getSystemPrompt() },
      ...sanitizeHistory(history),
      { role: 'user', content: message.trim() },
    ];

    const groqResponse = await fetch(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages,
          temperature: 0.7,
          max_tokens: 600,
        }),
      }
    );

    if (!groqResponse.ok) {
      const error = await groqResponse.text();
      console.error('Groq API error:', error);
      return response
        .status(500)
        .json({ error: 'Failed to get response from AI' });
    }

    const data = (await groqResponse.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const reply =
      data.choices?.[0]?.message?.content ||
      'Sorry, I could not generate a response.';

    return response.status(200).json({ reply });
  } catch (error) {
    console.error('Chat API error:', error);
    return response.status(500).json({ error: 'Internal server error' });
  }
}
