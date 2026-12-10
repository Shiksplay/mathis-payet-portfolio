import type { Lang, SourceId } from './cv'

/**
 * MOTEUR DE COMPETENCES — les donnees.
 *
 * Consigne S5 « Portfolio 2.0 » : chaque competence est raccrochee aux TACHES
 * reelles qui l'ont mise en oeuvre, et le recruteur obtient une vue par
 * competence, non par projet.
 *
 * Trois listes :
 *   - CATEGORIES : les branches de l'arbre ;
 *   - SKILLS     : le catalogue. La cle est un identifiant stable, le libelle
 *                  est traduit. TypeScript refuse toute tache qui cite une
 *                  competence absente du catalogue ;
 *   - TASKS      : ce qui a ete fait, rattache a une realisation (`SourceId`,
 *                  voir cv.ts) et aux competences mobilisees.
 *
 * REGLE DE CONTENU (la meme que cv.ts) : une tache ne dit que ce que les
 * rapports, journaux ou comptes rendus de Mathis montrent. Une competence sans
 * tache n'a rien a faire dans le catalogue : `checkCompetences()` le signale en
 * developpement.
 */

type Text = Record<Lang, string>

export const CATEGORIES = {
  reseau: { kanji: '網', label: { fr: 'Réseau', en: 'Networking' } },
  securite: { kanji: '守', label: { fr: 'Sécurité', en: 'Security' } },
  detection: { kanji: '監', label: { fr: 'Détection & audit', en: 'Detection & audit' } },
  systemes: { kanji: '基', label: { fr: 'Systèmes & infrastructure', en: 'Systems & infrastructure' } },
  dev: { kanji: '碼', label: { fr: 'Développement & automatisation', en: 'Development & automation' } },
  humain: { kanji: '心', label: { fr: 'Savoir-être', en: 'Soft skills' } },
} as const satisfies Record<string, { kanji: string; label: Text }>

export type CategoryId = keyof typeof CATEGORIES

/** Ordre d'affichage des branches. */
export const CATEGORY_ORDER: readonly CategoryId[] = ['reseau', 'securite', 'detection', 'systemes', 'dev', 'humain']

