// Borne PC sur mesure — Fnac Jeanne d'Arc, Toulouse.
// Parcours linéaire, une question par écran, dans l'esprit de la borne Jeanne
// et de la borne Darty/Fnac Vie. Phase 1 : la tour. Phase 2 : les accessoires
// (questions conditionnelles : on ne demande la qualité et le budget que si
// le client a besoin de l'accessoire). À la fin : une configuration complète,
// argumentée selon les réponses, que le magasin peut fabriquer.
// Ébauche v1 : composants donnés en exemples de gammes, prix indicatifs.

const $ = (id) => document.getElementById(id);
const eur = (n) => n.toLocaleString("fr-FR") + " €";

/* ================= Questions =================
   phase : "tour" puis "accessoires" (affichée en haut, sans compteur).
   multi : plusieurs réponses possibles, bouton Continuer.
   showIf(answers) : question conditionnelle. */

const QUESTIONS = [
  // ---------- Phase 1 : la tour ----------
  {
    id: "usage", phase: "Votre tour",
    q: "À quoi servira principalement votre PC ?",
    hint: "C'est ce qui décide où mettre la puissance : carte graphique, processeur, ou les deux.",
    options: [
      { value: "gaming", label: "Jouer", sub: "Le jeu avant tout, le reste est secondaire" },
      { value: "gaming-stream", label: "Jouer et streamer", sub: "Jouer en direct, enregistrer vos parties, Discord…" },
      { value: "creation", label: "Créer", sub: "Montage vidéo, photo, 3D, musique, IA" },
      { value: "bureautique", label: "Travailler et étudier", sub: "Bureautique, cours, visio, navigation" },
      { value: "familial", label: "Un peu de tout, pour la famille", sub: "Jeux occasionnels, travail, films, photos" },
    ],
  },
  {
    id: "budget", phase: "Votre tour",
    q: "Quel budget pour la tour seule ?",
    hint: "Sans l'écran ni les accessoires : on s'en occupe juste après. On optimise chaque euro dans votre enveloppe.",
    options: [
      { value: "b800", label: "Moins de 800 €", sub: "L'essentiel, bien équilibré" },
      { value: "b1200", label: "800 à 1 200 €", sub: "Le meilleur rapport performance / prix" },
      { value: "b1800", label: "1 200 à 1 800 €", sub: "Confortable, durable, sans compromis majeur" },
      { value: "b2500", label: "1 800 à 2 500 €", sub: "Haut de gamme" },
      { value: "bplus", label: "Plus de 2 500 €", sub: "Le PC de rêve, sans limite raisonnable" },
      { value: "bunknown", label: "Je ne sais pas, conseillez-moi", sub: "On vise l'équilibre selon vos réponses" },
    ],
  },
  {
    id: "games", phase: "Votre tour", multi: true,
    q: "À quels jeux jouez-vous ?",
    hint: "Plusieurs réponses possibles. Ça nous dit s'il faut privilégier la fluidité ou la beauté de l'image.",
    options: [
      { value: "esport", label: "Jeux compétitifs", sub: "Valorant, Counter-Strike, Fortnite, Rocket League, League of Legends…" },
      { value: "aaa", label: "Grands jeux solo", sub: "Cyberpunk, Elden Ring, Red Dead, les derniers AAA…" },
      { value: "simu", label: "Simulation et stratégie", sub: "Flight Simulator, Cities Skylines, Civilization, Age of Empires…" },
      { value: "mmo", label: "MMO et jeux en ligne", sub: "World of Warcraft, Final Fantasy XIV, Destiny…" },
      { value: "inde", label: "Jeux indépendants et rétro", sub: "Hades, Stardew Valley, émulation, petits jeux" },
      { value: "aucun", label: "Je ne joue pas", sub: "Ou vraiment très rarement" },
    ],
  },
  {
    id: "resolution", phase: "Votre tour",
    q: "Quelle qualité d'image visez-vous ?",
    hint: "En lien avec l'écran que vous avez ou que vous choisirez après.",
    showIf: (a) => !(a.games || []).includes("aucun") || a.usage === "creation",
    options: [
      { value: "1080p60", label: "Full HD, fluide", sub: "1920 × 1080, 60 images/seconde : le standard" },
      { value: "1080p144", label: "Full HD, très fluide", sub: "144 images/seconde et plus : idéal en compétitif" },
      { value: "1440p", label: "QHD, nette et fluide", sub: "2560 × 1440 : le sweet spot actuel" },
      { value: "4k", label: "4K, le maximum de détails", sub: "3840 × 2160 : exigeant, magnifique" },
      { value: "unknown", label: "Je ne sais pas", sub: "On choisira le meilleur équilibre pour votre budget" },
    ],
  },
  {
    id: "quality", phase: "Votre tour",
    q: "En jeu, vous préférez…",
    hint: "",
    showIf: (a) => !(a.games || []).includes("aucun"),
    options: [
      { value: "fluidite", label: "La fluidité avant tout", sub: "Quitte à baisser un peu les détails graphiques" },
      { value: "equilibre", label: "Un bel équilibre", sub: "Beau et fluide, sans chercher l'extrême" },
      { value: "ultra", label: "Tout à fond", sub: "Qualité ultra, ray tracing, aucun compromis" },
    ],
  },
  {
    id: "multitask", phase: "Votre tour",
    q: "Et en dehors du jeu, votre PC doit encaisser quoi ?",
    hint: "Ça dimensionne le processeur et la mémoire vive (RAM).",
    options: [
      { value: "leger", label: "Des tâches simples", sub: "Navigateur, mails, documents, musique" },
      { value: "moyen", label: "Plusieurs logiciels en même temps", sub: "Beaucoup d'onglets, Discord, Office, retouche photo légère" },
      { value: "lourd", label: "Du lourd, en simultané", sub: "Stream + jeu, montage vidéo, gros fichiers, machines virtuelles" },
      { value: "pro", label: "Un usage pro exigeant", sub: "Rendu 3D, calcul, IA locale, très gros projets" },
    ],
  },
  {
    id: "storage", phase: "Votre tour",
    q: "Combien de place pour vos jeux et fichiers ?",
    hint: "Un jeu récent pèse souvent 80 à 150 Go. Le SSD NVMe rend tout quasi instantané.",
    options: [
      { value: "500", label: "500 Go", sub: "Quelques jeux, le reste dans le cloud" },
      { value: "1000", label: "1 To", sub: "Confortable pour la plupart des usages" },
      { value: "2000", label: "2 To", sub: "Grosse bibliothèque de jeux ou de vidéos" },
      { value: "4000", label: "4 To et plus", sub: "Archives, rushes vidéo, tout garder en local" },
    ],
  },
  {
    id: "style", phase: "Votre tour",
    q: "Quel style pour le boîtier ?",
    hint: "C'est l'objet que vous verrez tous les jours sur ou sous le bureau.",
    options: [
      { value: "sobre", label: "Sobre et discret", sub: "Noir ou blanc, sans lumières, passe-partout" },
      { value: "rgb", label: "Gaming RGB", sub: "Vitre, lumières colorées, il se montre" },
      { value: "compact", label: "Compact", sub: "Petit format, prend peu de place" },
      { value: "showcase", label: "Vitrine XXL", sub: "Grand boîtier vitré, pièce maîtresse du bureau" },
      { value: "peuimporte", label: "Peu m'importe", sub: "Le meilleur rapport qualité / prix" },
    ],
  },
  {
    id: "noise", phase: "Votre tour",
    q: "Le bruit, ça compte ?",
    hint: "",
    options: [
      { value: "silencieux", label: "Silencieux, c'est prioritaire", sub: "Chambre, bureau partagé, je déteste les ventilateurs" },
      { value: "equilibre", label: "Un bon équilibre", sub: "Discret au quotidien, audible en pleine charge, ça me va" },
      { value: "perf", label: "Performance avant tout", sub: "Le bruit ne me dérange pas" },
    ],
  },
  {
    id: "lifespan", phase: "Votre tour",
    q: "Combien de temps voulez-vous le garder ?",
    hint: "Ça joue sur la marge de puissance et la facilité d'évolution.",
    options: [
      { value: "3ans", label: "Environ 3 ans", sub: "Je changerai ou j'améliorerai ensuite" },
      { value: "5ans", label: "Environ 5 ans", sub: "Tranquille un bon moment" },
      { value: "7ans", label: "7 ans et plus", sub: "Je veux investir une fois, durablement" },
      { value: "upgrade", label: "Je veux pouvoir l'améliorer", sub: "Changer la carte graphique ou ajouter de la RAM plus tard" },
    ],
  },
  {
    id: "connectivity", phase: "Votre tour",
    q: "Comment serez-vous connecté ?",
    hint: "",
    options: [
      { value: "ethernet", label: "Câble Ethernet", sub: "La box est à côté, connexion filaire" },
      { value: "wifi", label: "Wi-Fi indispensable", sub: "Pas de câble possible jusqu'au bureau" },
      { value: "wifi-bt", label: "Wi-Fi et Bluetooth", sub: "Casque, manette, enceinte sans fil…" },
    ],
  },

  // ---------- Phase 2 : les accessoires ----------
  {
    id: "screen-need", phase: "Vos accessoires",
    q: "Avez-vous besoin d'un écran ?",
    hint: "On assortira sa qualité à la puissance de votre tour : inutile d'avoir une bête de course sur un écran limité.",
    options: [
      { value: "have", label: "J'en ai déjà un", sub: "Je garde mon écran actuel" },
      { value: "need", label: "Oui, il m'en faut un", sub: "Proposez-moi ce qui va avec ma config" },
    ],
  },
  {
    id: "screen-type", phase: "Vos accessoires",
    q: "Quel écran vous ferait plaisir ?",
    hint: "",
    showIf: (a) => a["screen-need"] === "need",
    options: [
      { value: "24-1080", label: "24 pouces Full HD", sub: "Compact, parfait pour le compétitif et les petits bureaux" },
      { value: "27-1440", label: "27 pouces QHD", sub: "Le format le plus équilibré aujourd'hui" },
      { value: "ultrawide", label: "Ultra-large incurvé", sub: "Immersion totale en jeu et en film, double fenêtre au travail" },
      { value: "32-4k", label: "32 pouces 4K", sub: "Détails maximaux, idéal création et grands jeux solo" },
      { value: "double", label: "Deux écrans", sub: "Jouer d'un côté, Discord / travail de l'autre" },
      { value: "conseil", label: "Conseillez-moi", sub: "Le meilleur choix pour ma tour et mon budget" },
    ],
  },
  {
    id: "screen-budget", phase: "Vos accessoires",
    q: "Quel budget pour l'écran ?",
    hint: "",
    showIf: (a) => a["screen-need"] === "need",
    options: [
      { value: "s200", label: "Moins de 200 €", sub: "L'essentiel, bien choisi" },
      { value: "s350", label: "200 à 350 €", sub: "Le cœur de gamme, très bon en QHD" },
      { value: "s600", label: "350 à 600 €", sub: "Haut de gamme, dalles rapides et fidèles" },
      { value: "splus", label: "Plus de 600 €", sub: "OLED, ultra-large ou 4K premium" },
    ],
  },
  {
    id: "keyboard", phase: "Vos accessoires",
    q: "Et pour le clavier ?",
    hint: "",
    options: [
      { value: "have", label: "J'en ai déjà un", sub: "Je garde le mien" },
      { value: "bureau", label: "Simple et confortable", sub: "Frappe douce, pavé numérique, pour travailler" },
      { value: "meca", label: "Mécanique gaming", sub: "Réactif, agréable, rétroéclairé" },
      { value: "sansfil", label: "Sans fil, bureau épuré", sub: "Aucun câble sur le bureau" },
      { value: "compact", label: "Compact, sans pavé numérique", sub: "Plus de place pour la souris en jeu" },
    ],
  },
  {
    id: "keyboard-budget", phase: "Vos accessoires",
    q: "Quel budget pour le clavier ?",
    hint: "",
    showIf: (a) => a.keyboard && a.keyboard !== "have",
    options: [
      { value: "k50", label: "Moins de 50 €", sub: "" },
      { value: "k100", label: "50 à 100 €", sub: "" },
      { value: "kplus", label: "Plus de 100 €", sub: "Le haut de gamme mécanique" },
    ],
  },
  {
    id: "mouse", phase: "Vos accessoires",
    q: "Et pour la souris ?",
    hint: "",
    options: [
      { value: "have", label: "J'en ai déjà une", sub: "Je garde la mienne" },
      { value: "bureau", label: "Confort bureautique", sub: "Ergonomique, sans fil, pour la journée" },
      { value: "gaming", label: "Gaming précise et légère", sub: "Capteur haut de gamme, pour viser juste" },
      { value: "mmo", label: "Plein de boutons", sub: "MMO, macros, raccourcis au pouce" },
      { value: "verticale", label: "Verticale, pour le poignet", sub: "Position naturelle, moins de fatigue" },
    ],
  },
  {
    id: "mouse-budget", phase: "Vos accessoires",
    q: "Quel budget pour la souris ?",
    hint: "",
    showIf: (a) => a.mouse && a.mouse !== "have",
    options: [
      { value: "m40", label: "Moins de 40 €", sub: "" },
      { value: "m80", label: "40 à 80 €", sub: "" },
      { value: "mplus", label: "Plus de 80 €", sub: "Sans fil gaming haut de gamme" },
    ],
  },
  {
    id: "audio", phase: "Vos accessoires",
    q: "Pour le son et la voix ?",
    hint: "",
    options: [
      { value: "have", label: "Je suis déjà équipé", sub: "Casque ou enceintes, je garde tout" },
      { value: "casque-gaming", label: "Casque gaming avec micro", sub: "Pour jouer en équipe et s'immerger" },
      { value: "casque-sansfil", label: "Casque sans fil", sub: "Liberté de mouvement, musique et appels" },
      { value: "enceintes", label: "Enceintes de bureau", sub: "Le son dans la pièce, sans rien sur la tête" },
      { value: "rien", label: "Rien pour l'instant", sub: "On verra plus tard" },
    ],
  },
  {
    id: "extras", phase: "Vos accessoires", multi: true,
    q: "Un petit plus pour compléter ?",
    hint: "Plusieurs réponses possibles — ou aucune, touchez simplement Continuer.",
    options: [
      { value: "webcam", label: "Webcam", sub: "Visio nette, stream avec votre visage" },
      { value: "manette", label: "Manette", sub: "Pour les jeux solo, course, sport…" },
      { value: "tapis", label: "Grand tapis de bureau", sub: "Clavier + souris, glisse parfaite" },
      { value: "chaise", label: "Chaise de bureau / gaming", sub: "Le confort des longues sessions" },
      { value: "bras", label: "Bras pour écran", sub: "Écran flottant, bureau libéré" },
    ],
  },
  {
    id: "service", phase: "Pour finir",
    q: "Comment voulez-vous repartir avec votre PC ?",
    hint: "Nous avons les composants en magasin : on peut tout fabriquer pour vous.",
    options: [
      { value: "montage", label: "Monté et prêt à l'emploi", sub: "Assemblé, Windows installé, testé : vous branchez, vous jouez" },
      { value: "montage-transfert", label: "Monté + transfert de mes données", sub: "Vos fichiers et réglages récupérés de l'ancien PC" },
      { value: "composants", label: "Juste les composants", sub: "Je monte ma tour moi-même, comme un grand" },
      { value: "conseil", label: "J'en parle d'abord à un vendeur", sub: "Valider la config ensemble avant de décider" },
    ],
  },
];

