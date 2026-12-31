export default {
  // Navigation
  nav: {
    main: 'Main navigation',
    home: 'Home',
    about: 'About',
    projects: 'Projects',
    openTo: 'Open To',
    experience: 'Experience',
    contact: 'Contact',
    blog: 'Blog',
  },

  // Blog
  blog: {
    title: 'Blog',
    subtitle: 'Thoughts on web development and more',
    featured: 'Featured',
    allPosts: 'All Posts',
    noPostsYet: 'No posts yet. Check back soon!',
    readArticle: 'Read Article',
    minRead: 'min read',
    shareArticle: 'Share this article',
    shareOn: 'Share on',
    copyLink: 'Copy link',
    linkCopied: 'Link copied',
    comments: 'Comments',
    contents: 'On this page',
    keepReading: 'Keep reading',
    updated: 'Updated',
    readMore: 'Read more',
    liveDemo: 'Live Demo',
    viewCode: 'View Code',
    filterByTag: 'Filter by tag',
    sortBy: 'Sort by:',
    sortDate: 'Date',
    sortReadingTime: 'Reading time',
    sortAscending: 'ascending',
    sortDescending: 'descending',
    resultsAll: '{count} posts',
    resultsTag: '{count} posts tagged #{tag}',
    resultsOne: '1 post',
    resultsOneTag: '1 post tagged #{tag}',
  },

  // Hero Section
  hero: {
    greeting: "Hi, I'm",
    name: 'Rayko Azcue',
    title: 'Software Engineer',
    subtitle: 'Software Engineer',
    description:
      'I build reliable software you can trust with your money, designed to boost conversions and meet your specific business objectives.',
    downloadResume: 'Resume',
    downloadResumeTitle:
      'Download my resume, you have two options to choose from',
    onePageResume: 'One Page Resume',
    fullResumeCV: 'Full Resume',
  },

  // About Section
  about: {
    title: 'About Me',
    beforeDescription: 'With more than',
    yearsOfExperience: 'years of experience',
    description: [
      ', I specialize in bringing ideas to life through high-performance applications that drive real business results. With a primary focus on front end development and extensive backend experience, I create tailored solutions designed to boost conversions and meet your specific business objectives.',
      'Every business is unique, and so are my solutions. I deliver personalized digital experiences using modern technologies, with a strong emphasis on business metrics, translating your goals into measurable outcomes.',
    ],
    githubStreak: 'GitHub Streak',
  },

  // Experience Section
  experience: {
    title: 'Selected Experience',
    present: 'Present',
    highlights: [
      'Built a company-wide ERP alone (Nuxt + Supabase) for a 3-province beverage distributor, saving an estimated 30+ hours/week of manual work and cutting stock discrepancies by ~70%. @El Asadito SRL',
      'Increased organic traffic by 38% via polished SEO strategy and improved Core Web Vitals (LCP 3.2s → 1.4s, CLS 0.15 → 0.08). @Delfín Motor Labs SL',
      'Shipped pixel-perfect, responsive UIs across internal CMS and consumer-facing monetization app, closing 120+ Jira tasks by translating Figma designs into production-ready front-end features. @Blue Creator Agency | Kimia Group',
      'Drove 15% conversion lift by migrating 40+ Vue components from Vuetify to Tailwind, cutting bundle size 19% and improving LCP from 9.1s to 6.6s. @Blue Creator Agency | Kimia Group',
      'Mentored 3 junior developers, improving code review approval rate from 40% to 85% through code standards. @BSE America',
      'Enhanced geolocation capabilities for Fire & EMS operations, built a barcode/QR scanner processing 5,000+ daily scans with >99% accuracy. @First Due',
    ],
    items: [
      {
        company: 'El Asadito SRL',
        location: 'Remote, Havana, Cuba',
        period: 'Jun/2026 - Present',
        role: 'Software Engineer',
        industry: 'Beverage Distribution, ERP',
        technologies: [
          'Nuxt',
          'Vue 3',
          'Supabase',
          'shadcn-vue',
          'Tailwind',
          'TypeScript',
        ],
        bullets: [
          'Designing and building, as sole engineer, a company-wide ERP (Nuxt + Supabase) for a wholesale beverage distributor operating across three provinces; inventory, sales/distribution, logistics, commercial, invoicing, supplier reconciliation and finance modules are live for 6–20 daily users.',
          'Replaced manual processes saving an estimated 30+ hours of work per week, reduced stock discrepancies by ~70% and brought cash discrepancies close to zero.',
        ],
      },
      {
        company: 'Delfín Motor Labs SL',
        location: 'Remote, Madrid, Spain',
        period: 'Jan/2026 - Apr/2026',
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
          'Implemented comprehensive SEO strategy including meta tags, dynamic sitemap generation at build time, Schema markup, and canonical URLs; improved Core Web Vitals (LCP: 3.2s → 1.4s, CLS: 0.15 → 0.08) and increased organic traffic by 38%.',
          'Leveraged Nuxt rendering strategies (SSR, SSG, SWR, ISR) with Cloudflare Page Rules, CDN, and caching; reduced TTFB by 52% (450ms → 220ms) and overall response times by 48%.',
        ],
      },
      {
        company: 'Blue Creator Agency | Kimia Group',
        location: 'Remote, Madrid, Spain',
        period: 'Jan/2025 - Nov/2025',
        role: 'Senior Front End Developer',
        industry: 'Monetization & adTech',
        technologies: [
          'Nuxt',
          'Vue 3',
          'Vuetify',
          'Tailwind',
          'JavaScript',
          'TypeScript',
        ],
        bullets: [
          'Delivered front-end features for internal CMS and consumer-facing monetization app, resolving 120+ Jira tasks and translating Figma designs into pixel‑perfect, responsive UIs.',
          'Migrated 40+ Vue components from Vuetify to Tailwind and led performance optimizations that reduced bundle size by 19% and improved LCP from 9.1s to 6.6s, contributing to a 15% conversion lift.',
        ],
      },
      {
        company: 'BSE America',
        location: 'Remote, Panama, Panama',
        period: 'Jan/2024 - Nov/2024',
        role: 'Lead Developer',
        industry: 'E-commerce, Assets Management',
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
          "Architected and developed from scratch an end‑to‑end CRM with a WooCommerce store comunication, integrated an automated invoicing and tax compliance module aligned with Panama's electronic bill system.",
          'Implemented CI/CD pipelines and AWS S3 secure storage, reducing deployment time from 20min to 4min and mentoring 3 developers to improve code review approval rate from 40% to 85%.',
        ],
      },
      {
        company: 'EncodeBiz',
        location: 'Remote, Madrid, Spain',
        period: 'Nov/2023 - Jan/2024',
        role: 'Front End Developer',
        industry: 'Sports Tech',
        technologies: ['React', 'PrimeReact', 'JavaScript', 'TypeScript'],
        bullets: [
          'Spearheaded front-end development for a padel tournament system, translating Figma mockups into a pixel‑perfect, responsive React UI and increasing key admin flow completion speed by ~20%.',
          'Integrated the React UI with a Node.js/Express.js API and optimized local workflows with ngrok, cutting integration issues/support tickets by ~30% and shrinking backend feedback cycles from hours to minutes.',
        ],
      },
      {
        company: 'First Due @Inc5000',
        location: 'Remote, New York, US',
        period: 'Mar/2021 - Nov/2023',
        role: 'Full Stack Developer',
        industry: 'Fire & EMS, Assets Management',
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
          'Delivered multi-tenant SaaS features across Fire Prevention, EMS and Assets modules serving 40+ fire departments during company growth from 50–60 to 150+ people (Inc 5000 since 2022).',
          'Enhanced geolocation capabilities and implemented a barcode/QR scanner processing 5,000+ daily scans with >99% accuracy, improving operational tracking and data reliability.',
        ],
      },
      {
        company: 'Tecnomática',
        location: 'On-site, Havana, Cuba',
        period: 'Dec/2020 - Mar/2021',
        role: 'Front End Developer',
        industry: 'Logistics',
        technologies: [
          'Angular 11',
          'NgZorro',
          'JavaScript',
          'TypeScript',
          'PostgreSQL',
          'MySQL',
        ],
        bullets: [
          'Built front-end modules for a fuel logistics system (distribution, stations management, storage, cisterns) in Angular 11/NgZorro and mentored a junior developer to ship production features within a few weeks.',
          'Improved key logistics queries by an estimated 25–30% through PostgreSQL/MySQL optimization and migrations, increasing performance and reporting reliability.',
        ],
      },
      {
        company: 'Grupo de Electrónica para el Turismo',
        location: 'On-site, Havana, Cuba',
        period: 'Mar/2019 - Nov/2020',
        role: 'Junior Full Stack Developer',
        industry: 'Public Sector & Logistics',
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
          'Led a multi-tenant Laravel/Vue 2 document management system for the tourism sector and a government ministry (on-premise) with secure storage and enhanced search powered by Elasticsearch, cutting typical search times from several seconds to under one second.',
          'Co‑built a hotel reservation system in Express.js/PostgreSQL, improving booking completion by an estimated 15% and enabling dynamic pricing with automated notifications.',
        ],
      },
      {
        company: 'Banco Central de Cuba (BCC)',
        location: 'On-site, Havana, Cuba',
        period: 'Sep/2018 - Feb/2019',
        role: 'Junior Full Stack Developer',
        industry: 'Banking, Assets Management',
        technologies: [
          '.NET Framework',
          'C#',
          'Entity Framework',
          'SQL Server',
          'Bootstrap',
        ],
        bullets: [
          'Implemented asset tracking, inventory, and compliance reporting in .NET/C#/SQL Server, reducing manual reporting effort for operations by an estimated 20–30%.',
          'Worked with multiple departments and compliance teams to align the system with regulations, smoothing cross‑departmental audits and cutting rework after reviews.',
        ],
      },
    ],
  },

  // Projects Section
  projects: {
    title: 'Projects',
    intro:
      'My small way of giving back to the developer community, plus a game. Try them, and tell me what you think.',
    sourceCode: 'Source',
    screenshotAlt: 'Screenshot of {title}',
    newTab: '(opens in a new tab)',
    status: {
      deployed: 'Deployed',
      alpha: 'Alpha',
      'in-progress': 'In Progress',
      deprecated: 'Deprecated',
      idea: 'Idea',
    },
    items: [
      {
        title: 'agent-kit',
        shortDescription:
          'Sets up a project for Claude Code: rules enforced by hooks, small context, specs traced to tests.',
        description:
          'An open source kit that sets up a project for Claude Code. Answer a few questions and get rules enforced by hooks, a small session context, work that resumes where it stopped, and specs traced to tests.',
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
          'CSS without classes: write good HTML and ship only the styles you use.',
        description:
          'An open source CSS framework without classes. It styles semantic, accessible HTML, works alongside Tailwind and shadcn, and ships only the styles your pages use.',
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
          '1v1 tic-tac-toe with random board rules, gear and abilities. Play online or against a bot.',
        description:
          'Tic-tac-toe, leveled up: a 1v1 browser game where every board draws random rules, players wear gear with abilities, and winning a board means hitting your rival until their HP runs out. Play online, against a bot or on one screen.',
        technologies: ['Nuxt', 'Vue', 'TypeScript', 'Supabase', 'Cloudflare'],
        liveUrl: 'https://t3super.razcue-dev.workers.dev/',
        liveLabel: 'Play T3Super',
        license: 'Private',
        status: 'alpha',
        featured: true,
        screenshots: '/projects/t3super',
      },
      {
        title: 'My Wedding Website',
        description:
          'A simple and elegant website to showcase my wedding celebration. Features photo gallery and event details, with a beautiful interactive experience.',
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
          'A custom restaurant website featuring customized admin panel for easy content management powered by Sanity CMS. Built with high-performance Astro architecture, React components, UnoCSS styling, and Google Analytics 4 integration for comprehensive analytics.',
        technologies: [
          'Astro',
          'Sanity',
          'React',
          'TypeScript',
          'UnoCSS',
          'GA4',
        ],
        license: 'Private',
        status: 'in-progress',
      },
      {
        title: 'EasyFolio Hub',
        description:
          'A zero-cost infrastructure platform that enables anyone to create stunning portfolio or CV websites without technical knowledge. Built as a source-available, community-driven solution using GitHub as the data layer and Vercel for hosting. Features a mobile-first responsive design powered by Nuxt, Vue, and UnoCSS.',
        technologies: ['Nuxt', 'Vue', 'TypeScript', 'UnoCSS', 'GitHub API'],
        githubUrl: 'https://github.com/razcue/easyfolio-hub',
        liveUrl: 'https://easyfolio-hub.vercel.app/',
        license: 'Source-available',
        status: 'deprecated',
        pictureDesktopUrl: '/easyfolio-hub-desktop.webp',
        pictureMobileUrl: '/easyfolio-hub-mobile.webp',
      },
      {
        title: 'EasyFolio Template',
        description:
          'A flexible, public template for creating professional portfolio and CV websites. Features customizable themes with light/dark mode support, JSON-based content management, and ready-to-deploy configuration for GitHub Pages or Vercel. Built with Nuxt, Vue, and UnoCSS for a fully responsive experience.',
        technologies: ['Nuxt', 'Vue', 'TypeScript', 'UnoCSS'],
        githubUrl: 'https://github.com/razcue/easyfolio-template',
        license: 'CC BY-NC 4.0',
        status: 'deprecated',
      },
      {
        title: 'In-Tool Companions',
        description:
          'A SaaS on AI-powered embeddable widgets and extensions featuring interactive companions with chat capabilities and integrated applications. Designed for code editors, browsers, and other tools; providing a unified platform for creating, managing, and deploying intelligent companions across different environments.',
        technologies: ['Nuxt', 'TypeScript', 'AI/ML', 'WebSocket', 'APIs'],
        license: 'Private',
        status: 'idea',
      },
    ],
  },

  // Contact Section
  contact: {
    title: 'Get In Touch',
    description:
      "I'm always interested in new opportunities and collaborations.",
    name: 'Name',
    email: 'Email',
    subject: 'Subject',
    message: 'Message',
    send: 'Send Message',
    sending: 'Sending...',
    success:
      "Message sent! I'll get back to you soon at the email you provided.",
    successDetails: 'Check your inbox for a confirmation.',
    error: 'Failed to send message. Please try again.',
    placeholders: {
      name: 'John Doe',
      email: 'john@example.com',
      subject: 'Project inquiry',
      message: 'Tell me about your project...',
    },
  },

  // Chat Widget
  chat: {
    title: 'AI Assistant',
    subtitle: 'Ask me about Rayko',
    placeholder: 'Ask a question...',
    chatNow: 'Chat now',
    maybeLater: 'Maybe later',
    closeChat: 'Close chat',
    toastMessage:
      "Hi! I can answer questions about Rayko's experience, skills, and availability.",
    welcomeMessage:
      "Hi! I'm Rayko's AI assistant. Feel free to ask me anything about his experience, skills, or availability!",
    errorMessage: 'Sorry, something went wrong. Please try again.',
    rateLimitedMessage:
      "You've sent a lot of messages in a short time. Please wait a few minutes and try again, or use the contact form.",
    typing: 'The assistant is typing…',
    starters: [
      'What kind of projects does Rayko build?',
      'What results has Rayko achieved?',
      'How can I contact Rayko or follow his work?',
    ],
    handoff: 'Send this conversation to Rayko',
    handoffSubject: 'From a chat on your portfolio',
    handoffIntro:
      "Hi Rayko, I'd like to follow up on this conversation with your assistant:",
    handoffVisitor: 'Me',
  },

  // Labels for screen readers (controls without visible text)
  a11y: {
    skipToContent: 'Skip to main content',
    goBack: 'Go back',
    github: 'GitHub profile (opens in a new tab)',
    devto: 'dev.to profile (opens in a new tab)',
    bluesky: 'Bluesky profile (opens in a new tab)',
    instagram: 'Instagram profile (opens in a new tab)',
    openChat: "Chat with Rayko's AI assistant",
    downloadResume: 'Download resume',
    dismiss: 'Dismiss',
    switchToLight: 'Switch to light mode',
    switchToDark: 'Switch to dark mode',
    toggleTheme: 'Toggle color theme',
    chatInput: 'Your message',
    sendMessage: 'Send message',
    switchLanguage: 'ES, read this page in Spanish',
    downloadOptions: 'Resume download options',
  },

  // Footer
  footer: {
    copyright: '© {year} Rayko Azcue Pérez',
  },

  // SEO Meta
  seo: {
    title: 'Rayko Azcue Pérez - Software Engineer',
    description:
      'Software engineer with 8+ years. I build reliable software to boost conversions and meet your business objectives. Open to clients, remote and relocation.',
    ogImageAlt: 'Rayko Azcue - Software Engineer',
    siteName: 'Rayko Azcue Portfolio',
    jobTitle: 'Software Engineer',
  },

  // Job status / availability
  openTo: {
    title: 'Currently employed, open to relocation and new opportunities',
    intro:
      "I've worked in e-commerce, emergency services, logistics, tourism, business management and more. I start by understanding the problem your clients or your team face, then build the software that solves it. Have one in mind? Let's talk!",
    rolesTitle: 'Target Roles',
    roles: [
      'Full Stack Engineer',
      'Product Engineer',
      'Senior Frontend Engineer',
    ],
    tools:
      'Daily tools: Claude Code, spec-driven development and automated tests.',
    preferredRole: 'Preferred',
    availabilityTitle: 'Availability & Location',
    availability: [
      'Relocation with my family: visa sponsorship for the family required, relocation package preferred. On-site, hybrid or remote in-country',
      'Preferred destinations: Spain, Portugal, Latin America, Australia and other Mediterranean countries',
      'Remote globally in English or Spanish, with working hours compatible with the Cuba time zone',
      'Available to start after a two-week notice period',
    ],
    ctaTalk: "Let's Talk",
  },
};
