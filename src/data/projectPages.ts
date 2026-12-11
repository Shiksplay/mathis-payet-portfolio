import type { Lang, SourceId } from './cv'

/**
 * Contenu des pages projet (/projets/<id>), en plus de ce que porte `cv.ts`.
 *
 * Deux publics :
 *  - un lecteur NON TECHNIQUE (RH, direction) : `plain` et `stakes` sont
 *    ecrits sans jargon, et chaque terme technique du projet est explique
 *    dans le lexique (`terms`) ;
 *  - l'enseignante, qui demande de la REFLEXIVITE : `challenge`, `differently`
 *    et `next` completent le ressenti (`reflection` de cv.ts, deja valide).
 *
 * PROVENANCE. `plain`, `stakes` et `challenge` reformulent des faits deja
 * presents dans cv.ts et competences.ts (taches, bilans, ressentis valides).
 * `differently` et `next` ont ete proposes a la premiere personne puis
 * valides tels quels par Mathis le 2026-12-11 (docs/RELECTURE-pages-projets.md).
 * Tout nouveau texte de ce type doit repasser par sa relecture.
 */

export type TermId =
  | 'switch' | 'vlan' | 'toip' | 'glpi' | 'parefeu' | 'dmz' | 'vpn' | 'ntp'
  | 'siem' | 'ids' | 'soc' | 'fauxpositif' | 'ad' | 'dns' | 'kerberos' | 'ldap'
  | 'pentest' | 'admin' | 'durcissement' | 'cis' | 'ebios' | 'pssi' | 'rancongiciel'
  | 'raspberry' | 'nas' | 'flac' | 'spdif' | 'scrum' | 'cdc' | 'api'

interface Term {
  term: string
  def: string
}