export const SKILLS = {
  // 網 Reseau
  vlan: { cat: 'reseau', label: { fr: 'VLAN & commutation', en: 'VLANs & switching' } },
  adressage: { cat: 'reseau', label: { fr: "Plan d'adressage IP", en: 'IP addressing' } },
  routage: { cat: 'reseau', label: { fr: 'Routage & NAT', en: 'Routing & NAT' } },
  wifi: { cat: 'reseau', label: { fr: 'Wi-Fi', en: 'Wi-Fi' } },
  toip: { cat: 'reseau', label: { fr: 'Téléphonie sur IP', en: 'VoIP' } },
  cablage: { cat: 'reseau', label: { fr: 'Câblage cuivre & fibre', en: 'Copper & fibre cabling' } },

  // 守 Securite
  parefeu: { cat: 'securite', label: { fr: 'Pare-feu & filtrage', en: 'Firewalls & filtering' } },
  segmentation: { cat: 'securite', label: { fr: 'Segmentation & DMZ', en: 'Segmentation & DMZ' } },
  vpn: { cat: 'securite', label: { fr: 'VPN', en: 'VPN' } },
  iam: { cat: 'securite', label: { fr: "Identités & droits d'accès", en: 'Identity & access' } },
  durcissement: { cat: 'securite', label: { fr: 'Durcissement', en: 'Hardening' } },
  pki: { cat: 'securite', label: { fr: 'Certificats SSL / TLS', en: 'SSL / TLS certificates' } },
  proxy: { cat: 'securite', label: { fr: 'Proxy filtrant (Squid)', en: 'Filtering proxy (Squid)' } },

  // 監 Detection & audit
  siem: { cat: 'detection', label: { fr: 'SIEM & journalisation', en: 'SIEM & logging' } },
  ids: { cat: 'detection', label: { fr: "Détection d'intrusion (IDS)", en: 'Intrusion detection (IDS)' } },
  soc: { cat: 'detection', label: { fr: "Traitement d'incidents (SOC)", en: 'Incident handling (SOC)' } },
  pentest: { cat: 'detection', label: { fr: "Test d'intrusion", en: 'Penetration testing' } },
  audit: { cat: 'detection', label: { fr: 'Audit de conformité', en: 'Compliance audit' } },
  risques: { cat: 'detection', label: { fr: 'Analyse de risques (EBIOS RM)', en: 'Risk analysis (EBIOS RM)' } },
  gouvernance: { cat: 'detection', label: { fr: 'PSSI & continuité', en: 'Security policy & continuity' } },

  // 基 Systemes & infrastructure
  ad: { cat: 'systemes', label: { fr: 'Active Directory & GPO', en: 'Active Directory & GPO' } },
  dnsdhcp: { cat: 'systemes', label: { fr: 'DNS & DHCP', en: 'DNS & DHCP' } },
  windows: { cat: 'systemes', label: { fr: 'Windows Server', en: 'Windows Server' } },
  linux: { cat: 'systemes', label: { fr: 'Linux', en: 'Linux' } },
  virtualisation: { cat: 'systemes', label: { fr: 'Virtualisation', en: 'Virtualisation' } },
  web: { cat: 'systemes', label: { fr: 'Serveurs web (Apache, HAProxy)', en: 'Web servers (Apache, HAProxy)' } },
  docker: { cat: 'systemes', label: { fr: 'Docker', en: 'Docker' } },
  glpi: { cat: 'systemes', label: { fr: 'Gestion de parc (GLPI)', en: 'Asset management (GLPI)' } },
  raspberry: { cat: 'systemes', label: { fr: 'Raspberry Pi & IoT', en: 'Raspberry Pi & IoT' } },

  // 碼 Developpement & automatisation
  python: { cat: 'dev', label: { fr: 'Python', en: 'Python' } },
  scripting: { cat: 'dev', label: { fr: 'Scripts Bash & PowerShell', en: 'Bash & PowerShell scripting' } },
  git: { cat: 'dev', label: { fr: 'Git', en: 'Git' } },

  // 心 Savoir-etre
  equipe: { cat: 'humain', label: { fr: "Travail d'équipe", en: 'Teamwork' } },
  communication: { cat: 'humain', label: { fr: 'Communication écrite & orale', en: 'Written & oral communication' } },
  gestionprojet: { cat: 'humain', label: { fr: 'Gestion de projet', en: 'Project management' } },
  autonomie: { cat: 'humain', label: { fr: 'Autonomie', en: 'Autonomy' } },
  rigueur: { cat: 'humain', label: { fr: 'Rigueur', en: 'Rigor' } },
  diagnostic: { cat: 'humain', label: { fr: 'Résolution de problèmes', en: 'Problem solving' } },
} as const satisfies Record<string, { cat: CategoryId; label: Text }>

export type SkillId = keyof typeof SKILLS

export const SKILL_IDS = Object.keys(SKILLS) as SkillId[]

export function isSkillId(value: string): value is SkillId {
  return Object.hasOwn(SKILLS, value)
}

export interface Task {
  source: SourceId
  text: Text
  skills: readonly SkillId[]
}

