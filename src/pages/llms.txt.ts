import { SOCIAL_URLS } from '../data/social';
import { getCollection } from 'astro:content';

const baseUrl = 'https://razcue.github.io';

// llms.txt (https://llmstxt.org): a plain-markdown summary of the site for LLMs
// and AI search. Keep the profile in sync with resume-build/KNOWLEDGE_BASE.md.
export async function GET() {
  const posts = (
    await getCollection(
      'blog',
      ({ data }) => data.locale === 'en' && !data.draft
    )
  ).sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());

  const postLines = posts
    .map((post) => {
      const slug = post.id.replace(/^en\//, '');
      return `- [${post.data.title}](${baseUrl}/blog/${slug}/): ${post.data.description}`;
    })
    .join('\n');

  const body = `# Rayko Azcue

> Software engineer with 8+ years of experience. Builds reliable software that businesses can trust with their money, designed to boost conversions and meet specific business objectives, from idea to production. Works across SaaS, e-commerce and enterprise platforms with Vue, Nuxt, React and TypeScript, plus Laravel, Node.js and Supabase on the back end. Gives back to the developer community with open source tools: agent-kit, a kit for Claude Code, and Blue CSS, a CSS framework without classes.

This is the personal portfolio and blog of Rayko Azcue Pérez (razcue). The site is available in English and Spanish; every Spanish page lives at the same path under \`/es/\`.

- Open to global remote roles (English or Spanish, hours compatible with the Cuba time zone) and to relocation with family to Spain, Portugal, Latin America, Australia or other Mediterranean countries. Relocation requires visa sponsorship for the family.
- Target roles: Full Stack Engineer (preferred), Product Engineer, Senior Frontend Engineer.
- Languages: Spanish (native), English (C1).

## Profile

- [Portfolio (English)](${baseUrl}/): about, experience, availability and contact form
- [Portfolio (Spanish)](${baseUrl}/es/): the same content in Spanish
- [Resume (PDF)](${baseUrl}/Rayko_Azcue_Resume.pdf): one-page resume
- [CV (PDF)](${baseUrl}/Rayko_Azcue_CV.pdf): full CV

## Projects

- [agent-kit](${baseUrl}/agent-kit/): open source kit that sets up a project for agent-driven development with Claude Code ([source](https://github.com/razcue/agent-kit))
- [Blue CSS](${baseUrl}/blue-css/): open source CSS framework without classes that ships only the styles a project uses ([source](https://github.com/razcue/blue-css))
- [T3Super](https://t3super.razcue-dev.workers.dev/): 1v1 tic-tac-toe browser game with random board rules, gear and abilities

## Blog

${postLines}

## Optional

- [Blog index](${baseUrl}/blog/): all articles, filterable by tag
- [RSS feed](${baseUrl}/rss.xml)
- [GitHub](${SOCIAL_URLS.github}): source code, including this site
- [dev.to](${SOCIAL_URLS.devto}): articles
- [Bluesky](${SOCIAL_URLS.bluesky}): short posts
- [Instagram](${SOCIAL_URLS.instagram}): tips for business websites
`;

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