/* ================= Gammes de configurations =================
   Exemples de composants par palier de budget (à ajuster selon le stock
   du magasin). Prix = estimation indicative du palier, hors accessoires. */

const TIERS = [
  {
    id: "essentielle", name: "L'Essentielle", price: 749,
    badge: "Moins de 800 €",
    cpu: ["Processeur 6 cœurs type Ryzen 5 / Core i5", "Parfait en Full HD et au quotidien"],
    gpu: ["Carte graphique type RTX 5060 / RX 9060", "Full HD fluide, QHD en réglages adaptés"],
    ram: "16 Go DDR5", board: "Carte mère B-series Wi-Fi", psu: "Alimentation 650 W Bronze",
  },
  {
    id: "equilibree", name: "L'Équilibrée", price: 1099,
    badge: "800 – 1 200 € · meilleur rapport performance / prix",
    cpu: ["Processeur 6-8 cœurs type Ryzen 5 7600 / Core i5 récent", "Rapide en jeu comme en multitâche"],
    gpu: ["Carte graphique type RTX 5060 Ti 16 Go / RX 9060 XT", "QHD confortable, Full HD très fluide"],
    ram: "32 Go DDR5", board: "Carte mère B-series Wi-Fi", psu: "Alimentation 750 W Gold",
  },
  {
    id: "performance", name: "La Performance", price: 1549,
    badge: "1 200 – 1 800 €",
    cpu: ["Processeur 8 cœurs type Ryzen 7 / Core i7", "Jeu, stream et création sans broncher"],
    gpu: ["Carte graphique type RTX 5070 / RX 9070", "QHD ultra, 4K en réglages élevés"],
    ram: "32 Go DDR5 rapide", board: "Carte mère B/X-series Wi-Fi 6E", psu: "Alimentation 850 W Gold",
  },
  {
    id: "hautdegamme", name: "La Haut de Gamme", price: 2199,
    badge: "1 800 – 2 500 €",
    cpu: ["Processeur gaming type Ryzen 7 X3D / Core i7 K", "Le choix des joueurs exigeants"],
    gpu: ["Carte graphique type RTX 5070 Ti / RTX 5080", "4K fluide, ray tracing sans compromis"],
    ram: "32 à 64 Go DDR5 rapide", board: "Carte mère X-series Wi-Fi 7", psu: "Alimentation 850-1000 W Gold/Platinium",
  },
  {
    id: "reve", name: "Le PC de Rêve", price: 3299,
    badge: "Plus de 2 500 € · sans compromis",
    cpu: ["Processeur type Ryzen 9 X3D / Core i9", "Le sommet, en jeu comme en création"],
    gpu: ["Carte graphique type RTX 5080 / RTX 5090", "4K ultra, ray tracing maximal"],
    ram: "64 Go DDR5 rapide", board: "Carte mère X-series haut de gamme Wi-Fi 7", psu: "Alimentation 1000 W+ Platinium",
  },
];

