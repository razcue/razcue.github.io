import { getTranslation, type Locale } from '../utils/i18n';

interface ExperienceProps {
  locale: Locale;
}

interface ExperienceItem {
  company: string;
  location?: string;
  period: string;
  role: string;
  industry?: string;
  bullets?: string[];
  technologies: string[];
}

interface ParsedHighlight {
  text: string;
  companyName: string;
  companyIndex: number;
}

function parseHighlights(
  highlights: string[],
  experiences: ExperienceItem[]
): ParsedHighlight[] {
  return highlights
    .map((highlight) => {
      const atMatch = highlight.match(/^(.+?)\s*@(.+)$/);
      if (!atMatch) return null;

      const text = atMatch[1].trim();
      const companyName = atMatch[2].trim();

      const companyIndex = experiences.findIndex((exp) =>
        exp.company.toLowerCase().includes(companyName.toLowerCase())
      );

      if (companyIndex === -1) return null;

      return { text, companyName, companyIndex };
    })
    .filter((h): h is ParsedHighlight => h !== null);
}

export default function Experience({ locale }: ExperienceProps) {
  const t = getTranslation(locale);
  const experiences: ExperienceItem[] =
    (t.experience && t.experience.items) || [];
  const rawHighlights: string[] =
    (t.experience && t.experience.highlights) || [];

  const highlights = parseHighlights(rawHighlights, experiences);

  if (experiences.length === 0) return null;

  return (
    <section
      id="experience"
      className="min-h-[100dvh] flex items-center lg:items-center px-2 lg:px-6 lg:px-8 sm:py-12 lg:py-20"
    >
      <div className="w-full">
        <h2 className="text-lg sm:text-2xl lg:text-4xl font-bold text-text mb-1 sm:mb-2 lg:mb-4">
          {t.experience.title}
        </h2>

        <div className="space-y-2 sm:space-y-4">
          {highlights.map((highlight, index) => (
            <p
              key={index}
              className="w-full text-left group flex items-start gap-2"
            >
              <span className="text-text-secondary text-sm leading-relaxed short:text-xs short:leading-normal transition-colors">
                {highlight.text}
                <span className="text-accent opacity-80 font-medium ml-1">
                  @{highlight.companyName}
                </span>
              </span>
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
