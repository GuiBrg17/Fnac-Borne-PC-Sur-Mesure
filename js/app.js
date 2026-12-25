// Borne PC sur mesure — Fnac Jeanne d'Arc, Toulouse.
// Parcours linéaire, une question par écran, dans l'esprit de la borne Jeanne
// et de la borne Darty/Fnac Vie. Phase 1 : la tour. Phase 2 : les accessoires
// (questions conditionnelles : on ne demande la qualité et le budget que si
// le client a besoin de l'accessoire). À la fin : une configuration complète,
// argumentée selon les réponses, que le magasin peut fabriquer.
// v2 : produits vendus par la Fnac, compatibles, prix fnac.com du 20/12/2026 ;
// envoi de la configuration par mail via FormSubmit.

const $ = (id) => document.getElementById(id);
const eur = (n) => n.toLocaleString("fr-FR", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 }) + " €";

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
    hint: "Sans l'écran ni les accessoires : on s'en occupe juste après. Prix réels des composants vendus par la Fnac.",
    options: [
      { value: "b950", label: "Autour de 950 €", sub: "Bureautique et familial, sans jeu" },
      { value: "b1500", label: "Autour de 1 500 €", sub: "L'entrée gaming, Full HD fluide" },
      { value: "b1900", label: "Autour de 1 900 €", sub: "Gaming très fluide, processeur X3D" },
      { value: "b2500", label: "Autour de 2 500 €", sub: "QHD confortable, durable" },
      { value: "b4000", label: "Autour de 4 000 €", sub: "Haut de gamme, 4K envisageable" },
      { value: "b5000", label: "5 000 € et plus", sub: "Le PC de rêve, sans compromis" },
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
      { value: "4000", label: "Plus de 2 To", sub: "On part sur 2 To et on voit le complément en magasin" },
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
      { value: "32-4k", label: "27 pouces 4K", sub: "Détails maximaux, idéal création et grands jeux solo" },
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
      { value: "s150", label: "Moins de 150 €", sub: "Full HD très fluide, l'essentiel bien choisi" },
      { value: "s250", label: "150 à 250 €", sub: "QHD ou ultra-large, le cœur de gamme" },
      { value: "s450", label: "250 à 450 €", sub: "4K ou grand format" },
      { value: "splus", label: "Plus de 450 €", sub: "Le meilleur de ce que la Fnac propose" },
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
      { value: "k25", label: "Moins de 25 €", sub: "" },
      { value: "k60", label: "25 à 60 €", sub: "" },
      { value: "kplus", label: "Plus de 60 €", sub: "Sans fil et finitions premium" },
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
      { value: "gaming-sansfil", label: "Gaming sans fil", sub: "Liberté totale, capteur de précision" },
      { value: "verticale", label: "Verticale, pour le poignet", sub: "Position naturelle, moins de fatigue" },
    ],
  },
  {
    id: "mouse-budget", phase: "Vos accessoires",
    q: "Quel budget pour la souris ?",
    hint: "",
    showIf: (a) => a.mouse && a.mouse !== "have",
    options: [
      { value: "m25", label: "Moins de 25 €", sub: "" },
      { value: "m60", label: "25 à 60 €", sub: "" },
      { value: "mplus", label: "Plus de 60 €", sub: "Sans fil gaming haut de gamme" },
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
/* ================= Configurations réelles Fnac =================
   Produits vendus par la Fnac elle-même sur fnac.com (pas de marketplace),
   vérifiés fiche par fiche le 25 décembre 2026 : « en stock en ligne »,
   « livré par fnac ». Prix = prix affiché sur la fiche ce jour-là.
   Plateforme unique AMD AM5 + DDR5 : toutes les pièces sont compatibles
   (socket, format ATX, longueur carte graphique vs boîtier, alimentation
   ATX 3.1 avec connecteur 12V-2x6 dimensionnée pour la carte graphique).
   Détail de la recherche : hidden_files/catalogue-fnac-direct-2026-12-11.md */

const F = (slug) => "https://www.fnac.com/" + slug + "/w-4";

const PARTS = {
  cpu9600x:  { role: "Processeur", name: "AMD Ryzen 5 9600X (6 cœurs, AM5)", price: 179.99, url: F("Processeur-Amd-Ryzen-5-9600X-5-40Ghz-6-Core/a21880749") },
  cpu7500x3d:{ role: "Processeur", name: "AMD Ryzen 5 7500X3D (6 cœurs, cache 3D, AM5)", price: 249.99, url: F("Processeur-AMD-Ryzen-5-7500X3D-6-coeurs-4-5-GHz/a22407555") },
  cpu9700x:  { role: "Processeur", name: "AMD Ryzen 7 9700X (8 cœurs, AM5)", price: 299.99, url: F("Processeur-Amd-Ryzen-7-9700X-5-50Ghz-8-Core/a21880748") },
  cpu9950x3d:{ role: "Processeur", name: "AMD Ryzen 9 9950X3D (16 cœurs, cache 3D, AM5)", price: 699.99, url: F("Processeur-RYZEN-9-9950X3D-16-Core/a21880751") },
  boardB650: { role: "Carte mère", name: "Gigabyte B650 EAGLE AX (AM5, DDR5, Wi-Fi 6, ATX)", price: 149.99, url: F("Carte-mere-GIGA-B650-EAGLE-AX-AM5-DDR5-3xM-2-WIFI-Type-C-ATX/a21848621") },
  boardB850: { role: "Carte mère", name: "MSI B850 GAMING PRO WIFI6E (AM5, DDR5, ATX)", price: 189.99, url: F("Carte-mere-MSI-B850-GAMING-PRO-WIFI6E-ATX-Socket-AMD-AM5-Chipset-AMD-B850/a23400917") },
  boardTomahawk: { role: "Carte mère", name: "MSI MAG B850 TOMAHAWK WIFI (AM5, DDR5, Wi-Fi 7, ATX)", price: 299.99, url: F("Carte-mere-MSI-MAG-B850-TOMAHAWK-WIFI-ATX-Socket-AM5-Chipset-AMD-B850/a22423385") },
  ram16: { role: "Mémoire vive", name: "Corsair Vengeance 16 Go (2×8) DDR5-5200", price: 299.99, url: F("CORSAIR-Vengeance-DDR5-16-Go-2-x-8-Go-5200-MHz-CL40/a23318826") },
  ram32: { role: "Mémoire vive", name: "Corsair Vengeance 32 Go (2×16) DDR5-5200", price: 549.99, url: F("CORSAIR-Vengeance-DDR5-kit-32-Go-2-x-16-Go-DIMM-288-broches-5200-MHz-PC5-41600-CL40-1-25-V-memoire-sans-tampon-non-ECC-noir/a21888773") },
  ram64: { role: "Mémoire vive", name: "Corsair Vengeance 64 Go (2×32) DDR5-5200", price: 1099.99, url: F("CORSAIR-Vengeance-DDR5-kit-64-Go-2-x-32-Go-DIMM-288-broches-5200-MT-s-PC5-41600-CL40-1-25-V-memoire-sans-tampon-non-ECC-noir/a21888772") },
  gpu5060:   { role: "Carte graphique", name: "Inno3D GeForce RTX 5060 8G GAMING Twin X2", price: 589.99, url: F("Carte-graphique-Inno3D-Nvidia-GeForce-RTX-5060-8G-Twin-X2/a23887005") },
  gpu5060ti: { role: "Carte graphique", name: "Gigabyte GeForce RTX 5060 Ti EAGLE OC 8G", price: 699.99, url: F("Carte-graphique-Gigabyte-Nvidia-GeForce-RTX-5060-Ti-EAGLE-OC-8G/a22134042") },
  gpu5070:   { role: "Carte graphique", name: "MSI GeForce RTX 5070 12G VENTUS 2X OC", price: 1079.99, url: F("Carte-graphique-interne-GeForce-RTX-5070-12G-VENTUS-2X-OC/a22423356") },
  gpu5070ti: { role: "Carte graphique", name: "MSI GeForce RTX 5070 Ti 16G VENTUS 3X OC", price: 1649.99, url: F("Carte-graphique-MSI-GeForce-RTX-5070-Ti-VENTUS-3X-OC-16-Go/a23131844") },
  gpu5080:   { role: "Carte graphique", name: "Gigabyte GeForce RTX 5080 16G WINDFORCE OC V2", price: 2179.99, url: F("Carte-graphique-Gigabyte-Nvidia-GeForce-RTX-5080-16G-WINDFORCE-OC-V2-SFF/a23861773") },
  ssd500: { role: "Stockage", name: "Crucial P310 500 Go SSD NVMe Gen4", price: 149.99, url: F("Crucial-P310-SSD-500-Go-interne-M-2-2280-PCIe-4-0-x4-NVMe/a22209146") },
  ssd1to: { role: "Stockage", name: "PNY CS2341 1 To SSD NVMe Gen4 (dissipateur intégré)", price: 224.99, url: F("Disque-SSD-interne-Pny-CS2341-1-To-Bleu-pour-PC-et-PS5/a23402181") },
  ssd2to: { role: "Stockage", name: "Verbatim Vi7000G 2 To SSD NVMe Gen4", price: 349.99, url: F("Disque-SSD-interne-Verbatim-Vi7000G-M-2-Gen-4-2-To-Noir/a23586349") },
  psu650:  { role: "Alimentation", name: "Corsair RM650e 650 W Gold modulaire ATX 3.1", price: 89.99, url: F("CORSAIR-RMe-Series-RM650e-Alimentation-electrique-interne-ATX-3-1-80-PLUS-Gold-CA-100-240-V-650-Watt-Europe/a21867455") },
  psu850:  { role: "Alimentation", name: "MSI MAG A850GL 850 W Gold modulaire PCIe 5", price: 119.99, url: F("MSI-MAG-A850GL-PCIE5-Alimentation-electrique-interne-ATX12V-3-0-EPS12V-80-PLUS-Gold-CA-100-240-V-850-Watt-PFC-active/a21867436") },
  psu1000: { role: "Alimentation", name: "DeepCool Gamer STORM PQ1000G 1000 W Gold modulaire ATX 3.1", price: 109.99, url: F("Alimentation-PC-modulaire-DeepCool-Gamer-STORM-PQ1000G-1000W-80-PLUS-Gold-noir/a22776547") },
  caseElite: { role: "Boîtier", name: "Cooler Master Elite 502 moyen tour noir (ATX)", price: 57.99, url: F("Boitier-PC-Cooler-Master-Elite-502-moyen-tour-noir/a21874741") },
  caseNorth: { role: "Boîtier", name: "Fractal Design North moyen tour blanc vitré (ATX)", price: 129.99, url: F("Boitier-PC-Fractal-Design-North-moyen-tour-blanc-avec-panneau-lateral-verre-trempe/a21917822") },
  cool212: { role: "Refroidissement", name: "Cooler Master Hyper 212 (compatible AM5)", price: 24.99, url: F("Ventilateur-processeur-Cooler-Master-Hyper-212-noir/a21842347") },
  coolAK620: { role: "Refroidissement", name: "DeepCool AK620 DIGITAL SE double tour", price: 59.99, url: F("Ventilateur-PC-AK620-DIGITAL-SE/a22165631") },
};

const TIERS = [
  { id: "essentielle", name: "L'Essentielle Gaming", badge: "Autour de 1 500 € · Full HD fluide",
    parts: ["cpu9600x", "boardB650", "ram16", "gpu5060", "ssd500", "psu650", "caseElite", "cool212"] },
  { id: "x3d", name: "La X3D Compétitive", badge: "Autour de 1 900 € · fluidité maximale",
    parts: ["cpu7500x3d", "boardB650", "ram32", "gpu5060ti", "ssd1to", "psu650", "caseElite", "cool212"] },
  { id: "performance", name: "La Performance QHD", badge: "Autour de 2 500 € · QHD confortable",
    parts: ["cpu9700x", "boardB850", "ram32", "gpu5070", "ssd1to", "psu850", "caseNorth", "coolAK620"] },
  { id: "hautdegamme", name: "La Haut de Gamme", badge: "Autour de 4 000 € · QHD ultra / 4K",
    parts: ["cpu9700x", "boardTomahawk", "ram64", "gpu5070ti", "ssd2to", "psu850", "caseNorth", "coolAK620"] },
  { id: "reve", name: "Le PC de Rêve", badge: "5 000 € et plus · sans compromis",
    parts: ["cpu9950x3d", "boardTomahawk", "ram64", "gpu5080", "ssd2to", "psu1000", "caseNorth", "coolAK620"] },
];

const BUDGET_TIER = { b950: 0, b1500: 0, b1900: 1, b2500: 2, b4000: 3, b5000: 4 };

function pickTier(a) {
  let idx;
  if (a.budget && a.budget !== "bunknown") {
    idx = BUDGET_TIER[a.budget];
  } else {
    idx = 1;
    if (a.usage === "bureautique" || a.usage === "familial") idx = 0;
    if (a.resolution === "1440p" || a.quality === "ultra") idx = Math.max(idx, 2);
    if (a.resolution === "4k") idx = Math.max(idx, 3);
    if (a.multitask === "pro" || a.usage === "creation") idx = Math.max(idx, 2);
  }
  if (a.usage === "bureautique" && (a.games || []).includes("aucun")) idx = Math.min(idx, 1);
  return TIERS[idx];
}

function buildConfig(a) {
  const tier = pickTier(a);
  const creator = a.usage === "creation" || a.multitask === "pro";
  let keys = [...tier.parts];

  // Bureautique pure sur l'entrée de gamme : graphique intégré, pas de carte dédiée.
  const noGpu = (a.usage === "bureautique" || a.usage === "familial")
    && (a.games || []).includes("aucun") && tier.id === "essentielle";
  if (noGpu) {
    keys = keys.filter((k) => !k.startsWith("gpu"));
    // Palier bureautique/familial ~957,93 € : SSD 1 To par défaut (+10 € vs 500 Go).
    if (!a.storage || a.storage === "500") keys = keys.map((k) => (k === "ssd500" ? "ssd1to" : k));
  }

  // Stockage demandé : on remplace par le SSD Fnac correspondant
  // (plafond 2 To en vente directe Fnac, le complément se voit en magasin).
  const ssdByAnswer = { "500": "ssd500", "1000": "ssd1to", "2000": "ssd2to", "4000": "ssd2to" };
  if (ssdByAnswer[a.storage] && !(noGpu && a.storage === "500")) {
    keys = keys.map((k) => (k.startsWith("ssd") ? ssdByAnswer[a.storage] : k));
  }

  // Stream / création / multitâche lourd : RAM renforcée si le palier est en 16 Go.
  if ((a.multitask === "lourd" || a.multitask === "pro" || creator || a.usage === "gaming-stream")
      && keys.includes("ram16")) {
    keys = keys.map((k) => (k === "ram16" ? "ram32" : k));
  }

  const styleNote = {
    rgb: "Vous vouliez du RGB : ce boîtier sobre est celui vérifié en vente directe Fnac, un vendeur vous montrera les variantes lumineuses compatibles en magasin.",
    compact: "Vous vouliez du compact : cette carte mère ATX demande un moyen tour, un vendeur vous montrera l'alternative compacte en magasin.",
    showcase: "Vous vouliez une vitrine XXL : un vendeur vous montrera les grands boîtiers vitrés compatibles en magasin.",
  }[a.style];

  const parts = keys.map((k) => {
    const p = { ...PARTS[k] };
    if (p.role === "Boîtier" && styleNote) p.sub = styleNote;
    if (p.role === "Stockage" && a.storage === "4000") {
      p.sub = "Plafond actuel en vente directe Fnac : un second disque se voit en magasin.";
    }
    if (p.role === "Carte mère") {
      p.sub = a.connectivity === "ethernet"
        ? "Ethernet et Wi-Fi intégrés, socket AM5 évolutif."
        : "Wi-Fi et Bluetooth intégrés, socket AM5 évolutif.";
    }
    return p;
  });
  if (noGpu) {
    parts.splice(3, 0, {
      role: "Graphique", name: "Graphique intégré au processeur", price: 0,
      sub: "Largement suffisant pour bureautique, visio et vidéo.",
    });
  }
  const total = parts.reduce((sum, p) => sum + p.price, 0);
  const shownTier = noGpu
    ? { ...tier, name: "La Bureautique / Familiale", badge: "Autour de 950 € · travail, études, famille" }
    : tier;
  return { tier: shownTier, parts, total };
}

/* Accessoires vendus par la Fnac, vérifiés le 20/12/2026 (mêmes critères).
   Le budget annoncé borne la proposition : si le produit dépasse, on le dit
   et on garde le prix réel plutôt que d'inventer un prix. */

function buildAccessories(a) {
  const items = [];
  let total = 0;
  const add = (role, name, sub, price, url, budgetCap) => {
    if (budgetCap != null && price > budgetCap) {
      sub = (sub ? sub + " — " : "") + "au-dessus du budget annoncé, c'est le modèle Fnac le plus proche";
    }
    items.push({ role, name, sub, price, url });
    total += price;
  };

  if (a["screen-need"] === "need") {
    const screens = {
      "24-1080": ["Écran Samsung G3 24\" Full HD 144 Hz", "Fluide en compétitif, dalle IPS", 89.99, F("Ecran-PC-Samsung-LS24HG310EUXEN-24-Full-HD/a23428206")],
      "27-1440": ["Écran AOC 27\" QHD 240 Hz", "Netteté et fluidité, le format équilibré", 199.99, F("Ecran-PC-gaming-Aoc-Q27G4ZR-27-240-Hz-QHD/a21640247")],
      "ultrawide": ["Écran Samsung Odyssey G5 34\" incurvé UWQHD 180 Hz", "Immersion jeu/film, double fenêtre au travail", 219.99, F("Ecran-PC-Gaming-Samsung-Odyssey-G5-G55H-34-Incurve-180-Hz-UWQHD/a23935582")],
      "32-4k": ["Écran BenQ MA270U 27\" 4K IPS", "Détails maximaux, fidélité des couleurs", 499.99, F("Ecran-BENQ-MA270U-27-4K-60Hz-IPS-USB-C-Pivot-pour-MacBook/a21358992")],
      "double": ["Deux écrans Samsung G3 24\" Full HD 144 Hz", "Jouer d'un côté, tout le reste de l'autre", 179.98, F("Ecran-PC-Samsung-LS24HG310EUXEN-24-Full-HD/a23428206")],
    };
    let s = screens[a["screen-type"]];
    if (!s) { // conseil selon la tour et les jeux
      const tier = pickTier(a);
      s = (a.games || []).includes("esport") && a.resolution !== "4k"
        ? screens["24-1080"]
        : tier.id === "essentielle" ? screens["24-1080"] : screens["27-1440"];
    }
    const cap = { s150: 150, s250: 250, s450: 450, splus: Infinity }[a["screen-budget"]];
    add("Écran", s[0], s[1], s[2], s[3], cap);
  }

  if (a.keyboard && a.keyboard !== "have") {
    const kb = {
      bureau: ["Clavier Logitech K120 filaire", "Simple, confortable, pavé numérique", 14.99, F("Clavier-ergonomique-filaire-Logitech-K120-PC-Noir/a2998080")],
      meca: ["Clavier mécanique gaming The G-Lab Keyz Platinium TKL RGB", "Switches rouges, rétroéclairé", 39.99, F("Clavier-Gamer-The-G-Lab-Keyz-Plati-Tkl-Format-Tkl-Mecanique-Switch-Rouge-Low-Profile-Rgb-Noir/a23004395")],
      sansfil: ["Clavier sans fil Cherry KW 9200 MINI", "Bluetooth, bureau épuré", 49.99, F("CHERRY-KW-9200-MINI-Clavier-sans-fil-2-4-GHz-Bluetooth-5-0-AZERTY-Francais-commutateur-CHERRY-SX-noir/a21913277")],
      compact: ["Clavier The G-Lab Keyz Platinium TKL RGB", "Format compact sans pavé numérique, plus de place pour la souris", 39.99, F("Clavier-Gamer-The-G-Lab-Keyz-Plati-Tkl-Format-Tkl-Mecanique-Switch-Rouge-Low-Profile-Rgb-Noir/a23004395")],
    }[a.keyboard];
    const cap = { k25: 25, k60: 60, kplus: Infinity }[a["keyboard-budget"]];
    add("Clavier", kb[0], kb[1], kb[2], kb[3], cap);
  }

  if (a.mouse && a.mouse !== "have") {
    const ms = {
      bureau: ["Souris HP 1000 filaire", "Simple et confortable au quotidien", 13.99, F("HP-1000-Souris-filaire-USB-noir-pour-Victus-15L-by-HP-Victus-by-HP-Laptop-16-Pavilion-TP01-Spectre-x360-Laptop/a14876671")],
      gaming: ["Souris gaming sans fil Logitech G502 X Lightspeed", "Capteur haute précision, visée nette", 129.99, F("Souris-Gaming-Sans-Fil-Logitech-G502-X-Lightspeed-pour-PC-ou-Mac-Noir/a17244170")],
      "gaming-sansfil": ["Souris gaming sans fil Logitech G502 X Lightspeed", "Liberté totale, capteur de précision", 129.99, F("Souris-Gaming-Sans-Fil-Logitech-G502-X-Lightspeed-pour-PC-ou-Mac-Noir/a17244170")],
      verticale: ["Souris verticale Logitech Lift", "Poignet en position naturelle", 69.99, F("Souris-ergonomique-verticale-sans-fil-Bluetooth-Logitech-Souris-Logitech-Lift-Gris-graphite/a16870370")],
    }[a.mouse];
    const cap = { m25: 25, m60: 60, mplus: Infinity }[a["mouse-budget"]];
    add("Souris", ms[0], ms[1], ms[2], ms[3], cap);
  }

  const audio = {
    "casque-gaming": ["Casque gaming sans fil Razer Barracuda X", "Micro amovible, pour jouer en équipe", 69.99, F("Casque-PC-Gaming-sans-fil-Razer-Barracuda-X-Edition-2022-Noir/a16986706")],
    "casque-sansfil": ["Casque sans fil Razer Barracuda X", "Musique, appels et jeu, sans câble", 69.99, F("Casque-PC-Gaming-sans-fil-Razer-Barracuda-X-Edition-2022-Noir/a16986706")],
    "enceintes": ["Enceintes Logitech Z407 2.1 Bluetooth", "Le son dans la pièce, sans rien sur la tête", 109.99, F("Logitech-Z407-Android-Edition-systeme-de-haut-parleur-pour-PC-Canal-2-1-sans-fil-Bluetooth-USB-40-Watt-Totale-gris-graphite/a15205485")],
  }[a.audio];
  if (audio) add("Son", audio[0], audio[1], audio[2], audio[3]);

  const extrasMap = {
    webcam: ["Webcam Logitech Brio 100 Full HD", "Visio nette, stream propre", 44.99, F("Webcam-Logitech-Brio-100-Full-HD-Graphite/a18446392")],
    manette: ["Manette sans fil Xbox Carbon Black", "L'alliée des jeux solo et de course", 54.99, F("Manette-sans-fil-Microsoft-pour-Xbox-Carbon-Black/a21420229")],
    tapis: ["Grand tapis SteelSeries QCK XXL", "Glisse régulière, bureau protégé", 39.99, F("Tapis-de-souris-SteelSeries-QCK-XXL-Noir/a8773294")],
    chaise: ["Chaise gaming Berserker Gaming Luxury Honor", "Assise pensée pour les longues sessions, coussins lombaire et cervical", 129.99, F("Chaise-gaming-Berserker-Gaming-Luxury-Honor-Noir-et-Bleu/a23200326")],
    bras: ["Support d'écran articulé Inotek 14-32\"", "Hauteur et angle parfaits, bureau libéré", 19.99, F("Support-de-bureau-Inotek-Noir-pour-moniteur-14-a-32-et-35-cm-a-82-cm/a23705132")],
  };
  for (const e of a.extras || []) {
    const x = extrasMap[e];
    if (x) add("Petit plus", x[0], x[1], x[2], x[3]);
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
  if (a.noise === "silencieux") {
    why.push(tier.id === "essentielle" || tier.id === "x3d"
      ? "Vous vouliez du silence : on part sur un refroidissement simple et efficace, et un vendeur pourra vous proposer l'option la plus discrète en magasin."
      : "Vous vouliez du silence : gros refroidissement double tour, la tour reste discrète même en pleine partie.");
  }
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
  $("screen-diy").hidden = name !== "diy";
  $("screen-experts").hidden = name !== "experts";
  $("screen-optimize").hidden = name !== "optimize";
  $("screen-result").hidden = name !== "result";
}

function openApp() {
  document.body.classList.remove("is-idle");
  document.body.classList.add("is-app");
  $("appScreen").removeAttribute("inert");
  resetIdleTimer();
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
  const name = document.createElement(p.url ? "a" : "span");
  name.className = "part-name";
  if (p.url) { name.href = p.url; name.target = "_blank"; name.rel = "noopener"; }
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
    price.textContent = p.price ? eur(p.price) : "inclus";
    row.appendChild(price);
  }
  return row;
}

let lastResult = null;

function renderResult() {
  showScreen("result");
  const { tier, parts, total } = buildConfig(answers);
  const acc = buildAccessories(answers);
  lastResult = { mode: "create", tier, parts, total, acc, why: buildWhy(answers, tier) };

  $("resultTitle").textContent = tier.name + ", rien que pour vous.";
  $("resultIntro").textContent =
    "Voici la tour que nous vous recommandons — et que nous pouvons fabriquer en magasin. " +
    "Montrez cet écran à un vendeur pour valider les composants en stock et le devis exact.";
  $("resultKicker").textContent = "Votre PC de rêve";
  $("whyTitle").textContent = "Pourquoi cette configuration pour vous";
  $("partsTitle").textContent = "Les composants de votre tour";
  $("accTitle").textContent = "Vos accessoires";
  $("recoBadge").textContent = tier.badge;
  $("recoName").textContent = "Tour " + tier.name;
  $("recoPrice").textContent = eur(Math.round(total * 100) / 100);
  $("recoPriceNote").textContent = "tour seule, prix fnac.com du 25 décembre 2026";

  const why = $("recoWhy");
  why.innerHTML = "";
  for (const w of buildWhy(answers, tier)) {
    const li = document.createElement("li");
    li.textContent = w;
    why.appendChild(li);
  }

  const partsBox = $("recoParts");
  partsBox.innerHTML = "";
  for (const p of parts) partsBox.appendChild(partRow(p, true));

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
  strong.textContent = eur(Math.round((total + acc.total) * 100) / 100);
  $("recoTotal").append(totalText, strong);

  $("recoNotice").textContent =
    "Composants vendus par la Fnac et compatibles entre eux, prix relevés sur fnac.com " +
    "le 25 décembre 2026. Le devis final se fait en magasin selon les stocks. " + serviceNote;

  document.querySelector(".screen:not([hidden])").scrollTop = 0;
}

/* ================= Voie « Je fais ma config tout seul » =================
   Le client choisit chaque pièce parmi les produits déjà au catalogue
   ci-dessus (aucun produit ajouté) : tout est AMD AM5 + DDR5, donc
   compatible de base. Deux garde-fous bloquants, avec explication :
   - alimentation dimensionnée pour la carte graphique choisie (mêmes
     associations que les paliers TIERS : 650 W jusqu'à la RTX 5060 Ti,
     850 W pour RTX 5070 / 5070 Ti, 1000 W pour la RTX 5080) ;
   - le petit refroidissement Hyper 212 n'est pas proposé avec le
     Ryzen 9 9950X3D (16 cœurs), il faut le double tour AK620. */

const PSU_WATTS = { psu650: 650, psu850: 850, psu1000: 1000 };
const GPU_MIN_PSU = { gpu5060: 650, gpu5060ti: 650, gpu5070: 850, gpu5070ti: 850, gpu5080: 1000 };

const DIY_NO_GPU = {
  role: "Carte graphique", name: "Aucune — graphique intégré au processeur", price: 0,
  sub: "Suffisant pour bureautique, visio, vidéo et jeux très légers",
};

const DIY_STEPS = [
  { id: "cpu", q: "Votre processeur", hint: "Le cerveau du PC. Tous en socket AM5, évolutifs.",
    options: ["cpu9600x", "cpu7500x3d", "cpu9700x", "cpu9950x3d"] },
  { id: "board", q: "Votre carte mère", hint: "Toutes compatibles AM5 et DDR5, Wi-Fi intégré.",
    options: ["boardB650", "boardB850", "boardTomahawk"] },
  { id: "ram", q: "Votre mémoire vive (RAM)", hint: "16 Go pour l'essentiel, 32 Go pour jouer et multitâcher confortablement.",
    options: ["ram16", "ram32", "ram64"] },
  { id: "gpu", q: "Votre carte graphique", hint: "C'est elle qui fait la fluidité et la beauté en jeu.",
    options: ["none", "gpu5060", "gpu5060ti", "gpu5070", "gpu5070ti", "gpu5080"] },
  { id: "ssd", q: "Votre stockage (SSD)", hint: "Un jeu récent pèse souvent 80 à 150 Go.",
    options: ["ssd500", "ssd1to", "ssd2to"] },
  { id: "psu", q: "Votre alimentation", hint: "Elle doit être dimensionnée pour votre carte graphique : on vous empêche de prendre trop petit.",
    options: ["psu650", "psu850", "psu1000"] },
  { id: "case", q: "Votre boîtier", hint: "Deux moyens tours ATX, compatibles avec toutes les pièces ci-dessus.",
    options: ["caseElite", "caseNorth"] },
  { id: "cool", q: "Votre refroidissement", hint: "Pour garder le processeur au frais, en silence.",
    options: ["cool212", "coolAK620"] },
];

/* Accessoires optionnels de la voie tout-seul : on réutilise
   buildAccessories() pour ne dupliquer aucun nom ni prix. */
const DIY_ACCESSORIES = [
  { id: "ecran", label: "Écran 27\" QHD", answers: { "screen-need": "need", "screen-type": "27-1440" } },
  { id: "clavier", label: "Clavier mécanique gaming", answers: { keyboard: "meca" } },
  { id: "souris", label: "Souris gaming sans fil", answers: { mouse: "gaming-sansfil" } },
  { id: "casque", label: "Casque gaming sans fil", answers: { audio: "casque-gaming" } },
  { id: "webcam", label: "Webcam", answers: { extras: ["webcam"] } },
  { id: "manette", label: "Manette Xbox", answers: { extras: ["manette"] } },
  { id: "tapis", label: "Grand tapis de bureau", answers: { extras: ["tapis"] } },
  { id: "chaise", label: "Chaise gaming", answers: { extras: ["chaise"] } },
  { id: "bras", label: "Bras pour écran", answers: { extras: ["bras"] } },
];

let diyStep = 0;
let diyChoices = {};   // id d'étape -> clé PARTS (ou "none" pour le GPU)
let diyAcc = new Set();

function diyPart(key) {
  return key === "none" ? { ...DIY_NO_GPU } : { ...PARTS[key] };
}

function diyBlockedReason(stepId, key) {
  if (stepId === "psu") {
    const need = GPU_MIN_PSU[diyChoices.gpu];
    if (need && PSU_WATTS[key] < need) {
      return `Trop faible pour votre ${PARTS[diyChoices.gpu].name} : il faut au moins ${need} W.`;
    }
  }
  if (stepId === "cool" && key === "cool212" && diyChoices.cpu === "cpu9950x3d") {
    return "Trop petit pour le Ryzen 9 9950X3D (16 cœurs) : prenez le double tour AK620.";
  }
  return null;
}

function diyParts() {
  return DIY_STEPS.filter((s) => diyChoices[s.id]).map((s) => diyPart(diyChoices[s.id]));
}
function diyAccItems() {
  return DIY_ACCESSORIES.filter((a) => diyAcc.has(a.id))
    .map((a) => buildAccessories(a.answers).items[0]);
}
function diyTotal() {
  const sum = (list) => list.reduce((n, p) => n + p.price, 0);
  return sum(diyParts()) + sum(diyAccItems());
}

function enterDiy() {
  openApp();
  diyStep = 0;
  diyChoices = {};
  diyAcc = new Set();
  showScreen("diy");
  renderDiyStep();
}

function renderDiyStep() {
  const totalSteps = DIY_STEPS.length + 1; // + accessoires
  const pct = Math.round((diyStep / totalSteps) * 100);
  $("diyProgressFill").style.width = pct + "%";
  $("diyProgress").setAttribute("aria-valuenow", pct);
  $("diyBackBtn").style.visibility = diyStep === 0 ? "hidden" : "visible";
  $("diyWarning").hidden = true;
  const box = $("diyAnswers");
  box.innerHTML = "";
  box.classList.remove("answers-2col");

  if (diyStep >= DIY_STEPS.length) {
    // Dernière étape : accessoires, plusieurs choix possibles (ou aucun).
    $("diyQuestion").textContent = "Des accessoires pour compléter ?";
    $("diyHint").textContent = "Plusieurs choix possibles — ou aucun, touchez simplement « Voir ma configuration ».";
    for (const acc of DIY_ACCESSORIES) {
      const item = buildAccessories(acc.answers).items[0];
      box.appendChild(diyOptionBtn(item.name, item.sub, item.price, diyAcc.has(acc.id), () => {
        diyAcc.has(acc.id) ? diyAcc.delete(acc.id) : diyAcc.add(acc.id);
        renderDiyStep();
      }));
    }
    $("diyNextBtn").hidden = false;
  } else {
    const s = DIY_STEPS[diyStep];
    // Un choix devenu incompatible (retour arrière + changement) est retiré.
    if (diyChoices[s.id] && diyBlockedReason(s.id, diyChoices[s.id])) delete diyChoices[s.id];
    $("diyQuestion").textContent = s.q;
    $("diyHint").textContent = s.hint;
    $("diyNextBtn").hidden = true;
    for (const key of s.options) {
      const p = diyPart(key);
      const blocked = diyBlockedReason(s.id, key);
      const btn = diyOptionBtn(p.name, blocked || p.sub, p.price, diyChoices[s.id] === key, () => {
        if (blocked) {
          const w = $("diyWarning");
          w.textContent = "⚠ " + blocked + " Choisissez le modèle adapté ci-dessus.";
          w.hidden = false;
          return;
        }
        diyChoices[s.id] = key;
        diyStep += 1;
        renderDiyStep();
      });
      if (blocked) btn.classList.add("is-blocked");
      box.appendChild(btn);
    }
  }

  const total = diyTotal();
  $("diyTotal").innerHTML = "";
  const label = document.createElement("span");
  label.textContent = total > 0 ? "Total de votre configuration : " : "Votre total apparaîtra ici au fil de vos choix.";
  $("diyTotal").appendChild(label);
  if (total > 0) {
    const strong = document.createElement("strong");
    strong.textContent = eur(Math.round(total * 100) / 100);
    $("diyTotal").appendChild(strong);
  }
  document.querySelector(".screen:not([hidden])").scrollTop = 0;
  resetIdleTimer();
}

function diyOptionBtn(name, sub, price, selected, onClick) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "answer-btn" + (selected ? " is-selected" : "");
  btn.setAttribute("aria-pressed", selected);
  const label = document.createElement("span");
  label.textContent = name;
  if (sub) {
    const small = document.createElement("small");
    small.textContent = sub;
    label.appendChild(small);
  }
  const priceEl = document.createElement("span");
  priceEl.className = "diy-price";
  priceEl.textContent = price ? eur(price) : "inclus";
  const check = document.createElement("span");
  check.className = "answer-check";
  check.innerHTML = '<svg aria-hidden="true"><use href="#i-check"/></svg>';
  btn.append(label, priceEl, check);
  btn.addEventListener("click", onClick);
  return btn;
}

function renderDiyResult() {
  // Dernier contrôle : jamais une config incompatible présentée comme valide.
  for (const s of DIY_STEPS) {
    if (!diyChoices[s.id] || diyBlockedReason(s.id, diyChoices[s.id])) {
      diyStep = DIY_STEPS.indexOf(s);
      showScreen("diy");
      renderDiyStep();
      const w = $("diyWarning");
      w.textContent = "⚠ Il reste un choix à corriger ici avant de voir votre configuration.";
      w.hidden = false;
      return;
    }
  }
  const parts = diyParts();
  const items = diyAccItems();
  const acc = { items, total: items.reduce((n, p) => n + p.price, 0) };
  const total = parts.reduce((n, p) => n + p.price, 0);
  renderCustomResult({
    mode: "diy",
    kicker: "Je fais ma config tout seul",
    title: "Votre configuration, composée par vous.",
    intro: "Voici les pièces que vous avez choisies. Montrez cet écran à un vendeur pour valider les stocks et le devis exact — on peut tout fabriquer en magasin.",
    tier: { name: "Votre config sur mesure", badge: "Composée pièce par pièce par vos soins" },
    parts, total, acc,
    why: [
      "Toutes les pièces sont vendues par la Fnac elle-même et compatibles entre elles (plateforme AMD AM5 + DDR5).",
      "L'alimentation est dimensionnée pour la carte graphique choisie.",
      "Assemblée en magasin avec nos composants, testée avant de vous la remettre.",
    ],
  });
}

/* ================= Voie « Le choix de nos experts » =================
   PROVISOIRE — à remplacer par les configs de Nicolas.
   En attendant ses 2-3 configurations, ces trois configs sont tirées
   des paliers actuels (TIERS / palier bureautique) avec les mêmes
   produits Fnac direct. Pour les remplacer : changer uniquement
   EXPERT_CONFIGS ci-dessous (name, badge, pourQui, why, parts = clés
   de PARTS, ou "none" pour le graphique intégré). Le prix total est
   calculé depuis les pièces, rien à saisir à la main. */

const EXPERT_CONFIGS = [
  {
    id: "expert-essentielle",
    name: "L'Essentielle du quotidien",
    badge: "Travail, études, famille",
    pourQui: "Pour travailler, étudier, naviguer et regarder des films, sans jouer — simple, rapide, durable.",
    parts: ["cpu9600x", "boardB650", "ram16", "none", "ssd1to", "psu650", "caseElite", "cool212"],
    why: [
      "Démarrage et logiciels quasi instantanés grâce au SSD NVMe 1 To.",
      "Graphique intégré largement suffisant pour bureautique, visio et vidéo.",
      "Plateforme récente et évolutive : on pourra ajouter une carte graphique plus tard.",
    ],
  },
  {
    id: "expert-gaming",
    name: "La Gaming équilibrée",
    badge: "Jeux fluides, le meilleur rapport plaisir / prix",
    pourQui: "Pour jouer confortablement en Full HD et QHD, aux jeux compétitifs comme aux grands jeux solo.",
    parts: ["cpu7500x3d", "boardB650", "ram32", "gpu5060ti", "ssd1to", "psu650", "caseElite", "cool212"],
    why: [
      "Processeur X3D : le cache 3D donne un vrai plus de fluidité en jeu.",
      "32 Go de RAM : jeux récents, Discord et navigateur en même temps, sans ralentir.",
      "Aucun composant ne bride les autres, c'est là que se joue la vraie performance.",
    ],
  },
  {
    id: "expert-hautdegamme",
    name: "La Haut de Gamme",
    badge: "QHD ultra / 4K, création, sans compromis",
    pourQui: "Pour les grands jeux en qualité maximale, la création et le multitâche lourd, pour des années.",
    parts: ["cpu9700x", "boardTomahawk", "ram64", "gpu5070ti", "ssd2to", "psu850", "caseNorth", "coolAK620"],
    why: [
      "Carte graphique haut de gamme : QHD tout à fond, 4K envisageable.",
      "64 Go de RAM et 2 To de stockage : création et grosse bibliothèque de jeux.",
      "Refroidissement double tour et boîtier premium : puissant et discret.",
    ],
  },
];

function expertParts(cfg) {
  return cfg.parts.map((k) => diyPart(k));
}
function expertTotal(cfg) {
  return expertParts(cfg).reduce((n, p) => n + p.price, 0);
}

function enterExperts() {
  openApp();
  showScreen("experts");
  const box = $("expertCards");
  box.innerHTML = "";
  for (const cfg of EXPERT_CONFIGS) {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "expert-card";
    const badge = document.createElement("span");
    badge.className = "reco-badge";
    badge.textContent = cfg.badge;
    const name = document.createElement("strong");
    name.textContent = cfg.name;
    const pourQui = document.createElement("span");
    pourQui.className = "expert-pourqui";
    pourQui.textContent = cfg.pourQui;
    const price = document.createElement("span");
    price.className = "expert-price";
    price.textContent = eur(Math.round(expertTotal(cfg) * 100) / 100) + " — tour seule";
    const list = document.createElement("ul");
    list.className = "expert-parts";
    for (const p of expertParts(cfg)) {
      const li = document.createElement("li");
      li.textContent = `${p.role} : ${p.name}`;
      list.appendChild(li);
    }
    const cta = document.createElement("span");
    cta.className = "expert-cta";
    cta.textContent = "Voir le détail et recevoir par mail →";
    card.append(badge, name, pourQui, price, list, cta);
    card.addEventListener("click", () => renderExpertResult(cfg));
    box.appendChild(card);
  }
  document.querySelector(".screen:not([hidden])").scrollTop = 0;
  resetIdleTimer();
}

function renderExpertResult(cfg) {
  const parts = expertParts(cfg);
  renderCustomResult({
    mode: "expert",
    kicker: "Le choix de nos experts",
    title: cfg.name + ", toute prête.",
    intro: cfg.pourQui + " Montrez cet écran à un vendeur pour valider les stocks et le devis exact — on peut la fabriquer en magasin.",
    tier: { name: cfg.name, badge: cfg.badge },
    parts,
    total: expertTotal(cfg),
    acc: { items: [], total: 0 },
    why: cfg.why,
  });
}

/* Rendu résultat partagé par les voies tout-seul et experts :
   réutilise l'écran résultat existant et le bouton mail. */
function renderCustomResult({ mode, kicker, title, intro, tier, parts, total, acc, why }) {
  showScreen("result");
  lastResult = { mode, tier, parts, total, acc, why };
  $("resultKicker").textContent = kicker;
  $("resultTitle").textContent = title;
  $("resultIntro").textContent = intro;
  $("whyTitle").textContent = "Pourquoi cette configuration";
  $("partsTitle").textContent = "Les composants de votre tour";
  $("accTitle").textContent = "Vos accessoires";
  $("recoBadge").textContent = tier.badge;
  $("recoName").textContent = "Tour " + tier.name;
  $("recoPrice").textContent = eur(Math.round(total * 100) / 100);
  $("recoPriceNote").textContent = "tour seule, prix fnac.com du 25 décembre 2026";

  const whyBox = $("recoWhy");
  whyBox.innerHTML = "";
  for (const w of why) {
    const li = document.createElement("li");
    li.textContent = w;
    whyBox.appendChild(li);
  }
  const partsBox = $("recoParts");
  partsBox.innerHTML = "";
  for (const p of parts) partsBox.appendChild(partRow(p, true));

  $("accessoriesBlock").hidden = acc.items.length === 0;
  const accBox = $("recoAccessories");
  accBox.innerHTML = "";
  for (const p of acc.items) accBox.appendChild(partRow(p, true));

  $("recoTotal").innerHTML = "";
  const totalText = document.createElement("span");
  totalText.textContent = acc.items.length
    ? "Total estimé tour + accessoires : "
    : "Total estimé de la tour : ";
  const strong = document.createElement("strong");
  strong.textContent = eur(Math.round((total + acc.total) * 100) / 100);
  $("recoTotal").append(totalText, strong);

  $("recoNotice").textContent =
    "Composants vendus par la Fnac et compatibles entre eux, prix relevés sur fnac.com " +
    "le 25 décembre 2026. Le devis final se fait en magasin selon les stocks.";
  document.querySelector(".screen:not([hidden])").scrollTop = 0;
  resetIdleTimer();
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


/* ================= Voie « Optimiser mon setup » =================
   Le client dit ce qu'il a déjà : il tape les premières lettres, le site
   propose des modèles connus, confirme (« c'est ça que vous avez ? »),
   puis propose des améliorations vendues par la Fnac. La compatibilité
   avec sa machine actuelle (carte mère, alimentation, boîtier) se valide
   en magasin avant tout achat : c'est écrit sur l'écran de résultat. */

const KNOWN = {
  gpu: [
    ["GTX 1050 Ti", 1], ["GTX 1060", 1], ["GTX 1650", 1], ["GTX 1660 Super", 2],
    ["RTX 2060", 2], ["RTX 2070", 2], ["RTX 2080", 3], ["RTX 3050", 2],
    ["RTX 3060", 3], ["RTX 3060 Ti", 3], ["RTX 3070", 4], ["RTX 3080", 5],
    ["RTX 4060", 4], ["RTX 4060 Ti", 4], ["RTX 4070", 5], ["RTX 4070 Ti", 6],
    ["RTX 4080", 7], ["RTX 5060", 5], ["RTX 5060 Ti", 5], ["RTX 5070", 6],
    ["RTX 5070 Ti", 7], ["RTX 5080", 8],
    ["Radeon RX 5700 XT", 3], ["Radeon RX 6600", 3], ["Radeon RX 6700 XT", 4],
    ["Radeon RX 7600", 4], ["Radeon RX 7800 XT", 6],
    ["Graphique intégré (pas de carte dédiée)", 0],
  ],
  cpu: [
    ["Intel Core i3 (ancien)", 1], ["Intel Core i5-8400", 1], ["Intel Core i5-10400", 2],
    ["Intel Core i5-11400", 2], ["Intel Core i5-12400", 3], ["Intel Core i5-13400", 4],
    ["Intel Core i5-14600K", 5], ["Intel Core i7-8700", 2], ["Intel Core i7-10700", 3],
    ["Intel Core i7-12700", 4], ["Intel Core i7-13700", 5], ["Intel Core i7-14700", 6],
    ["Intel Core i9-12900", 5], ["Intel Core i9-13900", 6],
    ["AMD Ryzen 3 3100", 1], ["AMD Ryzen 5 2600", 1], ["AMD Ryzen 5 3600", 2],
    ["AMD Ryzen 5 5600", 3], ["AMD Ryzen 5 5600X", 3], ["AMD Ryzen 5 7600", 4],
    ["AMD Ryzen 5 9600X", 5], ["AMD Ryzen 7 3700X", 3], ["AMD Ryzen 7 5800X", 4],
    ["AMD Ryzen 7 5800X3D", 5], ["AMD Ryzen 7 7700", 5], ["AMD Ryzen 7 7800X3D", 6],
    ["AMD Ryzen 7 9700X", 6], ["AMD Ryzen 9 5900X", 5], ["AMD Ryzen 9 7900", 6],
  ],
  ram: [
    ["4 Go DDR3", 0], ["8 Go DDR4", 1], ["16 Go DDR4", 2], ["32 Go DDR4", 3],
    ["8 Go DDR5", 1], ["16 Go DDR5", 2], ["32 Go DDR5", 4], ["64 Go DDR5", 5],
  ],
  storage: [
    ["Disque dur mécanique (HDD)", 0], ["SSD SATA 240 Go", 1], ["SSD SATA 500 Go", 1],
    ["SSD NVMe 500 Go", 2], ["SSD NVMe 1 To", 3], ["SSD NVMe 2 To", 4],
    ["SSD NVMe 4 To", 5],
  ],
  screen: [
    ["Écran 21-24\" Full HD 60 Hz", 1], ["Écran 24\" Full HD 144 Hz", 3],
    ["Écran 24\" Full HD 240 Hz", 4], ["Écran 27\" Full HD 60 Hz", 1],
    ["Écran 27\" QHD 144 Hz", 4], ["Écran 27\" QHD 240 Hz et plus", 5],
    ["Écran ultra-large 34\"", 5], ["Écran 32\" 4K", 5],
    ["TV utilisée comme écran", 1],
  ],
  keyboard: [
    ["Clavier bureautique classique", 1], ["Clavier mécanique gaming", 3],
    ["Clavier sans fil", 2],
  ],
  mouse: [
    ["Souris bureautique classique", 1], ["Souris gaming filaire", 3],
    ["Souris gaming sans fil", 4], ["Souris verticale ergonomique", 2],
  ],
  audio: [
    ["Casque basique / écouteurs", 1], ["Casque gaming", 3],
    ["Casque sans fil", 3], ["Enceintes de bureau", 2],
  ],
};

const OPT_STEPS = [
  { id: "gpu", role: "Carte graphique", q: "Quelle carte graphique avez-vous ?", hint: "Tapez les premières lettres, par exemple « RTX 30 » ou « GTX ».", ph: "Ex. : RTX 3060, GTX 1660…" },
  { id: "cpu", role: "Processeur", q: "Et votre processeur ?", hint: "Par exemple « Ryzen 5 » ou « i5 ». Si vous ne savez pas, ce n'est pas grave.", ph: "Ex. : Ryzen 5 5600, Core i5…" },
  { id: "ram", role: "Mémoire vive", q: "Combien de mémoire vive (RAM) ?", hint: "Tapez la quantité, par exemple « 16 ».", ph: "Ex. : 16 Go DDR4…" },
  { id: "storage", role: "Stockage", q: "Votre stockage principal ?", hint: "SSD ou disque dur classique, et sa taille si vous la connaissez.", ph: "Ex. : SSD NVMe 1 To, HDD…" },
  { id: "screen", role: "Écran", q: "Quel écran utilisez-vous ?", hint: "Taille et fluidité si vous les connaissez, sinon tapez « 24 » ou « 27 ».", ph: "Ex. : 27 QHD, 24 Full HD…" },
  { id: "keyboard", role: "Clavier", q: "Votre clavier, c'est plutôt… ?", hint: "Tapez « mécanique », « sans fil » ou « classique ».", ph: "Ex. : mécanique gaming…" },
  { id: "mouse", role: "Souris", q: "Et votre souris ?", hint: "Tapez « gaming », « sans fil » ou « classique ».", ph: "Ex. : gaming sans fil…" },
  { id: "audio", role: "Son", q: "Pour le son, vous utilisez quoi ?", hint: "Casque, écouteurs, enceintes… tapez les premières lettres.", ph: "Ex. : casque gaming…" },
];

let optStep = 0;
let optAnswers = {};
let optPending = null;

const normalize = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");

function optSuggestions(stepId, query) {
  const q = normalize(query);
  const list = KNOWN[stepId].map(([name, score]) => ({ name, score }));
  if (!q) return list.slice(0, 6);
  const starts = list.filter((x) => normalize(x.name).startsWith(q));
  const includes = list.filter((x) => !starts.includes(x) && normalize(x.name).includes(q));
  return [...starts, ...includes].slice(0, 6);
}

function enterOptimize() {
  document.body.classList.remove("is-idle");
  document.body.classList.add("is-app");
  $("appScreen").removeAttribute("inert");
  optAnswers = {};
  optStep = 0;
  showScreen("optimize");
  renderOptStep();
  resetIdleTimer();
}

function renderOptStep() {
  const s = OPT_STEPS[optStep];
  optPending = null;
  $("optConfirm").hidden = true;
  $("optBackBtn").style.visibility = optStep === 0 ? "hidden" : "visible";
  const pct = Math.round((optStep / OPT_STEPS.length) * 100);
  $("optProgressFill").style.width = pct + "%";
  $("optProgress").setAttribute("aria-valuenow", pct);
  $("optQuestion").textContent = s.q;
  $("optHint").textContent = s.hint;
  const input = $("optInput");
  input.placeholder = s.ph;
  input.value = "";
  renderOptSuggestions("");
  setTimeout(() => input.focus(), 50);
}

function renderOptSuggestions(query) {
  const s = OPT_STEPS[optStep];
  const box = $("optSuggestions");
  box.innerHTML = "";
  const found = optSuggestions(s.id, query);
  for (const item of found) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "answer-btn opt-suggestion";
    const label = document.createElement("span");
    label.textContent = item.name;
    const check = document.createElement("span");
    check.className = "answer-check";
    check.innerHTML = '<svg aria-hidden="true"><use href="#i-check"/></svg>';
    btn.append(label, check);
    btn.addEventListener("click", () => proposeOpt(item));
    box.appendChild(btn);
  }
  if (query.trim() && !found.some((x) => normalize(x.name) === normalize(query))) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "answer-btn opt-suggestion opt-free";
    const label = document.createElement("span");
    label.textContent = `C'est : « ${query.trim()} »`;
    const small = document.createElement("small");
    small.textContent = "On le note tel quel, un vendeur vérifiera avec vous";
    label.appendChild(small);
    btn.appendChild(label);
    btn.addEventListener("click", () => proposeOpt({ name: query.trim(), score: null }));
    box.appendChild(btn);
  }
}