const BUDGET_TIER = { b800: 0, b1200: 1, b1800: 2, b2500: 3, bplus: 4 };

function pickTier(a) {
  let idx;
  if (a.budget && a.budget !== "bunknown") {
    idx = BUDGET_TIER[a.budget];
  } else {
    // Pas de budget annoncé : on déduit de l'usage et de l'ambition.
    idx = 1;
    if (a.usage === "bureautique" || a.usage === "familial") idx = 0;
    if (a.resolution === "1440p" || a.quality === "ultra") idx = Math.max(idx, 2);
    if (a.resolution === "4k") idx = Math.max(idx, 3);
    if (a.multitask === "pro" || a.usage === "creation") idx = Math.max(idx, 2);
  }
  // Bureautique pure : pas besoin de monter dans les gammes gaming.
  if (a.usage === "bureautique" && (a.games || []).includes("aucun")) idx = Math.min(idx, 1);
  return TIERS[idx];
}

function buildConfig(a) {
  const tier = pickTier(a);
  const creator = a.usage === "creation" || a.multitask === "pro";
  const parts = [];
  let total = tier.price;

  parts.push({ role: "Processeur", name: creator && tier.id !== "essentielle"
      ? "Processeur multi-cœurs type Ryzen 9 / Core i7-i9"
      : tier.cpu[0],
    sub: creator ? "Priorité au nombre de cœurs pour vos rendus et exports" : tier.cpu[1] });

  if (a.usage === "bureautique" && (a.games || []).includes("aucun") && tier.id === "essentielle") {
    parts.push({ role: "Graphique", name: "Graphique intégré au processeur", sub: "Largement suffisant pour bureautique, visio et vidéo — budget réinvesti ailleurs" });
    total -= 200;
  } else {
    parts.push({ role: "Carte graphique", name: tier.gpu[0], sub: tier.gpu[1] });
  }

  const ram = (a.multitask === "lourd" || a.multitask === "pro" || creator)
    ? (tier.id === "reve" ? "64 Go DDR5 rapide" : "32 Go DDR5 (64 Go en option)")
    : tier.ram;
  parts.push({ role: "Mémoire vive", name: ram, sub: a.multitask === "leger" ? "Confortable pour des années d'usage quotidien" : "De quoi garder jeu, Discord et logiciels ouverts sans ralentir" });

  const storageMap = {
    "500": ["SSD NVMe 500 Go", "Démarrage et chargements quasi instantanés", -40],
    "1000": ["SSD NVMe 1 To", "Démarrage et chargements quasi instantanés", 0],
    "2000": ["SSD NVMe 2 To rapide", "Grosse bibliothèque, chargements quasi instantanés", 90],
    "4000": ["SSD NVMe 4 To (ou 2 × 2 To)", "Tout garder en local, chargements quasi instantanés", 240],
  };
  const st = storageMap[a.storage] || storageMap["1000"];
  parts.push({ role: "Stockage", name: st[0], sub: st[1] });
  total += st[2];

  parts.push({ role: "Carte mère", name: tier.board,
    sub: a.connectivity === "ethernet" ? "Ethernet gigabit, évolutive" :
         a.connectivity === "wifi-bt" ? "Wi-Fi et Bluetooth intégrés, évolutive" : "Wi-Fi intégré, évolutive" });
  parts.push({ role: "Alimentation", name: tier.psu, sub: "Marge de puissance pour faire évoluer la config plus tard" });

  const caseMap = {
    sobre: ["Boîtier sobre noir/blanc, panneaux pleins", "Discret, il se fond dans la pièce", 0],
    rgb: ["Boîtier gaming vitré RGB", "Vitre latérale, ventilateurs lumineux synchronisés", 40],
    compact: ["Boîtier compact (micro-ATX / mini-ITX)", "Petit encombrement, composants adaptés au format", 30],
    showcase: ["Grand boîtier vitrine vitré", "Double vitre, la config en exposition", 90],
    peuimporte: ["Boîtier bien ventilé, meilleur rapport qualité / prix", "Airflow soigné pour des composants au frais", 0],
  };
  const cs = caseMap[a.style] || caseMap.peuimporte;
  parts.push({ role: "Boîtier", name: cs[0], sub: cs[1] });
  total += cs[2];

  const coolingMap = {
    silencieux: ["Refroidissement silencieux (gros ventirad ou watercooling 240 mm)", "Ventilateurs lents et silencieux, même en jeu", 60],
    equilibre: ["Refroidissement performant et discret", "Bon équilibre température / bruit", 0],
    perf: ["Refroidissement orienté performance", "Températures minimales, fréquences maximales", 0],
  };
  const cl = coolingMap[a.noise] || coolingMap.equilibre;
  parts.push({ role: "Refroidissement", name: cl[0], sub: cl[1] });
  total += cl[2];

  return { tier, parts, total };
}

