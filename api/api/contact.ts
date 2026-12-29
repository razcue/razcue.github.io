import type { VercelRequest, VercelResponse } from '@vercel/node';
import { Resend } from 'resend';

import { escapeHtml } from '../lib/escapeHtml';
import { clientIp, rateLimit } from '../lib/rateLimit';

const MAX_FIELD_LENGTH = 200;
const MAX_MESSAGE_LENGTH = 5000;
const MESSAGES_PER_HOUR = 10;

const resend = new Resend(process.env.RESEND_API_KEY);

// An empty request sends nothing: Resend rejects a bad key before it looks at
// the missing recipient
async function emailState(): Promise<'working' | 'failing' | 'unknown'> {
  try {
    const reply = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      },
      body: '{}',
      signal: AbortSignal.timeout(8000),
    });
    const { name } = (await reply.json()) as { name?: string };
    if (reply.status === 422 || name === 'missing_required_field') {
      return 'working';
    }
    return name === 'rate_limit_exceeded' ? 'unknown' : 'failing';
  } catch {
    return 'failing';
  }
}

export default async function handler(
  request: VercelRequest,
  response: VercelResponse
) {
  // Handle CORS - Must be set before any response
  const allowedOrigins = [
    'https://razcue.github.io',
    'http://localhost:4321',
    'http://localhost:3000',
  ];

  const origin = request.headers.origin || '';

  if (allowedOrigins.includes(origin)) {
    response.setHeader('Access-Control-Allow-Origin', origin);
  } else {
    response.setHeader(
      'Access-Control-Allow-Origin',
      'https://razcue.github.io'
    );
  }

  response.setHeader('Access-Control-Allow-Credentials', 'true');
  response.setHeader(
    'Access-Control-Allow-Methods',
    'GET,OPTIONS,PATCH,DELETE,POST,PUT'
  );
  response.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  // Handle OPTIONS preflight request
  if (request.method === 'OPTIONS') {
    return response.status(200).end();
  }

  // For the status page: does Resend still accept this form's key?
  if (request.method === 'GET') {
    response.setHeader('Cache-Control', 'public, max-age=0, s-maxage=60');
    return response.status(200).json({ email: await emailState() });
  }

  // Only allow POST
  if (request.method !== 'POST') {
    return response.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { name, email, subject, message } = request.body ?? {};

    // Validate required fields
    const fields = [name, email, subject, message];
    if (!fields.every((field) => typeof field === 'string' && field.trim())) {
      return response.status(400).json({ error: 'All fields are required' });
    }
    if (
      [name, email, subject].some((field) => field.length > MAX_FIELD_LENGTH) ||
      message.length > MAX_MESSAGE_LENGTH
    ) {
      return response.status(413).json({ error: 'Message is too long' });
    }

    const { allowed, retryAfterSeconds } = rateLimit(
      `contact:hour:${clientIp(request)}`,
      MESSAGES_PER_HOUR,
      3_600_000
    );
    if (!allowed) {
      response.setHeader('Retry-After', String(retryAfterSeconds));
      return response.status(429).json({ error: 'Too many messages' });
    }

    // What the visitor wrote is shown as text, never run as HTML
    const [safeName, safeEmail, safeSubject, safeMessage] =
      fields.map(escapeHtml);

    // Send email to you (notification) with sender's info included
    const notificationEmail = await resend.emails.send({
      from: 'Portfolio Contact <onboarding@resend.dev>',
      to: 'razcue@yandex.com', // Your verified email (Resend free plan limitation)
      replyTo: email, // So you can reply directly to the sender
      subject: `Portfolio Contact from ${name}: ${subject}`,
      html: `
        <h2>New contact form submission</h2>
        <p><strong>From:</strong> ${safeName}</p>
        <p><strong>Email:</strong> ${safeEmail}</p>
        <p><strong>Subject:</strong> ${safeSubject}</p>
        <hr>
        <p><strong>Message:</strong></p>
        <p>${safeMessage.replace(/\n/g, '<br>')}</p>
        <hr>
        <p><em>Reply directly to this email to respond to ${safeEmail}</em></p>
      `,
    });

    // For now, we can only send to verified emails in Resend free plan
    // Skip sending confirmation to the sender unless they use your verified email
    let confirmationEmail: { error: null | unknown } = { error: null };

    // Only send confirmation if the sender is you (for testing)
    if (email === 'razcue@yandex.com') {
      confirmationEmail = await resend.emails.send({
        from: 'Portfolio Contact <onboarding@resend.dev>',
        to: email,
        subject: 'Thank you for contacting me!',
        html: `
          <h2>Thank you for reaching out, ${safeName}!</h2>
          <p>I've received your message and will get back to you as soon as possible.</p>
          <hr>
          <p><strong>Your message:</strong></p>
          <p>${safeMessage.replace(/\n/g, '<br>')}</p>
          <hr>
          <p>Best regards,<br>Rayko Azcue</p>
        `,
      });
    }

    if (notificationEmail.error || confirmationEmail.error) {
      console.error(
        'Email error:',
        notificationEmail.error || confirmationEmail.error
      );
      return response.status(500).json({
        error: 'Failed to send email. Please try again.',
      });
    }

    return response.status(200).json({
      success: true,
      message: 'Message sent successfully!',
    });
  } catch (error) {
    console.error('Contact form error:', error);
    return response.status(500).json({
      error: 'An error occurred. Please try again later.',
    });
  }
}
