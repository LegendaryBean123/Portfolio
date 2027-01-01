// Single source for site-wide facts and links. Values come from PROJECT_BRIEF section 1.
// Do not add the phone number here: the brief says not to publish it.

export const site = {
  name: 'Ishaan Bhakta',
  role: 'Software engineering, AI and ML internships',
  // Same as `role`, for mid-sentence use ("Looking for ..."), keeping "AI" and "ML" capitalised.
  lookingFor: 'software engineering, AI and ML internships',
  availability:
    'Mainly for summer 2027, but available any time. Open to relocation and remote work.',
  pitch:
    "I'm a freshman at Texas A&M, planning to major in computer science. I've worked part-time on C#/.NET software at eCommuny since January 2025. I also build machine learning projects and web tools.",
  description:
    'Projects and experience of Ishaan Bhakta, a Texas A&M freshman looking for software engineering, AI and ML internships.',
} as const;

export const contact = {
  github: 'https://github.com/LegendaryBean123',
  linkedin: 'https://linkedin.com/in/ishaan-bhakta',
  email: 'ishaan1601@outlook.com',
  resume: '/resume.pdf',
} as const;

// Main navigation. /misc and /blog stay out until they have content (brief section 6, "Rules").
export const nav = [
  { href: '/ai', label: 'ai' },
  { href: '/quant', label: 'quant' },
  { href: '/games', label: 'games' },
  { href: '/about', label: 'about' },
] as const;

// Category pages, used for the home-page section tiles and the category page headers.
// `misc` is left out until it has a project (brief section 4, "Gaps to fill").
export const sections = [
  {
    category: 'ai',
    href: '/ai',
    title: 'AI, ML and data',
    blurb: 'A language model engine in C++, and two projects built on large public datasets.',
  },
  {
    category: 'quant',
    href: '/quant',
    title: 'Quantitative finance',
    blurb: 'A dashboard comparing the return and risk of six ETFs with the S&P 500.',
  },
  {
    category: 'games',
    href: '/games',
    title: 'Games',
    blurb: 'Card games to play in the browser, and statistics for any chess.com player.',
  },
] as const;

// Skills, grouped exactly as brief section 1 asks.
export const skills = [
  { group: 'Languages', items: ['Python', 'C#', 'Java', 'SQL', 'C++', 'TypeScript', 'Lua'] },
  {
    group: 'Data & ML',
    items: [
      'scikit-learn',
      'LightGBM',
      'TensorFlow/Keras',
      'pandas',
      'DuckDB',
      'neural networks',
      'LLM inference',
      'quantization',
    ],
  },
  {
    group: 'Tools & platforms',
    items: [
      '.NET',
      'Blazor',
      'React',
      'Tailwind CSS',
      'Azure',
      'Git/GitHub',
      'CMake',
      'pytest',
      'KiCad',
      'GitHub Copilot',
      'Claude Code',
    ],
  },
  { group: 'Spoken languages', items: ['English', 'Hindi', 'Gujarati', 'Spanish'] },
] as const;

export const experience = [
  {
    org: 'eCommuny LLC',
    title: 'Software Development Intern',
    where: 'Remote, part-time',
    dates: 'Jan 2025 – present',
    points: [
      'Built the feature HOA admins use to message specific groups of residents, from gathering requirements to release. It is part of a multi-tenant platform that uses C#, .NET 10, Blazor, EF Core and Azure SQL.',
      'Met with HOA board members and admins to find out what they needed, then drew wireframes.',
      'Designed and shipped multiple features, with code review from senior engineers.',
    ],
  },
  {
    org: 'Texas A&M University, Smart Vent Project',
    title: 'Undergraduate Research Assistant',
    where: 'Galveston, TX · faculty advisor: Dr. Guanyu Tian',
    dates: 'Aug 2026 – present',
    points: [
      "Learned KiCad to design one board that combines the prototype's motor driver, power and wireless modules.",
      'Wrote the project plan, covering scope, deliverables and timeline. Now scoping a cloud backend for remote control.',
    ],
  },
] as const;

export const education = [
  {
    school: 'Texas A&M University',
    detail: 'B.S. General Engineering (intended major: Computer Science) · GPA 3.5/4.0',
    dates: 'Expected May 2030',
    points: [],
  },
  {
    school: 'Harvard Summer School',
    detail: 'Two credit courses in one summer, while in high school',
    dates: 'Jun – Aug 2024',
    points: [
      'AI with Python (CSCI S-80): 7 projects in search, probability, optimization, ML, neural networks and NLP.',
      'Game Development (CSCI S-23a): built 7 2D games in Lua/LÖVE, from Pong to a Pokémon-style RPG.',
    ],
  },
] as const;

export const activities = [
  'Chuy’s, To-Go Specialist (Frisco, TX, school breaks), Apr 2026 – present: main contact for to-go customers at rush hour.',
  'Desi Nakhre (Etsy retail shop), Retail & Operations Associate, Jan 2025 – present: coordinated an 8-person team through 3 pop-up events.',
  'Texas A&M Galveston: Aquatic Robotics programmer (Python), Chess Club treasurer, Big Event volunteer.',
  'High school: debate extemp captain, district qualifier (2022–2026).',
] as const;
