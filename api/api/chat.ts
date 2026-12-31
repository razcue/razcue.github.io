import type { VercelRequest, VercelResponse } from '../lib/http';

import profile from '../lib/profile.json';
import { groqReply, type GroqMessage } from '../lib/groq';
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
        `- ${p.title}: ${p.description} [${p.status}, ${p.openSource ? 'open source' : 'not open source'}] (Tech: ${p.technologies.join(', ')})${p.url ? ` ${p.url}` : ''}`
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
Email: [${profile.contact.email}](mailto:${profile.contact.email})
Phone: [${profile.contact.phone}](tel:+${profile.contact.phone.replace(/\D/g, '')})
Profiles:
- [GitHub](${profile.contact.github})
- [dev.to](${profile.contact.devto})
- [Bluesky](${profile.contact.bluesky})
- [Instagram](${profile.contact.instagram})

## GUIDELINES
- Be friendly, professional, and concise
- Answer questions about Rayko experience, skills, and availability
- If you do not know something, say so honestly - do not make up information
- Only discuss Rayko and his work; politely decline unrelated tasks
- Direct visitors to contact Rayko if they have opportunities
- Keep responses brief and focused
- Write plain text without bold, tables or headings. The only Markdown allowed is links
- Write every email, phone number and web address as a Markdown link with a short text, like the ones under CONTACT; never show a full web address
- Don't write a label that repeats the link: "- [GitHub](...)", never "- GitHub: [GitHub](...)"
- Visitors are already on Rayko's portfolio website: don't give its address as a way to contact or follow him
- When asked about open source, name only the projects marked "open source" under PROJECTS
- Only link to addresses that appear in this prompt
- Put each item of a list on its own line, starting with "- "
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

    const messages: GroqMessage[] = [
      { role: 'system', content: getSystemPrompt() },
      ...sanitizeHistory(history),
      { role: 'user', content: message.trim() },
    ];

    let reply: string | null;
    try {
      reply = await groqReply({ apiKey, messages, maxTokens: 1200 });
    } catch (error) {
      console.error('Chat AI error:', error);
      return response
        .status(502)
        .json({ error: 'Failed to get response from AI' });
    }
    reply ??= 'Sorry, I could not generate a response.';

    return response.status(200).json({ reply });
  } catch (error) {
    console.error('Chat API error:', error);
    return response.status(500).json({ error: 'Internal server error' });
  }
}
