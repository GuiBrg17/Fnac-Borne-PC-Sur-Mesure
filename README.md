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

## Deux voies dès l'accueil

1. **Créer mon PC de rêve** : le configurateur guidé décrit ci-dessous.
2. **Optimiser mon setup** : le client dit ce qu'il a déjà (carte graphique,
   processeur, RAM, stockage, écran, clavier, souris, son). Il tape les
   premières lettres, le site propose des modèles connus, il confirme
   (« C'est bien ça que vous avez ? ») — ou « Je ne sais pas » / « Je n'en
   ai pas ». À la fin : son setup actuel et les améliorations vendues par
   la Fnac classées par impact, avec le total et l'envoi par mail.
   La compatibilité avec sa machine actuelle se valide en magasin.

## Le parcours « Créer mon PC de rêve »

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

- Une **configuration complète** par palier de budget (autour de 1 500 €,
  1 900 €, 2 500 €, 4 000 €, 5 000 € et plus), ajustée selon les réponses :
  stockage, RAM renforcée pour le stream / la création…
- Un **argumentaire personnalisé** (« pourquoi cette configuration pour vous »)
- Les **accessoires recommandés**, avec le signalement honnête quand le
  produit Fnac le plus proche dépasse le budget annoncé
- Le **total** tour + accessoires, chaque produit cliquable vers sa fiche
  fnac.com, et un bouton **« Recevoir la configuration par mail »**

> **Produits 100 % Fnac** : uniquement des références vendues par la Fnac
> elle-même sur fnac.com (pas de vendeurs marketplace), vérifiées fiche par
> fiche le 11 décembre 2026, compatibles entre elles (plateforme AMD AM5 +
> DDR5). Prix relevés ce jour-là ; le devis final se fait en magasin selon
> les stocks. Absents en vente directe Fnac à cette date : SSD NVMe 4 To
> (plafond 2 To), souris MMO, RTX 5090 seule.

## Envoi par mail (FormSubmit)

Le site est statique (GitHub Pages) : l'envoi passe par
[FormSubmit](https://formsubmit.co), sans compte. Le client saisit son
adresse, passe la vérification anti-robot, et reçoit une copie de sa
configuration par mail ; une copie part aussi vers l'adresse de référence
configurée dans l'action du formulaire (`index.html`). Ce n'est **pas**
l'adresse personnelle de l'auteur : les mails sont envoyés par les serveurs
FormSubmit. Première utilisation : FormSubmit envoie un mail d'activation à
l'adresse de référence, à confirmer une fois ; il fournit ensuite une chaîne
aléatoire qui remplace l'adresse dans le code.

## Technique

Site statique, sans dépendance : `index.html`, `css/kiosk.css`, `js/app.js`.
Aucune donnée n'est collectée ni envoyée. Retour à l'écran de veille après
3 minutes sans toucher l'écran.

## Mise en ligne

Publié avec GitHub Pages : https://guibrg17.github.io/Fnac-Borne-PC-Sur-Mesure/

© 2026 Fnac — Auteur : Guillaume Branger.
