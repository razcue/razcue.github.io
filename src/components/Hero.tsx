import {
  useState,
  useEffect,
  useRef,
  type MouseEvent as TargetedMouseEvent,
} from 'preact/compat';
import type { Messages } from '../utils/i18n';
import ProfileHeader from './ProfileHeader';

interface HeroProps {
  t: Messages<'a11y' | 'hero'>;
}

export default function Hero({ t }: HeroProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const leaveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Handle hover with delay on desktop
  useEffect(() => {
    if (window.innerWidth < 1024) return;

    if (isHovering) {
      if (leaveTimeoutRef.current) {
        clearTimeout(leaveTimeoutRef.current);
      }
      setIsOpen(true);
    } else {
      // Add delay before closing to allow moving to dropdown
      leaveTimeoutRef.current = setTimeout(() => {
        setIsOpen(false);
      }, 150);
    }

    return () => {
      if (leaveTimeoutRef.current) {
        clearTimeout(leaveTimeoutRef.current);
      }
    };
  }, [isHovering]);

  const handleToggleClick = (e: TargetedMouseEvent<HTMLElement>) => {
    e.preventDefault();
    e.stopPropagation();
    // On desktop hover has already opened the menu: a click must not close it
    setIsOpen(window.innerWidth >= 1024 ? true : !isOpen);
  };

  return (
    <div className="space-y-12">
      {/* Greeting and Name with Social Links */}
      <ProfileHeader t={t} />

      {/* Download Resume Dropdown */}
      <div
        className="relative inline-block"
        ref={containerRef}
        onMouseEnter={() => window.innerWidth >= 1024 && setIsHovering(true)}
        onMouseLeave={() => window.innerWidth >= 1024 && setIsHovering(false)}
        onKeyDown={(e) => e.key === 'Escape' && setIsOpen(false)}
      >
        {/* The menu toggle and the download link, side by side in one frame */}
        <div className="relative px-4 py-3 text-accent font-medium overflow-hidden group w-50 flex items-center justify-center gap-2">
          {/* Toggle Button - Rotated Square */}
          <button
            type="button"
            onClick={handleToggleClick}
            // 24px hit area (WCAG 2.5.8); the negative margin keeps the layout
            className="relative z-10 flex items-center justify-center p-1.5 -m-0.5 -translate-y-px cursor-pointer"
            aria-label={t.a11y.downloadOptions}
            aria-expanded={isOpen}
          >
            <div
              // Shrinks with `scale`, not width/height: size transitions
              // re-run layout every frame and delayed clicks by >1s (INP)
              className={`w-3 h-3 border-2 rotate-45 transition-transform duration-500 ${
                isOpen
                  ? 'scale-[0.67] border-accent bg-accent'
                  : 'group-hover:opacity-100 border-text-secondary/50'
              }`}
              style={{
                transitionProperty: 'scale, background-color, border-color',
              }}
            />
          </button>
          {/* ::after makes the whole frame clickable */}
          <a
            href="/Rayko_Azcue_Resume.pdf"
            download="Rayko_Azcue_Resume.pdf"
            className="uppercase after:content-[''] after:absolute after:inset-0"
          >
            {t.hero.downloadResume}
          </a>

          {/* Animated borders: full-size lines scaled down to short corner
              ticks, so the hover animation runs on the compositor */}
          <span className="absolute top-0 right-0 w-full h-px bg-accent origin-right scale-x-[0.04] group-hover:scale-x-100 transition-transform duration-500 ease-out"></span>
          <span className="absolute top-0 right-0 w-px h-full bg-accent origin-top scale-y-[0.17] group-hover:scale-y-100 transition-transform duration-500 ease-out delay-100"></span>
          <span className="absolute bottom-0 left-0 w-full h-px bg-accent origin-left scale-x-[0.04] group-hover:scale-x-100 transition-transform duration-500 ease-out delay-100"></span>
          <span className="absolute bottom-0 left-0 w-px h-full bg-accent origin-bottom scale-y-[0.17] group-hover:scale-y-100 transition-transform duration-500 ease-out delay-200"></span>
        </div>

        {/* Dropdown Menu - matches anchor width (w-44) */}
        {isOpen && (
          <div className="absolute left-0 mt-1 w-50 bg-surface rounded-lg shadow-xl z-50 animate-fade-in">
            <a
              href="/Rayko_Azcue_Resume.pdf"
              download="Rayko_Azcue_Resume.pdf"
              className="flex items-center px-4 py-3 text-sm text-text-secondary hover:text-accent hover:bg-accent/10 transition-colors rounded-t-lg group"
              onClick={() => setIsOpen(false)}
            >
              <span className="h-2 w-2 -translate-y-px border border-text-secondary/50 group-hover:bg-accent rotate-45 group-hover:rotate-65 mr-2 transition-all duration-500"></span>
              <span>{t.hero.onePageResume}</span>
            </a>
            <a
              href="/Rayko_Azcue_CV.pdf"
              download="Rayko_Azcue_CV.pdf"
              className="flex items-center px-4 py-3 text-sm text-text-secondary hover:text-accent hover:bg-accent/10 transition-colors rounded-t-lg group"
              onClick={() => setIsOpen(false)}
            >
              <span className="h-2 w-2 -translate-y-px border border-text-secondary/50 group-hover:bg-accent rotate-45 group-hover:rotate-65 mr-2 transition-all duration-500"></span>
              {t.hero.fullResumeCV}
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
