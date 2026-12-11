import type { Lang } from './cv'

/**
 * Libelles de l'interface (navigation, boutons, titres de sections, intro).
 * Volontairement separe de `cv.ts`, qui ne contient que le contenu factuel
 * du CV et ne doit pas etre pollue par du vocabulaire d'UI.
 */
export interface UiStrings {
  skipToContent: string
  nav: {
    home: string
    langLabel: string
    switchTo: string
    menu: string
    closeMenu: string
  }
  hero: {
    scrollHint: string
    downloadCv: string
    contactMe: string
  }
  headings: {
    profile: string
    experience: string
    projects: string
    projectsKicker: string
    education: string
    skills: string
    activities: string
    languages: string
    interests: string
    /** Titre de la section qui reunit langues et centres d'interet. */
    languagesInterests: string
    faq: string
    /** Sous-titre de la FAQ, a cote du numero. */
    faqKicker: string
    contact: string
  }
  /** Libelles de la galerie de projets. */
  projects: {
    skills: string
    outcome: string
    reflection: string
    /** Badge d'etat, affiche uniquement quand status === 'ongoing'. */
    ongoing: string
    /** Resume sans jargon, sur la carte. */
    inBrief: string
    /** Lien de la carte vers la page projet. */
    open: string
  }
  /** Page projet (/projets/<id>). */
  projectPage: {
    back: string
    /** Etiquette accessible de la page. */
    dialog: string
    inBrief: string
    stakes: string
    did: string
    tools: string
    reflexive: string
    reflexiveLead: string
    jumpToReflexive: string
    challenge: string
    learned: string
    differently: string
    next: string
    glossary: string
    glossaryLead: string
    prev: string
    nextProject: string
  }
  /** Libelles des faits cles sous le profil. */
  facts: {
    focus: string
    status: string
    location: string
  }
  contact: {
    intro: string
    emailLabel: string
    phoneLabel: string
    linkedinLabel: string
    locationLabel: string
    copy: string
    copied: string
  }
  /** Intro "entree dans le champ de fleurs". */
  intro: {
    /** Legendes facon generique de film, affichees pendant la traversee. */
    lines: string[]
    skip: string
  }
  footer: {
    builtWith: string
    rights: string
    backToTop: string
    photoCredits: string
    /** Suffixe de chaque credit : les images sont des derives retouches. */
    derived: string
  }
  /** Moteur de competences (section Competences). */
  engine: {
    /** Phrase d'accroche au-dessus de l'arbre. */
    lead: string
    branches: string
    /** Consigne sous l'arbre. */
    hint: string
    needs: string
    selection: string
    empty: string
    clear: string
    /** Prefixe de l'etiquette accessible du bouton qui retire une competence. */
    remove: string
    taskOne: string
    taskMany: string
    sourceOne: string
    sourceMany: string
    skillOne: string
    skillMany: string
    /** Lien du panneau vers les resultats. */
    seeTasks: string
    results: string
    bestMatches: string
    bestMatchesHint: string
    /** "3 / 4 de vos competences". */
    ofYourSkills: string
    kinds: { project: string; experience: string; activity: string }
  }
}