function proposeOpt(item) {
  optPending = item;
  $("optConfirmText").textContent = `C'est bien ça que vous avez : ${item.name} ?`;
  $("optConfirm").hidden = false;
  $("optConfirm").scrollIntoView({ behavior: "smooth", block: "nearest" });
  resetIdleTimer();
}

function answerOpt(item) {
  const s = OPT_STEPS[optStep];
  optAnswers[s.id] = item;
  optStep += 1;
  if (optStep >= OPT_STEPS.length) renderOptimizeResult();
  else renderOptStep();
  resetIdleTimer();
}

/* Améliorations proposées : produits vendus par la Fnac (vérifiés le
   20/12/2026), classées par impact probable. */
function buildUpgrades(a) {
  const up = [];
  const add = (priority, role, name, sub, price, url) =>
    up.push({ priority, role, name, sub, price, url });
  const score = (id) => (a[id] && a[id].score != null ? a[id].score : null);

  const gpu = score("gpu");
  if (gpu != null && gpu <= 2) {
    add(1, "Carte graphique", PARTS.gpu5060ti.name,
      "Le plus gros saut de fluidité pour vos jeux — alimentation et boîtier à valider en magasin",
      PARTS.gpu5060ti.price, PARTS.gpu5060ti.url);
  } else if (gpu != null && gpu <= 4) {
    add(2, "Carte graphique", PARTS.gpu5070.name,
      "Pour passer au QHD confortable ou pousser les détails — alimentation et boîtier à valider en magasin",
      PARTS.gpu5070.price, PARTS.gpu5070.url);
  }

  const storage = score("storage");
  if (storage != null && storage <= 1) {
    add(1, "Stockage", PARTS.ssd1to.name,
      "Démarrage et chargements transformés par rapport à un disque classique ou un petit SSD",
      PARTS.ssd1to.price, PARTS.ssd1to.url);
  } else if (storage === 2) {
    add(3, "Stockage", PARTS.ssd2to.name,
      "De la place pour vos jeux sans jongler avec les désinstallations",
      PARTS.ssd2to.price, PARTS.ssd2to.url);
  }

  const ram = score("ram");
  if (ram != null && ram <= 2) {
    add(2, "Mémoire vive", PARTS.ram32.name,
      "32 Go : jeux récents, stream et multitâche sans ralentissements — type de mémoire à valider selon votre carte mère",
      PARTS.ram32.price, PARTS.ram32.url);
  }

  const cpu = score("cpu");
  if (cpu != null && cpu <= 2) {
    add(3, "Processeur", PARTS.cpu7500x3d.name,
      "Le processeur gaming malin — implique souvent carte mère et mémoire récentes, on vous fera le devis complet en magasin",
      PARTS.cpu7500x3d.price, PARTS.cpu7500x3d.url);
  }

  const screen = score("screen");
  if (screen != null && screen <= 1) {
    add(2, "Écran", "Écran Samsung G3 24\" Full HD 144 Hz",
      "La fluidité que votre carte graphique peut déjà offrir, enfin visible",
      89.99, F("Ecran-PC-Samsung-LS24HG310EUXEN-24-Full-HD/a23428206"));
  } else if (screen === 3 || screen === 4) {
    add(4, "Écran", "Écran AOC 27\" QHD 240 Hz",
      "Plus grand, plus net, toujours ultra-fluide",
      199.99, F("Ecran-PC-gaming-Aoc-Q27G4ZR-27-240-Hz-QHD/a21640247"));
  }

  if (score("keyboard") === 1) {
    add(4, "Clavier", "Clavier mécanique gaming The G-Lab Keyz Platinium TKL RGB",
      "Frappe nette et réactive, rétroéclairé", 39.99,
      F("Clavier-Gamer-The-G-Lab-Keyz-Plati-Tkl-Format-Tkl-Mecanique-Switch-Rouge-Low-Profile-Rgb-Noir/a23004395"));
  }
  if (score("mouse") === 1) {
    add(4, "Souris", "Souris gaming sans fil Logitech G502 X Lightspeed",
      "Capteur haute précision, visée nette, sans câble", 129.99,
      F("Souris-Gaming-Sans-Fil-Logitech-G502-X-Lightspeed-pour-PC-ou-Mac-Noir/a17244170"));
  }
  if (score("audio") === 1) {
    add(4, "Son", "Casque gaming sans fil Razer Barracuda X",
      "Micro amovible, pour jouer en équipe", 69.99,
      F("Casque-PC-Gaming-sans-fil-Razer-Barracuda-X-Edition-2022-Noir/a16986706"));
  }

  up.sort((x, y) => x.priority - y.priority);
  return up;
}