/** Lexique partage : une definition courte, comprehensible sans formation technique. */
export const GLOSSARY: Record<Lang, Record<TermId, Term>> = {
  fr: {
    switch: { term: 'Switch (commutateur)', def: "Boîtier qui relie entre eux les ordinateurs d'un bâtiment : une sorte de multiprise pour le réseau." },
    vlan: { term: 'VLAN', def: 'Réseau virtuel : une façon de séparer plusieurs réseaux sur les mêmes câbles, par exemple les élèves et l’administration.' },
    toip: { term: 'Téléphonie sur IP', def: 'Des téléphones qui passent par le réseau informatique au lieu des lignes téléphoniques classiques.' },
    glpi: { term: 'GLPI', def: 'Logiciel d’inventaire : il recense le matériel informatique d’un parc et suit les interventions.' },
    parefeu: { term: 'Pare-feu', def: 'Équipement qui laisse passer ou bloque les échanges entre réseaux, selon des règles précises.' },
    dmz: { term: 'DMZ', def: 'Zone tampon où l’on place les serveurs visibles depuis Internet, isolée du réseau interne.' },
    vpn: { term: 'VPN', def: 'Tunnel chiffré qui relie deux sites, ou un salarié à son entreprise, à travers Internet.' },
    ntp: { term: 'NTP', def: 'Service qui met toutes les horloges à la même heure. Sans lui, impossible de relire les événements dans le bon ordre.' },
    siem: { term: 'SIEM', def: 'Outil qui rassemble les journaux de toutes les machines pour y repérer les événements suspects.' },
    ids: { term: 'IDS', def: 'Détecteur d’intrusion : il observe le trafic réseau et signale ce qui ressemble à une attaque.' },
    soc: { term: 'SOC', def: 'Équipe qui surveille la sécurité en continu et traite les alertes.' },
    fauxpositif: { term: 'Faux positif', def: 'Alerte déclenchée alors qu’il ne se passe rien de dangereux.' },
    ad: { term: 'Active Directory', def: 'L’annuaire de Microsoft : il gère les comptes, les mots de passe et les droits d’accès des employés.' },
    dns: { term: 'DNS', def: 'L’annuaire d’Internet : il traduit un nom (exemple.fr) en adresse que les machines comprennent.' },
    kerberos: { term: 'Kerberos', def: 'Système qui vérifie l’identité d’un utilisateur sans faire circuler son mot de passe sur le réseau.' },
    ldap: { term: 'LDAP', def: 'Langage standard pour interroger un annuaire : retrouver un compte, un groupe, un droit.' },
    pentest: { term: 'Test d’intrusion', def: 'Attaque simulée et autorisée, pour trouver les failles avant un vrai pirate.' },
    admin: { term: 'Droits administrateur', def: 'Le niveau d’accès qui permet de tout contrôler sur une machine.' },
    durcissement: { term: 'Durcissement', def: 'Réglages qui réduisent les points faibles d’un système : services inutiles coupés, accès restreints.' },
    cis: { term: 'Référentiel CIS', def: 'Liste reconnue de bonnes pratiques de sécurité, qui sert de grille pour noter une machine.' },
    ebios: { term: 'EBIOS RM', def: 'Méthode officielle d’analyse des risques, publiée par l’ANSSI, l’agence nationale de la cybersécurité.' },
    pssi: { term: 'PSSI', def: 'Document qui fixe les règles de sécurité informatique d’une organisation.' },
    rancongiciel: { term: 'Rançongiciel', def: 'Logiciel malveillant qui bloque les données d’une entreprise et exige une rançon.' },
    raspberry: { term: 'Raspberry Pi', def: 'Mini-ordinateur peu coûteux, de la taille d’une carte de crédit.' },
    nas: { term: 'NAS', def: 'Serveur de stockage branché sur le réseau, où l’on range des fichiers partagés.' },
    flac: { term: 'FLAC', def: 'Format audio sans perte : la musique garde toute sa qualité d’origine.' },
    spdif: { term: 'S/PDIF', def: 'Sortie audio numérique qui transmet le son à la chaîne hi-fi sans le dégrader.' },
    scrum: { term: 'Scrum', def: 'Méthode de gestion de projet en cycles courts (sprints), avec des points réguliers sur l’avancement.' },
    cdc: { term: 'Cahier des charges', def: 'Document qui décrit précisément ce que le client attend.' },
    api: { term: 'API', def: 'Porte d’entrée qui permet à deux logiciels d’échanger des données.' },
  },
  en: {
    switch: { term: 'Switch', def: 'A box that connects the computers in a building: a power strip for the network, in a way.' },
    vlan: { term: 'VLAN', def: 'A virtual network: a way to keep several networks apart on the same cables, for example students and staff.' },
    toip: { term: 'VoIP', def: 'Phones that run over the computer network instead of traditional phone lines.' },
    glpi: { term: 'GLPI', def: 'Inventory software: it lists every piece of IT equipment and tracks the work done on it.' },
    parefeu: { term: 'Firewall', def: 'A device that lets traffic between networks through, or blocks it, according to precise rules.' },
    dmz: { term: 'DMZ', def: 'A buffer zone for the servers reachable from the Internet, kept apart from the internal network.' },
    vpn: { term: 'VPN', def: 'An encrypted tunnel that links two sites, or an employee to their company, across the Internet.' },
    ntp: { term: 'NTP', def: 'A service that sets every clock to the same time. Without it, events cannot be replayed in the right order.' },
    siem: { term: 'SIEM', def: 'A tool that gathers the logs of every machine to spot suspicious events.' },
    ids: { term: 'IDS', def: 'An intrusion detector: it watches network traffic and flags what looks like an attack.' },
    soc: { term: 'SOC', def: 'A team that monitors security around the clock and handles alerts.' },
    fauxpositif: { term: 'False positive', def: 'An alert raised when nothing dangerous is actually happening.' },
    ad: { term: 'Active Directory', def: 'Microsoft’s directory: it manages employees’ accounts, passwords and access rights.' },
    dns: { term: 'DNS', def: 'The Internet’s phone book: it turns a name (example.com) into an address machines understand.' },
    kerberos: { term: 'Kerberos', def: 'A system that checks who a user is without sending their password across the network.' },
    ldap: { term: 'LDAP', def: 'A standard language for querying a directory: finding an account, a group, a permission.' },
    pentest: { term: 'Penetration test', def: 'A simulated, authorised attack, to find weaknesses before a real attacker does.' },
    admin: { term: 'Administrator rights', def: 'The level of access that gives full control over a machine.' },
    durcissement: { term: 'Hardening', def: 'Settings that reduce a system’s weak spots: unused services switched off, access restricted.' },
    cis: { term: 'CIS benchmark', def: 'A recognised list of security best practices, used as a scorecard for a machine.' },
    ebios: { term: 'EBIOS RM', def: 'The official risk analysis method published by ANSSI, France’s national cybersecurity agency.' },
    pssi: { term: 'Security policy', def: 'The document that sets an organisation’s IT security rules.' },
    rancongiciel: { term: 'Ransomware', def: 'Malicious software that locks a company’s data and demands a ransom.' },
    raspberry: { term: 'Raspberry Pi', def: 'An inexpensive computer the size of a credit card.' },
    nas: { term: 'NAS', def: 'A storage server plugged into the network, where shared files are kept.' },
    flac: { term: 'FLAC', def: 'A lossless audio format: music keeps all of its original quality.' },
    spdif: { term: 'S/PDIF', def: 'A digital audio output that carries sound to the hi-fi system without degrading it.' },
    scrum: { term: 'Scrum', def: 'A project method built on short cycles (sprints), with regular progress check-ins.' },
    cdc: { term: 'Specification', def: 'A document that describes exactly what the client expects.' },
    api: { term: 'API', def: 'A doorway that lets two pieces of software exchange data.' },
  },
}

