# Fnac — Borne PC sur mesure

**Tester le site : https://guibrg17.github.io/Fnac-Borne-PC-Sur-Mesure/**

Site interactif pour tablette / borne en magasin, dans le même esprit que la
borne d'accueil « Jeanne » (Fnac Jeanne d'Arc, Toulouse) et la borne
Darty Max / Fnac Vie : écran de veille jaune/noir Fnac, grosses touches
tactiles, **une question par écran**, retour automatique à l'accueil après
inactivité.

Le client répond à un questionnaire pour créer **son PC de rêve — tour
uniquement, pas de portable** — que le magasin peut fabriquer à partir de
ses composants.

## Le parcours

**Phase 1 — Votre tour**
1. Usage principal (jouer, streamer, créer, travailler, familial)
2. Budget de la tour seule (ou « conseillez-moi »)
3. Jeux pratiqués (choix multiple : compétitif, AAA solo, simulation…)
4. Qualité d'image visée (Full HD, QHD, 4K…)
5. Fluidité ou détails graphiques
6. Multitâche / logiciels lourds
7. Stockage
8. Style du boîtier (sobre, RGB, compact, vitrine)
9. Bruit / refroidissement
10. Durée de vie et évolutivité
11. Connexion (Ethernet, Wi-Fi, Bluetooth)

**Phase 2 — Vos accessoires** (questions conditionnelles : qualité et budget
ne sont demandés que si le client a besoin de l'accessoire)
- Écran : besoin ou déjà équipé → type (24" Full HD, 27" QHD, ultra-large,
  32" 4K, double écran, conseil) → budget
- Clavier : déjà équipé, confort, mécanique gaming, sans fil, compact → budget
- Souris : déjà équipée, bureautique, gaming, MMO, verticale → budget
- Son : casque gaming, casque sans fil, enceintes…
- Petits plus (choix multiple) : webcam, manette, tapis, chaise, bras d'écran

**Pour finir** : monté prêt à l'emploi, monté + transfert de données,
composants seuls, ou validation avec un vendeur.

## Le résultat

- Une **configuration complète** par palier de budget (L'Essentielle,
  L'Équilibrée, La Performance, La Haut de Gamme, Le PC de Rêve), ajustée
  selon les réponses : stockage, boîtier, silence, RAM renforcée pour le
  stream / la création, processeur multi-cœurs pour les créateurs…
- Un **argumentaire personnalisé** (« pourquoi cette configuration pour vous »)
- Les **accessoires recommandés** avec prix indicatifs, bornés par les
  budgets annoncés
- Le **total estimé** tour + accessoires, et un bouton
  « Imprimer / montrer à un vendeur »

> ⚠️ Ébauche v1 : les composants sont donnés en **exemples de gammes**
> (type RTX 5070, Ryzen 7…) et les prix sont **indicatifs**. Le devis final
> se fait en magasin selon les références en stock. À brancher plus tard sur
> le catalogue réel du magasin si on veut des références et prix exacts.

## Technique

Site statique, sans dépendance : `index.html`, `css/kiosk.css`, `js/app.js`.
Aucune donnée n'est collectée ni envoyée. Retour à l'écran de veille après
3 minutes sans toucher l'écran.

## Mise en ligne

Publié avec GitHub Pages : https://guibrg17.github.io/Fnac-Borne-PC-Sur-Mesure/

© 2026 Fnac — Auteur : Guillaume Branger.