export const TASKS: readonly Task[] = [
  // --- Stage Region Reunion (rapport et soutenance de stage, script ToIP.py)
  {
    source: 'stage-region',
    skills: ['vlan'],
    text: {
      fr: 'Configurer des commutateurs HPE et Aruba en ligne de commande (SSH, console) : VLAN, trunks, SNMP',
      en: 'Configured HPE and Aruba switches from the command line (SSH, console): VLANs, trunks, SNMP',
    },
  },
  {
    source: 'stage-region',
    skills: ['vlan', 'diagnostic'],
    text: {
      fr: 'Remplacer des switchs défectueux par des Aruba 1830 reconfigurés',
      en: 'Replaced faulty switches with reconfigured Aruba 1830 units',
    },
  },
  {
    source: 'stage-region',
    skills: ['wifi'],
    text: {
      fr: "Adopter et installer des bornes Wi-Fi (Aruba Instant On, UniFi), jusqu'à couvrir l'internat du lycée Roland Garros",
      en: 'Adopted and installed Wi-Fi access points (Aruba Instant On, UniFi), up to full coverage of the Roland Garros boarding school',
    },
  },
  {
    source: 'stage-region',
    skills: ['cablage'],
    text: {
      fr: 'Brasser les baies en cuivre RJ45 et en fibre optique',
      en: 'Patched racks with RJ45 copper and optical fibre',
    },
  },
  {
    source: 'stage-region',
    skills: ['glpi', 'rigueur'],
    text: {
      fr: "Mettre à jour l'inventaire GLPI de 43 lycées (adresses IP, modèles)",
      en: 'Updated the GLPI inventory of 43 high schools (IP addresses, models)',
    },
  },
  {
    source: 'stage-region',
    skills: ['toip'],
    text: {
      fr: 'Mettre en service un serveur ToIP Asterisk de secours (PJSIP) et valider les appels entre le softphone Linphone et les postes Yealink',
      en: 'Brought a backup Asterisk VoIP server online (PJSIP) and validated calls between the Linphone softphone and Yealink handsets',
    },
  },
  {
    source: 'stage-region',
    skills: ['python', 'toip', 'autonomie'],
    text: {
      fr: 'Écrire un script Python qui génère les comptes SIP (pjsip.conf) depuis un fichier CSV, avec des mots de passe aléatoires',
      en: 'Wrote a Python script that generates SIP accounts (pjsip.conf) from a CSV file, with random passwords',
    },
  },
  {
    source: 'stage-region',
    skills: ['equipe', 'communication'],
    text: {
      fr: 'Épauler le référent technique, aux côtés des assistants de maintenance informatique',
      en: 'Supported the technical lead, alongside the IT maintenance technicians',
    },
  },

  // --- R5.Cyber.09, double pare-feu (journal de TP de l'equipe 6)
  {
    source: 'double-parefeu',
    skills: ['parefeu', 'segmentation'],
    text: {
      fr: "Configurer un Stormshield SN310 : interfaces des zones, règles de filtrage, administration réservée à la zone utilisateurs",
      en: 'Configured a Stormshield SN310: zone interfaces, filtering rules, administration restricted to the users zone',
    },
  },
  {
    source: 'double-parefeu',
    skills: ['vlan'],
    text: {
      fr: 'Relier les deux pare-feu et les serveurs par des VLAN 802.1Q et des trunks sur le switch cœur',
      en: 'Connected both firewalls and the servers through 802.1Q VLANs and trunks on the core switch',
    },
  },
  {
    source: 'double-parefeu',
    skills: ['adressage', 'segmentation', 'routage'],
    text: {
      fr: "Établir le plan d'adressage des six zones, leurs routes et la matrice des flux",
      en: 'Drew up the addressing plan for the six zones, their routes and the flow matrix',
    },
  },
  {
    source: 'double-parefeu',
    skills: ['web', 'linux'],
    text: {
      fr: 'Publier deux serveurs web Apache (HTTP et HTTPS) derrière un répartiteur de charge HAProxy',
      en: 'Published two Apache web servers (HTTP and HTTPS) behind an HAProxy load balancer',
    },
  },
  {
    source: 'double-parefeu',
    skills: ['vpn', 'equipe'],
    text: {
      fr: 'Monter un VPN IPsec site à site avec une autre équipe et le valider par les journaux',
      en: 'Set up a site-to-site IPsec VPN with another team and validated it through the logs',
    },
  },
  {
    source: 'double-parefeu',
    skills: ['iam'],
    text: {
      fr: "Raccorder le pare-feu à l'annuaire LDAP pour des comptes administrateurs nominatifs",
      en: 'Connected the firewall to the LDAP directory for named administrator accounts',
    },
  },
  {
    source: 'double-parefeu',
    skills: ['diagnostic', 'parefeu'],
    text: {
      fr: "Diagnostiquer une alarme d'usurpation d'adresse et une panne NTP en lisant les journaux du pare-feu",
      en: 'Diagnosed an address-spoofing alarm and an NTP failure by reading the firewall logs',
    },
  },
  {
    source: 'double-parefeu',
    skills: ['rigueur', 'communication'],
    text: {
      fr: 'Tenir un journal de chaque manipulation et sauvegarder les configurations à chaque séance',
      en: 'Logged every change in a journal and backed up the configurations after each session',
    },
  },

  // --- R5.Cyber.11, SOC (README et comptes rendus TP1 a TP3)
  {
    source: 'soc',
    skills: ['siem'],
    text: {
      fr: 'Collecter les journaux Linux, Windows et du pare-feu OPNsense dans le SIEM Wazuh',
      en: 'Collected Linux, Windows and OPNsense firewall logs in the Wazuh SIEM',
    },
  },
  {
    source: 'soc',
    skills: ['ids', 'parefeu'],
    text: {
      fr: "Activer l'IDS Suricata sur OPNsense et écrire le décodeur Wazuh de ses alertes",
      en: 'Enabled the Suricata IDS on OPNsense and wrote the Wazuh decoder for its alerts',
    },
  },
  {
    source: 'soc',
    skills: ['siem', 'rigueur'],
    text: {
      fr: 'Écrire cinq règles de détection, chacune validée par un test positif et un test négatif',
      en: 'Wrote five detection rules, each validated by a positive and a negative test',
    },
  },
  {
    source: 'soc',
    skills: ['ids'],
    text: {
      fr: 'Réduire le bruit par un réglage par sévérité : alertes IDS critiques ramenées de 53 à 7 sur une journée',
      en: 'Cut the noise with severity-based tuning: critical IDS alerts down from 53 to 7 over a day',
    },
  },
  {
    source: 'soc',
    skills: ['siem'],
    text: {
      fr: 'Construire et versionner un dashboard SOC de niveau 1',
      en: 'Built and versioned a tier-1 SOC dashboard',
    },
  },
  {
    source: 'soc',
    skills: ['soc', 'glpi'],
    text: {
      fr: "Traiter six alertes réelles en tickets GLPI, dont deux faux positifs, avec une escalade au niveau 2",
      en: 'Handled six real alerts as GLPI tickets, including two false positives and one escalation to tier 2',
    },
  },
  {
    source: 'soc',
    skills: ['glpi', 'web', 'durcissement'],
    text: {
      fr: "Installer GLPI sur Apache et MariaDB, avec un accès filtré par le pare-feu de l'hôte (UFW)",
      en: 'Installed GLPI on Apache and MariaDB, with access filtered by the host firewall (UFW)',
    },
  },
  {
    source: 'soc',
    skills: ['python', 'scripting'],
    text: {
      fr: 'Automatiser en Python et PowerShell la création des tickets, la détection des sources silencieuses et les relevés de test',
      en: 'Automated ticket creation, silent-source detection and test reports in Python and PowerShell',
    },
  },
  {
    source: 'soc',
    skills: ['linux'],
    text: {
      fr: 'Synchroniser toutes les machines en NTP (chrony) pour des chronologies fiables',
      en: 'Synchronised every machine over NTP (chrony) for reliable timelines',
    },
  },
  {
    source: 'soc',
    skills: ['equipe', 'communication'],
    text: {
      fr: "Répartir le travail à trois et préparer l'oral de l'équipe",
      en: "Shared the work among three and prepared the team's oral presentation",
    },
  },

  // --- SAE 4.Cyber.01 (compte rendu TP4 annexes 1 a 7, TD Samba 4 / Kerberos)
  {
    source: 'sae401-ad',
    skills: ['ad', 'windows'],
    text: {
      fr: 'Promouvoir un Windows Server en contrôleur de domaine et créer la forêt Active Directory',
      en: 'Promoted a Windows Server to domain controller and created the Active Directory forest',
    },
  },
  {
    source: 'sae401-ad',
    skills: ['dnsdhcp', 'windows'],
    text: {
      fr: "Configurer le DNS intégré à l'AD et le service DHCP des postes",
      en: 'Configured AD-integrated DNS and the DHCP service for workstations',
    },
  },
  {
    source: 'sae401-ad',
    skills: ['ad', 'iam'],
    text: {
      fr: "Structurer l'annuaire en unités d'organisation par service, avec groupes et partages dédiés (moindre privilège)",
      en: 'Organised the directory into per-department organisational units, with dedicated groups and shares (least privilege)',
    },
  },
  {
    source: 'sae401-ad',
    skills: ['ad', 'durcissement'],
    text: {
      fr: "Déployer des GPO de mots de passe conformes aux recommandations de l'ANSSI",
      en: 'Deployed password GPOs following ANSSI recommendations',
    },
  },
  {
    source: 'sae401-ad',
    skills: ['ad', 'windows'],
    text: {
      fr: 'Ajouter un second contrôleur de domaine pour la continuité de service, et intégrer les postes Windows 10',
      en: 'Added a second domain controller for service continuity, and joined the Windows 10 clients',
    },
  },
  {
    source: 'sae401-ad',
    skills: ['linux', 'ad', 'dnsdhcp', 'routage', 'virtualisation'],
    text: {
      fr: 'Monter un contrôleur de domaine Samba 4 sous Linux, avec DNS, DHCP et routage NAT, dans VirtualBox',
      en: 'Built a Samba 4 domain controller on Linux, with DNS, DHCP and NAT routing, in VirtualBox',
    },
  },
  {
    source: 'sae401-ad',
    skills: ['iam'],
    text: {
      fr: "Vérifier l'authentification Kerberos et NTLMv2, et interroger l'annuaire LDAP",
      en: 'Verified Kerberos and NTLMv2 authentication, and queried the LDAP directory',
    },
  },
  {
    source: 'sae401-ad',
    skills: ['equipe'],
    text: {
      fr: "Mener la partie Windows Server en équipe de trois",
      en: 'Ran the Windows Server part as a team of three',
    },
  },

  // --- Pentest (rapport d'audit ; registre methodologique, jamais le pas-a-pas)
  {
    source: 'pentest',
    skills: ['pentest'],
    text: {
      fr: 'Cartographier le réseau cible et ses services (Nmap)',
      en: 'Mapped the target network and its services (Nmap)',
    },
  },
  {
    source: 'pentest',
    skills: ['pentest'],
    text: {
      fr: "Exploiter des vulnérabilités connues jusqu'aux privilèges administrateur, sur un serveur Linux et des postes Windows",
      en: 'Exploited known vulnerabilities up to administrator privileges, on a Linux server and Windows workstations',
    },
  },
  {
    source: 'pentest',
    skills: ['pentest', 'routage'],
    text: {
      fr: "Pivoter d'une machine à l'autre pour atteindre les réseaux internes",
      en: 'Pivoted from one machine to the next to reach the internal networks',
    },
  },
  {
    source: 'pentest',
    skills: ['communication', 'durcissement'],
    text: {
      fr: "Rédiger le rapport d'audit et ses recommandations : correctifs, durcissement, surveillance des journaux",
      en: 'Wrote the audit report and its recommendations: patching, hardening, log monitoring',
    },
  },

  // --- R5.Cyber.10, SIEM & audit (README et journaux des actes 2 et 3)
  {
    source: 'siem-audit',
    skills: ['iam', 'ad', 'pki', 'docker'],
    text: {
      fr: "Brancher Nextcloud sur l'Active Directory (SSO LDAP), puis passer la liaison en LDAPS",
      en: 'Connected Nextcloud to Active Directory (LDAP SSO), then moved the link to LDAPS',
    },
  },
  {
    source: 'siem-audit',
    skills: ['siem'],
    text: {
      fr: 'Convertir des règles de détection Sigma en requêtes LogQL pour Loki',
      en: 'Converted Sigma detection rules into LogQL queries for Loki',
    },
  },
  {
    source: 'siem-audit',
    skills: ['siem', 'python'],
    text: {
      fr: 'Générer les alertes Grafana à partir des règles Sigma et les envoyer sur Discord',
      en: 'Generated Grafana alerts from the Sigma rules and sent them to Discord',
    },
  },
  {
    source: 'siem-audit',
    skills: ['git'],
    text: {
      fr: 'Versionner les détections et la configuration de supervision sous Git',
      en: 'Versioned the detections and the monitoring configuration in Git',
    },
  },
  {
    source: 'siem-audit',
    skills: ['durcissement', 'linux', 'audit'],
    text: {
      fr: 'Durcir un serveur Linux : indice Lynis de 60 à 82, conformité CIS de 66 % à 82,4 %, sans régression',
      en: 'Hardened a Linux server: Lynis index from 60 to 82, CIS compliance from 66% to 82.4%, with no regression',
    },
  },
  {
    source: 'siem-audit',
    skills: ['docker', 'audit'],
    text: {
      fr: "Scanner les vulnérabilités d'images Docker (Syft, Grype)",
      en: 'Scanned Docker images for vulnerabilities (Syft, Grype)',
    },
  },
  {
    source: 'siem-audit',
    skills: ['ad', 'audit', 'iam'],
    text: {
      fr: "Auditer l'Active Directory avec PingCastle et corriger : risque lié aux comptes à privilèges ramené de 50 à 10",
      en: 'Audited Active Directory with PingCastle and fixed it: privileged-account risk down from 50 to 10',
    },
  },
  {
    source: 'siem-audit',
    skills: ['scripting', 'virtualisation'],
    text: {
      fr: 'Automatiser les contrôles par des scripts Bash exécutés dans les machines virtuelles du laboratoire',
      en: 'Automated the checks with Bash scripts run inside the lab virtual machines',
    },
  },
  {
    source: 'siem-audit',
    skills: ['communication', 'audit'],
    text: {
      fr: "Écrire un rapport d'audit consolidé et comparer mon analyse à celle d'une IA locale (Ollama)",
      en: 'Wrote a consolidated audit report and compared my analysis with that of a local AI model (Ollama)',
    },
  },

  // --- SAE 5.Cyber.03, EBIOS RM & PSSI (PSSI AeroFret)
  {
    source: 'ebios-pssi',
    skills: ['risques'],
    text: {
      fr: 'Identifier et coter les risques selon la méthode EBIOS Risk Manager',
      en: 'Identified and rated the risks using the EBIOS Risk Manager method',
    },
  },
  {
    source: 'ebios-pssi',
    skills: ['gouvernance'],
    text: {
      fr: "Fixer les objectifs de sécurité de l'entreprise, dont les RTO et RPO",
      en: "Set the company's security objectives, including RTO and RPO",
    },
  },
  {
    source: 'ebios-pssi',
    skills: ['gouvernance', 'communication'],
    text: {
      fr: 'Rédiger la PSSI : gestion des accès, sensibilisation, prestataires, PCA et PRA',
      en: 'Wrote the security policy: access management, awareness, suppliers, business continuity and recovery',
    },
  },
  {
    source: 'ebios-pssi',
    skills: ['parefeu', 'segmentation', 'gouvernance'],
    text: {
      fr: 'Proposer les mesures techniques : pare-feu par site, VLAN filtrés, sauvegardes 3-2-1-1-0, EDR et SOC',
      en: 'Proposed the technical measures: one firewall per site, filtered VLANs, 3-2-1-1-0 backups, EDR and SOC',
    },
  },
  {
    source: 'ebios-pssi',
    skills: ['soc', 'gouvernance'],
    text: {
      fr: 'Écrire le plan de réponse aux incidents, en quatre phases',
      en: 'Wrote the four-phase incident response plan',
    },
  },
  {
    source: 'ebios-pssi',
    skills: ['risques', 'gestionprojet'],
    text: {
      fr: 'Ramener le risque moyen de 8,8 à 3,7 sur 16, avec une feuille de route sur douze mois',
      en: 'Brought the average risk down from 8.8 to 3.7 out of 16, with a twelve-month roadmap',
    },
  },

  // --- SAE 5.01 & 5.02, Medialys (recapitulatif de Mathis + doc "SAE501").
  // Uniquement le realise : le concu et le prevu restent hors des taches.
  {
    source: 'hifiberry',
    skills: ['gestionprojet', 'communication'],
    text: {
      fr: "Rédiger le cahier des charges complet : 6 scénarios d'usage, droits de 4 acteurs, 21 exigences légales",
      en: 'Wrote the complete specifications: 6 use cases, permissions for 4 actors, 21 legal requirements',
    },
  },
  {
    source: 'hifiberry',
    skills: ['gestionprojet', 'equipe'],
    text: {
      fr: 'Piloter le binôme en chef de projet et Scrum master : 7 sprints sur 28 séances, Gantt, 15 livrables, 10 risques suivis',
      en: 'Led the pair as project manager and Scrum master: 7 sprints over 28 sessions, Gantt chart, 15 deliverables, 10 tracked risks',
    },
  },
  {
    source: 'hifiberry',
    skills: ['gestionprojet', 'diagnostic'],
    text: {
      fr: "Gérer un changement d'exigence (lire aussi la vidéo) : comparer cinq systèmes et passer de moOde à LibreELEC",
      en: 'Handled a change in requirements (video playback too): compared five systems and moved from moOde to LibreELEC',
    },
  },
  {
    source: 'hifiberry',
    skills: ['raspberry', 'linux'],
    text: {
      fr: 'Installer LibreELEC sur un Raspberry Pi 4 et activer la carte S/PDIF pour une lecture sans transformation',
      en: 'Installed LibreELEC on a Raspberry Pi 4 and enabled the S/PDIF board for untouched, bit-perfect playback',
    },
  },
  {
    source: 'hifiberry',
    skills: ['scripting', 'linux'],
    text: {
      fr: 'Écrire un script shell de copie de DVD non protégés en image disque, lancé depuis Kodi',
      en: 'Wrote a shell script that copies unprotected DVDs to disk images, launched from Kodi',
    },
  },
  {
    source: 'hifiberry',
    skills: ['diagnostic', 'linux'],
    text: {
      fr: "Remonter une panne d'extraction de CD par les journaux jusqu'à sa cause : une horloge fausse, corrigée par NTP",
      en: 'Traced a CD-ripping failure through the logs to its root cause, a wrong clock, fixed with NTP',
    },
  },
  {
    source: 'hifiberry',
    skills: ['rigueur'],
    text: {
      fr: "Intégrer le RGPD et le droit d'auteur au projet : journaux limités à 6 mois, services en ligne inutiles coupés",
      en: 'Built GDPR and copyright into the project: logs kept 6 months at most, unneeded online services switched off',
    },
  },

  // --- SAE 2.03, application de suivi des commandes (presentation de l'equipe).
  // Mathis y etait UNIQUEMENT chef de projet : aucune tache de code.
  {
    source: 'sae203-commandes',
    skills: ['gestionprojet', 'communication'],
    text: {
      fr: 'Piloter le projet en tant que chef de projet : recueil du besoin client, planning, jalons',
      en: 'Led the project as project manager: gathering client needs, schedule, milestones',
    },
  },
  {
    source: 'sae203-commandes',
    skills: ['gestionprojet', 'equipe'],
    text: {
      fr: 'Coordonner une équipe de quatre : interface, API, base de données et e-mails',
      en: 'Coordinated a team of four: front end, API, database and emails',
    },
  },
  {
    source: 'sae203-commandes',
    skills: ['gestionprojet', 'communication'],
    text: {
      fr: "Animer les points d'étape avec le client, du bilan de mi-projet à la livraison",
      en: 'Ran the progress reviews with the client, from the mid-project review to delivery',
    },
  },

  // --- SAE 1.02 (carte compacte : seule la description existe)
  {
    source: 'sae102-iot',
    skills: ['raspberry'],
    text: {
      fr: "Superviser la température et l'humidité d'une salle serveur avec un Raspberry Pi et des capteurs",
      en: 'Monitored the temperature and humidity of a server room with a Raspberry Pi and sensors',
    },
  },

  // --- SAE 4.Cyber.01, partie reseau multisite (puces de l'experience du CV,
  //     meme SAE que le projet 04)
  {
    source: 'sae401-ad',
    skills: ['virtualisation', 'vpn'],
    text: {
      fr: "Concevoir et déployer le réseau virtuel d'une entreprise multisite, dont les sites sont reliés par VPN (VMware)",
      en: 'Designed and deployed the virtual network of a multi-site company, with sites linked by VPN (VMware)',
    },
  },
  {
    source: 'sae401-ad',
    skills: ['adressage', 'dnsdhcp'],
    text: {
      fr: "Configurer l'adressage IP, le DHCP, les serveurs internes et l'interconnexion des équipements",
      en: 'Configured IP addressing, DHCP, internal servers and device interconnection',
    },
  },
  {
    source: 'sae401-ad',
    skills: ['proxy', 'pki', 'ad'],
    text: {
      fr: "Mettre en place un proxy Squid, des certificats SSL, l'accès RDP et l'Active Directory",
      en: 'Set up a Squid proxy, SSL certificates, RDP access and Active Directory',
    },
  },
  {
    source: 'sae401-ad',
    skills: ['parefeu', 'pentest'],
    text: {
      fr: "Sécuriser le réseau par pare-feu et ACL, puis l'éprouver par des tests d'intrusion",
      en: 'Secured the network with firewalls and ACLs, then put it to the test with penetration tests',
    },
  },

  // --- Engagements
  {
    source: 'act-24h',
    skills: ['equipe', 'communication'],
    text: {
      fr: 'Mener des projets innovants en équipe et en temps limité, puis les présenter en public',
      en: 'Ran innovative team projects against the clock, then presented them in public',
    },
  },
  {
    source: 'act-concours',
    skills: ['equipe', 'gestionprojet'],
    text: {
      fr: "Fédérer et organiser une équipe, jusqu'à la 3e place du concours académique de technologie",
      en: 'Brought a team together and organised it, up to 3rd place in the regional technology competition',
    },
  },
]

