import type { Locale } from "./config";

const es = {
  skip: "Saltar al contenido",
  nav: { label: "Secciones", about: "Sobre mí", experience: "Experiencia", projects: "Proyectos", skills: "Stack", contact: "Contacto" },
  lang: { label: "Ver en inglés", short: "EN" },
  meta: {
    description:
      "Senior Frontend / Full Stack Engineer en Río Cuarto, Argentina. React, React Native, TypeScript y Node.js. Experiencia, proyectos y casos de estudio.",
  },
  hero: { kicker: "Portfolio", based: "Río Cuarto · AR", projects: "Ver proyectos", cv: "Descargar CV", now: "Ahora", before: "Antes", since: "Desde" },
  about: {
    title: "Sobre mí",
    location: "Ubicación",
    languages: "Idiomas",
    education: "Educación",
    certifications: "Certificaciones",
    portrait: (name: string) => `Retrato de ${name}`,
  },
  experience: { title: "Experiencia", present: "actualidad" },
  projects: {
    title: "Proyectos destacados",
    intro: "Proyectos propios elegidos de mis repos. El código es privado: acá están la demo y el caso de estudio.",
    lastCommit: "Último commit",
    commits: (n: number) => (n === 1 ? "1 commit" : `${n} commits`),
    privateCode: "Código privado",
    caseStudy: "Caso de estudio",
    demo: "Ver demo",
    github: "Datos en vivo de GitHub · revalidados cada 24 h",
    fallback: "Datos de respaldo (GitHub no disponible)",
    back: "Todos los proyectos",
    next: "Siguiente proyecto",
    stack: "Stack",
    type: "Tipo",
    languages: "Lenguajes",
  },
  skills: {
    title: "Stack",
    intro: "Cada tecnología indica dónde la usé: en mis proyectos, en empresas o declarada en el CV. Sin barras de “nivel”.",
    ownCode: "Lenguajes de mi código propio en GitHub (bytes, sin templates ni código de terceros)",
    legend: "Referencias",
    more: (n: number) => `+${n} repos`,
    cv: "CV",
  },
  contact: { title: "Contacto", lead: "¿Tenés un proyecto o una búsqueda? Escribime.", cv: "CV en PDF" },
  footer: "Hecho con Next.js, TypeScript y Tailwind. Contenido verificado contra CV, LinkedIn y GitHub.",
  todoLabel: "Pendiente de completar",
  notFound: { title: "Página no encontrada", back: "Volver al inicio" },
};

const en: typeof es = {
  skip: "Skip to content",
  nav: { label: "Sections", about: "About", experience: "Experience", projects: "Projects", skills: "Stack", contact: "Contact" },
  lang: { label: "Ver en español", short: "ES" },
  meta: {
    description:
      "Senior Frontend / Full Stack Engineer based in Río Cuarto, Argentina. React, React Native, TypeScript and Node.js. Experience, projects and case studies.",
  },
  hero: { kicker: "Portfolio", based: "Río Cuarto · AR", projects: "See projects", cv: "Download CV", now: "Now", before: "Before", since: "Since" },
  about: {
    title: "About",
    location: "Location",
    languages: "Languages",
    education: "Education",
    certifications: "Certifications",
    portrait: (name: string) => `Portrait of ${name}`,
  },
  experience: { title: "Experience", present: "present" },
  projects: {
    title: "Featured projects",
    intro: "Personal projects picked from my repos. The code is private: here are the demo and the case study.",
    lastCommit: "Last commit",
    commits: (n: number) => (n === 1 ? "1 commit" : `${n} commits`),
    privateCode: "Private code",
    caseStudy: "Case study",
    demo: "Open demo",
    github: "Live GitHub data · revalidated every 24 h",
    fallback: "Fallback data (GitHub unavailable)",
    back: "All projects",
    next: "Next project",
    stack: "Stack",
    type: "Type",
    languages: "Languages",
  },
  skills: {
    title: "Stack",
    intro: "Each technology shows where I used it: in my projects, at companies or listed in my CV. No “skill level” bars.",
    ownCode: "Languages in my own GitHub code (bytes, excluding templates and third-party code)",
    legend: "Legend",
    more: (n: number) => `+${n} repos`,
    cv: "CV",
  },
  contact: { title: "Contact", lead: "Got a project or an open role? Drop me a line.", cv: "CV as PDF" },
  footer: "Built with Next.js, TypeScript and Tailwind. Content checked against CV, LinkedIn and GitHub.",
  todoLabel: "To be completed",
  notFound: { title: "Page not found", back: "Back home" },
};

export const dictionaries: Record<Locale, typeof es> = { es, en };