function renderOptimizeResult() {
  showScreen("result");
  const current = OPT_STEPS.map((s) => ({
    role: s.role,
    name: optAnswers[s.id] ? optAnswers[s.id].name : "Non renseigné",
    price: 0,
  }));
  const upgrades = buildUpgrades(optAnswers);
  const total = upgrades.reduce((sum, p) => sum + p.price, 0);
  const why = upgrades.length
    ? upgrades.slice(0, 3).map((p) => `${p.role} : ${p.sub.charAt(0).toLowerCase() + p.sub.slice(1)}.`)
    : ["Votre setup est déjà bien équilibré : rien d'urgent à changer. Un vendeur peut vérifier les réglages et l'entretien avec vous."];

  lastResult = { mode: "optimize", current, upgrades, total, why };

  $("resultKicker").textContent = "Optimiser mon setup";
  $("resultTitle").textContent = "Votre setup, en mieux";
  $("resultIntro").textContent = "Voici ce que vous avez aujourd'hui, et les améliorations qui changeraient vraiment quelque chose.";
  $("recoBadge").textContent = upgrades.length ? `${upgrades.length} amélioration${upgrades.length > 1 ? "s" : ""} proposée${upgrades.length > 1 ? "s" : ""}` : "Setup déjà équilibré";
  $("recoName").textContent = "Plan d'optimisation";
  $("recoPrice").textContent = upgrades.length ? eur(Math.round(total * 100) / 100) : "0 €";
  $("recoPriceNote").textContent = upgrades.length ? "si vous prenez tout, prix fnac.com du 25 décembre 2026" : "rien à acheter dans l'immédiat";
  $("whyTitle").textContent = "Ce qui ferait la différence";
  $("partsTitle").textContent = "Ce que vous avez déjà";
  $("accTitle").textContent = "Les améliorations proposées (vendues par la Fnac)";

  const whyBox = $("recoWhy");
  whyBox.innerHTML = "";
  for (const w of why) {
    const li = document.createElement("li");
    li.textContent = w;
    whyBox.appendChild(li);
  }
  const partsBox = $("recoParts");
  partsBox.innerHTML = "";
  for (const p of current) partsBox.appendChild(partRow(p, false));

  const accBox = $("recoAccessories");
  accBox.innerHTML = "";
  $("accessoriesBlock").hidden = !upgrades.length;
  for (const p of upgrades) accBox.appendChild(partRow(p, true));

  $("recoTotal").innerHTML = "";
  if (upgrades.length) {
    const label = document.createElement("span");
    label.textContent = "Total des améliorations proposées";
    const strong = document.createElement("strong");
    strong.textContent = eur(Math.round(total * 100) / 100);
    $("recoTotal").append(label, strong);
  }
  $("recoNotice").textContent =
    "Améliorations vendues par la Fnac, prix relevés sur fnac.com le 25 décembre 2026. " +
    "Avant tout achat, un vendeur valide la compatibilité avec votre machine actuelle " +
    "(carte mère, alimentation, place dans le boîtier) et les stocks en magasin.";
  window.scrollTo({ top: 0 });
  resetIdleTimer();
}