/**
 * Besoins types d'un recruteur : un clic selectionne la panoplie de
 * competences correspondante. Le premier reprend le scenario de la consigne
 * (« maintenir et redimensionner son SI »).
 */
export const NEEDS = [
  {
    id: 'si',
    label: { fr: 'Maintenir et faire évoluer un SI', en: 'Maintain and scale an IT system' },
    skills: ['vlan', 'adressage', 'ad', 'dnsdhcp', 'windows', 'linux', 'virtualisation', 'glpi'],
  },
  {
    id: 'securiser',
    label: { fr: 'Sécuriser un réseau', en: 'Secure a network' },
    skills: ['parefeu', 'segmentation', 'vpn', 'iam', 'durcissement'],
  },
  {
    id: 'soc',
    label: { fr: 'Superviser et détecter', en: 'Monitor and detect' },
    skills: ['siem', 'ids', 'soc'],
  },
  {
    id: 'auditer',
    label: { fr: 'Auditer et gérer les risques', en: 'Audit and manage risk' },
    skills: ['pentest', 'audit', 'risques', 'gouvernance'],
  },
  {
    id: 'dev',
    label: { fr: 'Développer et automatiser', en: 'Build and automate' },
    skills: ['python', 'scripting', 'git'],
  },
  {
    id: 'humain',
    label: { fr: 'Travailler en équipe', en: 'Work as a team' },
    skills: ['equipe', 'communication', 'gestionprojet'],
  },
] as const satisfies readonly { id: string; label: Text; skills: readonly SkillId[] }[]