function buildAccessories(a) {
  const items = [];
  let total = 0;
  const add = (role, name, sub, price) => { items.push({ role, name, sub, price }); total += price; };

  if (a["screen-need"] === "need") {
    const screens = {
      "24-1080": ["Écran 24\" Full HD 180 Hz", "Ultra-fluide en compétitif, réactif", 169],
      "27-1440": ["Écran 27\" QHD 165-180 Hz", "Netteté et fluidité, le format équilibré", 279],
      "ultrawide": ["Écran ultra-large 34\" incurvé QHD", "Immersion jeu/film, productivité double fenêtre", 449],
      "32-4k": ["Écran 32\" 4K", "Détails maximaux, fidélité des couleurs", 549],
      "double": ["Deux écrans 24-27\"", "Jouer d'un côté, tout le reste de l'autre", 449],
      "conseil": [null, null, 0], // résolu ci-dessous selon la tour
    };
    let s = screens[a["screen-type"]] || screens.conseil;
    if (!s[0]) {
      const tier = pickTier(a);
      s = (a.games || []).includes("esport") && a.resolution !== "4k"
        ? ["Écran 24\" Full HD 180 Hz+", "Pensé pour votre jeu compétitif : la fluidité d'abord", 179]
        : tier.id === "essentielle"
          ? ["Écran 24\" Full HD 144 Hz+", "Assorti à votre tour : fluide sans la brider", 169]
          : ["Écran 27\" QHD 165-180 Hz", "Assorti à votre tour : le meilleur équilibre netteté / fluidité", 279];
    }
    // Le budget écran borne la proposition.
    const cap = { s200: 199, s350: 349, s600: 599, splus: Infinity }[a["screen-budget"]] ?? Infinity;
    if (s[2] > cap) s = [s[0] + " (version dans votre budget)", s[1] + " — on choisira le modèle qui rentre dans l'enveloppe", cap];
    add("Écran", s[0], s[1], s[2]);
  }

  if (a.keyboard && a.keyboard !== "have") {
    const kb = {
      bureau: ["Clavier confortable avec pavé numérique", "Frappe douce pour les longues journées", 39],
      meca: ["Clavier mécanique gaming rétroéclairé", "Switches réactifs, frappe précise et agréable", 89],
      sansfil: ["Clavier sans fil", "Bureau épuré, autonomie de plusieurs semaines", 69],
      compact: ["Clavier compact mécanique (sans pavé numérique)", "Plus de place pour la souris, posture naturelle", 79],
    }[a.keyboard];
    const cap = { k50: 49, k100: 99, kplus: 149 }[a["keyboard-budget"]] ?? kb[2];
    add("Clavier", kb[0], kb[1], Math.min(kb[2], cap));
  }

  if (a.mouse && a.mouse !== "have") {
    const ms = {
      bureau: ["Souris ergonomique sans fil", "Confort toute la journée, clics silencieux", 39],
      gaming: ["Souris gaming légère, capteur haute précision", "Visée nette, glisse parfaite", 59],
      mmo: ["Souris MMO à boutons latéraux", "Vos sorts et macros sous le pouce", 69],
      verticale: ["Souris verticale ergonomique", "Poignet en position naturelle", 49],
    }[a.mouse];
    const cap = { m40: 39, m80: 79, mplus: 129 }[a["mouse-budget"]] ?? ms[2];
    add("Souris", ms[0], ms[1], Math.min(ms[2], cap));
  }

  const audio = {
    "casque-gaming": ["Casque gaming avec micro détachable", "Son spatial pour entendre l'ennemi avant de le voir", 79],
    "casque-sansfil": ["Casque sans fil", "Musique, appels et jeu, sans câble", 99],
    "enceintes": ["Enceintes de bureau 2.0/2.1", "Le son dans la pièce, sans rien sur la tête", 69],
  }[a.audio];
  if (audio) add("Son", audio[0], audio[1], audio[2]);

  const extrasMap = {
    webcam: ["Webcam Full HD / 2K", "Visio nette, stream propre", 59],
    manette: ["Manette sans fil", "L'alliée des jeux solo et de course", 59],
    tapis: ["Grand tapis de bureau", "Glisse régulière, bureau protégé", 25],
    chaise: ["Chaise bureau / gaming", "Assise et dossier pensés pour durer des heures", 199],
    bras: ["Bras articulé pour écran", "Hauteur et angle parfaits, bureau libéré", 49],
  };
  for (const e of a.extras || []) {
    const x = extrasMap[e];
    if (x) add("Petit plus", x[0], x[1], x[2]);
  }

  return { items, total };
}