export const ui: Record<Lang, UiStrings> = {
  fr: {
    skipToContent: 'Aller au contenu principal',
    nav: {
      home: 'Accueil',
      langLabel: 'Langue',
      switchTo: 'Passer en anglais',
      menu: 'Ouvrir le menu',
      closeMenu: 'Fermer le menu',
    },
    hero: {
      scrollHint: 'Défiler',
      downloadCv: 'Télécharger mon CV',
      contactMe: 'Me contacter',
    },
    headings: {
      profile: 'Profil',
      experience: 'Expérience',
      projects: 'Projets',
      projectsKicker: 'Sélection de travaux — réseau, sécurité, systèmes',
      education: 'Formation',
      skills: 'Compétences',
      activities: 'Engagements',
      languages: 'Langues',
      interests: "Centres d'intérêt",
      languagesInterests: 'Langues\u00a0& intérêts',
      faq: 'Questions',
      faqKicker: "L'essentiel avant de me contacter",
      contact: 'Contact',
    },
    projects: {
      skills: 'Compétences mises en œuvre',
      outcome: 'Bilan',
      reflection: 'Ce que j’en retiens',
      ongoing: 'En cours',
      inBrief: 'En bref',
      open: 'Le projet en détail et ma prise de recul',
    },
    projectPage: {
      back: 'Tous les projets',
      dialog: 'Projet en détail',
      inBrief: 'En bref',
      stakes: 'Pourquoi ça compte',
      did: 'Ce que j’ai fait, concrètement',
      tools: 'Outils et techniques',
      reflexive: 'Prise de recul',
      reflexiveLead: 'Ce que ce projet m’a demandé, ce qu’il m’a appris, et ce que j’en fais.',
      jumpToReflexive: 'Lire ma prise de recul',
      challenge: 'La difficulté',
      learned: 'Ce que j’en retiens',
      differently: 'Ce que je ferais autrement',
      next: 'Et maintenant',
      glossary: 'Les mots techniques, expliqués',
      glossaryLead: 'Pour lire ce projet sans formation technique.',
      prev: 'Projet précédent',
      nextProject: 'Projet suivant',
    },
    facts: {
      focus: 'Spécialité',
      status: 'Statut',
      location: 'Basé à',
    },
    contact: {
      intro: 'Un stage, une question, un échange — je réponds rapidement.',
      emailLabel: 'E-mail',
      phoneLabel: 'Téléphone',
      linkedinLabel: 'LinkedIn',
      locationLabel: 'Localisation',
      copy: 'Copier',
      copied: 'Copié',
    },
    intro: {
      lines: ['Le Tampon — La Réunion', 'Réseaux & Télécommunications', 'Cybersécurité'],
      skip: "Passer l'intro",
    },
    footer: {
      builtWith: 'Conçu et développé par Mathis Payet',
      rights: 'Tous droits réservés',
      backToTop: 'Revenir en haut',
      photoCredits: 'Crédits photos',
      derived: ' — détourée et étalonnée',
    },
    engine: {
      lead: "Choisissez les compétences dont vous avez besoin : chaque tâche que j'ai réalisée avec elles apparaît, compétence par compétence.",
      branches: 'Branches de compétences',
      hint: "Touchez un nœud pour l'ajouter à votre recherche, touchez-le à nouveau pour le retirer.",
      needs: "Partir d'un besoin",
      selection: 'Votre recherche',
      empty: "Aucune compétence choisie pour l'instant. Touchez un nœud de l'arbre, ou partez d'un besoin.",
      clear: 'Tout effacer',
      remove: 'Retirer',
      taskOne: 'tâche',
      taskMany: 'tâches',
      sourceOne: 'réalisation',
      sourceMany: 'réalisations',
      skillOne: 'compétence',
      skillMany: 'compétences',
      seeTasks: 'Voir les tâches',
      results: 'Vue par compétence',
      bestMatches: 'Les tâches qui réunissent le plus de vos critères',
      bestMatchesHint: 'Une même tâche mobilise souvent plusieurs compétences à la fois.',
      ofYourSkills: 'de vos compétences',
      kinds: { project: 'Projet', experience: 'Expérience', activity: 'Engagement' },
    },
  },
  en: {
    skipToContent: 'Skip to main content',
    nav: {
      home: 'Home',
      langLabel: 'Language',
      switchTo: 'Switch to French',
      menu: 'Open menu',
      closeMenu: 'Close menu',
    },
    hero: {
      scrollHint: 'Scroll',
      downloadCv: 'Download my resume',
      contactMe: 'Get in touch',
    },
    headings: {
      profile: 'Profile',
      experience: 'Experience',
      projects: 'Projects',
      projectsKicker: 'Selected work — networking, security, systems',
      education: 'Education',
      skills: 'Skills',
      activities: 'Involvement',
      languages: 'Languages',
      interests: 'Interests',
      languagesInterests: 'Languages\u00a0& interests',
      faq: 'Questions',
      faqKicker: 'The essentials before you get in touch',
      contact: 'Contact',
    },
    projects: {
      skills: 'Skills applied',
      outcome: 'Outcome',
      reflection: 'What I take away',
      ongoing: 'Ongoing',
      inBrief: 'In short',
      open: 'The project in detail, and looking back',
    },
    projectPage: {
      back: 'All projects',
      dialog: 'Project in detail',
      inBrief: 'In short',
      stakes: 'Why it matters',
      did: 'What I actually did',
      tools: 'Tools and techniques',
      reflexive: 'Looking back',
      reflexiveLead: 'What this project asked of me, what it taught me, and what I do with it now.',
      jumpToReflexive: 'Read my reflection',
      challenge: 'The hard part',
      learned: 'What I take away',
      differently: 'What I would do differently',
      next: 'What comes next',
      glossary: 'Technical terms, explained',
      glossaryLead: 'To read this project without a technical background.',
      prev: 'Previous project',
      nextProject: 'Next project',
    },
    facts: {
      focus: 'Focus',
      status: 'Status',
      location: 'Based in',
    },
    contact: {
      intro: 'An internship offer, a question, a conversation — I reply quickly.',
      emailLabel: 'Email',
      phoneLabel: 'Phone',
      linkedinLabel: 'LinkedIn',
      locationLabel: 'Location',
      copy: 'Copy',
      copied: 'Copied',
    },
    intro: {
      lines: ['Le Tampon — Reunion Island', 'Networks & Telecommunications', 'Cybersecurity'],
      skip: 'Skip intro',
    },
    footer: {
      builtWith: 'Designed and built by Mathis Payet',
      rights: 'All rights reserved',
      backToTop: 'Back to top',
      photoCredits: 'Photo credits',
      derived: ' — cut out and colour-graded',
    },
    engine: {
      lead: 'Pick the skills you need: every task I have carried out with them appears, skill by skill.',
      branches: 'Skill branches',
      hint: 'Tap a node to add it to your search, tap it again to remove it.',
      needs: 'Start from a need',
      selection: 'Your search',
      empty: 'No skill selected yet. Tap a node in the tree, or start from a need.',
      clear: 'Clear all',
      remove: 'Remove',
      taskOne: 'task',
      taskMany: 'tasks',
      sourceOne: 'project',
      sourceMany: 'projects',
      skillOne: 'skill',
      skillMany: 'skills',
      seeTasks: 'See the tasks',
      results: 'Skill by skill',
      bestMatches: 'Tasks that tick the most boxes',
      bestMatchesHint: 'A single task often draws on several skills at once.',
      ofYourSkills: 'of your skills',
      kinds: { project: 'Project', experience: 'Experience', activity: 'Commitment' },
    },
  },
}
