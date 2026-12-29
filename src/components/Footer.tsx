import { getTranslation, type Locale } from '../utils/i18n';
import SocialLinks from './SocialLinks';

interface FooterProps {
  locale: Locale;
}

export default function Footer({ locale }: FooterProps) {
  const t = getTranslation(locale);
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-auto flex items-center justify-center gap-3 text-center">
      <p className="text-text-secondary text-xs sm:text-sm">
        {t.footer.copyright.replace('{year}', currentYear.toString())}
      </p>
      {/* Desktop shows them below the menu */}
      <SocialLinks
        t={t}
        networks={['devto', 'bluesky', 'instagram']}
        className="lg:hidden gap-1"
        iconClassName="text-xl"
      />
    </footer>
  );
}
