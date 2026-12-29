import {
  chat,
  contactForm,
  emailDelivery,
  formEmail,
  npmPackage,
  page,
  plugin,
  signedInFunction,
  supabaseDatabase,
} from './checks.ts';
import type { Provider, Service } from './types.ts';

const API = 'https://razcue-github-io.vercel.app/api';
const COMMENTS =
  'https://giscus.app/api/discussions?repo=razcue%2Frazcue.github.io&term=astro-changes-everything&category=&number=0&strict=true&first=1';
const T3SUPER_SUPABASE = 'https://hkknprtqlhhvxozvjboa.supabase.co';
// Not a secret: the game sends this key to every visitor's browser
const T3SUPER_PUBLIC_KEY = 'sb_publishable_IiOW8SSGKqjrD979mQKp6Q_qqG3Edwu';
const everyRun = { primary: 0, backup: 0 };
const everyHour = { primary: 60, backup: 60 };
const everyQuarter = { primary: 15, backup: 0 };

// To watch something new, add it here. This list is public.
export const services: Service[] = [
  {
    id: 'portfolio-en',
    project: 'Portfolio',
    name: 'Website',
    part: 'English',
    every: everyRun,
    providers: ['github'],
    check: page('https://razcue.github.io/', 'Rayko Azcue'),
  },
  {
    id: 'portfolio-es',
    project: 'Portfolio',
    name: 'Website',
    part: 'Spanish',
    every: everyRun,
    providers: ['github'],
    check: page('https://razcue.github.io/es/', '<html lang="es"'),
  },
  {
    id: 'portfolio-chat',
    project: 'Portfolio',
    name: 'AI chat',
    // Each check is a question to a paid-by-quota AI model
    every: { primary: 60, backup: 360 },
    providers: ['groq', 'vercel'],
    check: chat(`${API}/chat`),
  },
  {
    id: 'portfolio-contact',
    project: 'Portfolio',
    name: 'Contact form',
    part: 'API',
    every: everyRun,
    providers: ['vercel', 'resend'],
    check: contactForm(`${API}/contact`),
  },
  {
    id: 'portfolio-form-email',
    project: 'Portfolio',
    name: 'Contact form',
    part: 'email key',
    every: everyHour,
    providers: ['vercel', 'resend'],
    check: formEmail(`${API}/contact`),
  },
  {
    id: 'portfolio-email-delivery',
    project: 'Portfolio',
    name: 'Contact form',
    part: 'email delivery',
    // Each check uses one email of Resend's daily quota
    every: { primary: 360, backup: 360 },
    providers: ['resend'],
    check: emailDelivery,
  },
  {
    id: 'portfolio-streak',
    project: 'Portfolio',
    name: 'GitHub streak',
    every: everyRun,
    providers: ['vercel', 'github'],
    check: page(`${API}/streak?locale=en&theme=dark`, '<title>Contributions:'),
  },
  {
    id: 'portfolio-comments',
    project: 'Portfolio',
    name: 'Blog comments',
    every: everyHour,
    providers: ['github'],
    // The comments of an article that has some, read from GitHub by Giscus
    check: page(COMMENTS, '"discussion":{'),
  },
  {
    id: 'agent-kit-docs',
    project: 'agent-kit',
    name: 'Documentation',
    every: everyRun,
    providers: ['github'],
    check: page('https://razcue.github.io/agent-kit/en', 'agent-kit'),
  },
  {
    id: 'agent-kit-npm',
    project: 'agent-kit',
    name: 'npm package',
    every: everyHour,
    providers: ['npm'],
    check: npmPackage('@razcue/agent-kit'),
  },
  {
    id: 'agent-kit-plugin',
    project: 'agent-kit',
    name: 'Claude Code plugin',
    every: everyHour,
    providers: ['github'],
    check: plugin('razcue/agent-kit', 'agent-kit'),
  },
  {
    id: 't3super-site',
    project: 'T3Super',
    name: 'Website',
    every: everyRun,
    providers: ['cloudflare'],
    check: page('https://t3super.razcue-dev.workers.dev/', 'T3Super'),
  },
  {
    id: 't3super-game',
    project: 'T3Super',
    name: 'Game',
    every: everyRun,
    providers: ['cloudflare'],
    check: page('https://t3super-play.razcue-dev.workers.dev/', 'T3Super'),
  },
  {
    id: 't3super-online',
    project: 'T3Super',
    name: 'Online play',
    every: everyQuarter,
    providers: ['supabase'],
    check: signedInFunction(`${T3SUPER_SUPABASE}/functions/v1/match`),
  },
  {
    id: 't3super-database',
    project: 'T3Super',
    name: 'Database',
    every: everyQuarter,
    providers: ['supabase'],
    check: supabaseDatabase(T3SUPER_SUPABASE, T3SUPER_PUBLIC_KEY, 'profiles'),
  },
];

const feed = (host: string) => `https://${host}/api/v2/status.json`;

export const providers: Provider[] = [
  { id: 'github', name: 'GitHub', url: feed('www.githubstatus.com') },
  { id: 'npm', name: 'npm', url: feed('status.npmjs.org') },
  { id: 'vercel', name: 'Vercel', url: feed('www.vercel-status.com') },
  {
    id: 'cloudflare',
    name: 'Cloudflare',
    url: feed('www.cloudflarestatus.com'),
  },
  { id: 'groq', name: 'Groq', url: feed('groqstatus.com') },
  { id: 'resend', name: 'Resend', url: feed('resend-status.com') },
  { id: 'supabase', name: 'Supabase', url: feed('status.supabase.com') },
];