export interface ProjectPage {
  /** En bref : ce qu'est le projet, sans jargon. */
  plain: string
  /** Pourquoi ca compte pour une organisation. */
  stakes: string
  /** Prise de recul : la difficulte, et comment je l'ai abordee. */
  challenge?: string
  /** Prise de recul : ce que je ferais autrement. */
  differently?: string
  /** Prise de recul : ce que j'en fais maintenant, ou la suite du projet. */
  next?: string
}

/** Termes du lexique affiches sur chaque page (memes pour les deux langues). */
export const PROJECT_TERMS: Partial<Record<SourceId, TermId[]>> = {
  'stage-region': ['switch', 'vlan', 'toip', 'glpi'],
  'double-parefeu': ['parefeu', 'dmz', 'vlan', 'vpn', 'ntp'],
  soc: ['siem', 'ids', 'soc', 'fauxpositif', 'ntp'],
  'sae401-ad': ['ad', 'dns', 'kerberos', 'ldap', 'vpn'],
  pentest: ['pentest', 'admin', 'durcissement'],
  'siem-audit': ['siem', 'durcissement', 'cis', 'ad'],
  'ebios-pssi': ['ebios', 'pssi', 'rancongiciel'],
  hifiberry: ['raspberry', 'nas', 'flac', 'spdif', 'scrum'],
  'sae203-commandes': ['cdc', 'api'],
  'sae102-iot': ['raspberry'],
}