function buildWhy(a, tier) {
  const why = [];
  const games = a.games || [];
  if (games.includes("esport")) why.push("Vos jeux compétitifs demandent surtout de la fluidité : cette config vise les images/seconde élevées pour réagir avant l'adversaire.");
  if (games.includes("aaa")) why.push("Vos grands jeux solo sont les plus exigeants : la carte graphique est dimensionnée pour les faire tourner beaux et fluides.");
  if (games.includes("simu")) why.push("Simulation et stratégie sollicitent fort le processeur : il est choisi costaud, pas seulement la carte graphique.");
  if (a.usage === "gaming-stream") why.push("Streamer en jouant demande de la marge des deux côtés : processeur et mémoire sont renforcés pour que le direct ne fasse pas chuter vos FPS.");
  if (a.usage === "creation" || a.multitask === "pro") why.push("Pour la création, le nombre de cœurs et la RAM font gagner un temps fou à l'export : c'est là qu'on a mis l'effort.");
  if (a.resolution === "4k") why.push("La 4K quadruple les pixels du Full HD : seule une carte graphique haut de gamme la tient sans compromis, c'est elle le cœur du budget.");
  if (a.resolution === "1440p") why.push("Le QHD est le meilleur compromis actuel : bien plus net que le Full HD, sans exiger la carte graphique d'une config 4K.");
  if (a.noise === "silencieux") why.push("Vous vouliez du silence : gros refroidissement et ventilateurs lents, la tour reste discrète même en pleine partie.");
  if (a.lifespan === "7ans" || a.lifespan === "upgrade") why.push("Pensée pour durer et évoluer : alimentation avec marge, carte mère récente, place pour ajouter RAM et stockage plus tard.");
  if (a.budget === "bunknown") why.push("Sans budget imposé, on a visé l'équilibre : la gamme où chaque euro supplémentaire rapporte le plus de performance.");
  if (!why.length) why.push("Une configuration équilibrée : aucun composant ne bride les autres, c'est là que se joue la vraie performance.");
  why.push("Assemblée en magasin avec nos composants, testée avant de vous la remettre.");
  return why.slice(0, 4);
}

