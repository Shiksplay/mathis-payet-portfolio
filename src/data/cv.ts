/**
 * Source de verite unique du contenu du CV (FR / EN).
 *
 * Aucun texte du site ne doit etre ecrit en dur ailleurs : tout passe par ce
 * fichier via le hook `useCv()`. Les deux langues partagent strictement la meme
 * forme (`CvContent`), ce qui garantit qu'aucune cle ne peut manquer d'un cote.
 */

export type Lang = 'fr' | 'en'

export const LANGS: readonly Lang[] = ['fr', 'en'] as const

/**
 * Identifiant stable d'un projet, d'une experience ou d'un engagement.
 *
 * Il ne change pas quand on renumerote la galerie ou qu'on traduit un titre :
 * c'est par lui que le moteur de competences (`competences.ts`) rattache
 * chaque tache a sa realisation. Ajouter une realisation = ajouter son id ici.
 */
export type SourceId =
  | 'stage-region'
  | 'double-parefeu'
  | 'soc'
  | 'sae401-ad'
  | 'pentest'
  | 'siem-audit'
  | 'ebios-pssi'
  | 'hifiberry'
  | 'sae203-commandes'
  | 'sae102-iot'
  | 'xp-stage'
  | 'xp-multisite'
  | 'act-24h'
  | 'act-concours'

export interface Experience {
  id: SourceId
  title: string
  org: string
  type: string
  period: string
  bullets: string[]
}

export interface Education {
  title: string
  org: string
  period: string
}

export interface Activity {
  id: SourceId
  title: string
  period: string
  desc: string
}

export interface LanguageSkill {
  name: string
  level: string
}

/**
 * Projet personnel ou academique.
 *
 * Contenu tire des documents reels de Mathis (rapport de stage, rapport
 * d'audit, portfolio existant) : rien n'est invente ici non plus. Les rares
 * formulations proposees plutot que citees sont signalees par un commentaire
 * `RESSENTI — proposition a valider` a l'endroit exact ou elles apparaissent.
 *
 * LES CHAMPS DETAILLES SONT OPTIONNELS, ET C'EST VOLONTAIRE : la galerie
 * deplie une carte complete quand ils sont renseignes, et retombe sur la carte
 * compacte quand ils ne le sont pas. Un projet peut donc etre ajoute en trois
 * lignes sans casser la section, et enrichi plus tard.
 */
export interface Project {
  id: SourceId
  /** Numero de reference du projet dans la galerie ("01", "02"...). */
  index: string
  title: string
  desc: string
  /** Etiquettes courtes affichees sous la carte. */
  tags: string[]
  /** Projet termine ou en cours — pilote le badge d'etat dans la galerie. */
  status?: 'completed' | 'ongoing'
  /** Periode affichee sur la carte (ex. "Avril – Juin 2026"). */
  period?: string
  /** Une phrase qui situe le projet (cadre, commanditaire). */
  context?: string
  /** Competences reellement mises en oeuvre. */
  skills?: string[]
  /** Bilan : resultats concrets et livrables. */
  outcome?: string
  /** Ressenti personnel, a la premiere personne. */
  reflection?: string
}

export interface CvContent {
  name: string
  title: string
  location: string
  phone: string
  email: string
  linkedin: string
  availability: string
  /** Accroche courte du portfolio, affichee sous le nom dans le hero. */
  tagline: string
  profile: string
  projects: Project[]
  experiences: Experience[]
  education: Education[]
  // Les competences ne sont plus ici : elles vivent dans `competences.ts`,
  // rattachees aux taches qui les prouvent (moteur de competences).
  activities: Activity[]
  languages: LanguageSkill[]
  interests: string[]
}

