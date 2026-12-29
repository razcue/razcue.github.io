import type { Messages } from '../utils/i18n';
import { SOCIAL_URLS, type SocialNetwork } from '../data/social';

const ICONS: Record<SocialNetwork, string> = {
  github: 'i-tabler-brand-github?mask',
  devto: 'i-brand-devto?mask',
  bluesky: 'i-tabler-brand-bluesky?mask',
  instagram: 'i-tabler-brand-instagram?mask',
};

interface SocialLinksProps {
  t: Messages<'a11y'>;
  networks: SocialNetwork[];
  className?: string;
  iconClassName?: string;
}

export default function SocialLinks({
  t,
  networks,
  className = '',
  iconClassName = '',
}: SocialLinksProps) {
  return (
    <ul className={`flex items-center ${className}`}>
      {networks.map((network) => (
        <li key={network} className="flex">
          <a
            href={SOCIAL_URLS[network]}
            target="_blank"
            rel="me noopener noreferrer"
            aria-label={t.a11y[network]}
            className="group flex p-1"
          >
            <span
              className={`${ICONS[network]} ${iconClassName} bg-text-secondary group-hover:bg-accent transition-colors`}
            />
          </a>
        </li>
      ))}
    </ul>
  );
}