/* ================= Envoi de la configuration par mail =================
   Choix de Guillaume (20/12/2026) : FormSubmit, sans compte.
   L'autoresponse FormSubmit (copie de la config envoyée au client) exige
   le reCAPTCHA activé et un envoi de formulaire classique, pas AJAX :
   le navigateur part donc sur la page de vérification FormSubmit, puis
   revient sur le site (?mail=envoye). Chaque envoi est aussi copié à
   l'adresse configurée dans l'action du formulaire (index.html).
   Première utilisation : FormSubmit envoie un mail d'activation à cette
   adresse, à confirmer une fois ; il fournit ensuite une chaîne aléatoire
   qui remplace l'adresse dans l'action (à mettre à jour dans index.html). */

function buildConfigEmailText() {
  if (lastResult.mode === "optimize") {
    const { current, upgrades, total, why } = lastResult;
    return [
      "Bonjour,",
      "",
      "Voici le plan d'optimisation de votre setup, préparé à la Fnac Jeanne d'Arc (Toulouse) :",
      "",
      "CE QUE VOUS AVEZ DÉJÀ",
      ...current.map((p) => `- ${p.role} : ${p.name}`),
      "",
      "LES AMÉLIORATIONS PROPOSÉES (vendues par la Fnac)",
      ...(upgrades.length
        ? upgrades.map((p) => `- ${p.role} : ${p.name} — ${eur(p.price)}`)
        : ["- Votre setup est déjà bien équilibré, rien d'urgent à changer."]),
      "",
      `TOTAL DES AMÉLIORATIONS : ${eur(Math.round(total * 100) / 100)}`,
      "",
      "Ce qui ferait la différence :",
      ...why.map((w) => `- ${w}`),
      "",
      "Prix relevés sur fnac.com le 25 décembre 2026. Avant tout achat, un vendeur valide",
      "la compatibilité avec votre machine actuelle et les stocks. Montrez ce mail à un",
      "vendeur de la Fnac Jeanne d'Arc pour en discuter.",
      "",
      "À très vite en magasin !",
    ].join("\n");
  }
  if (lastResult.mode === "diy" || lastResult.mode === "expert") {
    const { tier, parts, total, acc, why } = lastResult;
    const lines = [
      "Bonjour,",
      "",
      lastResult.mode === "diy"
        ? "Voici la configuration PC que vous avez composée pièce par pièce à la Fnac Jeanne d'Arc (Toulouse) :"
        : "Voici la configuration PC du choix de nos experts, choisie à la Fnac Jeanne d'Arc (Toulouse) :",
      "",
      `TOUR ${tier.name.toUpperCase()} — environ ${eur(Math.round(total * 100) / 100)}`,
      ...parts.map((p) => `- ${p.role} : ${p.name} — ${p.price ? eur(p.price) : "inclus"}`),
    ];
    if (acc.items.length) {
      lines.push("", "VOS ACCESSOIRES");
      for (const p of acc.items) lines.push(`- ${p.role} : ${p.name} — environ ${eur(p.price)}`);
    }
    lines.push(
      "",
      `TOTAL ESTIMÉ : environ ${eur(Math.round((total + acc.total) * 100) / 100)}`,
      "",
      "Pourquoi cette configuration :",
      ...why.map((w) => `- ${w}`),
      "",
      "Composants vendus par la Fnac et compatibles entre eux. Prix relevés sur fnac.com",
      "le 25 décembre 2026, le devis final se fait en magasin selon les stocks. Montrez",
      "ce mail à un vendeur de la Fnac Jeanne d'Arc pour valider et fabriquer votre PC.",
      "",
      "À très vite en magasin !",
    );
    return lines.join("\n");
  }
  const { tier, parts, total, acc, why } = lastResult;
  const lines = [
    "Bonjour,",
    "",
    "Voici la configuration PC sur mesure créée pour vous à la Fnac Jeanne d'Arc (Toulouse) :",
    "",
    `TOUR ${tier.name.toUpperCase()} — environ ${eur(total)}`,
    ...parts.map((p) => `- ${p.role} : ${p.name}`),
  ];
  if (acc.items.length) {
    lines.push("", "VOS ACCESSOIRES");
    for (const p of acc.items) {
      lines.push(`- ${p.role} : ${p.name} — environ ${eur(p.price)}`);
    }
  }
  lines.push(
    "",
    `TOTAL ESTIMÉ : environ ${eur(total + acc.total)}`,
    "",
    "Pourquoi cette configuration pour vous :",
    ...why.map((w) => `- ${w}`),
    "",
    "Composants vendus par la Fnac et compatibles entre eux. Prix relevés sur fnac.com,",
    "le devis final se fait en magasin selon les stocks. Montrez ce mail à un vendeur",
    "de la Fnac Jeanne d'Arc pour valider et fabriquer votre PC.",
    "",
    "À très vite en magasin !",
  );
  return lines.join("\n");
}

