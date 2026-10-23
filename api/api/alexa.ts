import type { VercelRequest, VercelResponse } from '@vercel/node';
import profile from '../lib/profile.json';
import { clientIp, rateLimit } from '../lib/rateLimit';

interface AlexaRequest {
  version: string;
  session: {
    new: boolean;
    sessionId: string;
    application: { applicationId: string };
    user: { userId: string };
  };
  request: {
    type: string;
    requestId: string;
    timestamp: string;
    locale: string;
    intent?: {
      name: string;
      confirmationStatus: string;
      slots?: Record<string, unknown>;
    };
  };
  context?: {
    System?: {
      application?: { applicationId: string };
      user?: { userId: string };
    };
  };
}

// Built from the shared profile (scripts/sync-api-profile.mjs), so voice
// answers match the site, the chat widget and the resume
const [currentJob, ...previousJobs] = profile.experience;
const technicalSkills = profile.skills.technical.split(', ');

const knowledgeBase = {
  person: {
    name: profile.name,
    title: profile.headline,
    tagline: profile.summary,
    location: profile.location,
    availability: profile.openTo.status,
    languages: profile.languages,
    yearsOfExperience: profile.yearsOfExperience,
  },
  contact: {
    email: profile.contact.email,
    github: profile.contact.github.replace(/^https:\/\//, ''),
    website: profile.contact.website.replace(/^https:\/\//, ''),
  },
  currentRole: {
    company: currentJob.company,
    role: currentJob.role,
    location: currentJob.location,
    highlights: currentJob.highlights,
  },
  previousCompanies: previousJobs.slice(0, 5).map((job) => job.company),
  // Voice answers read a short list; the AI fallback gets the full one
  skills: { spoken: technicalSkills.slice(0, 12), all: technicalSkills },
  education: profile.education,
  projects: profile.projects,
};

// The Groq fallback is the only path that costs money
const AI_REQUESTS_PER_HOUR = 30;
const MAX_QUERY_LENGTH = 500;

function getStaticResponse(intentName: string, locale: string): string | null {
  const isSpanish = locale.startsWith('es');

  const responses: Record<string, { en: string; es: string }> = {
    GetNameIntent: {
      en: "My name is Rayko Azcue. I'm a Senior Software Engineer.",
      es: 'Mi nombre es Rayko Azcue. Soy Ingeniero de Software Senior.',
    },
    GetTitleIntent: {
      en: 'I am a Senior Front End and Full Stack Engineer with over 8 years of experience building web applications.',
      es: 'Soy Ingeniero Front End y Full Stack Senior con más de 8 años de experiencia construyendo aplicaciones web.',
    },
    GetSummaryIntent: {
      en: `I am ${knowledgeBase.person.name}, ${knowledgeBase.person.tagline} I specialize in Vue, Nuxt, React and TypeScript, with experience in e-commerce, SaaS, and enterprise platforms.`,
      es: `Soy ${knowledgeBase.person.name}, ${knowledgeBase.person.tagline} Especializado en Vue, Nuxt, React y TypeScript, con experiencia en comercio electrónico, SaaS y plataformas empresariales.`,
    },
    GetExperienceIntent: {
      en: `I have ${knowledgeBase.person.yearsOfExperience}+ years of experience. Currently working as ${knowledgeBase.currentRole.role} at ${knowledgeBase.currentRole.company}. Previously at ${knowledgeBase.previousCompanies.join(', ')}, and more.`,
      es: `Tengo ${knowledgeBase.person.yearsOfExperience}+ años de experiencia. Actualmente trabajo como ${knowledgeBase.currentRole.role} en ${knowledgeBase.currentRole.company}. Anteriormente en ${knowledgeBase.previousCompanies.join(', ')}, y más.`,
    },
    GetCurrentRoleIntent: {
      en: `I am currently working as ${knowledgeBase.currentRole.role} at ${knowledgeBase.currentRole.company} (${knowledgeBase.currentRole.location}).`,
      es: `Actualmente trabajo como ${knowledgeBase.currentRole.role} en ${knowledgeBase.currentRole.company} (${knowledgeBase.currentRole.location}).`,
    },
    GetSkillsIntent: {
      en: `My technical skills include: ${knowledgeBase.skills.spoken.join(', ')}, and more.`,
      es: `Mis habilidades técnicas incluyen: ${knowledgeBase.skills.spoken.join(', ')}, y más.`,
    },
    GetAvailabilityIntent: {
      en: knowledgeBase.person.availability,
      es: 'Actualmente estoy empleado, abierto a reubicación y a nuevas oportunidades.',
    },
    GetLocationIntent: {
      en: `I am based in ${knowledgeBase.person.location}.`,
      es: `Estoy basado en ${knowledgeBase.person.location}.`,
    },
    GetContactIntent: {
      en: `You can contact me at ${knowledgeBase.contact.email}. My GitHub is ${knowledgeBase.contact.github}.`,
      es: `Puedes contactarme en ${knowledgeBase.contact.email}. Mi GitHub es ${knowledgeBase.contact.github}.`,
    },
    GetEducationIntent: {
      en: `I have a ${knowledgeBase.education[0].degree} from ${knowledgeBase.education[0].institution} in ${knowledgeBase.education[0].location}. Also certified in Responsive Web Design by freeCodeCamp.`,
      es: `Tengo un ${knowledgeBase.education[0].degree} de ${knowledgeBase.education[0].institution} en ${knowledgeBase.education[0].location}. También certificado en Diseño Web Responsivo por freeCodeCamp.`,
    },
    GetProjectsIntent: {
      en: `Some of my projects include: ${knowledgeBase.projects.map((p) => `${p.title} (${p.status})`).join(', ')}. You can see more at ${knowledgeBase.contact.website}.`,
      es: `Algunos de mis proyectos incluyen: ${knowledgeBase.projects.map((p) => `${p.title} (${p.status})`).join(', ')}. Puedes ver más en ${knowledgeBase.contact.website}.`,
    },
    GetLanguagesIntent: {
      en: knowledgeBase.person.languages,
      es: 'Inglés (C1 - Avanzado), Español (Nativo)',
    },
    GetGitHubIntent: {
      en: `My GitHub profile is ${knowledgeBase.contact.github}.`,
      es: `Mi perfil de GitHub es ${knowledgeBase.contact.github}.`,
    },
    GetYearsExperienceIntent: {
      en: `I have ${knowledgeBase.person.yearsOfExperience}+ years of professional experience in software development.`,
      es: `Tengo ${knowledgeBase.person.yearsOfExperience}+ años de experiencia profesional en desarrollo de software.`,
    },
    GetRemoteWorkIntent: {
      en: `Yes, I am open to remote work globally. I have experience working with distributed teams across US, Spain, and Latin America.`,
      es: `Sí, estoy abierto al trabajo remoto globalmente. Tengo experiencia trabajando con equipos distribuidos en EE.UU., España y América Latina.`,
    },
    'AMAZON.HelpIntent': {
      en: "You can ask me about Rayko's experience, skills, current job, projects, how to contact him, or anything about his background. What would you like to know?",
      es: 'Puedes preguntarme sobre la experiencia de Rayko, sus habilidades, trabajo actual, proyectos, cómo contactarlo, o cualquier cosa sobre su historial. ¿Qué te gustaría saber?',
    },
    'AMAZON.StopIntent': {
      en: "Thank you for listening! Feel free to visit Rayko's portfolio at razcue.github.io",
      es: '¡Gracias por escuchar! No dudes en visitar el portfolio de Rayko en razcue.github.io',
    },
    'AMAZON.CancelIntent': {
      en: 'Okay, let me know if you need anything else.',
      es: 'Está bien, avísame si necesitas algo más.',
    },
  };

  const response = responses[intentName];
  if (!response) return null;

  return isSpanish ? response.es : response.en;
}

async function getAIResponse(
  userMessage: string,
  locale: string
): Promise<string> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return locale.startsWith('es')
      ? 'Lo siento, el servicio de IA no está configurado correctamente.'
      : 'Sorry, the AI service is not configured correctly.';
  }

  const isSpanish = locale.startsWith('es');
  const systemPrompt = isSpanish
    ? `Eres el asistente de IA de Rayko Azcue en su portfolio. Tu rol es ayudar a los visitantes a conocer sobre Rayko, su experiencia, habilidades y disponibilidad. Responde de manera friendly y profesional en español.`
    : `You are Rayko Azcue's AI assistant on his portfolio website. Your role is to help visitors learn about Rayko's background, experience, skills, and availability. Respond in a friendly and professional manner in English.`;

  const kbInfo = `
## ABOUT RAYKO
Name: ${knowledgeBase.person.name}
Title: ${knowledgeBase.person.title}
Location: ${knowledgeBase.person.location}
Years of Experience: ${knowledgeBase.person.yearsOfExperience}+ years
Languages: ${knowledgeBase.person.languages}

## AVAILABILITY
${knowledgeBase.person.availability}
${profile.openTo.availability.join('\n')}

## CURRENT ROLE
${knowledgeBase.currentRole.role} at ${knowledgeBase.currentRole.company}
${knowledgeBase.currentRole.highlights.join('\n')}

## SKILLS
${knowledgeBase.skills.all.join(', ')}

## CONTACT
Email: ${knowledgeBase.contact.email}
GitHub: ${knowledgeBase.contact.github}
Website: ${knowledgeBase.contact.website}

Guidelines:
- Be friendly, professional and concise
- Answer questions about Rayko's experience, skills, and availability
- If you don't know something, say so honestly
- Keep responses brief for voice (2-3 sentences max)
  `;

  try {
    const response = await fetch(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages: [
            { role: 'system', content: `${systemPrompt}\n\n${kbInfo}` },
            { role: 'user', content: userMessage },
          ],
          temperature: 0.7,
          max_tokens: 256,
        }),
      }
    );

    if (!response.ok) {
      const error = await response.text();
      console.error('Groq API error:', error);
      return isSpanish
        ? 'Lo siento, tuve un problema al generar la respuesta. Puedes visitar razcue.github.io para más información.'
        : 'Sorry, I had trouble generating a response. You can visit razcue.github.io for more information.';
    }

    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    return (
      data.choices?.[0]?.message?.content ||
      (isSpanish
        ? 'Lo siento, no pude generar una respuesta.'
        : 'Sorry, I could not generate a response.')
    );
  } catch (error) {
    console.error('AI response error:', error);
    return isSpanish
      ? 'Lo siento, ocurrió un error al procesar tu solicitud.'
      : 'Sorry, an error occurred processing your request.';
  }
}