/** Taches qui mobilisent une competence, dans l'ordre du fichier. */
export function tasksFor(skill: SkillId): Task[] {
  return TASKS.filter((task) => task.skills.includes(skill))
}

/** Nombre de taches par competence (pour les compteurs de l'arbre). */
export const TASK_COUNT: Record<SkillId, number> = Object.fromEntries(
  SKILL_IDS.map((id) => [id, tasksFor(id).length]),
) as Record<SkillId, number>

/** Competences d'une branche, dans l'ordre du catalogue. */
export function skillsOf(cat: CategoryId): SkillId[] {
  return SKILL_IDS.filter((id) => SKILLS[id].cat === cat)
}

/**
 * Garde-fou de developpement : une competence sans tache, ou une tache sans
 * competence, est une promesse que la page ne tient pas.
 */
export function checkCompetences(sourceIds: ReadonlySet<string>): string[] {
  const problems: string[] = []
  for (const id of SKILL_IDS) if (!TASK_COUNT[id]) problems.push(`competence sans tache : ${id}`)
  for (const task of TASKS) {
    if (!task.skills.length) problems.push(`tache sans competence : ${task.text.fr}`)
    if (!sourceIds.has(task.source)) problems.push(`source inconnue : ${task.source}`)
  }
  return problems
}
