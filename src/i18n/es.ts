export default {
  // Navigation
  nav: {
    main: 'Navegación principal',
    home: 'Inicio',
    about: 'Sobre Mí',
    projects: 'Proyectos',
    openTo: 'Abierto A',
    experience: 'Experiencia',
    contact: 'Contacto',
    blog: 'Blog',
  },

  // Estado laboral / disponibilidad
  openTo: {
    title: 'Actualmente empleado, abierto a reubicación y nuevas oportunidades',
    intro:
      'He trabajado en comercio electrónico, servicios de emergencia, logística, turismo, gestión empresarial y más. Primero entiendo el problema de tus clientes o de tu equipo y luego creo el software que lo resuelve. ¿Tienes uno en mente? ¡Hablemos!',
    rolesTitle: 'Roles Buscados',
    roles: [
      'Ingeniero Full Stack',
      'Product Engineer',
      'Ingeniero Frontend Senior',
    ],
    tools:
      'Uso a diario: Claude Code, desarrollo guiado por especificaciones y tests automatizados.',
    preferredRole: 'Preferido',
    availabilityTitle: 'Disponibilidad y Ubicación',
    availability: [
      'Reubicación con mi familia: se requiere patrocinio de visa para la familia, preferiblemente con paquete de reubicación. Presencial, híbrido o remoto en el país',
      'Destinos preferidos: España, Portugal, América Latina, Australia y otros países del Mediterráneo',
      'Remoto global en inglés o español, con horario compatible con la zona horaria de Cuba',
      'Disponible para empezar tras un preaviso de dos semanas',
    ],
    ctaTalk: 'Hablemos',
  },
  // Blog
  blog: {
    title: 'Blog',
    subtitle: 'Reflexiones sobre desarrollo web y más',
    featured: 'Destacado',
    allPosts: 'Todos los Artículos',
    noPostsYet: '¡No hay artículos todavía. Vuelve pronto!',
    readArticle: 'Leer Artículo',
    minRead: 'min de lectura',
    shareArticle: 'Compartir este artículo',
    shareOn: 'Compartir en',
    copyLink: 'Copiar enlace',
    linkCopied: 'Enlace copiado',
    comments: 'Comentarios',
    contents: 'En esta página',
    keepReading: 'Sigue leyendo',
    updated: 'Actualizado',
    readMore: 'Leer más',
    liveDemo: 'Demo en vivo',
    viewCode: 'Ver código',
    filterByTag: 'Filtrar por etiqueta',
    sortBy: 'Ordenar por:',
    sortDate: 'Fecha',
    sortReadingTime: 'Tiempo de lectura',
    sortAscending: 'ascendente',
    sortDescending: 'descendente',
    resultsAll: '{count} artículos',
    resultsTag: '{count} artículos con la etiqueta #{tag}',
    resultsOne: '1 artículo',
    resultsOneTag: '1 artículo con la etiqueta #{tag}',
  },

  // Hero Section
  hero: {
    greeting: 'Hola, soy',
    name: 'Rayko Azcue',
    title: 'Ingeniero de Software',
    subtitle: 'Ingeniero de Software',
    description:
      'Creo software confiable al que puedes encomendar tu dinero, diseñado para impulsar conversiones y alcanzar tus objetivos comerciales específicos.',
    downloadResume: 'Currículum',
    downloadResumeTitle:
      'Descarga mi currículum, tienes dos opciones para elegir',
    onePageResume: 'CV de Una Página',
    fullResumeCV: 'CV Completo',
  },

  // About Section
  about: {
    title: 'Sobre Mí',
    beforeDescription: 'Con más de',
    yearsOfExperience: 'años de experiencia',
    description: [
      ', me especializo en dar vida a las ideas a través de aplicaciones de alto rendimiento que generan resultados comerciales reales. Con un enfoque principal en desarrollo frontend y amplia experiencia en backend, creo soluciones personalizadas diseñadas para impulsar conversiones y alcanzar tus objetivos comerciales específicos.',
      'Cada negocio es único, y también lo son mis soluciones. Entrego experiencias digitales personalizadas utilizando tecnologías modernas, con un fuerte énfasis en Core Web Vitals y métricas de negocio, traduciendo tus objetivos en resultados medibles.',
    ],
    githubStreak: 'Racha de GitHub',
  },

  // Experience Section
  experience: {
    title: 'Experiencia Seleccionada',
    present: 'Presente',
    highlights: [
      'Construí en solitario un ERP para toda la empresa (Nuxt + Supabase) en una distribuidora de bebidas de tres provincias, ahorrando un estimado de 30+ horas semanales de trabajo manual y reduciendo ~70% las discrepancias de inventario. @El Asadito SRL',
      'Tráfico orgánico incrementado en 38% gracias a arreglos implementados de SEO y mejoras a Core Web Vitals (LCP 3.2s → 1.4s, CLS 0.15 → 0.08). @Delfín Motor Labs SL',
      'Implementé interfaces responsive y pixel-perfect para un CMS interno y app de monetización, cerrando 120+ tareas en Jira, mientras convertía diseños en Figma a características listas para producción. @Blue Creator Agency | Kimia Group',
      'Impulsé +15% en conversiones migrando 40+ componentes de Vuetify a Tailwind, reduciendo el bundle un 19% y mejorando LCP de 9.1s a 6.6s. @Blue Creator Agency | Kimia Group',
      'Formé 3 desarrolladores junior, elevando la tasa de aprobación de code review de 40% a 85% mediante estándares. @BSE America',
      'Mejoré las capacidades de geolocalización para los módulos de Fire & EMS, creé escáner de códigos procesando 5,000+ escaneos diarios con >99% precisión. @First Due',
    ],
    items: [
      {
        company: 'El Asadito SRL',
        location: 'Remoto, La Habana, Cuba',
        period: 'Jun/2026 - Presente',
        role: 'Software Engineer',
        industry: 'Distribución de Bebidas, ERP',
        technologies: [
          'Nuxt',
          'Vue 3',
          'Supabase',
          'shadcn-vue',
          'Tailwind',
          'TypeScript',
        ],
        bullets: [
          'Diseño y desarrollo, como único ingeniero, de un ERP para toda la empresa (Nuxt + Supabase) en una distribuidora mayorista de bebidas que opera en tres provincias; los módulos de inventario, ventas/distribución, logística, comercial, facturación, conciliación con proveedores y finanzas están en uso diario por 6–20 usuarios.',
          'Reemplacé procesos manuales ahorrando un estimado de más de 30 horas de trabajo por semana, reduje ~70% las discrepancias de inventario y llevé las discrepancias de caja casi a cero.',
        ],
      },
      {
        company: 'Delfín Motor Labs SL',
        location: 'Remoto, Madrid, España',
        period: 'Ene/2026 - Abr/2026',
        role: 'Senior Front End Developer',
        industry: 'E-commerce, SaaS',
        technologies: [
          'Nuxt',
          'Vue 3',
          'Vuetify',
          'Tailwind',
          'TypeScript',
          'Laravel',
        ],
        bullets: [
          'Implementé estrategia SEO completa incluyendo meta tags, generación dinámica de sitemap en build, Schema markup y URLs canónicas; mejoré Core Web Vitals (LCP: 3.2s → 1.4s, CLS: 0.15 → 0.08) e incrementé tráfico orgánico 38%.',
          'Aproveché estrategias de renderizado Nuxt (SSR, SSG, SWR, ISR) con Cloudflare Page Rules, CDN y caching; reduje TTFB 52% (450ms → 220ms) y tiempos de respuesta generales 48%.',
        ],
      },
      {
        company: 'Blue Creator Agency | Kimia Group',
        location: 'Remoto, Madrid, España',
        period: 'Ene/2025 - Nov/2025',
        role: 'Senior Front End Developer',
        industry: 'Monetización & adTech',
        technologies: [
          'Nuxt',
          'Vue 3',
          'Vuetify',
          'Tailwind',
          'JavaScript',
          'TypeScript',
        ],
        bullets: [
          'Implementé características front‑end para un CMS interno y una app de monetización; resolví más de 120 incidencias en Jira y transformé los diseños de Figma en interfaces responsivas y fieles al diseño.',
          'Migré más de 40 componentes Vue de Vuetify a Tailwind y lideré optimizaciones de rendimiento que redujeron el bundle en un 19% y mejoraron el LCP de 9.1s a 6.6s.',
        ],
      },
      {
        company: 'BSE America',
        location: 'Remoto, Panamá, Panamá',
        period: 'Ene/2024 - Nov/2024',
        role: 'Lead Developer',
        industry: 'E-commerce, Gestión de Activos',
        technologies: [
          'Laravel 11',
          'Vue 3',
          'TypeScript',
          'Vuetify',
          'Swagger',
          'JavaScript',
          'PHP',
        ],
        bullets: [
          'Diseñé y desarrollé un CRM de extremo a extremo con integración a WooCommerce, incluida facturación automatizada y seguimiento fiscal adapatadas al sistema electrónico de Panamá.',
          'Establecí flujos de integración y despliegue continuo, almacenamiento seguro en AWS S3, reduciendo el tiempo de despliegue de ~20min a ~4min; además formé a 3 desarrolladores, elevando la tasa de aprobación de revisiones de código de 40% a 85%.',
        ],
      },
      {
        company: 'EncodeBiz',
        location: 'Remoto, Madrid, España',
        period: 'Nov/2023 - Ene/2024',
        role: 'Front End Developer',
        industry: 'Sports Tech',
        technologies: ['React', 'PrimeReact', 'JavaScript', 'TypeScript'],
        bullets: [
          'Implementé varios módulos de front‑end para un sistema de gestión de torneos de pádel, transformando de Figma en interfaces responsivas basadas en componentes de React y aumentando la completitud de procesos administrativos en ~20%.',
          'Integré la interfaz con una API en Node.js/Express y optimicé flujos locales con ngrok, reduciendo incidencias y tickets de soporte en ~30% y acortando los ciclos de retroalimentación entre equipos.',
        ],
      },
      {
        company: 'First Due @Inc5000',
        location: 'Remoto, Nueva York, EE. UU.',
        period: 'Mar/2021 - Nov/2023',
        role: 'Full Stack Developer',
        industry: 'Fire & EMS, Gestión de Activos',
        technologies: [
          'Vue 2',
          'Yii 2',
          'Google Maps API',
          'ArcGIS',
          'PostgreSQL',
          'JavaScript',
          'PHP',
        ],
        bullets: [
          'Implementé características multi‑tenant en módulos SaaS para prevención de incendios, EMS y gestión de activos, dando servicio a más de 40 departamentos de bomberos.',
          'Mejoré funcionalidades de geolocalización e implementé un escáner de códigos/QR que procesaba más de 5,000 escaneos diarios con >99% de precisión, mejorando la trazabilidad operativa.',
        ],
      },
      {
        company: 'Tecnomática',
        location: 'Presencial, La Habana, Cuba',
        period: 'Dic/2020 - Mar/2021',
        role: 'Front End Developer',
        industry: 'Logística',
        technologies: [
          'Angular 11',
          'NgZorro',
          'JavaScript',
          'TypeScript',
          'PostgreSQL',
          'MySQL',
        ],
        bullets: [
          'Implementé módulos de interfaz de usuario en Angular 11 (NgZorro) para un sistema de logística de combustible (distribución, gestión de estaciones, almacenamiento y cisternas), y guié a un desarrollador junior que entregó funcionalidades en producción en pocas semanas.',
          'Optimicé consultas clave de logística en ~25–30% mediante migraciones y ajustes de base de datos PostgreSQL/MySQL, aumentando el rendimiento y la fiabilidad de los informes.',
        ],
      },
      {
        company: 'Grupo de Electrónica para el Turismo',
        location: 'Presencial, La Habana, Cuba',
        period: 'Mar/2019 - Nov/2020',
        role: 'Junior Full Stack Developer',
        industry: 'Sector Público & Logística',
        technologies: [
          'Laravel 6',
          'Vue 2',
          'Vuetify',
          'Elasticsearch',
          'Express.js',
          'PostgreSQL',
          'JavaScript',
          'PHP',
        ],
        bullets: [
          'Lideré el desarrollo de un sistema multi‑tenant de gestión documental (Laravel/Vue 2) para el sector turístico y un ministerio (on-premise) con almacenamiento seguro y búsqueda mejorada basada en Elasticsearch, reduciendo tiempos de búsqueda típicos a <1s.',
          'Co‑desarrollé una plataforma de reservas hoteleras (Express.js/PostgreSQL), mejorando la finalización de reservas en ~15% y habilitando precios dinámicos con notificaciones automatizadas.',
        ],
      },
      {
        company: 'Banco Central de Cuba (BCC)',
        location: 'Presencial, La Habana, Cuba',
        period: 'Sep/2018 - Feb/2019',
        role: 'Junior Full Stack Developer',
        industry: 'Banca, Gestión de Activos',
        technologies: [
          '.NET Framework',
          'C#',
          'Entity Framework',
          'SQL Server',
          'Bootstrap',
        ],
        bullets: [
          'Implementé seguimiento de activos, actualizaciones de inventario y reportes de cumplimiento en .NET/C#/SQL Server, reduciendo el trabajo manual en ~20–30%.',
          'Colaboré con distintos departamentos y equipos de cumplimiento normativo para alinear el sistema con regulaciones, reduciendo el trabajo derivado de las auditorías.',
        ],
      },
    ],
  },

  // Projects Section
  projects: {
    title: 'Proyectos',
    intro:
      'Mi granito de arena para la comunidad de desarrollo, y un juego. Pruébalos y cuéntame qué te parecen.',
    sourceCode: 'Código',
    screenshotAlt: 'Captura de pantalla de {title}',
    newTab: '(se abre en una pestaña nueva)',
    status: {
      deployed: 'Desplegado',
      alpha: 'Alfa',
      'in-progress': 'En Progreso',
      deprecated: 'Descontinuado',
      idea: 'Idea',
    },
    items: [
      {
        title: 'agent-kit',
        shortDescription:
          'Prepara un proyecto para Claude Code: reglas con hooks, contexto pequeño y specs conectadas a tests.',
        description:
          'Un kit de código abierto que prepara un proyecto para Claude Code. Respondes unas preguntas y obtienes reglas aplicadas con hooks, un contexto de sesión pequeño, trabajo que se retoma donde quedó y especificaciones conectadas a los tests.',
        technologies: ['TypeScript', 'Node.js', 'Nuxt', 'Claude Code', 'MCP'],
        githubUrl: 'https://github.com/razcue/agent-kit',
        liveUrl: 'https://razcue.github.io/agent-kit/',
        liveLabel: 'Docs',
        license: 'MIT',
        status: 'deployed',
        featured: true,
        screenshots: '/projects/agent-kit',
      },
      {
        title: 'Blue CSS',
        shortDescription:
          'CSS sin clases: escribe buen HTML e incluye solo los estilos que usas.',
        description:
          'Un framework CSS de código abierto y sin clases. Da estilo a HTML semántico y accesible, convive con Tailwind y shadcn, y solo incluye los estilos que tus páginas usan.',
        technologies: ['CSS', 'JavaScript', 'Vite', 'Nuxt', 'reka-ui'],
        githubUrl: 'https://github.com/razcue/blue-css',
        liveUrl: 'https://razcue.github.io/blue-css/',
        liveLabel: 'Docs',
        license: 'MIT',
        status: 'deployed',
        featured: true,
        screenshots: '/projects/blue-css',
      },
      {
        title: 'T3Super',
        shortDescription:
          'Tres en raya 1 contra 1 con reglas al azar, equipo y habilidades.',
        description:
          'El tres en raya, a otro nivel: un juego 1 contra 1 en el navegador donde cada tablero sortea reglas al azar, los jugadores llevan equipo con habilidades y ganar un tablero significa golpear al rival hasta dejarlo sin vida. Juega en línea, contra un bot o en la misma pantalla.',
        technologies: ['Nuxt', 'Vue', 'TypeScript', 'Supabase', 'Cloudflare'],
        liveUrl: 'https://t3super.razcue-dev.workers.dev/',
        liveLabel: 'Jugar a T3Super',
        license: 'Privado',
        status: 'alpha',
        featured: true,
        screenshots: '/projects/t3super',
      },
      {
        title: 'Sitio Web de Mi Boda',
        description:
          'Un sitio web simple y elegante para mostrar la celebración de mi boda. Incluye galería de fotos y detalles del evento, con una hermosa experiencia interactiva.',
        technologies: ['Astro', 'React', 'TypeScript', 'UnoCSS', 'Three.js'],
        githubUrl: 'https://github.com/razcue/my-weeding',
        liveUrl: 'https://anais-rayko-weeding.vercel.app/',
        license: 'MIT',
        status: 'deployed',
        pictureDesktopUrl: '/my-weeding-desktop.webp',
        pictureMobileUrl: '/my-weeding-mobile.webp',
      },
      {
        title: 'Aqua Bar & Grill',
        description:
          'Un sitio web de restaurante personalizado con panel de administración para facilitar la gestión de contenido, impulsado por Sanity CMS. Construido con arquitectura de alto rendimiento basada en Astro, componentes en React, estilos con UnoCSS e integración de Google Analytics 4 para análisis completos.',
        technologies: [
          'Astro',
          'Sanity',
          'React',
          'TypeScript',
          'UnoCSS',
          'GA4',
        ],
        license: 'Privado',
        status: 'in-progress',
      },
      {
        title: 'EasyFolio Hub',
        description:
          'Una plataforma sobre infraestructura de costo cero que permite a cualquiera crear impresionantes sitios web de portafolio o CV sin conocimientos técnicos. Construida como una solución disponible y orientada a la comunidad, utilizando GitHub como capa de datos y Vercel para alojamiento. Cuenta con un diseño responsive mobile-first impulsado por Nuxt, Vue y UnoCSS.',
        technologies: ['Nuxt', 'Vue', 'TypeScript', 'UnoCSS', 'GitHub API'],
        githubUrl: 'https://github.com/razcue/easyfolio-hub',
        liveUrl: 'https://easyfolio-hub.vercel.app/',
        license: 'Código disponible',
        status: 'deprecated',
        pictureDesktopUrl: '/easyfolio-hub-desktop.webp',
        pictureMobileUrl: '/easyfolio-hub-mobile.webp',
      },
      {
        title: 'EasyFolio Template',
        description:
          'Una plantilla pública y flexible para crear sitios web profesionales de portafolio y CV. Incluye temas personalizables con soporte para modo claro/oscuro, gestión de contenido basada en JSON y configuración lista para desplegar en GitHub Pages o Vercel. Construida con Nuxt, Vue y UnoCSS para una experiencia completamente responsive.',
        technologies: ['Nuxt', 'Vue', 'TypeScript', 'UnoCSS'],
        githubUrl: 'https://github.com/razcue/easyfolio-template',
        license: 'CC BY-NC 4.0',
        status: 'deprecated',
      },
      {
        title: 'In-Tool Companions',
        description:
          'Un SaaS de widgets y extensiones embebibles impulsados por IA que presentan compañeros interactivos con capacidades de chat y aplicaciones integradas. Diseñado para editores de código, navegadores y otras herramientas; proporcionando una plataforma unificada para crear, gestionar y desplegar compañeros inteligentes en diferentes entornos.',
        technologies: ['Nuxt', 'TypeScript', 'AI/ML', 'WebSocket', 'APIs'],
        license: 'Privado',
        status: 'idea',
      },
    ],
  },

  // Contact Section
  contact: {
    title: 'Ponte en Contacto',
    description:
      'Siempre estoy interesado en nuevas oportunidades y colaboraciones.',
    name: 'Nombre',
    email: 'Correo Electrónico',
    subject: 'Asunto',
    message: 'Mensaje',
    send: 'Enviar Mensaje',
    sending: 'Enviando...',
    success:
      '¡Mensaje enviado! Te responderé pronto al correo que proporcionaste.',
    successDetails: 'Revisa tu bandeja de entrada para una confirmación.',
    error: 'Error al enviar el mensaje. Por favor, inténtalo de nuevo.',
    placeholders: {
      name: 'Juan Pérez',
      email: 'juan@ejemplo.com',
      subject: 'Consulta de proyecto',
      message: 'Cuéntame sobre tu proyecto...',
    },
  },

  // Chat Widget
  chat: {
    title: 'Asistente de IA',
    subtitle: 'Pregúntame sobre Rayko',
    placeholder: 'Haz una pregunta...',
    chatNow: 'Chatear ahora',
    maybeLater: 'Quizás después',
    closeChat: 'Cerrar chat',
    toastMessage:
      '¡Hola! Puedo responder preguntas sobre la experiencia, habilidades y disponibilidad de Rayko.',
    welcomeMessage:
      '¡Hola! Soy el asistente de IA de Rayko. ¡No dudes en preguntarme sobre su experiencia, habilidades o disponibilidad!',
    errorMessage: 'Lo siento, algo salió mal. Inténtalo de nuevo.',
    rateLimitedMessage:
      'Has enviado muchos mensajes en poco tiempo. Espera unos minutos e inténtalo de nuevo, o usa el formulario de contacto.',
    typing: 'El asistente está escribiendo…',
    starters: [
      '¿Qué tipo de proyectos hace Rayko?',
      '¿Qué resultados ha conseguido Rayko?',
      '¿Cómo puedo contactar con Rayko o seguir su trabajo?',
    ],
    handoff: 'Enviar esta conversación a Rayko',
    handoffSubject: 'Desde el chat de tu portafolio',
    handoffIntro:
      'Hola, Rayko. Quiero dar seguimiento a esta conversación con tu asistente:',
    handoffVisitor: 'Yo',
  },

  // Etiquetas para lectores de pantalla (controles sin texto visible)
  a11y: {
    skipToContent: 'Saltar al contenido principal',
    goBack: 'Volver',
    github: 'Perfil de GitHub (se abre en una pestaña nueva)',
    devto: 'Perfil de dev.to (se abre en una pestaña nueva)',
    bluesky: 'Perfil de Bluesky (se abre en una pestaña nueva)',
    instagram: 'Perfil de Instagram (se abre en una pestaña nueva)',
    openChat: 'Chatear con el asistente de IA de Rayko',
    downloadResume: 'Descargar currículum',
    dismiss: 'Cerrar',
    switchToLight: 'Cambiar a modo claro',
    switchToDark: 'Cambiar a modo oscuro',
    toggleTheme: 'Cambiar el tema de color',
    chatInput: 'Tu mensaje',
    sendMessage: 'Enviar mensaje',
    switchLanguage: 'EN, leer esta página en inglés',
    downloadOptions: 'Opciones para descargar el currículum',
  },

  // Footer
  footer: {
    copyright: '© {year} Rayko Azcue Pérez',
  },

  // SEO Meta
  seo: {
    title: 'Rayko Azcue Pérez - Ingeniero de Software',
    description:
      'Ingeniero de software con más de 8 años. Creo software confiable para impulsar conversiones y alcanzar tus objetivos comerciales. Abierto a clientes y a remoto.',
    ogImageAlt: 'Rayko Azcue - Ingeniero de Software',
    siteName: 'Rayko Azcue Portfolio',
    jobTitle: 'Ingeniero de Software',
  },
};