export const cv: Record<Lang, CvContent> = {
  fr: {
    name: 'Mathis Payet',
    title: 'Réseaux & Télécommunications — Cybersécurité',
    location: 'Le Tampon, La Réunion (97430)',
    phone: '06 92 46 38 59',
    email: 'mathis.payet@rt-iut.re',
    linkedin: 'https://linkedin.com/in/mathis-payet-a45379341',
    availability: 'Disponible pour une alternance — année scolaire 2026-2027',
    tagline: 'Étudiant passionné par la programmation et le développement',
    profile:
      "Étudiant entrant en 3e année de BUT Réseaux et Télécommunications, parcours Cybersécurité, à l'IUT de La Réunion. Je recherche une alternance en administration et sécurité des réseaux pour l'année scolaire 2026-2027. Curieux et rigoureux, je souhaite mettre en pratique mes compétences en configuration, sécurisation et gestion d'infrastructures réseau au sein d'une équipe technique.",
    // ORDRE DE LA GALERIE : reseau et securite d'abord. La page sert une
    // recherche d'alternance en administration et securite des reseaux — le
    // premier projet lu doit etre celui qui parle a ce recruteur-la.
    projects: [
      {
        id: 'stage-region',
        index: '01',
        status: 'completed',
        period: 'Avril – Juin 2026',
        title: 'Infrastructure réseau des lycées — Région Réunion',
        context:
          "Stage de BUT2 au service E-éducation de la Direction de l'Éducation et de la Vie Lycéenne (DEVL), sur le parc des lycées publics réunionnais.",
        desc: 'Administration, déploiement et maintenance sur le terrain des réseaux des lycées : commutation, mobilité Wi-Fi, téléphonie sur IP et gestion de parc.',
        tags: ['Réseau', 'Switching', 'Wi-Fi', 'ToIP', 'GLPI'],
        skills: [
          'Commutateurs HPE 2510/2530 & Aruba 6000/6100 (CLI SSH/Console)',
          'Contrôleurs Aruba Instant On & Ubiquiti UniFi',
          'VLANs, trunks, SNMP',
          'Bornes Wi-Fi : adoption contrôleur + installation physique',
          'Brassage cuivre RJ45 & fibre optique',
          'GLPI 9 / FusionInventory',
          'Serveur ToIP Asterisk (PJSIP, Yealink SIP-T33G, Linphone)',
        ],
        outcome:
          "Inventaire GLPI mis à jour sur 43 lycées (IP et modèles), déploiement de bornes Wi-Fi avec couverture de l'internat de Roland Garros, remplacement de switchs défectueux (2530 → Aruba 1830 reconfigurés), et mise en service d'un serveur ToIP de secours au lycée Ambroise Vollard — appels validés entre softphone Linphone et postes physiques.",
        // Tire du bilan de la soutenance de stage : ce sont ses mots.
        reflection:
          "Ce stage a confirmé mon intérêt pour les réseaux : passer de la configuration en ligne de commande au brassage des baies m'a montré concrètement ce que représente l'administration d'un parc à grande échelle.",
      },
      {
        // Source : journal de TP de l'equipe 6 (RT3/R509 CYBER). Aucune
        // adresse, aucun numero de serie ni identifiant sur la page publique.
        id: 'double-parefeu',
        index: '02',
        status: 'ongoing',
        period: 'Déc. 2026 – en cours',
        title: 'Architecture sécurisée à deux niveaux de pare-feu (Stormshield + Fortigate)',
        context:
          'TP du module R5.Cyber.09 (Architectures sécurisées), mené en équipe sur du matériel réel : un Fortigate 60F en frontal, un Stormshield SN310 en pare-feu interne et un commutateur cœur de réseau.',
        desc: "Conception et déploiement d'une architecture cloisonnée en zones (DMZ, serveurs web, infrastructure, relais, utilisateurs), reliées par des VLAN 802.1Q et filtrées par deux pare-feu de constructeurs différents.",
        tags: ['Pare-feu', 'Stormshield', 'Fortigate', 'VLAN', 'VPN IPsec'],
        skills: [
          'Pare-feu Stormshield SNS : interfaces, filtrage, administration restreinte',
          'Pare-feu Fortigate 60F',
          'VLAN 802.1Q & trunks sur le switch cœur',
          "Plan d'adressage & matrice des flux",
          'Répartition de charge HAProxy (Apache HTTP/HTTPS)',
          'VPN IPsec site à site',
          'Annuaire LDAP pour les comptes administrateurs',
          'Synchronisation NTP & journalisation',
        ],
        outcome:
          "Six zones en service derrière les deux pare-feu, administration limitée à la zone utilisateurs, serveurs web Apache en HTTP et HTTPS derrière un répartiteur HAProxy qui alterne bien entre les deux serveurs. Tunnel VPN IPsec monté avec une autre équipe et validé par les journaux ; configurations sauvegardées à chaque séance.",
        // Ressenti de Mathis, legerement reformule (valide le 2026-12-10).
        reflection:
          "Ce projet m'a fait comprendre à quel point il est difficile de déployer une architecture sécurisée complète en peu de temps, tout en évitant au maximum les pannes.",
      },
      {
        // Source : README, etat d'avancement et comptes rendus TP1-TP3
        // (RT3/R511 CYBER).
        id: 'soc',
        index: '03',
        status: 'completed',
        period: 'Sept. – Nov. 2026',
        title: 'Supervision de la sécurité & SOC niveau 1 (Wazuh + Suricata)',
        context:
          'Module R5.Cyber.11 (Supervision de la sécurité), en équipe de trois : une chaîne de cybersurveillance reproductible sur quatre machines virtuelles.',
        desc: "Collecte des journaux Linux, Windows et pare-feu dans le SIEM Wazuh, détection réseau par l'IDS Suricata sur OPNsense, puis traitement des alertes comme un analyste SOC de niveau 1.",
        tags: ['SOC', 'SIEM', 'Wazuh', 'Suricata', 'OPNsense'],
        skills: [
          'SIEM Wazuh : agents Linux & Windows, réception syslog',
          'IDS Suricata sur le pare-feu OPNsense',
          'Décodeurs & règles de détection Wazuh',
          'Tests positifs et négatifs (wazuh-logtest)',
          'Dashboard SOC (Wazuh Dashboard)',
          "Ticketing GLPI & workflow de traitement d'incident",
          'Synchronisation NTP (chrony)',
          'Scripts Python & PowerShell',
        ],
        outcome:
          'Quatre sources remontées de bout en bout. Un décodeur Suricata et cinq règles de détection, chacune validée par un test positif et un test négatif ; le réglage par sévérité ramène les alertes IDS critiques de 53 à 7 sur une journée. Six alertes réelles traitées en tickets GLPI, dont deux faux positifs identifiés, avec des réglages proposés pour les éviter.',
        // Ressenti propose, valide tel quel par Mathis (2026-12-10).
        reflection:
          "Traiter de vraies alertes m'a appris qu'un SOC ne se juge pas au nombre d'alertes : reconnaître un faux positif et réduire le bruit compte autant que détecter.",
      },
      {
        // Sources : compte rendu TP4 (annexes 1 a 7) et TD Samba 4 / Kerberos
        // (RT2/SAE401), et l'experience « infrastructure multisite » du CV :
        // Mathis a confirme que c'est la meme SAE. La ferme RDS et les scripts
        // PowerShell, annonces dans le rapport mais sans annexe, ne sont PAS cites.
        id: 'sae401-ad',
        index: '04',
        status: 'completed',
        period: 'Déc. 2025 – Mars 2026',
        title: 'SAÉ 4.Cyber.01 — Infrastructure multisite sécurisée & Active Directory',
        context:
          "SAÉ « Sécuriser un système d'information » du BUT2 : concevoir le réseau sécurisé d'une entreprise multisite et centraliser ses identités, sous Windows Server en équipe de trois, puis sous Linux avec Samba 4.",
        desc: "Déploiement d'un réseau virtuel multisite relié par VPN, avec ses services et sa sécurité, puis d'un domaine Active Directory complet (annuaire, DNS, DHCP, groupes par service, stratégies de groupe durcies), repris sous Linux avec Samba 4.",
        tags: ['Active Directory', 'VPN', 'Pare-feu', 'Windows Server', 'Samba 4'],
        skills: [
          'Réseau virtuel multisite relié par VPN (VMware)',
          'Proxy Squid, certificats SSL, accès RDP',
          "Pare-feu, ACL & tests d'intrusion",
          "Windows Server : AD DS, DNS intégré à l'AD, DHCP",
          "Unités d'organisation, groupes de sécurité & partages (moindre privilège)",
          'GPO de mots de passe conformes aux recommandations ANSSI',
          'Second contrôleur de domaine, postes Windows 10 intégrés',
          'Samba 4 en contrôleur de domaine sous Linux (DNS, DHCP, NAT)',
          'Authentification Kerberos / NTLMv2, annuaire LDAP',
        ],
        outcome:
          "Réseau multisite opérationnel, sites reliés par VPN, protégé par pare-feu et ACL puis éprouvé par des tests d'intrusion. Domaine avec postes Windows 10 intégrés, cinq services métier cloisonnés par unités d'organisation, et un second contrôleur de domaine. Sous Linux : contrôleur Samba 4, authentification Kerberos et NTLMv2 vérifiée.",
        // Ressenti propose, valide tel quel par Mathis (2026-12-10).
        reflection:
          "Monter le même annuaire sous Windows puis sous Linux m'a montré ce qu'il y a derrière les assistants de l'Active Directory : du DNS, du Kerberos et du LDAP.",
      },
      {
        // REGISTRE VOLONTAIRE : methodologie, competences et recommandations.
        // Le pas-a-pas d'exploitation du rapport (commandes, payloads, modules,
        // hashes, identifiants) n'a rien a faire sur une page publique — et ce
        // n'est pas ce qu'un recruteur securite y cherche. On decrit ce qui a
        // ete fait et appris, pas de quoi rejouer l'attaque.
        id: 'pentest',
        index: '05',
        status: 'completed',
        period: 'Nov. 2025 – Janv. 2026',
        title: "Audit technique & test d'intrusion (SAÉ cybersécurité)",
        context:
          "SAÉ de découverte du pentesting : audit d'intrusion d'une infrastructure cible en laboratoire isolé, sur des environnements Linux et Windows.",
        desc: "Test d'intrusion mené de bout en bout, de la reconnaissance réseau jusqu'à la compromission du domaine, suivi d'un rapport d'audit et de recommandations.",
        tags: ['Pentest', 'Sécurité offensive', 'Nmap', 'Metasploit'],
        skills: [
          'Reconnaissance réseau (Nmap)',
          'Exploitation de vulnérabilités connues (Metasploit)',
          'Mouvement latéral & pivoting réseau',
          'Élévation de privilèges',
          'Récupération et cassage de hashes (John the Ripper)',
          'Post-exploitation',
          "Rédaction d'un rapport d'audit",
        ],
        outcome:
          "Compromission de trois machines cibles (un serveur Linux, des postes Windows 7 et 10) jusqu'à l'obtention de privilèges administrateur, mettant en évidence une chaîne de vulnérabilités critiques : services obsolètes, mauvaises configurations et secrets exposés. Rédaction de recommandations de remédiation : désactivation des protocoles obsolètes, application des correctifs, durcissement des configurations et surveillance des journaux.",
        // Ressenti de Mathis, legerement reformule (valide le 2026-12-10).
        reflection:
          "En me mettant à la place de l'attaquant, j'ai vu la défense autrement. Comprendre comment une infrastructure finit par céder m'a donné envie de me tourner vers le durcissement et la sécurisation des réseaux, plus que vers l'offensif.",
      },
      {
        // Source : README et journaux des actes 2 et 3 (RT3/R510 CYBER).
        // Chiffres repris tels quels des resultats cles.
        id: 'siem-audit',
        index: '06',
        status: 'completed',
        period: 'Oct. – Déc. 2026',
        title: 'SIEM, détection as code & audit de sécurité',
        context:
          "Module R5.Cyber.10, en laboratoire sur l'infrastructure fictive d'une base scientifique (quatre machines virtuelles), en deux temps : détecter, puis auditer.",
        desc: "Côté détection : des règles Sigma converties en requêtes Loki et en alertes Grafana envoyées sur Discord. Côté audit : contrôles de conformité, de vulnérabilités et de l'Active Directory, suivis du durcissement des machines.",
        tags: ['SIEM', 'Sigma', 'Audit', 'Durcissement', 'CIS'],
        skills: [
          'SSO Active Directory ↔ Nextcloud (LDAP)',
          'Règles Sigma → LogQL (Loki / Grafana)',
          'Alerting as code & notifications Discord',
          'Audit de conformité CIS (OpenSCAP) & Lynis',
          'Durcissement Linux',
          "Scan de vulnérabilités d'images Docker (Syft / Grype)",
          'Audit Active Directory (PingCastle) & remédiation',
          'Git pour versionner les détections',
          "Rapport d'audit assisté par une IA locale (Ollama)",
        ],
        outcome:
          "Serveur Linux durci : indice Lynis de 60 à 82, conformité CIS niveau 1 de 66 % à 82,4 %, sans aucune régression. Annuaire audité puis corrigé : risque lié aux comptes à privilèges ramené de 50 à 10 (PingCastle). Détections versionnées sous Git, avec la règle Sigma comme source unique des alertes. Rapport d'audit consolidé qui compare mon analyse manuelle à celle d'un modèle d'IA local.",
        // Ressenti de Mathis, legerement reformule (valide le 2026-12-10).
        reflection:
          "J'ai pris l'habitude de mesurer avant et après chaque changement. Voir le score monter sans rien casser me rassure bien plus qu'une liste de réglages appliqués sans vérifier.",
      },
      {
        // Source : PSSI AeroFret et classeur EBIOS RM (RT3/SAE5.CYBER03).
        id: 'ebios-pssi',
        index: '07',
        status: 'completed',
        period: 'Oct. 2026',
        title: 'SAÉ 5.Cyber.03 — Analyse de risques EBIOS RM & PSSI',
        context:
          "Cas d'AeroFret, PME de fret répartie sur deux sites et victime d'une tentative de rançongiciel : analyser ses risques, puis écrire la politique de sécurité de son système d'information.",
        desc: "Analyse de risques selon la méthode EBIOS Risk Manager de l'ANSSI, puis rédaction d'une PSSI : objectifs de sécurité, règles organisationnelles, mesures techniques et plan de réponse aux incidents.",
        tags: ['EBIOS RM', 'PSSI', 'Gouvernance', 'Analyse de risques'],
        skills: [
          'Méthode EBIOS Risk Manager (ANSSI)',
          "Rédaction d'une PSSI",
          'Objectifs de sécurité, RTO / RPO',
          'Segmentation réseau & pare-feu nouvelle génération',
          'Stratégie de sauvegarde 3-2-1-1-0',
          'Plan de réponse aux incidents',
          "Continuité et reprise d'activité (PCA / PRA)",
          'Conformité RGPD',
        ],
        outcome:
          "Cinq risques prioritaires traités : rançongiciel par hameçonnage, intrusion par un service exposé, prise de contrôle de l'AD, exfiltration de données et fraude au virement. Les mesures proposées ramènent le risque moyen de 8,8 à 3,7 sur 16, sans risque critique résiduel, avec une feuille de route sur douze mois.",
        // Ressenti de Mathis, legerement reformule (valide le 2026-12-10).
        reflection:
          "En passant de la technique à la gouvernance, j'ai appris à relier chaque mesure à un risque précis. C'est ce qui permet à une direction de comprendre une recommandation et de l'accepter.",
      },
      {
        // Source : recapitulatif Medialys fourni par Mathis (etat au 2026-12-10)
        // et doc "SAE501" du Drive RT. Ne presenter comme realise que ce qui l'est :
        // nommage automatique = concu ; NAS, tests utilisateurs, recette = prevus.
        // Pas d'IP, de nom d'hote ni de titre d'oeuvre ; pas de marque comme logo.
        id: 'hifiberry',
        index: '08',
        status: 'ongoing',
        period: 'Oct. 2026 – janv. 2027',
        title: 'SAÉ 5.01 & 5.02 — Lecteur multimédia hi-fi en réseau « Medialys »',
        context:
          "Projet de BUT3 commandé par l'IUT, mené en binôme avec Matthias Zamidio ; j'en suis le chef de projet et le Scrum master. L'IUT a une médiathèque sans perte sur un NAS et une chaîne hi-fi dans sa salle d'écoute, mais rien ne les reliait : la musique restait stockée et la chaîne muette.",
        desc: "Un lecteur multimédia à moins de 200 €, construit sur un Raspberry Pi, qui relie la médiathèque de l'IUT à sa chaîne d'écoute en qualité hi-fi (jusqu'à 24 bits / 192 kHz, sans rééchantillonnage) et se pilote à la télécommande du téléviseur.",
        tags: ['Gestion de projet', 'Raspberry Pi', 'Linux embarqué', 'Audio hi-fi', 'RGPD'],
        skills: [
          'Cahier des charges, sprints agiles, Gantt et registre des risques',
          'LibreELEC / Kodi sur Raspberry Pi 4',
          'Sortie numérique S/PDIF, lecture bit-perfect, FLAC',
          'Scripts shell sous BusyBox',
          'Diagnostic par les journaux (kodi.log, dmesg)',
          "RGPD, droit d'auteur et licences libres",
        ],
        outcome:
          "Le pilotage est en place : un cahier des charges complet (6 scénarios d'usage, 21 exigences légales), 7 sprints sur 28 séances, 15 livrables, 14 scénarios de recette et un registre de 10 risques. Le lecteur tourne sous LibreELEC avec la carte S/PDIF, extrait les CD audio en FLAC et copie les DVD non protégés en image disque. Le rangement automatique de la musique est conçu ; le raccordement au NAS, les tests avec des utilisateurs et la recette sont prévus pour janvier 2027.",
        // Ressenti de Mathis, legerement reformule (valide le 2026-12-10).
        reflection:
          "Découvrir les outils multimédias open source et m'en servir pour monter un vrai système audiophile et vidéo m'a passionné. Penser à l'expérience de l'utilisateur final nous a donné encore plus envie de perfectionner le projet jusque dans les détails.",
      },
      {
        // Source : RT1/sae_203 (presentation de l'equipe : roles et planning).
        // Mathis y etait UNIQUEMENT chef de projet (confirme par lui) : le code
        // (interface, API, base, e-mails) est celui de ses coequipiers. Rien ici
        // ne doit lui attribuer une part de developpement.
        id: 'sae203-commandes',
        index: '09',
        status: 'completed',
        period: 'Avril – Juin 2025',
        title: 'SAÉ 2.03 — Application web de suivi des commandes et du SAV',
        context:
          "Projet de BUT1 en équipe de quatre, dont j'étais chef de projet : remplacer le fichier Excel avec lequel un service informatique suivait ses commandes et son SAV.",
        desc: "Conduite du projet d'une application web qui centralise les commandes, les fournisseurs et le SAV, et prévient le demandeur par e-mail quand le statut de sa commande change.",
        tags: ['Gestion de projet', 'Coordination', "Travail d'équipe", 'Application web'],
        skills: [
          'Recueil du besoin client & cahier des charges',
          'Planning et jalons, de la réunion client à la livraison',
          "Coordination d'une équipe de quatre (interface, API, base de données, e-mails)",
          "Points d'étape avec le client (bilan de mi-projet)",
          "Présentation du projet et de l'équipe",
        ],
        outcome:
          "Sous ma coordination, l'équipe a produit une interface web de suivi, une API pour les commandes et les fournisseurs, une base de données et des notifications par e-mail à chaque changement de statut d'une commande.",
        // Ressenti de Mathis, legerement reformule (valide le 2026-12-10).
        reflection:
          "C'était mon premier rôle de chef de projet. Je n'écrivais pas le code, mais je devais découper le besoin du client en tâches et faire avancer quatre personnes au même rythme. J'y ai appris à organiser et à suivre le travail d'une équipe.",
      },
      {
        // Carte COMPACTE, volontairement : cv.ts ne contient rien de plus sur ce
        // projet que son titre, sa description et ses etiquettes. Inventer un
        // bilan serait exactement ce que ce fichier interdit. Les champs
        // optionnels sont faits pour ca — la galerie s'adapte.
        id: 'sae102-iot',
        index: '10',
        title: 'SAÉ 1.02 — Système de mesure Température/Hygrométrie avec Raspberry Pi',
        desc: "Système de supervision de la température et de l'humidité d'une salle serveur",
        tags: ['IoT', 'Raspberry Pi', 'Capteurs'],
      },
    ],
    experiences: [
      {
        id: 'xp-stage',
        title: 'Assistance technique & projets informatiques',
        org: "Région Réunion – Direction de l'Éducation et de la Vie Lycéenne (E-éducation secteur sud et est)",
        type: 'Stage en milieu professionnel',
        period: 'Avril – Juin 2026',
        bullets: [
          'Assistance au référent technique et sur des projets, en collaboration avec les assistants de maintenance informatique',
          "Mise en place d'une solution de ToIP (Asterisk)",
          "Montée en compétences sur l'inventaire GLPI, la configuration de switchs, le câblage réseau et la configuration de bornes Wi-Fi",
        ],
      },
      {
        // Meme SAE que le projet 04 (confirme par Mathis) : ici le resume,
        // la-bas le detail. Ses taches sont rattachees au projet 04.
        id: 'xp-multisite',
        title: "Conception & déploiement d'une infrastructure réseau multisite sécurisée",
        org: 'IUT de La Réunion, BUT RT2',
        type: 'Projet académique — SAÉ 4.Cyber.01',
        period: 'Déc. 2025 – Mars 2026',
        bullets: [
          "Conception et déploiement d'un réseau virtuel pour une entreprise multisite avec VPN (VMware)",
          'Configuration des services réseau : adressage IP/DHCP, serveurs internes, interconnexion des équipements, proxy Squid, certificats SSL, RDP, Active Directory',
          "Sécurisation du réseau : pare-feu, ACL, tests d'intrusion (pentesting)",
        ],
      },
    ],
    education: [
      {
        title: 'BUT Réseaux et Télécommunications, parcours Cybersécurité',
        org: 'IUT de La Réunion – Saint-Pierre',
        period: '2024 – 2027',
      },
      {
        title: 'Baccalauréat STI2D – mention Très Bien',
        org: 'Lycée Roland Garros, Le Tampon',
        period: '2021 – 2024',
      },
    ],
    activities: [
      {
        id: 'act-24h',
        title: "Les 24h de l'innovation, La Réunion",
        period: '2021 & 2022',
        desc: 'Travail en équipe sur des projets innovants – gestion du temps et prise de parole en public',
      },
      {
        id: 'act-concours',
        title: 'Concours académique de technologie, La Réunion – 3e place',
        period: '2023',
        desc: "Capacité à fédérer une équipe – expérience en gestion de groupe et en travail d'équipe",
      },
    ],
    languages: [{ name: 'Anglais', level: 'C1 (courant)' }],
    interests: ['Nouvelles technologies', 'Maintenance et optimisation PC', 'Sport automobile'],
  },
  en: {
    name: 'Mathis Payet',
    title: 'Networks & Telecommunications — Cybersecurity',
    location: 'Le Tampon, Réunion Island (97430)',
    phone: '+262 6 92 46 38 59',
    email: 'mathis.payet@rt-iut.re',
    linkedin: 'https://linkedin.com/in/mathis-payet-a45379341',
    availability: 'Available for a work-study program — 2026-2027 academic year',
    tagline: 'Student passionate about programming and software development',
    profile:
      'Third-year student in the Networks & Telecommunications program (BUT RT), Cybersecurity track, at IUT de La Réunion. Looking for a work-study position in network administration and security for the 2026-2027 academic year. Curious and rigorous, I want to put my configuration, hardening, and network infrastructure management skills into practice within a technical team.',
    // Meme ordre qu'en FR : reseau et securite d'abord.
    projects: [
      {
        id: 'stage-region',
        index: '01',
        status: 'completed',
        period: 'April – June 2026',
        title: 'School Network Infrastructure — Réunion Regional Council',
        context:
          "Second-year internship with the e-education team of the Education & School Life Department (DEVL), across Réunion's public high schools.",
        desc: 'Hands-on administration, deployment and maintenance of school networks: switching, Wi-Fi mobility, IP telephony and asset management.',
        tags: ['Networking', 'Switching', 'Wi-Fi', 'VoIP', 'GLPI'],
        skills: [
          'HPE 2510/2530 & Aruba 6000/6100 switches (CLI SSH/Console)',
          'Aruba Instant On & Ubiquiti UniFi controllers',
          'VLANs, trunks, SNMP',
          'Wi-Fi access points: controller adoption + physical install',
          'RJ45 copper & fibre patching',
          'GLPI 9 / FusionInventory',
          'Asterisk VoIP server (PJSIP, Yealink SIP-T33G, Linphone)',
        ],
        outcome:
          'GLPI inventory updated across 43 high schools (IPs and models), Wi-Fi access points deployed with full coverage of the Roland Garros boarding school, faulty switches replaced (2530 → reconfigured Aruba 1830), and a backup VoIP server brought online at Ambroise Vollard high school — calls validated between a Linphone softphone and physical handsets.',
        // Tire du bilan de la soutenance de stage : ce sont ses mots.
        reflection:
          'This internship confirmed my interest in networking: going from command-line configuration to physically patching the racks gave me a concrete sense of what administering a large-scale estate really involves.',
      },
      {
        // Sources : voir la version FR.
        id: 'double-parefeu',
        index: '02',
        status: 'ongoing',
        period: 'Dec. 2026 – ongoing',
        title: 'Two-tier Firewall Security Architecture (Stormshield + Fortigate)',
        context:
          'Lab project for the R5.Cyber.09 module (Secure Architectures), run as a team on real hardware: a Fortigate 60F at the edge, a Stormshield SN310 as the internal firewall and a core switch.',
        desc: 'Designed and deployed an architecture segmented into zones (DMZ, web servers, infrastructure, relay, users), connected through 802.1Q VLANs and filtered by two firewalls from different vendors.',
        tags: ['Firewalling', 'Stormshield', 'Fortigate', 'VLAN', 'IPsec VPN'],
        skills: [
          'Stormshield SNS firewall: interfaces, filtering, restricted administration',
          'Fortigate 60F firewall',
          '802.1Q VLANs & trunks on the core switch',
          'IP addressing plan & flow matrix',
          'HAProxy load balancing (Apache HTTP/HTTPS)',
          'Site-to-site IPsec VPN',
          'LDAP directory for administrator accounts',
          'NTP synchronisation & logging',
        ],
        outcome:
          'Six zones running behind the two firewalls, administration restricted to the users zone, Apache web servers over HTTP and HTTPS behind an HAProxy load balancer that correctly alternates between both servers. IPsec VPN tunnel set up with another team and validated through the logs; configurations backed up after every session.',
        // Ressenti de Mathis, legerement reformule (valide le 2026-12-10).
        reflection:
          'This project showed me how hard it is to deploy a complete secure architecture in a short time while keeping outages to a minimum.',
      },
      {
        id: 'soc',
        index: '03',
        status: 'completed',
        period: 'Sept. – Nov. 2026',
        title: 'Security Monitoring & Tier-1 SOC (Wazuh + Suricata)',
        context:
          'R5.Cyber.11 module (Security Monitoring), in a team of three: a reproducible cyber-monitoring pipeline across four virtual machines.',
        desc: 'Collected Linux, Windows and firewall logs in the Wazuh SIEM, added network detection with the Suricata IDS on OPNsense, then handled alerts as a tier-1 SOC analyst.',
        tags: ['SOC', 'SIEM', 'Wazuh', 'Suricata', 'OPNsense'],
        skills: [
          'Wazuh SIEM: Linux & Windows agents, syslog ingestion',
          'Suricata IDS on the OPNsense firewall',
          'Wazuh decoders & detection rules',
          'Positive and negative testing (wazuh-logtest)',
          'SOC dashboard (Wazuh Dashboard)',
          'GLPI ticketing & incident handling workflow',
          'NTP synchronisation (chrony)',
          'Python & PowerShell scripting',
        ],
        outcome:
          'Four sources collected end to end. One Suricata decoder and five detection rules, each validated by a positive and a negative test; severity-based tuning brings critical IDS alerts down from 53 to 7 over a day. Six real alerts handled as GLPI tickets, including two false positives identified, with tuning proposed to prevent them.',
        // Ressenti propose, valide tel quel par Mathis (2026-12-10).
        reflection:
          'Handling real alerts taught me that a SOC is not judged by its alert count: recognising a false positive and cutting the noise matters as much as detection.',
      },
      {
        id: 'sae401-ad',
        index: '04',
        status: 'completed',
        period: 'Dec. 2025 – Mar. 2026',
        title: 'SAÉ 4.Cyber.01 — Secure Multi-site Infrastructure & Active Directory',
        context:
          'Second-year project "Securing an information system": designing the secure network of a multi-site company and centralising its identities, on Windows Server in a team of three, then on Linux with Samba 4.',
        desc: 'Deployed a virtual multi-site network linked by VPN, with its services and security, then a complete Active Directory domain (directory, DNS, DHCP, per-department groups, hardened group policies), rebuilt on Linux with Samba 4.',
        tags: ['Active Directory', 'VPN', 'Firewalling', 'Windows Server', 'Samba 4'],
        skills: [
          'Virtual multi-site network linked by VPN (VMware)',
          'Squid proxy, SSL certificates, RDP access',
          'Firewalls, ACLs & penetration testing',
          'Windows Server: AD DS, AD-integrated DNS, DHCP',
          'Organisational units, security groups & shares (least privilege)',
          'Password GPOs following ANSSI recommendations',
          'Second domain controller, Windows 10 clients joined',
          'Samba 4 as a domain controller on Linux (DNS, DHCP, NAT)',
          'Kerberos / NTLMv2 authentication, LDAP directory',
        ],
        outcome:
          'Working multi-site network, sites linked by VPN, protected by firewalls and ACLs, then put to the test with penetration tests. Domain with Windows 10 clients joined, five business departments separated by organisational units, and a second domain controller. On Linux: a Samba 4 controller, Kerberos and NTLMv2 authentication verified.',
        // Ressenti propose, valide tel quel par Mathis (2026-12-10).
        reflection:
          "Building the same directory on Windows and then on Linux showed me what sits behind Active Directory's wizards: DNS, Kerberos and LDAP.",
      },
      {
        // Voir la version FR : registre methodologie / recommandations, jamais
        // le pas-a-pas d'exploitation.
        id: 'pentest',
        index: '05',
        status: 'completed',
        period: 'Nov. 2025 – Jan. 2026',
        title: 'Technical Audit & Penetration Test (cybersecurity project)',
        context:
          'Introductory penetration-testing project: an intrusion audit of a target infrastructure in an isolated lab, across Linux and Windows environments.',
        desc: 'End-to-end penetration test, from network reconnaissance to domain compromise, followed by an audit report and remediation recommendations.',
        tags: ['Pentest', 'Offensive Security', 'Nmap', 'Metasploit'],
        skills: [
          'Network reconnaissance (Nmap)',
          'Exploitation of known vulnerabilities (Metasploit)',
          'Lateral movement & network pivoting',
          'Privilege escalation',
          'Hash recovery and cracking (John the Ripper)',
          'Post-exploitation',
          'Audit reporting',
        ],
        outcome:
          'Compromised three target machines (a Linux server, Windows 7 and 10 workstations) up to administrator privileges, exposing a chain of critical weaknesses: outdated services, misconfigurations and exposed secrets. Produced remediation recommendations: disabling obsolete protocols, applying patches, hardening configurations and monitoring logs.',
        // Ressenti de Mathis, legerement reformule (valide le 2026-12-10).
        reflection:
          "Putting myself in the attacker's shoes changed how I see defence. Seeing how an infrastructure ends up giving way made me want to focus on hardening and securing networks rather than on offensive work.",
      },
      {
        id: 'siem-audit',
        index: '06',
        status: 'completed',
        period: 'Oct. – Dec. 2026',
        title: 'SIEM, Detection as Code & Security Audit',
        context:
          "R5.Cyber.10 module, in a lab built on a fictional scientific base's infrastructure (four virtual machines), in two stages: detect, then audit.",
        desc: 'Detection side: Sigma rules converted into Loki queries and Grafana alerts sent to Discord. Audit side: compliance, vulnerability and Active Directory checks, followed by hardening of the machines.',
        tags: ['SIEM', 'Sigma', 'Audit', 'Hardening', 'CIS'],
        skills: [
          'Active Directory ↔ Nextcloud SSO (LDAP)',
          'Sigma rules → LogQL (Loki / Grafana)',
          'Alerting as code & Discord notifications',
          'CIS compliance audit (OpenSCAP) & Lynis',
          'Linux hardening',
          'Docker image vulnerability scanning (Syft / Grype)',
          'Active Directory audit (PingCastle) & remediation',
          'Git for versioning detections',
          'Audit report assisted by a local AI model (Ollama)',
        ],
        outcome:
          'Hardened a Linux server: Lynis index from 60 to 82, CIS level 1 compliance from 66% to 82.4%, with no regression. Audited then fixed the directory: privileged-account risk brought down from 50 to 10 (PingCastle). Detections versioned in Git, with the Sigma rule as the single source of the alerts. Consolidated audit report comparing my manual analysis with that of a local AI model.',
        // Ressenti de Mathis, legerement reformule (valide le 2026-12-10).
        reflection:
          'I got into the habit of measuring before and after every change. Watching the score go up without breaking anything reassures me far more than a list of settings applied without checking.',
      },
      {
        id: 'ebios-pssi',
        index: '07',
        status: 'completed',
        period: 'Oct. 2026',
        title: 'SAÉ 5.Cyber.03 — EBIOS RM Risk Analysis & Security Policy',
        context:
          'Case study of AeroFret, a two-site freight SME hit by a ransomware attempt: analyse its risks, then write the security policy for its information system.',
        desc: "Risk analysis following ANSSI's EBIOS Risk Manager method, then an information security policy: security objectives, organisational rules, technical measures and an incident response plan.",
        tags: ['EBIOS RM', 'Security Policy', 'Governance', 'Risk Analysis'],
        skills: [
          'EBIOS Risk Manager method (ANSSI)',
          'Writing an information security policy',
          'Security objectives, RTO / RPO',
          'Network segmentation & next-generation firewalls',
          '3-2-1-1-0 backup strategy',
          'Incident response plan',
          'Business continuity & disaster recovery (BCP / DRP)',
          'GDPR compliance',
        ],
        outcome:
          'Five priority risks addressed: phishing-borne ransomware, intrusion through an exposed service, Active Directory takeover, data exfiltration and payment fraud. The proposed measures bring the average risk down from 8.8 to 3.7 out of 16, with no critical residual risk, along with a twelve-month roadmap.',
        // Ressenti de Mathis, legerement reformule (valide le 2026-12-10).
        reflection:
          'Moving from technical work to governance taught me to tie every measure to a specific risk. That is what lets management understand a recommendation and accept it.',
      },
      {
        id: 'hifiberry',
        index: '08',
        status: 'ongoing',
        period: 'Oct. 2026 – Jan. 2027',
        title: 'SAÉ 5.01 & 5.02 — “Medialys” networked hi-fi media player',
        context:
          "Final-year project commissioned by the IUT and carried out in a pair with Matthias Zamidio; I am the project manager and Scrum master. The IUT had a lossless music library on a NAS and a hi-fi system in its listening room, but nothing connected them: the music stayed stored and the system stayed silent.",
        desc: "A media player under €200, built on a Raspberry Pi, that connects the IUT's library to its listening system in hi-fi quality (up to 24-bit / 192 kHz, no resampling) and is controlled with the TV remote.",
        tags: ['Project Management', 'Raspberry Pi', 'Embedded Linux', 'Hi-fi Audio', 'GDPR'],
        skills: [
          'Specifications, agile sprints, Gantt chart and risk register',
          'LibreELEC / Kodi on a Raspberry Pi 4',
          'S/PDIF digital output, bit-perfect playback, FLAC',
          'Shell scripting on BusyBox',
          'Troubleshooting from logs (kodi.log, dmesg)',
          'GDPR, copyright and open-source licences',
        ],
        outcome:
          "Project management is in place: complete specifications (6 use cases, 21 legal requirements), 7 sprints over 28 sessions, 15 deliverables, 14 acceptance scenarios and a register of 10 risks. The player runs LibreELEC with the S/PDIF board, rips audio CDs to FLAC and copies unprotected DVDs to disk images. Automatic music tagging is designed; connecting to the NAS, user testing and acceptance are planned for January 2027.",
        // Ressenti de Mathis, legerement reformule (valide le 2026-12-10).
        reflection:
          "Discovering open-source media tools and using them to build a genuine audiophile and video system was fascinating. Keeping the end user's experience in mind made us all the more determined to polish the project down to the last detail.",
      },
      {
        id: 'sae203-commandes',
        index: '09',
        status: 'completed',
        period: 'April – June 2025',
        title: 'SAÉ 2.03 — Order & After-sales Tracking Web App',
        context:
          'First-year project in a team of four, which I led as project manager: replacing the Excel file an IT department used to track its orders and after-sales requests.',
        desc: 'Managed the project for a web application that centralises orders, suppliers and after-sales requests, and emails the requester whenever the status of their order changes.',
        tags: ['Project Management', 'Coordination', 'Teamwork', 'Web Application'],
        skills: [
          'Gathering client needs & writing the specifications',
          'Schedule and milestones, from the client meeting to delivery',
          'Coordinating a team of four (front end, API, database, emails)',
          'Progress reviews with the client (mid-project review)',
          'Presenting the project and the team',
        ],
        outcome:
          'Under my coordination, the team produced a web tracking interface, an API for orders and suppliers, a database and email notifications whenever an order changes status.',
        // Ressenti de Mathis, legerement reformule (valide le 2026-12-10).
        reflection:
          "It was my first time as project manager. I wasn't writing the code, but I had to break the client's needs down into tasks and keep four people moving at the same pace. It taught me how to organise and follow a team's work.",
      },
      {
        // Carte compacte : voir le commentaire de la version FR.
        id: 'sae102-iot',
        index: '10',
        title: 'SAÉ 1.02 — Temperature/Humidity monitoring system with Raspberry Pi',
        desc: 'Monitoring system for the temperature and humidity of a server room',
        tags: ['IoT', 'Raspberry Pi', 'Sensors'],
      },
    ],
    experiences: [
      {
        id: 'xp-stage',
        title: 'IT Technical Support & Projects',
        org: 'Réunion Regional Council – Education & School Life Department (South & East e-education sector)',
        type: 'Professional internship',
        period: 'April – June 2026',
        bullets: [
          'Supported the technical lead on IT projects, working alongside IT maintenance technicians',
          'Deployed a VoIP/ToIP solution (Asterisk)',
          'Built skills in GLPI asset inventory, switch configuration, network cabling, and Wi-Fi access point setup',
        ],
      },
      {
        id: 'xp-multisite',
        title: 'Design & Deployment of a Secure Multi-site Network Infrastructure',
        org: 'IUT de La Réunion, BUT RT2',
        type: 'Academic project — SAÉ 4.Cyber.01',
        period: 'Dec. 2025 – Mar. 2026',
        bullets: [
          'Designed and deployed a virtualized network for a multi-site company, including VPN connectivity (VMware)',
          'Configured core network services: IP addressing/DHCP, internal servers, device interconnection, Squid proxy, SSL certificates, RDP, Active Directory',
          'Hardened the network: firewalling, ACLs, penetration testing',
        ],
      },
    ],
    education: [
      {
        title: "BUT (Bachelor's) in Networks & Telecommunications, Cybersecurity track",
        org: 'IUT de La Réunion – Saint-Pierre',
        period: '2024 – 2027',
      },
      {
        title: 'STI2D Baccalaureate – High Honors',
        org: 'Lycée Roland Garros, Le Tampon',
        period: '2021 – 2024',
      },
    ],
    activities: [
      {
        id: 'act-24h',
        title: '24 Hours of Innovation, Réunion Island',
        period: '2021 & 2022',
        desc: 'Team collaboration on innovative projects – time management and public speaking',
      },
      {
        id: 'act-concours',
        title: 'Regional Technology Competition, Réunion Island – 3rd place',
        period: '2023',
        desc: 'Team leadership – group management and teamwork experience',
      },
    ],
    languages: [{ name: 'English', level: 'C1 (Advanced)' }],
    interests: ['New technologies', 'PC building & optimization', 'Motorsport'],
  },
}
