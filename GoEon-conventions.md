# GoEon — Manuel de fabrication

*Version 5.9 - 21 novembre 2026.*

## Ce qu'est ce document

Il répond à une seule question : **comment marche ce site, et comment y construire ou corriger une page sans rien casser.** Rien d'autre.

Il ne contient pas l'historique du projet, pas la liste des chantiers, pas le catalogue des décisions passées, pas d'inventaires chiffrés. Ces choses périment ; une règle non.

**Il ne se modifie pas à chaque session.** On y touche uniquement quand une **règle nouvelle** apparaît. Une décision qui ne concerne qu'une page ou qu'une carte se commente dans le code, pas ici.

## La contrainte de base

**Le site est en HTML, CSS et JavaScript purs, mobile-first, hébergé sur Cloudflare Workers via Git.** Aucun framework, aucun bundler, aucun préprocesseur : toute solution proposée doit tenir dans cette contrainte.

## Les quatre règles de travail

1. **Ne jamais travailler de mémoire.** Source de vérité : le dépôt, branche `dev`. Ce document dit ce qui *devrait* être vrai ; seuls les fichiers disent ce qui *est* vrai. Si un fichier est introuvable ou si le dépôt semble en retard sur ce que décrit Cam, le lui dire plutôt que de supposer.
2. **Annoncer en ouverture la date du dernier commit lu** (« j'ai lu le dev du JJ/MM à HHhMM »), seul moyen pour Cam de repérer une base périmée avant qu'on bâtisse dessus. Elle se lit sur le **flux Atom des commits**, `github.com/camritto2/GoEon/commits/dev.atom`, et nulle part ailleurs : les dates du tarball `codeload` sont celles de l'archive, pas du commit. **Rappeler à Cam de pousser sur `dev` en fin de session.**
3. **Tout doute se signale à Cam, qui tranche.** En audit, une anomalie apparente ne se corrige jamais d'office : un bouton, un tiret, une note ou une couleur qui semble contredire ce manuel peut être une décision validée. Seules les fautes mécaniques se corrigent sans demander — casse de fichier, tiret long, ordre d'attributs, faute d'orthographe d'attaque.
4. **Une décision volontaire se commente sur place**, dans le HTML ou le CSS concerné, pour qu'elle arrive sous les yeux au moment où la question se pose.

## Livraison

Claude livre des **fichiers complets**, jamais de fragments, **jamais de fichier d'« ajouts » à recopier soi-même**, et **seulement les fichiers réellement modifiés** depuis la dernière récupération de Cam. Chaque livraison dit lesquels et pourquoi. En contrepartie, Cam reprend **tous** les fichiers du lot annoncé.

Les données viennent de Cam — classements, rotations, infos d'évènement. Aucune recherche n'est à faire. Sources officielles uniquement, jamais de datamine.

---

## 1. Architecture

**Ordre de chargement CSS : `navbar` → `global` → `pokemon` → page.** Il détermine qui l'emporte à spécificité égale.

| Fichier | Rôle — ce qui doit y aller |
|---|---|
| `navbar.css` | **Toutes** les variables CSS (`:root` + `body.dark-mode`), accents compris. Styles de la navbar, tooltip « prochainement ». Contient l'`@import` Poppins — **ne jamais réduire la liste des graisses.** |
| `global.css` | Tout ce qui sert à plus d'une page : cartes, système `research-*`, badges, encadrés d'intro, puces, `section-nav`, difficulté des raids, animations. |
| `pokemon.css` | **Source de vérité shiny/tiers**, et rien d'autre. |
| `top.css` · `optipm.css` · `rocket.css` · `index.css` | Strictement ce qui ne sert qu'à ces pages. |
| `script.js` | **Toute** la logique du site, en sections numérotées et titrées. Aucun JS ne vit ailleurs. |
| `pokemon-data.json` | **Source de vérité types et PC du 100 %**, une entrée par forme. Aucune météo n'y est stockée, elle se déduit des types. |

**`worker.js` est le seul code serveur du site**, et la seule exception à « aucun JS hors de `script.js` ». Il ne reçoit que les adresses `/api/*` et le Cron des notifications push. Tout le reste est servi tel quel, sans passer par lui. Il est exclu des fichiers publics par `.assetsignore`.
- Il lit **`evenements.json`** pour savoir quoi envoyer, et **`annonces.json`** pour les nouveautés du site. Aucune donnée n'est écrite deux fois.
- Les **formulations des notifications** sont regroupées dans sa section « Formulations ».
- Ses deux secrets, `VAPID_PUBLIC` et `VAPID_PRIVATE`, se trouvent dans Cloudflare, rubrique **Runtime variables and secrets**. Pas dans « Build », que le Worker ne lit pas. Ils ne s'écrivent jamais dans le dépôt, qui est public.
- Un bloc commun du calendrier (deux évènements le même jour) peut porter une clé facultative **`"creneaux"`** pour que chaque évènement ait ses propres notifications. Le calendrier l'ignore.

**Règles d'architecture :**

- **Zéro `<script>` inline, zéro `<style>`, zéro style inline** — sauf les `display:none` fonctionnels. Trois exceptions structurelles, cf. §9.
- Une couleur ne s'écrit jamais en dur : elle passe par une variable de `navbar.css`. Créer la variable si elle manque.
- Une valeur utilisée par plus d'une page appartient à `global.css`, pas à la feuille de la page.
- Pas de cache-busting : le service worker est en réseau-d'abord, les suffixes `?v=` n'apportent rien et désalignent le préchargement. Ne pas en introduire.
- `service-worker.js` : réseau d'abord, cache runtime filtré (GET + http + `response.ok`), fallback navigation → index, `CACHE_NAME` volontairement non versionné.
- **Toutes les pages vivent à la racine, jamais en sous-dossiers.** Le nom d'un fichier est son URL publique : le déplacer ou le renommer casse les liens partagés, les favoris et l'indexation. Seul `Images/` est un dossier. Ne pas proposer de réorganisation.
- **Cloudflare distingue majuscules et minuscules dans les chemins.** `images/` au lieu de `Images/` renvoie un 404. Pour la même raison, ne jamais renommer une page pour uniformiser sa casse : c'est un changement d'URL.
- ⚠️ **L'URL publique d'une page n'a pas d'extension `.html`.** `wrangler.jsonc` ne définit pas `html_handling`, donc Cloudflare applique son défaut `auto-trailing-slash` : `/TopFeu` répond 200, et `/TopFeu.html` redirige en 307 vers `/TopFeu`. **Toute URL absolue écrite pour l'extérieur — `sitemap.xml`, `canonical`, `og:url`, lien partagé — s'écrit donc sans extension.** Les `href` internes gardent le `.html` : ils fonctionnent, au prix d'une redirection. Ne pas les réécrire sans décision de Cam, c'est un changement d'URL de plus.
- **`sitemap.xml` se met à jour dans le même commit que la page.** Une page ajoutée y ajoute son bloc `<url>`, une page retirée y retire le sien — un sitemap qui pointe vers un 404 est un signal négatif. Y figurent les pages publiques uniquement : ni `navbar.html` (fragment injecté), ni les pages orphelines ou inachevées, qui rentreront à leur activation.
- **Une page retirée ajoute ses deux lignes dans `_redirects` dans le même lot** (`/NomPage` et `/NomPage.html`, en 301 vers `/`, ou vers la page qui la remplace). Sans elles, l'adresse renvoie un 404 jusqu'à leur ajout, et Google le relève : Festival Récoltes est resté en 404 du 20/10 au 26/11.
- **`robots.txt`** n'interdit que le fragment `navbar.html` et `regionaux.html` tant qu'elle est cassée. **Retirer ses deux lignes `Disallow` le jour où la page est reprise**, sinon le travail restera invisible pour Google.
- **`.assetsignore` est une liste d'exclusion** : ce qui y figure n'est pas téléversé, donc pas servi. Y ajouter un fichier destiné au public — `robots.txt`, `sitemap.xml`, un futur `404.html` — le rendrait introuvable.

---

## 2. Règles globales de page

- **`theme-color: #29b6f6` sur toutes les pages.**
- Un seul `<h1>` par page. Catégories en `<h2 class="category-title tier-X">`. Titre d'onglet : `GoEon - Nom`, tiret court.
- `icon-192` déclarée ; aucun lien Google Fonts (la police vient de `navbar.css`).
- **Aucun emoji dans les titres de section.**
- **Orthographe réformée de 1990, sans exception dans les textes de GoEon.** « maitrise », « cout », « apparait », « connait », « évènement » : pas d'accent circonflexe sur *i* et *u*. Deux réserves : les **noms d'attaque du jeu** gardent la graphie officielle (« Piqûre »), et une **citation du blog officiel** se reproduit telle quelle, sans rectification. Règle posée par Cam le 02/09.
- **Breakpoints : site 769px, navbar 960/961px.** La navbar exige ~1000px pour ses liens desktop ; ne pas l'aligner sur 769. Trois occurrences de `960` dans `script.js` : synchroniser si changement.
- **Graisses navbar : 300 explicite** — c'est le rendu voulu, pas une valeur oubliée : ne pas la « normaliser ». Lien de signalement 700, logo mobile 600.
- Alignements pixel : technique du « fantôme structurel » (sous-titre `&nbsp;`, « + » des counters) plutôt que des marges magiques.
- Icône ou lien désactivé : `cursor: not-allowed` + tooltip « Disponible prochainement ! » au clic.
- Ancres : `scroll-margin-top` 72px sur `section-nav`.

---

## 3. Images

- **Dossier `Images/` avec un I majuscule, et la casse réelle du disque pour les fichiers** (`Spectre.webp`, pas `spectre.webp`). Cloudflare distingue la casse : une minuscule de trop donne un 404 en production, cf. §1. Ne jamais « corriger » vers la minuscule.
- **Ne jamais inventer un nom de fichier ni corriger une extension** (`.png` ↔ `.webp`). Cam prend les fichiers là où il les trouve, il n'y a aucune règle déductible. En cas de doute : demander.
- **Une image référencée n'est pas une image présente.** Toute page neuve ou retravaillée se termine par une vérification des `src` **contre la liste réelle de `Images/`** — pas contre la convention de nommage, qui dit seulement quel nom le fichier *devrait* porter.
- Nommage : `NomSansAccents.png`, shiny `NomS.png`, forme **avant** le S (`GoupixAS.png`).
- Suffixes de forme : **A** Alola, **G** Galar *et* Gigamax, **H** Hisui, **M** Méga, **P** Primo. La collision Galar/Gigamax est assumée ; si le cas survenait, ce serait `GG`.
- Des fichiers dérogent au nommage (tirets, suffixes isolés). Ce sont des cas particuliers, **pas des conventions à généraliser** : vérifier le disque, demander à Cam.

---

## 4. Contenu Pokémon

### Le statut « Bon » suit les classements, pas les stats

Le vert de `pokemon.css` signifie **« ce Pokémon figure dans un Top »**, pas « il est bon dans l'absolu ».

**Bon** : le Pokémon figure dans un Top complet (Hors-Types compris) sous sa forme normale ou Méga. **Bon en Obscur** : il n'y figure que sous sa forme Obscure ; son nom n'est vert que sur les cartes portant `badge-obscur-icon`. Les deux statuts remontent aux pré-évolutions.

- Un Pokémon qui **sort** d'un classement : vérifier s'il figure encore dans un autre Top ; sinon le repasser en `/* Nom — Normal / Shiny */` et supprimer ses lignes de couleur, après l'avoir signalé et validé avec Cam.
- **La règle remonte aux pré-évolutions** : elles sont vertes parce que leur évolution l'est, et perdent le vert avec elle.
- Un Pokémon qui **entre** dans un Top en figurant déjà dans un autre n'a besoin de rien.
- Détail d'écriture : les blocs Bon écrivent `.emoji-shiny  {` avec **deux** espaces, les blocs Normal avec **une**. Respecter l'espacement du bloc d'arrivée lors d'une conversion.
- **Quand un shiny débute à une date connue**, préparer sa ligne `emoji-shiny` en commentaire daté dans `pokemon.css`. Vérifier si son évolution débute avec lui.

### Badges

- **Shiny** : `emoji-shiny` dans `div.badges`, visibilité pilotée par `pokemon.css`. **Ne jamais réutiliser cette classe pour un autre badge** — elle porte l'écouteur de clic du Johann-Effect.
- **Costume / Gigamax** : `emoji-costume`, classe distincte. Toujours visible, pas d'inversion en mode sombre.
- **Obscur** : `badge-obscur-icon`.
- **Shiny boosté** : badge entouré de `shiny-boost-circle`, qui scintille via `:has(.shiny-active)`. Uniquement dans un `div.badges`, jamais en ligne dans du texte.
- **Nouveau shiny annoncé** (pas encore actif en jeu) : classe `nouveau-shiny`, **pages évènement uniquement**. Ne jamais poser `shiny-active` en statique — le script la retire au premier clic.
  ⚠️ **Deux rôles successifs, une seule classe.** `img.emoji-shiny.nouveau-shiny` (spécificité 0,2,1) bat volontairement `pokemon.css` (0,2,0). Tant que le Pokémon n'est pas déclaré shiny, elle est **seule à afficher** le badge. Le jour où il le devient, **décommenter sa ligne dans `pokemon.css`** : `nouveau-shiny` ne sert plus alors qu'à faire **scintiller** le badge, ce qui signale la nouveauté.
  ⚠️ **Elle ne se retire pas à l'activation du shiny** : elle reste sur les cartes **pendant tout l'évènement** et part avec la page. Règle posée par Cam le 4 septembre 2026 — l'effet doit tenir du premier au dernier jour.
- Les tailles de badge sont fixées dans les feuilles partagées : ne jamais les redimensionner sur place.

### Cartes

- **Ordre strict** : nom → sous-titre → séparateur → types → stats. Jamais le sous-titre après les stats.
- Structure : `pokemon-card` > `image-container` (badges + img) > `card-content`.
- `data-shiny` et le badge sont **toujours** présents dans le HTML ; c'est `pokemon.css` qui décide de l'affichage.
- La marge négative de `pokemon-subtitle` est calibrée pour un nom tenant **sur une ligne** : sur un nom qui passe à la ligne, vérifier le rendu.
- **Séparateur entre deux cartes liées** : un div flex de 24px portant un « + » en gras, centré.
- **`intro-item-fin`** pose la marge basse du dernier item d'un groupe dans une intro. L'utiliser plutôt qu'un style inline.
- **`nom-neutre`** annule le vert « Bon » sur une page donnée. Avant de la poser, vérifier que le Pokémon est réellement « Bon » dans `pokemon.css` — sinon elle ne sert à rien, ou masque un vert légitime.

### Base Pokémon (`pokemon-data.json`)

Types et PC du 100 % vivent dans `pokemon-data.json`, lus par `script.js` §20. **Le bloc `_format` en tête du fichier fait foi** pour les clés, les types et les trois PC : il se lit là-bas, il ne se recopie pas ici.

- ⚠️ **Rien ne se calcule.** Une valeur entre dans la base parce que Cam l'a relevée en jeu. Le PC d'étude ne se déduit pas du PC de raid : l'arrondi du jeu rend le calcul ambigu dans environ trois cas sur quatre. **Reprendre des valeurs déjà écrites sur une page du site est en revanche possible, quand Cam le demande.**
- **La météo se déduit des types**, elle ne se stocke pas. Un double type peut donner deux météos ; deux types de la même météo ne la donnent qu'une fois (Glace/Acier → Neige seul).
- ⚠️ **Elle ne concerne que les raids.** Œufs, Dynamax et tâches d'étude ne sont pas boostés : un bloc météo ou un `data-pc="n25"` n'a rien à faire sur ces cartes, alors même que le Pokémon a un `n25` renseigné pour ses raids.
- **Le script ne remplit que ce qui est VIDE.** Un type, une météo ou un PC écrit en dur dans une page est laissé intact, et un Pokémon absent du fichier ne casse rien. On bascule donc **une carte à la fois** : poser `data-pk="cle"` sur la carte, vider le conteneur ou le `span` concerné, et marquer chaque PC avec `data-pc="n15|n20|n25"`. La console liste les clés manquantes — c'est un pense-bête, pas une erreur.
- **Libellé météo : « Q. Nuages » partout**, texte affiché *et* attribut `alt` — « Quelques Nuages » ne tient pas sur mobile. Seul le nom de fichier garde la forme longue, `Quelques_Nuages.webp`. Le site n'affiche pas la variante de nuit « Clair » : Ensoleillé la couvre.
- **Exception Team Go Rocket.** Les Pokémon capturables de `TeamRocket.html` affichent leur PC aux niveaux de capture des Obscurs : `n8`, et `n13` avec Boost Météo, avec le bloc météo des raids. Ces deux champs n'existent que sur ces Pokémon. Choix de Cam du 20/10.

### Formats de texte

- **Rangs Méga : « Méga 1 », « Méga 2 » — jamais « M1 »**, y compris dans `card-rank`. `M1` est l'abréviation de Cam à la saisie, pas ce qui s'écrit.
- **Séparateur de milliers : espace INSÉCABLE**, dans les PC comme partout où un nombre s'affiche. Une espace ordinaire autorise le navigateur à couper la ligne au milieu du nombre : sur une carte étroite, « 1 509 » se lit alors comme deux nombres. Règle posée par Cam le 16/09 ; `formatePC` en §20 l'applique.
- **Tiret simple `-` partout dans le texte affiché**, sans exception : fourchettes, plages horaires, titres de section, `raids-date`. Ni cadratin « — », ni demi-cadratin « – ». Règle posée par Cam le 30 août après un remplacement global ; toute proposition de « bon » tiret typographique est à écarter d'office. Billets : « Nom / X € », espace insécable après la barre.
- **Vert en texte courant : uniquement quand le Pokémon peut être capturé** - rencontre, récompense d'étude, apparition. Une Méga-Énergie, un copain avec qui marcher ou un Pokémon qui reçoit une attaque restent en noir, même s'il est « Bon ». Classe : `texte-vert`. Règle posée par Cam le 25/09.
- Ligature œ obligatoire (« Nœud Herbe »). Orthographe rectifiée à appliquer sur tout le site.
- Dates sans année.

---

## 5. Pages Top[Type]

Les 17 types sont couverts : aucun bouton ne doit pointer vers une page inexistante.

- **Aucune classe `pk-`** sur ces pages : elles sont réservées aux pages évènement et contenu.
- Couleurs de nom : `pokemon-name-mega`, `pokemon-name-legendary`, `pokemon-name-rare` (**cyan, exclusif à ces pages**), `pokemon-name-normal`. Les formes Apex sont en **cyan**, pas en bleu ; le bleu reste à la forme de base.
- **Une couleur de nom est une donnée croisée** : avant de la poser, vérifier ce que font les autres pages Top pour ce Pokémon.
- Les Méga s'ajoutent aux 25. **Placées exactement où Cam les positionne**, jamais regroupées.
- Chaque carte porte un `div.card-badges` après le nom, même vide.
- Boutons de build : `toggleBuild('xxx-details', 'toggle-xxx-btn')` **sans argument de couleur** (elles vivent dans `.btn-X.active`) + `aria-expanded="false"` initial. Toute classe `btn-X` doit exister dans `top.css`.

### Bascule d'attaque immédiate

La face avant d'une page Top[X] porte la meilleure attaque immédiate **pour jouer le Pokémon en type X**. Le bouton « Également Top Y » ouvre le build bi-type ; la bascule révèle alors la meilleure attaque **dans l'absolu**.

**S'il n'y a pas de bascule sur une carte à bouton, c'est que l'attaque de face est déjà la meilleure dans l'absolu** — ce n'est pas un oubli.

Mise en œuvre : `toggleAltImm('id-imm', 'id-imm-alt')` + un `<span>` masqué. Si la face avant porte une icône de type, lui donner un id et le passer en **3e argument** : elle disparait au clic, même quand l'attaque révélée est du même type.

**Invariant croisé.** Pour un Pokémon présent sur plusieurs pages, chacune implique une « meilleure attaque immédiate absolue » : celle révélée s'il y a une bascule, celle de la face avant sinon. **Toutes les pages doivent impliquer la même.** Deux pages sans bascule affichant deux attaques différentes, ou deux bascules pointant l'une vers l'autre, sont contradictoires par construction. Cet invariant **se vérifie par script, pas à l'œil** : trois relectures manuelles successives ont laissé passer des contradictions qu'un groupement par Pokémon fait tomber en quelques secondes. **Méga-Mewtwo X et Y forment une exception car ils sont considérés comme 2 Pokémon distincts.**

### Builds et boutons

- **Le bouton « Également Top Y » n'existe que si le Pokémon figure vraiment dans le Top Y.** Sinon retirer bouton et build, en laissant `<div class="card-button"></div>` et `<div class="card-build"></div>` vides. Piège : une Méga peut y être sans sa forme de base, ou l'inverse — **vérifier la carte, pas l'espèce**. Un bouton retiré emporte aussi la bascule que son `onclick` portait. Vérifier et confirmer avec Cam avant toute suppression.
- Il existe des conservations volontaires, commentées sur place : ne pas les retirer, cf. règle de travail n°3.
- **Pas de bloc « Cout » sans 2e Attaque Chargée** : le build se réduit à `2e Attaque Chargée : -`, sans `<hr>` ni `attack-cost-container`. Invariant vérifiable : `builds − cartes sans 2e attaque = blocs de cout`.
- **L'absence de 2e attaque s'écrit `-`**, tiret court, jamais `—`.

### Attaques et renvois

- Ordre strict : `nom` → `legacy-indicator` → `footnote-ref` → icône de type.
- **Une icône de type accompagne toute attaque hors-type de la face avant**, immédiate comme chargée, pas seulement celles portées par une bascule.
- **Le statut Legacy appartient au couple attaque + Pokémon**, pas à l'attaque seule : une même attaque peut être Legacy pour un Pokémon et pas pour un autre. En conséquence, **un Pokémon présent sur deux pages Top y porte exactement le même statut Legacy** — une divergence est forcément une erreur.
- **Où va la note qui explique un `-`.** Si l'attaque de face est **du type de la page**, la note explique seulement l'absence de 2e attaque : elle va dans le build, en `build-note`, avec un seul renvoi sur le tiret. Si l'attaque de face est **d'un autre type** (cas d'un Off-Type), la note explique aussi sa présence sur la page : elle reste en `card-note`, et le renvoi se pose sur l'attaque de face et sur le tiret.
- **Deux classes de note, à ne pas confondre.** `card-note` s'affiche en permanence sous la carte (renvois de la face avant) ; `build-note` vit dans le build et n'apparait qu'au déploiement (renvois de la 2e Attaque Chargée). **Un audit qui ne cherche que `card-note` conclura à tort que des notes manquent.**
- **Numérotation des renvois** : séquentielle dans l'ordre des cartes. Un numéro se **réutilise entre la forme Méga et la forme de base d'une même espèce** ; **deux espèces différentes gardent deux numéros distincts, même à texte identique**. Ne pas factoriser.
- **Méga dont l'Attaque Bonus-Méga est de type X, présent sur deux Tops** : sur le Top X, Attaque Chargée « *Peu importe* » avec une bascule qui révèle l'Attaque Chargée de l'autre type, et 2e Attaque Chargée `-` sans cout. Sur l'autre Top, pas de ligne Bonus-Méga, 2e Attaque Chargée `-` et build-note « Méga-X possède l'Attaque Bonus Y++++ et n'a pas besoin d'une autre Attaque. » Modèle : Méga-Amphinobi.
- **Une attaque Legacy citée dans une note porte son ᴸ**, et « Attaque » prend toujours la majuscule.
- **Une icône masquée par une bascule** s'écrit comme les autres : une espace, puis `<img id="xxx-imm-icon" … class="type-icon-btn">`.
- Puces d'intro colorées comme leur ligne, puce Legacy neutre.

### Activation d'une nouvelle page Top

Trois gestes, et trois seulement : **(a)** `script.js`, config des types → `page: 'TopX.html'` · **(b)** `index.html` : carte du type (retirer `disabled` et `onclick`, poser le `href`) **et** une entrée dans les Nouveautés · **(c)** `sitemap.xml` : un bloc `<url>` avec `https://goeon.fr/TopX`, sans extension.

**Aucune activation dans `navbar.html`** : elle ne contient aucun lien par type, seulement « Meilleurs Pokémon » → `index.html#types`.

Puis rappeler à Cam : vérifier les images, relire la méta.

---

## 6. Pages Évènement

**Dates** : `raids-date` en haut, format `Du [jour] [date], [heure] au [jour] [date], [heure]` - une seule phrase, sans tiret séparateur. Règle posée par Cam le 18/09 ; elle ne vaut **que pour les pages Évènement**, les pages Raids gardant leur `Depuis le… - Jusqu'au…` (§7). **Vérifier le jour de la semaine, ne jamais le supposer.**

**Structure** : `h1` → `raids-date` → `astuce-shiny` (si des shinies sont cliquables) → `section-nav` (si ≥ 4 sections) → `intro-rules` → les sections.

**Ordre des sections**, toutes optionnelles : Pokémon à l'honneur → Bonus → Nouveaux Pokémon → Pokémon Sauvages → Raids → Tâches d'Étude → Attaques Spéciales → Passe Go / Ticket Payant → Infos Supplémentaires. Les présences varient d'un évènement à l'autre, l'ordre relatif non — **sauf indication contraire de Cam**, qui peut vouloir mettre les Raids en avant.

- **Couleur des noms** : vert via `pk-` pour les bons Pokémon, noir par défaut. **Le cyan et le bleu sont interdits ici**, ils appartiennent aux pages Top.
- **Tout Pokémon de la page a sa classe dans `pokemon.css`.** Si ce n'est pas le cas, le signaler à Cam, qui la créera.
- **Pokémon costumé qui ne peut pas évoluer** : pas de classe `pk-`, et forcer l'affichage du badge shiny. S'il porte quand même un `pk-`, neutraliser le nom avec `nom-neutre`.
- **`section-nav`** : un `<a href="#ancre">` par section, l'`id` correspondant sur le `h2.category-title`. Le CSS est dans `global.css` — **ne jamais le recopier dans un `<style>`**.
- `section-sous-titre` pour les sous-titres de section.
- **Tâches d'étude** : un seul `research-card` quand plusieurs tâches partagent la même récompense, séparées par `<br>`.
- `research-reward-form` est le sous-titre des cartes d'étude.
- **Cartes du Passe Go** : le rang n'est pas un sous-titre, c'est un bandeau `passe-go-rank` en **premier enfant** de `.pokemon-card`, avant `.image-container`. Le PC va en `passe-go-pc`.
  ⚠️ **`passe-go-rank` s'écrit en `<div>`, jamais en `<p>`** : `.pokemon-card` a `overflow: hidden`, la marge par défaut d'un `<p>` ne peut pas s'échapper et décolle le bandeau.

**Liens externes : deux objets distincts, deux places.**

| Type | Rôle | Place | Écriture |
|---|---|---|---|
| Lien d'**action** | Billetterie, boutique — sert une décision d'achat | **Haut de page**, sous `astuce-shiny` | Libellé explicite (« achat de billets ») |
| Lien de **source** | Article du blog officiel — sert la vérification | **Bas de page**, après la dernière section | `p.lien-source`, libellé « Source : Blog Officiel Pokémon Go » — majuscules à Blog et Officiel, pas à Go |

Une page peut porter les deux. `.lien-source` vit dans `global.css` — **ne jamais la réécrire en `style` inline**. Toute page qui cite le blog entre guillemets doit porter son lien de source. Au retrait de la page, le lien externe se vérifie comme le reste du lot.

**Activation** : `index.html` — carte d'évènement + classe couleur, et entrée dans les Nouveautés — **plus un bloc `<url>` dans `sitemap.xml`**, en URL sans extension. Chaque classe couleur doit être **déclarée en clair ET en mode sombre**. **Badges automatiques** : la carte porte `data-debut` et `data-fin`, et `script.js` §18 pose le badge tout seul — rien avant le début, « En cours ! » pendant, « Terminé » après. **Ne plus écrire de badge en dur**, ni `event-en-cours` : les dates sont la seule source. Format obligatoire `AAAA-MM-JJTHH:MM`, **partie horaire comprise** — sans elle JavaScript lit la date en UTC et la bascule se décale de deux heures en été. Aucune conversion de fuseau : les évènements se jouent à l'heure locale du joueur, donc l'heure du navigateur est la bonne référence. **Retirer la carte** reste manuel, quand Cam le signale.

**Retrait de la page.** Cam supprime le fichier lui-même. Avant, chercher les liens résiduels dans `index.html`, `navbar.html`, `script.js`, `service-worker.js` **et `sitemap.xml`**, et livrer les fichiers concernés dans le même lot — une page supprimée dont un lien subsiste donne un 404 sur l'accueil. **Ne jamais toucher aux images de la page retirée**, elles sont mutualisées. Vérifier aussi ce que la page portait seule : une classe couleur devenue orpheline dans `index.css`, ou un statut shiny que `pokemon.css` doit désormais porter.

**Aucune activation dans `navbar.html`** : son lien « Évènements » pointe sur `index.html#evenements`.

---

## 7. Pages Raids

Concerne `raids.html` et `raids_obscurs.html`. Carte identique aux pages Évènement, plus deux blocs propres aux raids, dans cet ordre : **Dresseurs Nécessaires**, puis **Types à utiliser**. Chacun précédé de son `<hr class="separator">`.

**Dates** : `raids-date` en haut, format `Depuis le [jour] [date], [heure] - Jusqu'au [jour] [date], [heure]`. **Propre aux deux pages de raids** : les pages Évènement écrivent `Du… au…` (§6). **Vérifier le jour de la semaine, ne jamais le supposer.**

### Dresseurs Nécessaires

Une bulle `diff-bubble` par nombre de dresseurs, du plus dur au plus facile. Cinq paliers : `diff-1` Extrême (rouge), `diff-2` Difficile (orange), `diff-3` Modéré (jaune), `diff-4` Facile (vert clair), `diff-5` Très facile (vert foncé).

- **La dernière bulle porte toujours un `+`** : c'est un seuil, pas une valeur exacte.
- **`diff-wide` sur toute bulle dont le contenu dépasse un caractère** — donc toujours sur la dernière.
- **Une bulle par nombre.** Fusionner deux paliers (`3-4`) uniquement au-delà de 5 bulles : la rangée doit tenir dans ~105 px, largeur utile d'une carte en mobile.

⚠️ **La palette est déclarée une seule fois**, en sélecteurs groupés couvrant `.diff-bubble` et `.diff-legende-item`. Ne jamais la dupliquer : les bulles et la légende ne doivent pas pouvoir diverger.

### Types à utiliser

Icônes cliquables vers la page `Top[Type]`, **jamais de libellé texte** : le `title` du lien porte l'intitulé.

Deux lignes `raid-types-ligne`, au sens strict :
- **Ligne 1** : types contre lesquels le boss n'a **aucune** attaque super efficace.
- **Ligne 2** : types contre lesquels il en a.

Le critère porte sur les **attaques réelles du boss**, pas sur sa table de types. Une seule ligne quand la seconde serait vide.

⚠️ Les deux lignes ont **volontairement le même traitement visuel** — même taille, même opacité. La hiérarchie passe par la position seule ; ce n'est pas un oubli à corriger.

### Bas de page

Deux blocs, dans l'ordre : la légende `diff-legende` (pilules colorées et leur libellé, précédées de `Légende :`), puis la note `raid-note` sur le classement des types. **Texte identique sur les deux pages.**

### Spécifique aux Raids Obscurs

Badge Obscur sur **toutes** les cartes, dans `.badges`, **après** le shiny : `<img src="Images/Obscur.png" class="badge-obscur-icon">`. **Pas d'inversion en mode sombre** — l'icône est déjà sombre.

---

## 8. Accueil et navigation

- **Cartes d'évènement** : `min-height: 70px` sur `.event-label` et `margin-top: auto` sur `.event-date` — c'est ce qui aligne les dates d'une rangée quand les libellés n'ont pas la même hauteur. Une carte neuve qui s'en passe casse l'alignement de ses voisines.
- **Nouveautés** : un `news-group` daté au format `JJ/MM`, un `news-items li` par entrée. **À mettre à jour à chaque livraison de contenu.**
- **Ancres d'accueil** : `scroll-margin-top: 70px` sur `.home-section` et `.type-grid`. L'ancre `#types` est posée **sur la grille, pas sur la section**, afin de dépasser le titre — ne pas la « remonter ».
- **Menu mobile** : `max-height: calc(100vh - 60px)` + `overflow-y: auto` + `overscroll-behavior: contain`. Ce dernier est indispensable : sans lui, le scroll interne du menu referme le menu.

### Calendrier

Le calendrier de `Calendrier.html` et l'aperçu de sept jours de l'accueil sont **le même moteur** (`script.js` §19), qui travaille sur une **fenêtre de N jours** et ignore la notion de mois : la page lui donne le mois choisi, l'accueil aujourd'hui → J+6. Les entrées de tous les mois de `evenements.json` sont fusionnées puis filtrées par chevauchement. Conséquence à connaître : **un évènement saisi sous un mois mais qui déborde sur le suivant s'affiche dans les deux**, sans avoir à le ressaisir — et le ressaisir des deux côtés serait un doublon.

⚠️ **Deux constantes du script portent des mesures qui vivent dans `calendrier.css`, et ne se modifient jamais l'une sans l'autre.**

| Constante | Ce qu'elle vaut | Ce qu'elle mesure |
|---|---|---|
| `PAS` | 60 sur la page, 46 en compact | hauteur de ligne + gouttière |
| `LARGEUR` | 98 sur la page, 94 en compact | largeur utile d'une piste à sprites |

Toute la taille des sprites de la piste Raids en découle : le script choisit le plus grand palier qui tient à la fois en largeur et en hauteur. Changer `grid-auto-rows`, la bordure ou le padding de `.cal-compact` sans recalculer la constante fait déborder les sprites hors de leur bloc — silencieusement, et seulement sur certaines rotations.

Cas particulier des **rotations régionalisées** (un légendaire différent par zone) : les légendaires y sont *empilés* sous leur étiquette de zone au lieu d'être côte à côte, ce qui fait quatre rangées pour trois régions plus un Méga, là où le calcul ordinaire n'en compte que deux. Sur un segment court - les deux jours qu'une rotation commencée en fin de fenêtre laisse voir dans l'aperçu de l'accueil - rien ne tient, et `.cal-raids` étant en `overflow: hidden`, le bloc rognait **en silence**. Le script mesure donc la hauteur réellement occupée et **renonce aux étiquettes quand elle déborde** : les légendaires repassent côte à côte, les zones restent lisibles au clic dans le panneau de détail.

Les deux constantes sont des **valeurs mobiles**. Lignes et pistes ne font que grandir sur écran large, donc un sprite calculé sur la valeur mobile ne déborde jamais ailleurs. Ne pas les caler sur le desktop.

Autres points fixes : la piste Quotidien n'affiche **qu'une ligne de texte en compact** (deux lignes plus un sprite ne tiennent pas dans 44px) — c'est la première ligne saisie, donc la catégorie, une clé `"compact"` du JSON prenant le dessus si besoin. Un mois nouveau demande son entrée `cle` / `libelle` dans `evenements.json`, **même vide** : sans elle, la navigation ne peut pas l'atteindre, quand bien même des données à cheval s'y afficheraient.

**Ajouter une catégorie à la piste Quotidien touche trois endroits**, et le script n'en connait aucun : il compose la classe `cal-cat-<categorie>` à partir de la clé `categorie` du JSON, donc une catégorie déclarée nulle part rend un bloc sans couleur, sans la moindre erreur. Il faut la paire `--cal-<nom>-bg` / `--cal-<nom>-txt` dans `navbar.css` **deux fois** - une dans le bloc clair, une dans le bloc sombre - puis `.cal-cat-<nom>` dans `calendrier.css`. La Journée d'Éclosion (turquoise) a été ajoutée ainsi le 18/09 et porte le compte à neuf catégories.

---

## 9. Exceptions structurelles

Trois entorses assumées à « aucun CSS hors des fichiers partagés ». Elles sont commentées sur place ; ne pas les « corriger ».

1. **`TerresSauvages2026.html`** — `<style>` désactivant l'animation du badge shiny : le clic y affiche le Gigamax, l'animation induirait le lecteur en erreur.
2. **`script.js`, boutons « Signaler » et « Retour en haut »** — construits en JS, ils injectent leur propre `<style>`.
3. **`regionaux.html`** — `<style>` et `<script>` inline. Page inachevée, écartée de l'indexation par `robots.txt` : elle se remettra aux normes le jour de sa reprise, pas avant.

`InfographieModele.html` n'entre pas dans ce compte : c'est un moule de rendu, exclu du déploiement par `.assetsignore`, dont le CSS reste embarqué.

---

## 10. Pièges connus

- **Fragment CSS orphelin** = déclarations flottant hors de tout sélecteur. Le navigateur avale **la règle suivante** en se resynchronisant : c'est donc la règle d'après qui disparaît, ce qui égare le diagnostic. Après toute fusion manuelle : vérifier l'équilibre des accolades et chercher les déclarations hors bloc.
- **Spécificité** : à égalité, l'ordre de chargement tranche. Pour battre `pokemon.css` depuis `global.css`, viser une spécificité supérieure (préfixe `img.`, `h2.`, `span.`).
- **Réécrire un `<script>` par regex emporte le suivant.** Un `.*` entre `<script>` et `</script>` capture jusqu'au **dernier** `</script>` de la page et avale le `<script src="script.js">` final. Symptôme : la navbar disparaît alors que le HTML semble intact. Toujours vérifier ensuite que `script.js` est appelé en fin de fichier.
- **Un remplacement par nom d'attaque frappe la première occurrence, pas la bonne.** Découper la page par carte et cibler le rang.
- **Chercher une classe, c'est déjà faire une hypothèse.** Avant d'affirmer qu'une chose est absente, vérifier qu'on l'a cherchée sous toutes ses formes.
- **Grouper une règle mobile ne groupe pas sa jumelle desktop.** Deux sélecteurs réunis dans la règle de base peuvent rester dissociés dans la media query, où l'un seul est redéfini. Symptôme : deux éléments censés être identiques divergent uniquement au-dessus du breakpoint. Après tout groupage : chercher le sélecteur dans **tout** le fichier, pas seulement à l'endroit modifié.
- **Les `<p>` d'un bloc `pokemon-stats` ne portent aucune classe.** Le style vient entièrement de `.pokemon-stats p`. Les anciennes `stat-range` et `stat-100` étaient des classes fantômes, déclarées dans aucune feuille. Ne pas les réintroduire par copier-coller depuis une vieille page.
- **Un décompte s'extrait par script au moment où on l'écrit**, et se déduplique avant d'être annoncé. Un nombre communiqué est un nombre de **problèmes**, pas de lignes de sortie.

---

## 11. Checklist d'audit

**Toute page :**
1. `theme-color` = `#29b6f6`
2. Un seul `<h1>` ; `icon-192` ; pas de lien Google Fonts
3. Zéro `<script>` inline ; zéro `<style>` ; styles inline = uniquement `display:none`
4. Aucun `images/` minuscule ; casse conforme au disque ; **tous les `src` existent réellement**
5. `alt` sur toutes les images ; pas d'ID dupliqué ; pas d'emoji dans les titres

**Page Top, en plus :**

6. Cohérence appels / divs / boutons `toggleBuild` ; ids `toggleAltImm` existants ; `aria-expanded` sur les builds et l'intro
7. Classes `btn-*` toutes présentes dans `top.css` ; aucune couleur dans les `onclick`
8. Aucun bloc « Cout » sans 2e attaque ; aucun tiret autre que `-` ; ordre `legacy-indicator` → `footnote-ref` → icône
9. Aucun renvoi sans texte — chercher **`card-note` ET `build-note`**
10. Croisé avec les autres pages Top : bascules cohérentes, Legacy identique, réciprocité des boutons, mêmes badge Obscur / couleur de nom / libellé de forme / cout / image

**Page évènement, en plus :**

11. `section-nav` : chaque `href="#x"` a son `id="x"` sur un `h2`
12. Pas de cyan ; les `pk-` ne servent qu'aux bons Pokémon ; tous les Pokémon ont leur classe
13. `emoji-shiny` jamais détourné ; `nouveau-shiny` accompagné d'un commentaire daté dans `pokemon.css`
14. Dates cohérentes avec l'accueil

**Dans tous les cas : ce que l'audit remonte se signale à Cam. On ne corrige d'office que les fautes mécaniques.**