/* ================= Parcours ================= */

let answers = {};
let step = 0; // index dans les questions visibles

const visibleQuestions = () => QUESTIONS.filter((q) => !q.showIf || q.showIf(answers));

function showScreen(name) {
  $("screen-quiz").hidden = name !== "quiz";
  $("screen-result").hidden = name !== "result";
}

function enterApp() {
  document.body.classList.remove("is-idle");
  document.body.classList.add("is-app");
  $("appScreen").removeAttribute("inert");
  answers = {};
  step = 0;
  showScreen("quiz");
  renderQuestion();
  resetIdleTimer();
}

function goIdle() {
  document.body.classList.add("is-idle");
  document.body.classList.remove("is-app");
  $("appScreen").setAttribute("inert", "");
}

function renderQuestion() {
  const list = visibleQuestions();
  const q = list[step];
  if (!q) return renderResult();

  $("quizPhase").textContent = q.phase;
  $("quizQuestion").textContent = q.q;
  $("quizHint").textContent = q.hint || "";
  $("quizHint").hidden = !q.hint;
  const pct = Math.round((step / list.length) * 100);
  $("quizProgressFill").style.width = pct + "%";
  $("quizProgress").setAttribute("aria-valuenow", pct);
  $("quizBackBtn").style.visibility = step === 0 ? "hidden" : "visible";

  const box = $("quizAnswers");
  box.innerHTML = "";
  box.classList.toggle("answers-2col", q.options.length > 5);
  const selected = new Set(q.multi ? answers[q.id] || [] : answers[q.id] ? [answers[q.id]] : []);

  for (const opt of q.options) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "answer-btn" + (selected.has(opt.value) ? " is-selected" : "");
    btn.setAttribute("aria-pressed", selected.has(opt.value));
    const label = document.createElement("span");
    label.textContent = opt.label;
    if (opt.sub) {
      const small = document.createElement("small");
      small.textContent = opt.sub;
      label.appendChild(small);
    }
    const check = document.createElement("span");
    check.className = "answer-check";
    check.innerHTML = '<svg aria-hidden="true"><use href="#i-check"/></svg>';
    btn.append(label, check);
    btn.addEventListener("click", () => {
      if (q.multi) {
        // « Je ne joue pas » est exclusif des autres jeux.
        if (q.id === "games" && opt.value === "aucun") selected.clear();
        if (q.id === "games" && opt.value !== "aucun") selected.delete("aucun");
        selected.has(opt.value) ? selected.delete(opt.value) : selected.add(opt.value);
        answers[q.id] = [...selected];
        renderQuestion();
      } else {
        answers[q.id] = opt.value;
        // Les réponses conditionnelles devenues invisibles sont oubliées.
        const visibleIds = new Set(visibleQuestions().map((x) => x.id));
        for (const id of Object.keys(answers)) if (!visibleIds.has(id)) delete answers[id];
        step += 1;
        renderQuestion();
      }
      resetIdleTimer();
    });
    box.appendChild(btn);
  }

  const next = $("quizNextBtn");
  next.hidden = !q.multi;
  next.textContent = step === list.length - 1 ? "Voir ma configuration" : "Continuer";
}

