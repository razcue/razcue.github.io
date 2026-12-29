interface MonitorDiagramProps {
  locale?: 'en' | 'es';
}

const text = {
  en: {
    main: {
      name: 'Main monitor',
      where: 'Cloudflare',
      when: 'Every 5 minutes',
    },
    backup: {
      name: 'Backup monitor',
      where: 'GitHub + cron-job',
      when: 'Every 30 minutes',
    },
    watch: 'Watch each other',
    email: 'Email',
    alerts: 'Either one can send the alert',
    caption:
      'Both monitors check every project, and each one checks that the other is running.',
  },
  es: {
    main: {
      name: 'Monitor principal',
      where: 'Cloudflare',
      when: 'Cada 5 minutos',
    },
    backup: {
      name: 'Monitor de respaldo',
      where: 'GitHub + cron-job',
      when: 'Cada 30 minutos',
    },
    watch: 'Se vigilan entre sí',
    email: 'Correo',
    alerts: 'Cualquiera de los dos puede enviar la alerta',
    caption:
      'Los dos monitores revisan todos los proyectos, y cada uno comprueba que el otro siga en marcha.',
  },
};

export default function MonitorDiagram({ locale = 'en' }: MonitorDiagramProps) {
  const t = text[locale];
  const monitor = ({ name, where, when }: (typeof t)['main']) => (
    <div className="flex-1 p-4 rounded-lg border-2 border-accent bg-bg text-center">
      <div className="font-bold text-text">{name}</div>
      <div className="text-sm text-text-secondary">{where}</div>
      <div className="text-sm text-text-secondary">{when}</div>
    </div>
  );

  return (
    <figure className="not-prose my-8 p-4 sm:p-6 bg-surface rounded-lg">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        {monitor(t.main)}
        <div className="flex sm:flex-col items-center justify-center gap-2 text-accent text-sm font-medium">
          <i
            className="i-tabler-arrows-left-right w-6 h-6 rotate-90 sm:rotate-0"
            aria-hidden="true"
          />
          <span>{t.watch}</span>
        </div>
        {monitor(t.backup)}
      </div>
      <div className="mt-4 flex flex-col items-center gap-2 text-sm text-text-secondary">
        <i className="i-tabler-arrow-down w-5 h-5" aria-hidden="true" />
        <span className="text-center">{t.alerts}</span>
        <div className="flex gap-3">
          <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-accent/10 text-text">
            <i className="i-tabler-mail w-4 h-4" aria-hidden="true" />
            {t.email}
          </span>
          <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-accent/10 text-text">
            <i className="i-tabler-brand-telegram w-4 h-4" aria-hidden="true" />
            Telegram
          </span>
        </div>
      </div>
      <figcaption className="mt-4 text-center text-sm text-text-secondary">
        {t.caption}
      </figcaption>
    </figure>
  );
}