export const PROJECT_PAGES: Record<Lang, Partial<Record<SourceId, ProjectPage>>> = {
  fr: {
    'stage-region': {
      plain:
        "Pendant mon stage de 2e année, j'ai travaillé pour la Région Réunion, qui gère l'informatique des lycées publics de l'île. Mon rôle : installer, réparer et tenir à jour ce qui permet aux lycées d'être connectés — câbles, boîtiers réseau, Wi-Fi et téléphones.",
      stakes:
        "Un lycée sans réseau, ce sont des cours, des examens en ligne et une administration à l'arrêt. Un inventaire à jour et du matériel remplacé vite, c'est ce qui évite ces coupures.",
      challenge:
        "Passer d'un lycée à l'autre, chacun avec son propre matériel. Il fallait diagnostiquer sur place : repérer un switch défectueux, le remplacer par un modèle reconfiguré, puis vérifier que tout repartait.",
      // Proposition validee telle quelle par Mathis (2026-12-11).
      differently:
        "Noter chaque intervention au fil de l'eau dès le premier jour, plutôt que de rassembler les informations après coup.",
      // Proposition validee telle quelle par Mathis (2026-12-11).
      next:
        "C'est ce stage qui m'oriente vers l'administration et la sécurité des réseaux : je veux retrouver le terrain, avec en plus ce que j'apprends en cybersécurité cette année.",
    },
    'double-parefeu': {
      plain:
        "En équipe, nous construisons le réseau d'une entreprise fictive comme on le ferait pour une vraie : découpé en zones séparées, avec deux pare-feu de marques différentes qui filtrent ce qui passe d'une zone à l'autre. Le tout sur du vrai matériel.",
      stakes:
        "Si un pirate entre dans une zone, le cloisonnement l'empêche d'atteindre le reste. Et avec deux pare-feu de constructeurs différents, une seule faille ne suffit pas à tout ouvrir.",
      challenge:
        "Tout déployer en peu de séances sans provoquer de pannes. Quand une alarme d'usurpation d'adresse et une panne d'horloge sont apparues, c'est en lisant les journaux du pare-feu que nous avons trouvé la cause. Le journal tenu à chaque séance et les sauvegardes nous permettaient de revenir en arrière sans rien perdre.",
      // Proposition validee telle quelle par Mathis (2026-12-11).
      differently:
        "Valider la matrice des flux avec toute l'équipe avant de configurer le premier équipement, pour que chacun parte du même plan.",
      // Proposition validee telle quelle par Mathis (2026-12-11).
      next:
        "Ce que j'emporte en stage : sur un réseau en production, chaque changement se prépare, se note et se sauvegarde.",
    },
    soc: {
      plain:
        "Nous avons mis en place une « tour de contrôle » qui rassemble les traces laissées par les ordinateurs et le réseau, repère les comportements suspects et donne l'alerte. J'ai ensuite traité ces alertes comme le ferait un analyste : vraie menace ou fausse alerte ?",
      stakes:
        "Une entreprise ne peut pas surveiller ses machines à la main. Ce type d'outil repère une attaque tôt, à condition de ne pas noyer l'équipe sous les fausses alertes.",
      challenge:
        "Il y avait trop d'alertes pour les traiter : 53 alertes critiques en une journée. En réglant la détection par niveau de gravité, nous sommes descendus à 7. Sur les six alertes traitées en tickets, deux étaient de fausses alertes.",
      // Proposition validee telle quelle par Mathis (2026-12-11).
      differently:
        "Synchroniser les horloges et préparer les tests dès le départ, avant d'écrire les règles : sans horloges justes, pas de chronologie fiable.",
      // Proposition validee telle quelle par Mathis (2026-12-11).
      next:
        "Je sais maintenant lire une alerte avec recul. C'est utile dans toute équipe qui exploite un réseau, pas seulement dans un SOC.",
    },
    'sae401-ad': {
      plain:
        "Nous avons construit, sur ordinateur, le réseau complet d'une entreprise répartie sur plusieurs sites, puis son annuaire : le système qui gère les comptes des employés, leurs mots de passe et ce à quoi chacun a droit. Sous Windows d'abord, puis sous Linux.",
      stakes:
        "C'est le cœur de l'informatique de la plupart des entreprises : qui peut se connecter, à quoi, avec quelles règles de mot de passe. Mal réglé, c'est la première cible des attaquants.",
      challenge:
        "Refaire sous Linux ce que Windows fait avec des assistants. Sans eux, il a fallu comprendre et configurer moi-même les briques cachées : le DNS, Kerberos et LDAP.",
      // Proposition validee telle quelle par Mathis (2026-12-11).
      differently:
        "Rédiger la documentation au fur et à mesure de l'installation, pour qu'un autre administrateur puisse reprendre l'annuaire sans moi.",
      // Proposition validee telle quelle par Mathis (2026-12-11).
      next:
        "Face à un problème de connexion, je sais maintenant où chercher la cause : dans le DNS ou dans Kerberos, pas seulement dans l'interface.",
    },
    pentest: {
      plain:
        "Dans un laboratoire isolé et avec autorisation, j'ai joué le rôle d'un pirate : chercher les failles d'un petit réseau d'entreprise et voir jusqu'où elles mènent. J'ai ensuite écrit un rapport qui explique comment les corriger.",
      stakes:
        "Une entreprise commande ce type d'audit pour découvrir ses failles avant un vrai attaquant, et savoir lesquelles corriger.",
      challenge:
        "Passer de « j'ai trouvé une faille » à un rapport utile : expliquer l'enchaînement de failles qui menait jusqu'aux droits d'administrateur, et le traduire en corrections concrètes.",
      // Proposition validee telle quelle par Mathis (2026-12-11).
      differently:
        "Prendre des notes horodatées pendant l'attaque, pour écrire le rapport plus vite et sans rien oublier.",
      // Proposition validee telle quelle par Mathis (2026-12-11).
      next:
        "Quand je configure un équipement, je me demande maintenant comment un attaquant pourrait s'en servir.",
    },
    'siem-audit': {
      plain:
        "Deux missions sur le réseau fictif d'une base scientifique. D'abord, écrire des règles qui déclenchent une alerte quand quelque chose de suspect se produit. Ensuite, auditer les machines : vérifier qu'elles respectent les bonnes pratiques de sécurité, les corriger et mesurer le progrès.",
      stakes:
        "Un audit chiffré dit à une entreprise où elle en est, et lui permet de prouver qu'elle progresse au lieu de s'en tenir à des impressions.",
      challenge:
        "Renforcer la sécurité d'un serveur sans rien casser. J'ai mesuré avant et après chaque changement : le score est passé de 60 à 82, sans aucune régression.",
      // Proposition validee telle quelle par Mathis (2026-12-11).
      differently:
        "Comparer plus tôt mon analyse à celle de l'IA locale, pour mieux savoir sur quoi elle peut m'aider.",
      // Proposition validee telle quelle par Mathis (2026-12-11).
      next:
        "Mesurer avant et après est devenu un réflexe, que je veux garder pour chaque changement sur un système en production.",
    },
    'ebios-pssi': {
      plain:
        "Une PME de transport de fret, installée sur deux sites, a failli être victime d'un rançongiciel. Le travail : évaluer ses risques avec une méthode officielle, puis écrire ses règles de sécurité, dans des termes que sa direction peut comprendre.",
      stakes:
        "Une direction ne peut pas tout protéger. Cette analyse lui dit quoi protéger en priorité, à quel point c'est risqué, et dans quel ordre agir sur un an.",
      challenge:
        "Sortir de la technique pour parler à une direction : chaque mesure proposée devait répondre à un risque précis et chiffré, sinon elle n'avait aucune chance d'être acceptée.",
      // Proposition validee telle quelle par Mathis (2026-12-11).
      differently:
        "Faire relire la politique par quelqu'un qui n'est pas du métier, pour vérifier qu'elle se comprend sans moi.",
      // Proposition validee telle quelle par Mathis (2026-12-11).
      next:
        "Même sur un projet technique, je me demande maintenant à quel risque répond ce que je fais, et je sais l'expliquer à un responsable.",
    },
    hifiberry: {
      plain:
        "L'IUT avait une grande collection de musique en haute qualité et une chaîne hi-fi, mais rien pour les relier. À deux, nous construisons un petit lecteur à moins de 200 € qui joue cette musique sur la chaîne et se commande avec la télécommande du téléviseur. Je dirige le projet.",
      stakes:
        "Ce projet fonctionne comme une commande d'entreprise : un client, un budget, un calendrier, des contraintes légales, et un résultat que de vrais utilisateurs doivent trouver simple.",
      challenge:
        "En cours de route, le besoin a changé : il fallait aussi lire des vidéos. Nous avons comparé cinq systèmes et changé de logiciel. Plus tard, l'extraction des CD tombait en panne ; en remontant les journaux, j'ai trouvé la cause : une horloge fausse, corrigée par une synchronisation automatique.",
      // Proposition validee telle quelle par Mathis (2026-12-11).
      differently:
        "Poser la question des vidéos dès le cahier des charges : un besoin découvert tôt coûte moins cher à intégrer.",
      next:
        "La suite : raccorder le lecteur au stockage de l'IUT, le tester avec de vrais utilisateurs et passer la recette en janvier 2027.",
    },
    'sae203-commandes': {
      plain:
        "En 1re année, un service informatique suivait ses commandes de matériel et ses réparations dans un fichier Excel. Notre équipe de quatre a créé une application web pour le remplacer. J'étais le chef de projet : je n'écrivais pas le code, j'organisais le travail et je faisais le lien avec le client.",
      stakes:
        "Une application partagée évite les fichiers perdus ou contradictoires, et prévient d'elle-même la personne qui attend sa commande.",
      challenge:
        "Découper le besoin du client en tâches et faire avancer quatre personnes au même rythme, en tenant le client informé à chaque étape.",
      // Proposition validee telle quelle par Mathis (2026-12-11).
      differently:
        "Faire des points d'avancement plus courts et plus fréquents avec l'équipe, pour repérer plus tôt une tâche qui prend du retard.",
      // Proposition validee telle quelle par Mathis (2026-12-11).
      next:
        "Ce premier rôle de chef de projet m'a servi sur Medialys, où je pilote cette fois un projet en sprints.",
    },
    'sae102-iot': {
      plain:
        "Mon premier projet de BUT : un petit boîtier fait d'un mini-ordinateur et de capteurs, qui surveille la température et l'humidité d'une salle serveur.",
      stakes: "Les serveurs craignent la chaleur et l'humidité : les surveiller permet d'intervenir avant la panne.",
    },
  },
  en: {
    'stage-region': {
      plain:
        'During my second-year internship, I worked for the Réunion Regional Council, which runs IT for the island’s public high schools. My job: install, repair and keep up to date everything that keeps schools connected — cables, network boxes, Wi-Fi and phones.',
      stakes:
        'A school without a network means lessons, online exams and administration grinding to a halt. An up-to-date inventory and faulty equipment replaced quickly are what prevent those outages.',
      challenge:
        'Moving from one school to the next, each with its own equipment. I had to diagnose on site: spot a faulty switch, replace it with a reconfigured model, then check that everything was back up.',
      differently: 'Log every intervention as I go from day one, rather than piecing the information together afterwards.',
      next:
        'This internship is what steers me towards network administration and security: I want to get back to hands-on work, with what I am learning in cybersecurity this year on top.',
    },
    'double-parefeu': {
      plain:
        'As a team, we are building the network of a fictional company the way you would for a real one: split into separate zones, with two firewalls from different brands filtering what goes from one zone to another. All on real hardware.',
      stakes:
        'If an attacker gets into one zone, the partitioning keeps them from reaching the rest. And with two firewalls from different vendors, a single flaw is not enough to open everything.',
      challenge:
        'Deploying everything in a few sessions without causing outages. When an address-spoofing alarm and a clock failure appeared, reading the firewall logs is how we found the cause. The log kept at every session and the backups let us roll back without losing anything.',
      differently: 'Agree on the traffic matrix with the whole team before configuring the first device, so everyone starts from the same plan.',
      next: 'What I take into an internship: on a production network, every change is prepared, logged and backed up.',
    },
    soc: {
      plain:
        'We set up a “control tower” that gathers the traces left by computers and the network, spots suspicious behaviour and raises the alarm. I then handled those alerts the way an analyst would: real threat or false alarm?',
      stakes:
        'A company cannot watch its machines by hand. This kind of tool catches an attack early — as long as it does not drown the team in false alarms.',
      challenge:
        'There were too many alerts to handle: 53 critical alerts in a single day. By tuning detection by severity, we brought that down to 7. Of the six alerts handled as tickets, two were false alarms.',
      differently: 'Synchronise the clocks and prepare the tests from the start, before writing the rules: without accurate clocks, there is no reliable timeline.',
      next: 'I now read an alert with perspective. That helps in any team running a network, not only in a SOC.',
    },
    'sae401-ad': {
      plain:
        'We built, on computers, the complete network of a company spread over several sites, then its directory: the system that manages employees’ accounts, passwords and what each person is allowed to access. First on Windows, then on Linux.',
      stakes:
        'This is the heart of IT in most companies: who can log in, to what, with which password rules. Badly configured, it is the first thing attackers go after.',
      challenge:
        'Redoing on Linux what Windows does with wizards. Without them, I had to understand and configure the hidden building blocks myself: DNS, Kerberos and LDAP.',
      differently: 'Write the documentation as the installation goes, so that another administrator could take over the directory without me.',
      next: 'Faced with a login problem, I now know where to look for the cause: in DNS or Kerberos, not only in the interface.',
    },
    pentest: {
      plain:
        'In an isolated lab and with authorisation, I played the attacker: looking for weaknesses in a small company network and seeing how far they lead. I then wrote a report explaining how to fix them.',
      stakes: 'A company orders this kind of audit to find its weaknesses before a real attacker does, and to know which ones to fix.',
      challenge:
        'Going from “I found a flaw” to a useful report: explaining the chain of weaknesses that led to administrator rights, and turning it into concrete fixes.',
      differently: 'Take time-stamped notes during the attack, to write the report faster and without missing anything.',
      next: 'When I configure a device, I now ask myself how an attacker could use it.',
    },
    'siem-audit': {
      plain:
        'Two missions on the fictional network of a research station. First, writing rules that raise an alert when something suspicious happens. Then auditing the machines: checking that they follow security best practice, fixing them and measuring the progress.',
      stakes: 'A scored audit tells a company where it stands, and lets it prove it is improving instead of relying on impressions.',
      challenge:
        'Strengthening a server’s security without breaking anything. I measured before and after every change: the score went from 60 to 82, with no regression.',
      differently: 'Compare my analysis with the local AI’s earlier on, to better understand what it can help me with.',
      next: 'Measuring before and after has become a habit I want to keep for every change on a production system.',
    },
    'ebios-pssi': {
      plain:
        'A freight company on two sites narrowly escaped a ransomware attack. The job: assess its risks with an official method, then write its security rules in terms its management can understand.',
      stakes: 'Management cannot protect everything. This analysis tells them what to protect first, how risky it is, and in which order to act over a year.',
      challenge:
        'Stepping out of technical detail to talk to management: every measure I proposed had to answer a specific, scored risk, or it stood no chance of being accepted.',
      differently: 'Have someone outside the field review the policy, to check it makes sense without me there to explain it.',
      next: 'Even on a technical project, I now ask which risk my work addresses, and I can explain it to a manager.',
    },
    hifiberry: {
      plain:
        'The IUT had a large collection of high-quality music and a hi-fi system, but nothing to connect them. With one teammate, I am building a small player for under €200 that plays that music on the hi-fi and is controlled with the TV remote. I lead the project.',
      stakes:
        'This project works like a client order in a company: a client, a budget, a schedule, legal constraints, and a result real users must find simple.',
      challenge:
        'Midway, the need changed: it also had to play videos. We compared five systems and switched software. Later, CD ripping kept failing; by tracing the logs, I found the cause — a wrong clock, fixed by automatic time synchronisation.',
      differently: 'Raise the video question in the specification itself: a need discovered early costs less to build in.',
      next: 'Next steps: connect the player to the IUT’s storage, test it with real users and pass acceptance in January 2027.',
    },
    'sae203-commandes': {
      plain:
        'In first year, an IT department was tracking its equipment orders and repairs in an Excel file. Our team of four built a web application to replace it. I was the project manager: I did not write the code, I organised the work and was the link with the client.',
      stakes: 'A shared application avoids lost or conflicting files, and notifies the person waiting for their order automatically.',
      challenge: 'Breaking the client’s need down into tasks and keeping four people moving at the same pace, while keeping the client informed at every stage.',
      differently: 'Hold shorter, more frequent check-ins with the team, to spot a task falling behind sooner.',
      next: 'This first project-manager role served me on Medialys, where I am now running a project in sprints.',
    },
    'sae102-iot': {
      plain: 'My first project in the BUT: a small device made of a mini-computer and sensors that monitors the temperature and humidity of a server room.',
      stakes: 'Servers dislike heat and humidity: monitoring them means stepping in before a failure.',
    },
  },
}
