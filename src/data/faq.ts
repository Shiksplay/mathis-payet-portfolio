import type { Lang } from './cv'

/**
 * Questions frequentes d'un recruteur.
 *
 * REGLE : chaque reponse reprend un fait deja present ailleurs sur le site
 * (cv.ts, competences.ts). Rien d'invente : la mobilite hors de La Reunion,
 * la gratification ou le teletravail ne sont pas traites tant que Mathis ne
 * les a pas confirmes.
 */
export interface FaqItem {
  id: string
  question: string
  answer: string
  /** Lien facultatif sous la reponse (ancre interne ou fichier). */
  link?: { href: string; label: string; download?: string }
}

export const faq: Record<Lang, FaqItem[]> = {
  fr: [
    {
      id: 'dates',
      question: 'Quand êtes-vous disponible, et pour combien de temps ?',
      answer:
        "Pour un stage de 14 semaines, de mars à juin 2027. Il s'inscrit dans ma 3e année de BUT Réseaux et Télécommunications.",
    },
    {
      id: 'missions',
      question: 'Quel type de missions recherchez-vous ?',
      answer:
        "Des missions d'administration et de sécurité des réseaux, au sein d'une équipe technique : configuration et sécurisation des équipements, gestion d'une infrastructure, supervision.",
    },
    {
      id: 'formation',
      question: 'Quelle est votre formation ?',
      answer:
        "Je suis en 3e année de BUT Réseaux et Télécommunications, parcours Cybersécurité, à l'IUT de La Réunion (Saint-Pierre). Auparavant, j'ai obtenu un baccalauréat STI2D mention Très Bien.",
      link: { href: '#formation', label: 'Voir la formation' },
    },
    {
      id: 'terrain',
      question: 'Avez-vous déjà travaillé en entreprise ?',
      answer:
        "Oui : un stage d'avril à juin 2026 à la Région Réunion, au service E-éducation. J'y ai mis à jour l'inventaire GLPI de 43 lycées, déployé des bornes Wi-Fi, remplacé et reconfiguré des switchs, et mis en service un serveur de téléphonie sur IP (Asterisk).",
      link: { href: '#projets', label: 'Voir le projet en détail' },
    },
    {
      id: 'preuves',
      question: 'Comment vérifier une compétence précise ?',
      answer:
        "Dans la section Compétences, choisissez les compétences qui vous intéressent, ou partez d'un besoin tout prêt comme « Sécuriser un réseau ». Chaque tâche que j'ai réalisée avec elles s'affiche, avec le projet ou l'expérience d'où elle vient.",
      link: { href: '#competences', label: 'Ouvrir le moteur de compétences' },
    },
    {
      id: 'anglais',
      question: 'Travaillez-vous en anglais ?',
      answer: "Oui, mon niveau d'anglais est C1 (courant). Ce site existe aussi en anglais : le bouton de langue est en haut à droite.",
    },
    {
      id: 'cv',
      question: 'Puis-je obtenir votre CV ?',
      answer: 'Oui, en PDF. Un QR code y renvoie vers ce portfolio.',
      link: { href: '/cv/CV_Mathis_Payet.pdf', label: 'Télécharger le CV', download: 'CV_Mathis_Payet.pdf' },
    },
    {
      id: 'contact',
      question: 'Quel est le meilleur moyen de vous joindre ?',
      answer: "Par e-mail ou par téléphone. Les coordonnées sont juste en dessous, et je réponds rapidement.",
      link: { href: '#contact', label: 'Aller au contact' },
    },
  ],
  en: [
    {
      id: 'dates',
      question: 'When are you available, and for how long?',
      answer: "For a 14-week internship, from March to June 2027. It is part of the third year of my Bachelor's in Networks and Telecommunications.",
    },
    {
      id: 'missions',
      question: 'What kind of work are you looking for?',
      answer:
        'Network administration and security, within a technical team: configuring and securing equipment, managing infrastructure, monitoring.',
    },
    {
      id: 'formation',
      question: 'What is your background?',
      answer:
        'I am in the third year of a Bachelor (BUT) in Networks and Telecommunications, Cybersecurity track, at IUT de La Réunion (Saint-Pierre). Before that, I earned a STI2D baccalaureate with highest honours.',
      link: { href: '#formation', label: 'See education' },
    },
    {
      id: 'terrain',
      question: 'Have you worked in a company before?',
      answer:
        'Yes: an internship from April to June 2026 at the Réunion Regional Council, in its e-education department. I updated the GLPI inventory of 43 high schools, deployed Wi-Fi access points, replaced and reconfigured switches, and brought a VoIP server (Asterisk) into service.',
      link: { href: '#projets', label: 'See the project in detail' },
    },
    {
      id: 'preuves',
      question: 'How can I check a specific skill?',
      answer:
        'In the Skills section, pick the skills you care about, or start from a ready-made need such as “Secure a network”. Every task I have carried out with them appears, along with the project or experience it comes from.',
      link: { href: '#competences', label: 'Open the skills engine' },
    },
    {
      id: 'anglais',
      question: 'Can you work in English?',
      answer: 'Yes, my English is C1 (Advanced). This site is also available in French: the language switch is at the top right.',
    },
    {
      id: 'cv',
      question: 'Can I get your resume?',
      answer: 'Yes, as a PDF. A QR code on it links back to this portfolio.',
      link: { href: '/cv/CV_Mathis_Payet.pdf', label: 'Download the resume', download: 'CV_Mathis_Payet.pdf' },
    },
    {
      id: 'contact',
      question: 'What is the best way to reach you?',
      answer: 'By email or phone. My details are just below, and I reply quickly.',
      link: { href: '#contact', label: 'Go to contact' },
    },
  ],
}