function partRow(p, showPrice) {
  const row = document.createElement("div");
  row.className = "part";
  const role = document.createElement("span");
  role.className = "part-role";
  role.textContent = p.role;
  const name = document.createElement("span");
  name.className = "part-name";
  name.textContent = p.name;
  if (p.sub) {
    const small = document.createElement("small");
    small.textContent = p.sub;
    name.appendChild(small);
  }
  row.append(role, name);
  if (showPrice && p.price != null) {
    const price = document.createElement("span");
    price.className = "part-price";
    price.textContent = "≈ " + eur(p.price);
    row.appendChild(price);
  }
  return row;
}

function renderResult() {
  showScreen("result");
  const { tier, parts, total } = buildConfig(answers);
  const acc = buildAccessories(answers);

  $("resultTitle").textContent = tier.name + ", rien que pour vous.";
  $("resultIntro").textContent =
    "Voici la tour que nous vous recommandons — et que nous pouvons fabriquer en magasin. " +
    "Montrez cet écran à un vendeur pour valider les composants en stock et le devis exact.";
  $("recoBadge").textContent = tier.badge;
  $("recoName").textContent = "Tour " + tier.name;
  $("recoPrice").textContent = "≈ " + eur(total);
  $("recoPriceNote").textContent = "tour seule, estimation indicative";

  const why = $("recoWhy");
  why.innerHTML = "";
  for (const w of buildWhy(answers, tier)) {
    const li = document.createElement("li");
    li.textContent = w;
    why.appendChild(li);
  }

  const partsBox = $("recoParts");
  partsBox.innerHTML = "";
  for (const p of parts) partsBox.appendChild(partRow(p, false));

  $("accessoriesBlock").hidden = acc.items.length === 0;
  const accBox = $("recoAccessories");
  accBox.innerHTML = "";
  for (const p of acc.items) accBox.appendChild(partRow(p, true));

  const serviceNote = {
    "montage": "Montage, installation de Windows et tests par nos soins : à confirmer en magasin.",
    "montage-transfert": "Montage, Windows et transfert de vos données par nos soins : à confirmer en magasin.",
    "composants": "Composants seuls, montage par vos soins — on reste là si vous avez un doute.",
    "conseil": "Un vendeur validera cette configuration avec vous avant tout engagement.",
  }[answers.service] || "";

  $("recoTotal").innerHTML = "";
  const totalText = document.createElement("span");
  totalText.textContent = acc.items.length
    ? "Total estimé tour + accessoires : "
    : "Total estimé de la tour : ";
  const strong = document.createElement("strong");
  strong.textContent = "≈ " + eur(total + acc.total);
  $("recoTotal").append(totalText, strong);

  $("recoNotice").textContent =
    "Ébauche : composants donnés en exemples de gammes et prix indicatifs, " +
    "le devis final dépend des références en stock en magasin. " + serviceNote;

  document.querySelector(".screen:not([hidden])").scrollTop = 0;
}

/* ================= Inactivité / retour accueil ================= */

let idleTimer = null;
function resetIdleTimer() {
  clearTimeout(idleTimer);
  idleTimer = setTimeout(goIdle, 180_000);
}
for (const ev of ["pointerdown", "keydown"]) {
  document.addEventListener(ev, () => {
    if (document.body.classList.contains("is-app")) resetIdleTimer();
  }, { passive: true });
}

/* ================= Branchements ================= */

$("idleScreen").addEventListener("click", enterApp);
$("startQuizBtn").addEventListener("click", (e) => { e.stopPropagation(); enterApp(); });
$("homeBtn").addEventListener("click", goIdle);
$("restartBtn").addEventListener("click", enterApp);
$("printBtn").addEventListener("click", () => window.print());
$("quizBackBtn").addEventListener("click", () => {
  if (step > 0) { step -= 1; renderQuestion(); }
});
$("quizNextBtn").addEventListener("click", () => {
  step += 1;
  renderQuestion();
});