function openMailModal() {
  $("mailError").hidden = true;
  $("mailStatus").hidden = true;
  $("mailInput").value = "";
  $("mailSubmitBtn").disabled = false;
  $("mailModal").hidden = false;
  setTimeout(() => $("mailInput").focus(), 50);
}
function closeMailModal() { $("mailModal").hidden = true; }

/* ================= Branchements ================= */

$("idleScreen").addEventListener("click", enterApp);
$("startQuizBtn").addEventListener("click", (e) => { e.stopPropagation(); enterApp(); });
$("startOptimizeBtn").addEventListener("click", (e) => { e.stopPropagation(); enterOptimize(); });
$("startDiyBtn").addEventListener("click", (e) => { e.stopPropagation(); enterDiy(); });
$("startExpertsBtn").addEventListener("click", (e) => { e.stopPropagation(); enterExperts(); });
$("diyBackBtn").addEventListener("click", () => { if (diyStep > 0) { diyStep -= 1; renderDiyStep(); } });
$("diyNextBtn").addEventListener("click", renderDiyResult);
$("expertsBackBtn").addEventListener("click", goIdle);
$("optInput").addEventListener("input", (e) => { $("optConfirm").hidden = true; renderOptSuggestions(e.target.value); resetIdleTimer(); });
$("optInput").addEventListener("keydown", (e) => {
  if (e.key !== "Enter") return;
  e.preventDefault();
  const first = optSuggestions(OPT_STEPS[optStep].id, e.target.value)[0];
  if (first) proposeOpt(first);
  else if (e.target.value.trim()) proposeOpt({ name: e.target.value.trim(), score: null });
});
$("optConfirmYes").addEventListener("click", () => { if (optPending) answerOpt(optPending); });
$("optConfirmNo").addEventListener("click", () => { optPending = null; $("optConfirm").hidden = true; $("optInput").focus(); });
$("optUnknownBtn").addEventListener("click", () => answerOpt({ name: "Je ne sais pas", score: null }));
$("optNoneBtn").addEventListener("click", () => answerOpt({ name: "Je n'en ai pas", score: 0 }));
$("optBackBtn").addEventListener("click", () => { if (optStep > 0) { optStep -= 1; renderOptStep(); } });
$("homeBtn").addEventListener("click", goIdle);
$("restartBtn").addEventListener("click", goIdle);
$("mailBtn").addEventListener("click", openMailModal);
$("mailCancelBtn").addEventListener("click", closeMailModal);
$("mailModal").addEventListener("click", (e) => { if (e.target === $("mailModal")) closeMailModal(); });
$("mailForm").addEventListener("submit", (e) => {
  const email = $("mailInput").value.trim();
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
  $("mailError").hidden = valid;
  if (!valid) {
    e.preventDefault();
    $("mailInput").focus();
    return;
  }
  if ($("mailForm").action.includes("REMPLACER-PAR-EMAIL")) {
    // Aperçu v2 publié avant le branchement de l'adresse de référence :
    // on ne soumet rien tant que FormSubmit n'est pas configuré.
    e.preventDefault();
    const status = $("mailStatus");
    status.hidden = false;
    status.textContent = "L'envoi par mail arrive très bientôt sur cette borne. En attendant, montrez cet écran à un vendeur.";
    return;
  }
  // La configuration complète part dans le champ « Configuration » :
  // le client la reçoit en copie via l'autoresponse FormSubmit.
  $("mailConfigField").value = buildConfigEmailText();
  $("mailSubmitBtn").disabled = true;
  const status = $("mailStatus");
  status.hidden = false;
  status.textContent = "Petite vérification anti-robot, puis votre configuration part par mail…";
  // Pas de preventDefault : envoi natif vers FormSubmit (captcha), retour via _next.
});
if (new URLSearchParams(location.search).get("mail") === "envoye") {
  $("mailSentBanner").hidden = false;
  history.replaceState(null, "", location.pathname);
}
$("quizBackBtn").addEventListener("click", () => {
  if (step > 0) { step -= 1; renderQuestion(); }
});
$("quizNextBtn").addEventListener("click", () => {
  step += 1;
  renderQuestion();
});
