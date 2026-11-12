import { useState, useEffect, useRef } from 'preact/compat';
import { useToastStore } from '../stores/toast';
import type { Messages } from '../utils/i18n';

interface DownloadWithToastProps {
  t: Messages<'a11y' | 'hero'>;
}

export default function DownloadWithToast({ t }: DownloadWithToastProps) {
  const { activeToast, dismissToast, showDownloadToast } = useToastStore();
  const isOpen = activeToast === 'download';
  const [mounted, setMounted] = useState(false);
  const toastRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (toastRef.current && !toastRef.current.contains(e.target as Node)) {
        dismissToast();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, dismissToast]);

  if (!mounted) return null;

  const handleDismiss = () => {
    dismissToast();
  };

  const handleDownload = () => {
    dismissToast();
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => showDownloadToast()}
        className="text-text-secondary hover:text-accent transition-colors block cursor-pointer"
        aria-label={t.a11y.downloadResume}
        aria-expanded={isOpen}
      >
        <i className="i-tabler-file-download w-6 h-6" aria-hidden="true" />
      </button>

      {isOpen && (
        <div
          ref={toastRef}
          className="absolute right-full mr-3 top-1/2 -translate-y-1/2 z-50 animate-fade-in"
        >
          <div className="relative bg-surface border border-surface p-4 rounded-xl shadow-xl w-60 max-w-74dvw">
            <div
              className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-px bg-accent"
              style={{
                width: '10px',
                height: '10px',
                borderTop: '1px solid rgba(255,255,255,0.1)',
                borderRight: '1px solid rgba(255,255,255,0.1)',
                transform: 'translateX(50%) rotate(45deg)',
                boxShadow: '2px 2px 4px rgba(0,0,0,0.3)',
              }}
            />
            <div className="flex items-start gap-3">
              <div className="flex-1 flex flex-col gap-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center flex-shrink-0">
                    <i className="i-tabler-file-download text-accent text-sm" />
                  </div>
                  <p className="text-text text-sm">
                    {t.hero.downloadResumeTitle}
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <a
                    href="/Rayko_Azcue_Resume.pdf"
                    download="Rayko_Azcue_Resume.pdf"
                    onClick={handleDownload}
                    className="px-3 py-1.5 bg-accent text-surface text-xs font-medium rounded-lg hover:bg-accent/90 transition-colors"
                  >
                    {t.hero.onePageResume}
                  </a>
                  <a
                    href="/Rayko_Azcue_CV.pdf"
                    download="Rayko_Azcue_CV.pdf"
                    onClick={handleDownload}
                    className="px-3 py-1.5 bg-accent/10 text-accent text-xs font-medium rounded-lg hover:bg-accent/20 transition-colors"
                  >
                    {t.hero.fullResumeCV}
                  </a>
                </div>
              </div>
              <button
                type="button"
                onClick={handleDismiss}
                className="text-text-secondary hover:text-text transition-colors cursor-pointer"
                aria-label={t.a11y.dismiss}
              >
                <i className="i-tabler-x text-lg" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
