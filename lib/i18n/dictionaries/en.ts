/**
 * English dictionary — the source of truth for the dictionary shape.
 * Every other locale must satisfy `Dictionary`, so a missing key is a type error.
 */
const en = {
  meta: {
    title: "Pirmin Mattle — Designing things. Building experiences.",
    titleTemplate: "%s — Pirmin Mattle",
    description:
      "Portfolio of Pirmin Mattle — an independent creative exploring the intersection of digital design, technology and visual storytelling.",
  },
  a11y: {
    skipToContent: "Skip to content",
    mainNavigation: "Main navigation",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    menu: "Menu",
    close: "Close",
    languageSwitch: "Choose language",
    backToTop: "Back to top",
    external: "opens in a new tab",
  },
  nav: {
    work: "Work",
    about: "About",
    experiments: "Experiments",
    contact: "Contact",
  },
  hero: {
    eyebrow: "Portfolio — Index",
    title: "Pirmin Mattle.",
    tagline: "Designing things. Building experiences.",
    positioning:
      "An independent creative exploring the intersection of digital design, technology and visual storytelling.",
    locationPlaceholder: "Placeholder — Location",
    scroll: "Scroll to explore",
  },
  intro: {
    label: "Introduction",
    title: "Curiosity drives creation.",
    body: "A space for ideas, experiments and things worth creating. Exploring design, technology and the details that make digital experiences memorable.",
    fields: "Digital · Visual · Moving image · Code",
  },
  work: {
    label: "Selected work",
    title: "Selected work.",
    intro: "A curated selection across digital, visual and moving image — each project with its own story.",
    placeholderNote: "Placeholder projects — real work follows.",
    view: "View project",
    count: "Projects",
  },
  categories: {
    digital: "Digital",
    visual: "Visual",
    photography: "Photography",
    video: "Video",
    development: "Development",
    experiments: "Experiments",
  },
  caseStudy: {
    overview: "Overview",
    category: "Category",
    year: "Year",
    role: "Role",
    disciplines: "Disciplines",
    context: "Context",
    objective: "Objective",
    process: "Creative process",
    decisions: "Design decisions",
    result: "Result",
    technologies: "Tools & technologies",
    gallery: "Images & film",
    next: "Next project",
    back: "All work",
    placeholderBody: "Content follows — this part of the case study will be written with Pirmin.",
    mediaPlaceholder: "Image placeholder",
  },
  about: {
    label: "About",
    title: "Good work starts with good questions.",
    bio: "This space is where I share what I'm exploring, making and learning. I'm interested in thoughtful ideas, clear communication and the small details that make a big difference.",
    bioPlaceholder: "Longer biography follows — only verified information will be used.",
    portrait: "Portrait placeholder",
    disciplines: "Disciplines",
    disciplineList: [
      "Web design",
      "UI/UX design",
      "Frontend development",
      "Graphic design",
      "Branding & visual identity",
      "Photography",
      "Videography & editing",
      "Creative coding",
    ],
    tools: "Tools & technologies",
    toolsPlaceholder: "Tool list follows",
    timeline: "Timeline",
    timelinePlaceholder: "Milestones follow",
  },
  experiments: {
    label: "Experiments",
    title: "Side quests & happy accidents.",
    intro: "Small studies in code and motion, built for this site. Move your pointer — or finger — across them.",
    builtHere: "Built for this site",
    interact: "Interact",
    reduced: "Still frame — reduced motion is on",
    items: {
      flow: {
        title: "Flow field",
        text: "Thousands of particles drift through a noise field. The pointer bends the current.",
        tech: "Canvas 2D · Value noise",
      },
      repel: {
        title: "Repel",
        text: "Letters as physical objects: they step aside for the pointer and spring back into place.",
        tech: "DOM · Spring physics",
        word: "Curious",
      },
      lens: {
        title: "Lens",
        text: "A grid of points bent by an invisible lens that follows you around.",
        tech: "Canvas 2D · Distortion",
      },
    },
  },
  contact: {
    label: "Contact",
    eyebrow: "Have a good one in mind?",
    title: "Let's make something matter.",
    cta: "Say hello",
    email: "Email",
    copy: "Copy",
    copied: "Copied",
    elsewhere: "Elsewhere",
    socialsPlaceholder: "Social links follow",
    localTime: "Local time",
  },
  footer: {
    madeWith: "Made with curiosity",
    index: "Index",
    rights: "All rights reserved.",
    imprint: "Imprint",
    privacy: "Privacy",
  },
  notFound: {
    title: "Lost in the flow.",
    body: "This page doesn't exist — or it drifted somewhere else.",
    home: "Back to the start",
  },
  cursor: {
    view: "View",
    explore: "Explore",
    discover: "Discover",
  },
  common: {
    unverified: "unverified",
    placeholder: "Placeholder",
  },
};

type Widen<T> = {
  [K in keyof T]: T[K] extends string ? string : T[K] extends readonly string[] ? string[] : Widen<T[K]>;
};
export type Dictionary = Widen<typeof en>;

export default en satisfies Dictionary;