function buildAlexaResponse(
  outputSpeech: string,
  shouldEndSession: boolean = true
) {
  return {
    version: '1.0',
    response: {
      outputSpeech: {
        type: 'PlainText',
        text: outputSpeech,
      },
      shouldEndSession,
    },
  };
}

export default async function handler(
  request: VercelRequest,
  response: VercelResponse
) {
  response.setHeader('Access-Control-Allow-Origin', '*');
  response.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS');
  response.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (request.method === 'OPTIONS') {
    return response.status(200).end();
  }

  if (request.method !== 'POST') {
    return response.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const alexaRequest = request.body as AlexaRequest;

    if (!alexaRequest.request || !alexaRequest.request.type) {
      return response.status(400).json({ error: 'Invalid Alexa request' });
    }

    // Only answer requests for this skill. Set ALEXA_SKILL_ID in Vercel to the
    // skill's ID (amzn1.ask.skill....) to turn the check on.
    const skillId = process.env.ALEXA_SKILL_ID;
    const requestSkillId =
      alexaRequest.session?.application?.applicationId ||
      alexaRequest.context?.System?.application?.applicationId;
    if (skillId && requestSkillId !== skillId) {
      return response.status(403).json({ error: 'Forbidden' });
    }

    const locale = alexaRequest.request.locale || 'en-US';
    const requestType = alexaRequest.request.type;

    // Returns a spoken "try later" message when this caller is over the limit
    const aiLimitMessage = () => {
      const userId =
        alexaRequest.session?.user?.userId ||
        alexaRequest.context?.System?.user?.userId ||
        clientIp(request);
      const { allowed } = rateLimit(
        `alexa:${userId}`,
        AI_REQUESTS_PER_HOUR,
        3_600_000
      );
      if (allowed) return null;
      return locale.startsWith('es')
        ? 'Has hecho muchas preguntas seguidas. Inténtalo de nuevo más tarde, o visita razcue.github.io.'
        : "You've asked a lot of questions in a row. Please try again later, or visit razcue.github.io.";
    };

    if (requestType === 'LaunchRequest') {
      const welcomeMsg = locale.startsWith('es')
        ? 'Bienvenido a Rayko Azcue. Soy el asistente de voz de Rayko Azcue. Puedes preguntarme sobre su experiencia, habilidades o proyectos. ¿Qué te gustaría saber?'
        : "Welcome to Rayko Azcue. I am Rayko Azcue's voice assistant. You can ask me about his experience, skills, or projects. What would you like to know?";
      return response.json(buildAlexaResponse(welcomeMsg, false));
    }

    if (requestType === 'IntentRequest') {
      const intentName = alexaRequest.request.intent?.name;

      if (!intentName) {
        return response.status(400).json({ error: 'No intent provided' });
      }

      const staticResponse = getStaticResponse(intentName, locale);

      if (staticResponse) {
        const shouldEnd = ['AMAZON.StopIntent', 'AMAZON.CancelIntent'].includes(
          intentName
        );
        return response.json(buildAlexaResponse(staticResponse, shouldEnd));
      }

      if (
        intentName === 'AMAZON.FallbackIntent' ||
        intentName === 'FallbackIntent'
      ) {
        const limited = aiLimitMessage();
        if (limited) return response.json(buildAlexaResponse(limited, false));
      }

      if (intentName === 'AMAZON.FallbackIntent') {
        const userMessage = 'Tell me about Rayko Azcue';
        const aiResponse = await getAIResponse(userMessage, locale);
        return response.json(buildAlexaResponse(aiResponse, false));
      }

      if (intentName === 'FallbackIntent') {
        const querySlot = alexaRequest.request.intent?.slots?.Query as
          { value?: string } | undefined;
        const userMessage =
          querySlot?.value?.slice(0, MAX_QUERY_LENGTH) ||
          'Tell me about Rayko Azcue';
        const aiResponse = await getAIResponse(userMessage, locale);
        return response.json(buildAlexaResponse(aiResponse, false));
      }

      const fallbackMsg = locale.startsWith('es')
        ? 'No entendí esa pregunta. Puedes preguntarme sobre la experiencia, habilidades, proyectos o cómo contactar a Rayko.'
        : "I didn't understand that question. You can ask me about Rayko's experience, skills, projects, or how to contact him.";
      return response.json(buildAlexaResponse(fallbackMsg, false));
    }

    if (requestType === 'SessionEndedRequest') {
      return response.status(200).end();
    }

    return response.status(400).json({ error: 'Unknown request type' });
  } catch (error) {
    console.error('Alexa handler error:', error);
    return response.status(500).json({ error: 'Internal server error' });
  }
}
