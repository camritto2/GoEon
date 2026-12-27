// ==========================================
// LOGIQUE GLOBALE DU SITE GOEON
// ==========================================

// 1. ASPIRATION DE LA BARRE DE NAVIGATION CENTRALISÉE
fetch('navbar.html')
  .then(response => {
    if (!response.ok) throw new Error('navbar.html introuvable (HTTP ' + response.status + ')');
    return response.text();
  })
  .then(data => {
    document.getElementById('nav-placeholder').innerHTML = data;
    
    // Ajouter l'icône après le texte GoEon
    // (innerHTML est synchrone : le logo existe immédiatement)
    const logo = document.querySelector('.nav-logo');
    if (logo) {
      const icon = document.createElement('img');
      icon.src = 'Images/Icone.png';
      icon.alt = 'GoEon';
      icon.style.cssText = 'width:46px; height:46px; object-fit:contain; vertical-align:middle; margin-left:-2px;';
      logo.appendChild(icon);
    }

    gererPageActive();
    gererMenuMobile();
    gererModeSombre();
    gererDropdowns();
    initJohannEffect();
    gererLiensMorts();
  })
  .catch(error => console.error("Erreur lors du chargement de la navbar :", error));


// 2. GESTION DE L'ONGLET ACTIF (ALLUMER EN JAUNE ÉQUILIBRÉ)
function gererPageActive() {
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  const navLinksList = document.querySelectorAll('.nav-links a');
  
  navLinksList.forEach(link => {
    const href = link.getAttribute('href');
    
    // 1. Si le lien direct correspond exactement à la page actuelle
    if (href === currentPage) {
      link.classList.add('active');
    }
    
    // 2. Si c'est un menu déroulant, on vérifie s'il contient la page actuelle
    const parentDropdown = link.closest('.dropdown');
    if (parentDropdown) {
      // On cherche si la page actuelle est listée dans le sous-menu de ce dropdown
      const subLink = parentDropdown.querySelector(`.dropdown-menu a[href="${currentPage}"]`);
      
      // Si on trouve le lien dans ce sous-menu, on allume le titre du dropdown parent
      if (subLink) {
        const dropdownToggle = parentDropdown.querySelector('.dropdown-toggle');
        if (dropdownToggle) {
          dropdownToggle.classList.add('active');
        }
      }
    }
  });
}


// 3. GESTION DU MENU MOBILE ET DES CLICS SUR LES DROPDOWNS
function gererMenuMobile() {
  const menuToggleBtn = document.querySelector('.menu-toggle');
  const navLinksContainer = document.querySelector('.nav-links');
  
  if (menuToggleBtn && navLinksContainer) {
    // Ouverture/Fermeture du menu burger global
    menuToggleBtn.addEventListener('click', () => {
      const ouvert = navLinksContainer.classList.toggle('active');
      menuToggleBtn.classList.toggle('open');
      menuToggleBtn.setAttribute('aria-expanded', ouvert);
    });
  }

  // GESTION DU CLIC SUR LES MENUS DÉROULANTS (Surtout pour Mobile)
  const dropdowns = document.querySelectorAll('.dropdown');

  dropdowns.forEach(dropdown => {
    const toggle = dropdown.querySelector('.dropdown-toggle') || dropdown.querySelector('a');
    
    if (toggle) {
      toggle.addEventListener('click', (e) => {
        e.preventDefault(); // Empêche le saut en haut de page (le lien pointe vers #)

        // Navbar en mode mobile (breakpoint navbar : 960px, voir navbar.css)
        if (window.innerWidth <= 960) {
          // Ferme les autres dropdowns ouverts pour faire propre
          dropdowns.forEach(other => {
            if (other !== dropdown) {
              other.classList.remove('open');
              const autreToggle = other.querySelector('.dropdown-toggle');
              if (autreToggle) autreToggle.setAttribute('aria-expanded', 'false');
            }
          });

          // Alterne l'ouverture du dropdown cliqué
          const ouvert = dropdown.classList.toggle('open');
          toggle.setAttribute('aria-expanded', ouvert);
        }
      });
    }
  });
}


// 4. LOGIQUE DU MODE SOMBRE
// Met à jour icônes (Noctali/Mentali), textes et titres des 2 boutons thème
function appliquerAffichageTheme(sombre) {
  const icone = sombre ? 'Images/Mentali_icon.png' : 'Images/Noctali_icon.png';
  const libelle = sombre ? 'Mode Clair' : 'Mode Sombre';

  const toggleBtn = document.getElementById('theme-toggle');
  if (toggleBtn) {
    toggleBtn.title = sombre ? "Activer le mode clair" : "Activer le mode sombre";
    const themeIcon = document.getElementById('theme-icon');
    if (themeIcon) themeIcon.src = icone;
    const text = toggleBtn.querySelector('.theme-text');
    if (text) text.textContent = libelle;
  }

  const themeIconMobile = document.getElementById('theme-icon-mobile');
  const themeTextMobile = document.querySelector('.theme-text-mobile');
  if (themeIconMobile) themeIconMobile.src = icone;
  if (themeTextMobile) themeTextMobile.textContent = libelle;
}

function basculerTheme() {
  const sombre = document.body.classList.toggle('dark-mode');
  appliquerAffichageTheme(sombre);
  localStorage.setItem('theme', sombre ? 'dark' : 'light');
}

function gererModeSombre() {
  if (localStorage.getItem('theme') === 'dark') {
    document.body.classList.add('dark-mode');
    appliquerAffichageTheme(true);
  }

  const toggleBtn = document.getElementById('theme-toggle');
  const toggleMobile = document.getElementById('theme-toggle-mobile');

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => { basculerTheme(); });
  }

  if (toggleMobile) {
    toggleMobile.addEventListener('click', () => { basculerTheme(); });
  }
}


// 5. CLIC SUR L'ÉMOJI SHINY -> DÉCLENCHE LE CLIC SUR L'IMAGE POKÉMON (JOHANN-EFFECT)
function initJohannEffect() {
  document.querySelectorAll('.emoji-shiny').forEach(emoji => {
    emoji.addEventListener('click', (e) => {
      // Niveau carte : couvre les badges dans l'image ET en coin de case (page Rocket)
      const carte = emoji.closest('.pokemon-card, .research-reward-item');
      if (carte) {
        const cardImg = carte.querySelector('.pokemon-img');
        if (cardImg) {
          cardImg.click(); 
        }
      }
    });
  });
}

// 6. BASCULE SHINY : CLIC SUR L'IMAGE -> VERSION CHROMATIQUE
// (centralisé ici — les pages ne doivent PLUS avoir leur propre copie de ce script)
function initShinyToggle() {
  document.querySelectorAll('.pokemon-img[data-shiny]').forEach(img => {
    if (img.dataset.shinyBound) return; // garde anti-double-liaison
    img.dataset.shinyBound = '1';
    const srcNormale = img.src;
    const srcShiny = img.getAttribute('data-shiny');
    img.addEventListener('click', () => {
      const carte = img.closest('.pokemon-card, .research-reward-item');
      const emoji = carte ? carte.querySelector('.emoji-shiny') : null;
      // Si le badge shiny est masqué (pokemon.css), le clic est désactivé
      if (emoji && window.getComputedStyle(emoji).display === 'none') return;
      const estNormale = new URL(img.src, window.location.href).pathname === new URL(srcNormale, window.location.href).pathname;
      img.src = estNormale ? srcShiny : srcNormale;
      img.classList.toggle('shiny-active', estNormale);
      if (emoji) emoji.classList.toggle('shiny-active', estNormale);
    });
  });
}
initShinyToggle();


// 7. BOUTONS DES PAGES TOP (builds alternatifs)
// (centralisé ici — les pages Top ne doivent PLUS avoir leur propre copie)
function toggleBuild(divId, btnId, targetSpanId = null, activeHtml = '', normalHtml = '') {
  const btn = document.getElementById(btnId);
  const div = document.getElementById(divId);
  const arrow = btn.querySelector('.arrow-indicator');
  const targetSpan = targetSpanId ? document.getElementById(targetSpanId) : null;
  const ouvert = !div.classList.contains('open');
  div.classList.toggle('open', ouvert);
  btn.classList.toggle('active', ouvert);      // les couleurs vivent dans top.css (.btn-X.active)
  btn.setAttribute('aria-expanded', ouvert);
  arrow.innerHTML = ouvert ? '\u25b2' : '\u25bc';
  if (targetSpan) targetSpan.innerHTML = ouvert ? activeHtml : normalHtml;
}

// iconId : un id, ou plusieurs séparés par une espace (ex. Méga-Mewtwo X sur
// TopCombat, où la note et son renvoi disparaissent avec « Peu importe »).
function toggleAltImm(immId, altId, iconId = null) {
  const imm = document.getElementById(immId);
  const alt = document.getElementById(altId);
  const masques = iconId ? iconId.split(' ').map(id => document.getElementById(id)) : [];
  const isOpen = alt.style.display !== 'none';
  if (!isOpen) {
    imm.style.textDecoration = 'line-through';
    imm.style.color = 'var(--text-muet)';
    imm.style.fontWeight = 'normal';
    alt.style.display = 'inline';
    masques.forEach(el => { el.style.display = 'none'; });
  } else {
    imm.style.textDecoration = 'none';
    imm.style.color = '';
    imm.style.fontWeight = 'bold';
    alt.style.display = 'none';
    masques.forEach(el => { el.style.display = ''; });
  }
}

// 8. BANDEAUX REPLIABLES (accueil : PWA/légende — pages Top : intro)
function toggleBanner(btn, contentId, arrowId) {
  const content = document.getElementById(contentId);
  const arrow = document.getElementById(arrowId);
  content.classList.toggle('open');
  const isOpen = content.classList.contains('open');
  arrow.textContent = isOpen ? '▴' : '▾';
  btn.setAttribute('aria-expanded', isOpen);
}


// 9. FERME LE MENU BURGER AUTOMATIQUEMENT AU SCROLL
window.addEventListener('scroll', () => {
  const navLinks = document.querySelector('.nav-links');
  const menuToggle = document.querySelector('.menu-toggle');
  
  if (navLinks && navLinks.classList.contains('active')) {
    navLinks.classList.remove('active');
    if (menuToggle) {
      menuToggle.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
    }
  }
});

// 10. GESTION DES DROPDOWNS AU CLIC (mobile uniquement)
function gererDropdowns() {
  // Fermer les dropdowns en cliquant ailleurs (mobile uniquement)
  document.addEventListener('click', (e) => {
    if (window.innerWidth > 960) return;
    if (!e.target.closest('.dropdown')) {
      document.querySelectorAll('.dropdown.open').forEach(d => {
        d.classList.remove('open');
        const toggle = d.querySelector('.dropdown-toggle');
        if (toggle) toggle.setAttribute('aria-expanded', 'false');
      });
    }
  });
}

// 11. LIENS MORTS DE LA NAVBAR → TOOLTIP "DISPONIBLE PROCHAINEMENT"
function gererLiensMorts() {
  // Tooltip partagé : réutilise celui de la page s'il existe (index.html), sinon le crée
  // (le style vit dans navbar.css, chargée sur toutes les pages)
  let tooltip = document.getElementById('coming-soon-tooltip');
  if (!tooltip) {
    tooltip = document.createElement('div');
    tooltip.id = 'coming-soon-tooltip';
    tooltip.className = 'coming-soon-tooltip';
    tooltip.textContent = 'Disponible prochainement !';
    document.body.appendChild(tooltip);
  }

  document.querySelectorAll('.dropdown-menu a[href="#"], a.lien-a-venir').forEach(lien => {
    lien.addEventListener('click', (e) => {
      e.preventDefault();
      // Pas de tooltip pour les entrées informatives ("Aucun évènement annoncé")
      if (lien.textContent.trim().startsWith('Aucun')) return;
      afficherComingSoon(e, 20);
    });
  });
}

// 11 bis. AFFICHAGE DU TOOLTIP "DISPONIBLE PROCHAINEMENT"
// decalageY : 20 sous le curseur (navbar), -45 au-dessus (cartes de l'accueil)
// texte : facultatif, « Disponible prochainement ! » par défaut ; réécrit à
// chaque appel pour qu'un message particulier ne reste pas collé au tooltip
function afficherComingSoon(e, decalageY, texte) {
  const tooltip = document.getElementById('coming-soon-tooltip');
  if (!tooltip) return;
  tooltip.textContent = texte || 'Disponible prochainement !';

  // Repli si l'évènement n'a pas de coordonnées (activation au clavier)
  let x = e.pageX;
  let y = e.pageY;
  if (!x && !y && e.currentTarget && e.currentTarget.getBoundingClientRect) {
    const rect = e.currentTarget.getBoundingClientRect();
    x = rect.left + rect.width / 2 + window.scrollX;
    y = rect.top + rect.height / 2 + window.scrollY;
  }

  const marge = 8;
  const largeurTooltip = tooltip.offsetWidth;
  const maxGauche = document.documentElement.clientWidth - largeurTooltip - marge;
  let gauche = x - largeurTooltip / 2;
  gauche = Math.max(marge, Math.min(gauche, maxGauche + window.scrollX));
  tooltip.style.left = gauche + 'px';
  tooltip.style.top = (y + decalageY) + 'px';
  tooltip.classList.add('visible');
  clearTimeout(tooltip.timerComingSoon);
  tooltip.timerComingSoon = setTimeout(() => tooltip.classList.remove('visible'), 1800);
}

// SERVICE WORKER
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/service-worker.js')
      .catch(err => console.log('SW error:', err));
  });
}

// 12. BOUTON "ME CONTACTER" (formulaire Google)
// Sert à tout : erreur, oubli, suggestion, simple message. Le title le dit au
// survol. Les id/classes gardent leur ancien nom « signaler » (CSS inchangé).
(function() {
  const btn = document.createElement('a');
  btn.href = 'https://docs.google.com/forms/d/e/1FAIpQLSeF7TSueQlUEUiCcHYQDHrtU2GXipDznBt4zobpT5ZcqnspHg/viewform';
  btn.target = '_blank';
  btn.id = 'btn-signaler';
  btn.title = 'Une erreur, un oubli, une idée ou juste un petit mot ? Écrivez-moi !';
  btn.innerHTML = '<span class="signaler-texte">Me contacter</span>';
  btn.style.cssText = `
    position: fixed;
    bottom: 20px;
    right: 20px;
    background: var(--bg-carte);
    color: var(--text-secondaire);
    border: 1px solid var(--border-carte);
    border-radius: 20px;
    padding: 8px 14px;
    font-family: 'Poppins', sans-serif;
    font-size: 13px;
    font-weight: 600;
    text-decoration: none;
    z-index: 9999;
    box-shadow: 0 2px 8px rgba(0,0,0,0.15);
    transition: background 0.2s, transform 0.2s;
  `;

  // Masquage sur mobile via media query
  const style = document.createElement('style');
  style.textContent = `
    @media (max-width: 960px) {
      #btn-signaler { display: none !important; }
    }
  `;
  document.head.appendChild(style);
  btn.addEventListener('mouseenter', () => btn.style.transform = 'translateY(-2px)');
  btn.addEventListener('mouseleave', () => btn.style.transform = 'translateY(0)');
  document.body.appendChild(btn);
})();

// 13. BOUTON "RETOUR EN HAUT"
(function() {
  const btn = document.createElement('button');
  btn.id = 'btn-retour-haut';
  btn.setAttribute('aria-label', 'Retour en haut de page');
  btn.title = 'Retour en haut';
  btn.textContent = '\u2191';

  const style = document.createElement('style');
  style.textContent = `
    #btn-retour-haut {
      position: fixed;
      bottom: 20px;
      right: 20px;
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: var(--bg-carte);
      color: var(--text-secondaire);
      border: 1px solid var(--border-carte);
      font-size: 20px;
      font-family: 'Poppins', sans-serif;
      cursor: pointer;
      z-index: 9998;
      box-shadow: 0 2px 8px rgba(0,0,0,0.15);
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.2s, transform 0.2s;
    }
    #btn-retour-haut.visible { opacity: 1; pointer-events: auto; }
    #btn-retour-haut:hover { transform: translateY(-2px); }
    @media (min-width: 769px) {
      #btn-retour-haut { bottom: 70px; } /* au-dessus du bouton Signaler */
    }
  `;
  document.head.appendChild(style);

  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  document.body.appendChild(btn);

  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 400);
  });
})();

// 14. BARRE DE NAVIGATION DES TYPES (pages Top uniquement)
// Pour activer un nouveau type : remplacer null par le nom de la page
// (ex. page: 'TopGlace.html') — la barre se met à jour sur toutes les pages.
(function() {
  const conteneur = document.querySelector('.ranking-container');
  if (!conteneur) return; // pas une page Top
  const titre = conteneur.querySelector('h1');
  if (!titre) return;

  const TYPES_TOP = [
    { nom: 'Acier',    icone: 'Acier',    page: 'TopAcier.html' },
    { nom: 'Combat',   icone: 'Combat',   page: 'TopCombat.html' },
    { nom: 'Dragon',   icone: 'Dragon',   page: 'TopDragon.html' },
    { nom: 'Eau',      icone: 'Eau',      page: 'TopEau.html' },
    { nom: 'Électrik', icone: 'Electrik', page: 'TopElectrik.html' },
    { nom: 'Fée',      icone: 'Fee',      page: 'TopFee.html' },
    { nom: 'Feu',      icone: 'Feu',      page: 'TopFeu.html' },
    { nom: 'Glace',    icone: 'Glace',    page: 'TopGlace.html' },
    { nom: 'Insecte',  icone: 'Insecte',  page: 'TopInsecte.html' },
    { nom: 'Plante',   icone: 'Plante',   page: 'TopPlante.html' },
    { nom: 'Poison',   icone: 'Poison',   page: 'TopPoison.html' },
    { nom: 'Psy',      icone: 'Psy',      page: 'TopPsy.html' },
    { nom: 'Roche',    icone: 'Roche',    page: 'TopRoche.html' },
    { nom: 'Sol',      icone: 'Sol',      page: 'TopSol.html' },
    { nom: 'Spectre',  icone: 'Spectre',  page: 'TopSpectre.html' },
    { nom: 'Ténèbres', icone: 'Tenebres', page: 'TopTenebres.html' },
    { nom: 'Vol',      icone: 'Vol',      page: 'TopVol.html' }
  ];

  const pageActuelle = window.location.pathname.split('/').pop();
  const nav = document.createElement('nav');
  nav.className = 'type-nav';
  nav.setAttribute('aria-label', 'Navigation entre les classements par type');

  TYPES_TOP.forEach(t => {
    const lien = document.createElement('a');
    lien.className = 'type-nav-item';
    if (t.page) {
      lien.href = t.page;
      lien.title = t.nom;
      if (t.page === pageActuelle) {
        lien.classList.add('type-nav-current');
        lien.setAttribute('aria-current', 'page');
      }
    } else {
      lien.href = '#';
      lien.title = t.nom + ' — à venir';
      lien.classList.add('type-nav-disabled', 'lien-a-venir'); // tooltip "Disponible prochainement"
    }
    const img = document.createElement('img');
    img.src = 'Images/' + t.icone + '.webp';
    img.alt = t.nom;
    lien.appendChild(img);
    nav.appendChild(lien);
  });

  titre.insertAdjacentElement('afterend', nav);
})();

// 15. PAGE D'ACCUEIL (index.html)
function switchTab(os, btn) {
  document.getElementById('pwa-android').classList.toggle('active', os === 'android');
  document.getElementById('pwa-ios').classList.toggle('active', os === 'ios');
  document.querySelectorAll('.pwa-tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
}

// Présélection de l'onglet du bandeau PWA selon l'appareil : iOS pour
// iPhone/iPad (l'iPad récent se déclare « Macintosh », d'où le test tactile),
// Android pour tout le reste, ordinateur compris. Le visiteur peut toujours
// changer d'onglet à la main.
(function () {
  const onglets = document.querySelectorAll('.pwa-tab');
  if (onglets.length < 2) return;
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) ||
              (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  switchTab(ios ? 'ios' : 'android', onglets[ios ? 1 : 0]);
})();

// Bandeau « Installer GoEon » masqué quand l'application est déjà installée.
// Trois façons de le savoir :
//  1) on est dans l'application elle-même (mode « standalone ») ;
//  2) ce navigateur a déjà vu GoEon installé (installation faite ici, ou
//     application déjà ouverte une fois) : c'est mémorisé. Sur Android, le
//     navigateur et l'application partagent cette mémoire ; sur iPhone non,
//     d'où un bandeau qui peut rester visible dans Safari ;
//  3) Chrome Android sait répondre directement (getInstalledRelatedApps,
//     grâce à "related_applications" dans manifest.json).
// Si Chrome propose à nouveau l'installation (beforeinstallprompt), c'est
// que l'application a été désinstallée : on oublie et on réaffiche.
(function () {
  const CLE = 'goeon-installee';
  const lire = () => { try { return localStorage.getItem(CLE) === '1'; } catch (e) { return false; } };
  const ecrire = oui => { try { oui ? localStorage.setItem(CLE, '1') : localStorage.removeItem(CLE); } catch (e) { /* navigation privée */ } };
  const bandeau = document.getElementById('pwa-banner');
  const masquer = () => { if (bandeau) bandeau.style.display = 'none'; };
  const enAppli = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

  if (enAppli) ecrire(true);
  window.addEventListener('appinstalled', () => { ecrire(true); masquer(); });
  window.addEventListener('beforeinstallprompt', () => {
    ecrire(false);
    if (bandeau) bandeau.style.display = '';
  });

  if (!bandeau) return;
  if (enAppli || lire()) { masquer(); return; }
  if (navigator.getInstalledRelatedApps) {
    navigator.getInstalledRelatedApps()
      .then(apps => { if (apps.length) { ecrire(true); masquer(); } })
      .catch(() => {});
  }
})();

// texte facultatif : « Page à venir » sur les cartes d'évènements dont la
// page n'est pas encore en ligne. Le href garde déjà le nom de la future
// page : à la mise en ligne, il suffit de retirer le onclick.
function showComingSoon(e, texte) {
  e.preventDefault();
  afficherComingSoon(e, -45, texte);
}

// 16. PAGE OPTIPM (OptiPM.html)
// Menu déroulant des PM du Passe du mois + recalcul du tableau.
// Ne s'exécute que si la page contient le menu.
var PM_STOCK_MAX_J2 = 710;   // au-delà, le plafond de 1500 bloque la marche du Jour J
var PM_STOCK_MIN_J2 = 380;   // en dessous, taper une Source la vide d'office et bouleverse l'ordre
var PM_COUT_COMBAT  = 800;   // coût d'un Combat Gigamax
var PM_PASSE_MAX    = 2500;  // Passe payant : 3 × (100 + 400) au rangs 19/49/74, + (200 + 800) au rang 86
var PM_PASSE_PAS    = 100;

function pmLignes() {
  return Array.prototype.slice.call(document.querySelectorAll('.pm-timeline tr[data-delta]'));
}

function pmPasse() {
  return parseInt(document.getElementById('pm-passe').value, 10) || 0;
}

function pmDelta(ligne, passe) {
  return ligne.dataset.role === 'passe' ? passe : parseInt(ligne.dataset.delta, 10);
}

// 1160 → « 1 160 » (espace insécable)
function pmFormat(nombre) {
  return String(nombre).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0');
}

// Revenus de la séquence hors Passe du mois (3 620 PM)
function pmRevenusFixes() {
  var total = 0;
  pmLignes().forEach(function (ligne) {
    var delta = parseInt(ligne.dataset.delta, 10);
    if (ligne.dataset.role !== 'passe' && delta > 0) total += delta;
  });
  return total;
}

function pmNbCombats(passe) {
  var maximum = pmLignes().filter(function (ligne) {
    return parseInt(ligne.dataset.delta, 10) < 0;
  }).length;
  return Math.min(maximum, Math.floor((PM_STOCK_MAX_J2 + pmRevenusFixes() + passe) / PM_COUT_COMBAT));
}

// Stock à viser en fin de J-2, jamais sous le plancher
function pmDepart(passe) {
  return Math.max(PM_STOCK_MIN_J2, pmNbCombats(passe) * PM_COUT_COMBAT - pmRevenusFixes() - passe);
}

function remplitPmSelect() {
  var select = document.getElementById('pm-passe');
  var choisi = pmPasse();
  var html = '';

  for (var pm = 0; pm <= PM_PASSE_MAX; pm += PM_PASSE_PAS) {
    html += '<option value="' + pm + '"' + (pm === choisi ? ' selected' : '') + '>'
          + pmFormat(pm) + ' PM → ' + pmNbCombats(pm) + ' Combats</option>';
  }
  select.innerHTML = html;
}

function updatePmTable() {
  var passe     = pmPasse();
  var nbCombats = pmNbCombats(passe);
  var mini      = pmDepart(passe);
  var maxi      = PM_STOCK_MAX_J2;
  var combat    = 0;

  document.querySelectorAll('.pm-passe-montant').forEach(function (el) {
    el.textContent = pmFormat(passe);
  });

  pmLignes().forEach(function (ligne) {
    var cellule    = ligne.querySelector('td:last-child');
    var delta      = pmDelta(ligne, passe);
    var impossible = ligne.dataset.role === 'passe'
      ? passe === 0
      : delta < 0 && ++combat > nbCombats;

    ligne.classList.toggle('pm-struck', impossible);

    if (impossible) {
      cellule.textContent = '-';
      return;
    }

    mini += delta;
    maxi += delta;

    cellule.textContent = ligne.dataset.format === 'entre'
      ? 'Entre ' + pmFormat(mini) + ' et ' + pmFormat(maxi) + ' PM'
      : pmFormat(mini) + ' – ' + pmFormat(maxi) + ' PM';
  });
}

// Garde : la section 16 ne s'exécute que sur OptiPM.html
if (document.getElementById('pm-passe')) {
  remplitPmSelect();
  updatePmTable();
}


// 17. SÉPARATEUR DE RANGÉE DANS LES GRILLES DE RÉCOMPENSES
// Insère un <hr class="research-rangee-sep"> toutes les 6 récompenses pour
// matérialiser les rangées sur mobile. Récupérée du script inline de
// TachesEtude.html le 1er août 2026. Sans effet sous 7 items.
// Ne s'exécute que si la page contient une grille.
function insererSeparateurRangee() {
  document.querySelectorAll('.research-rewards').forEach(grid => {
    grid.querySelectorAll('.research-rangee-sep').forEach(s => s.remove());
    const items = grid.querySelectorAll('.research-reward-item');
    const total = items.length;
    for (let i = 5; i < total - 1; i += 6) {
      const hr = document.createElement('hr');
      hr.className = 'research-rangee-sep';
      items[i].insertAdjacentElement('afterend', hr);
    }
  });
}

if (document.querySelector('.research-rewards')) {
  insererSeparateurRangee();
  window.addEventListener('resize', insererSeparateurRangee);
}

// 18. BADGE D'ÉVÈNEMENT AUTOMATIQUE (accueil)
// Chaque carte d'évènement porte data-debut et data-fin ; le script en déduit
// le badge à afficher. Rien avant le début, « En cours ! » pendant, « Terminé »
// après. Plus aucun badge écrit en dur dans index.html.
//
// Format OBLIGATOIRE : "AAAA-MM-JJTHH:MM". La partie horaire n'est pas
// facultative : sans elle, JavaScript lit la date en UTC et non en heure
// locale, ce qui décalerait la bascule de deux heures en été.
//
// Pas de conversion de fuseau ici, et c'est voulu : les évènements Pokémon GO
// se jouent à l'heure locale de chaque joueur, donc l'heure du navigateur est
// exactement la bonne référence.
//
// Une date illisible laisse la carte intacte plutôt que d'afficher un faux
// badge. Relecture toutes les minutes : un onglet ouvert à cheval sur le début
// d'un évènement bascule tout seul.

function majBadgesEvenements() {
  const maintenant = Date.now();

  document.querySelectorAll('.home-card[data-debut][data-fin]').forEach(carte => {
    const debut = new Date(carte.dataset.debut).getTime();
    const fin   = new Date(carte.dataset.fin).getTime();
    if (isNaN(debut) || isNaN(fin) || debut > fin) return;

    carte.querySelectorAll('.badge-en-cours, .badge-termine').forEach(b => b.remove());
    carte.classList.remove('event-en-cours', 'event-termine');

    let classe = null;
    if (maintenant >= debut && maintenant <= fin) classe = 'en-cours';
    else if (maintenant > fin)                    classe = 'termine';
    if (!classe) return;

    carte.classList.add('event-' + classe);
    const badge = document.createElement('span');
    badge.className = 'badge-' + classe;
    badge.textContent = (classe === 'en-cours') ? 'En cours !' : 'Terminé';
    carte.prepend(badge);
  });
}

if (document.querySelector('.home-card[data-debut]')) {
  majBadgesEvenements();
  setInterval(majBadgesEvenements, 60000);
}

// 19. CALENDRIER (page Calendrier.html et apercu de l'accueil)
// Le calendrier n'est pas une grille 7x5 mais quatre pistes verticales qui
// partagent les memes lignes de grille : evenement long, jour, raids,
// evenement quotidien. C'est ce qui permet de lire d'un coup d'oeil qu'un
// evenement chevauche un Community Day, ce qu'une grille classique cache.
//
// UN SEUL MOTEUR, DEUX FENETRES. La page affiche le mois choisi, l'accueil
// une fenetre glissante de sept jours qui commence aujourd'hui. Rien ne
// distingue les deux rendus sinon les bornes qu'on leur donne : le moteur
// travaille sur une fenetre de N jours et ne sait pas de quel mois il
// s'agit. C'est ce qui permet a l'apercu de l'accueil de traverser une fin
// de mois sans traitement particulier.
//
// Source unique : evenements.json, lu au chargement. Rien n'est ecrit en dur
// dans les pages, qui ne contiennent que des conteneurs vides. Les entrees
// de tous les mois sont fusionnees en un seul flux avant rendu, puis
// filtrees par chevauchement avec la fenetre : une entree saisie dans le
// mois de septembre mais qui deborde sur octobre s'affiche dans les deux.
//
// Les pistes affichent des SPRITES, pas du texte : un sprite de 28px tient
// dans une ligne de hauteur fixe la ou "Dynamax Oiseaux de Kanto" ne tient
// pas. C'est ce qui rend possible l'alignement uniforme. Le nom complet et
// les bonus s'ouvrent dans le panneau de detail, au clic.
//
// Quand un sprite manque encore dans Images/, l'entree n'a pas de cle "img"
// (ou pas de "sprites") et le script retombe sur le libelle court. On
// n'invente jamais un nom de fichier : le manuel l'interdit, et une image
// cassee est pire qu'un mot.
//
// Les rotations de Raids ne sont pas affichees telles qu'elles sont saisies :
// elles se chevauchent (un Mega peut arriver en cours de semaine) et se
// trouent. Le script calcule donc, pour chaque jour, l'ensemble des Raids
// actifs, puis fusionne les jours consecutifs identiques. Une saisie qui
// deborde ou qui s'imbrique se rend correctement sans traitement particulier.
//
// Les Raids Obscurs sont volontairement absents de la piste : ils tiennent le
// mois entier et n'apportent rien a la lecture verticale. Ils restent lisibles
// dans le panneau de detail.
//
// Format de date : "AAAA-MM-JJ" pour les raids, "AAAA-MM-JJTHH:MM" pour les
// evenements, comme en section 18.

(function () {
  const grille = document.getElementById('cal-grille')
              || document.getElementById('cal-semaine');
  if (!grille) return;

  // Le conteneur choisi dit tout : #cal-grille = la page et son mois,
  // #cal-semaine = l'apercu de l'accueil et ses sept jours.
  const semaine = (grille.id === 'cal-semaine');
  const FENETRE = 7;

  // Pas vertical d'un jour, en pixels : hauteur de ligne + gouttiere.
  // 58 + 2 sur la page, 44 + 2 dans l'apercu compact de l'accueil. C'est
  // la seule constante qui change entre les deux contextes, et toutes les
  // tailles de sprites de la piste Raids en decoulent. On garde toujours
  // la valeur MOBILE : les lignes sont plus hautes sur grand ecran, donc
  // un sprite calcule pour le mobile ne debordera jamais.
  const PAS = semaine ? 46 : 60;

  // Largeur utile d'une piste a sprites, en pixels, a 360px d'ecran.
  // 98 sur la page. L'apercu de l'accueil perd 2px de bordure et 8px de
  // padding lateral (voir .cal-compact dans calendrier.css), ce qui le
  // ramene a 94. Comme PAS, c'est une valeur MOBILE : les pistes sont plus
  // larges des qu'on grandit l'ecran, donc un sprite calcule ici ne
  // debordera jamais ailleurs.
  const LARGEUR = semaine ? 94 : 98;

  // Numero de la premiere ligne de jour. La page reserve la ligne 1 aux
  // en-tetes de pistes ; l'accueil s'en passe et commence donc a 1. La
  // classe .cal-compact neutralise en consequence le grid-template-rows,
  // sans quoi cette premiere ligne se dimensionnerait sur son contenu au
  // lieu de suivre les autres.
  const DECALAGE = semaine ? 1 : 2;

  const elMois   = document.getElementById('cal-mois-libelle');
  const elNotes  = document.getElementById('cal-notes');
  const elDetail = document.getElementById('cal-detail');
  const btnPrec  = document.getElementById('cal-prec');
  const btnSuiv  = document.getElementById('cal-suiv');

  const JOURS = ['lun', 'mar', 'mer', 'jeu', 'ven', 'sam', 'dim'];
  const JOURS_LONGS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
  const MOIS_LONGS  = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin',
                       'juillet', 'aout', 'septembre', 'octobre', 'novembre', 'décembre'];

  let donnees = null;
  let tout = null;
  let indexMois = 0;

  // "2026-09-07" ou "2026-09-07T18:00" -> Date locale.
  // On decoupe a la main plutot que de passer par new Date(chaine) : sur la
  // forme courte, JavaScript lirait la date en UTC et decalerait le jour.
  function versDate(chaine) {
    const parts = String(chaine).split('T');
    const [a, m, j] = parts[0].split('-').map(Number);
    let h = 0, mn = 0;
    if (parts[1]) {
      const hm = parts[1].split(':').map(Number);
      h = hm[0] || 0;
      mn = hm[1] || 0;
    }
    return new Date(a, m - 1, j, h, mn);
  }

  // Meme date, ramenee a minuit. Toute la geometrie de la grille raisonne
  // en jours pleins : une entree qui commence a 10h occupe sa ligne entiere.
  function jourDe(d) {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }

  function ajouterJours(d, n) {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  }

  // Ecart en jours pleins entre deux minuits. On arrondit au lieu de
  // diviser sec : le dernier dimanche d'octobre dure 25 heures, et une
  // division entiere y perdrait un jour sur toute la fin de la fenetre.
  function ecartJours(a, b) {
    return Math.round((jourDe(b) - jourDe(a)) / 86400000);
  }

  // "2026-08-31T10:00" -> "lundi 31 aout à 10h". Sans annee, conformement
  // aux conventions du site ; l'heure n'apparait que si la chaine en porte
  // une, et les minutes seulement si elles ne sont pas nulles.
  function dateLongue(chaine) {
    const d = versDate(chaine);
    let texte = JOURS_LONGS[(d.getDay() + 6) % 7] + ' ' + d.getDate() + ' ' + MOIS_LONGS[d.getMonth()];
    if (String(chaine).indexOf('T') !== -1) {
      texte += ' à ' + d.getHours() + 'h'
             + (d.getMinutes() ? String(d.getMinutes()).padStart(2, '0') : '');
    }
    return texte;
  }

  // Le vert "Bon" n'est pas une donnee du calendrier : il vit dans
  // pokemon.css, qui cible .pk-<slug> .pokemon-name. On se contente de
  // poser les memes classes, et la couleur suit sans rien saisir ici.
  // Le slug est le nom de base, sans accent et sans le prefixe Mega,
  // puisque c'est ainsi que pokemon.css les declare.
  function slugPokemon(nom) {
    return String(nom)
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/^mega-?/, '')
      .replace(/[^a-z0-9]/g, '');
  }

  function nomHtml(p) {
    let h = '<span class="pk-' + slugPokemon(p.nom) + '">'
          + '<span class="pokemon-name">' + echapper(p.nom) + '</span></span>';
    if (p.forme) h += ' <em class="cal-forme">' + echapper(p.forme) + '</em>';
    return h;
  }

  // Enumeration a la francaise : virgules, puis "&" devant le dernier.
  function joindre(parts) {
    if (parts.length <= 1) return parts.join('');
    return parts.slice(0, -1).join(', ') + ' & ' + parts[parts.length - 1];
  }

  function listeNoms(liste) {
    return joindre(liste.map(nomHtml));
  }

  function memeJour(d1, d2) {
    return d1.getFullYear() === d2.getFullYear()
        && d1.getMonth()    === d2.getMonth()
        && d1.getDate()     === d2.getDate();
  }

  function echapper(t) {
    const d = document.createElement('div');
    d.textContent = t;
    return d.innerHTML;
  }

  // --- La fenetre affichee ---------------------------------------------

  // Bornes courantes : sept jours a partir d'aujourd'hui sur l'accueil,
  // le mois selectionne sur la page.
  function fenetre() {
    if (semaine) {
      const debut = jourDe(new Date());
      return { debut: debut, fin: ajouterJours(debut, FENETRE - 1), nb: FENETRE };
    }
    const [annee, numMois] = donnees.mois[indexMois].cle.split('-').map(Number);
    const nb = new Date(annee, numMois, 0).getDate();
    return { debut: new Date(annee, numMois - 1, 1), fin: new Date(annee, numMois - 1, nb), nb: nb };
  }

  // Numero de ligne de grille (1 = en-tetes), borne a la fenetre : une
  // entree commencee avant demarre visuellement au premier jour affiche.
  function ligneDe(date, f) {
    let i = ecartJours(f.debut, date);
    if (i < 0) i = 0;
    if (i > f.nb - 1) i = f.nb - 1;
    return i + DECALAGE;
  }

  function chevauche(debut, fin, f) {
    return jourDe(fin) >= f.debut && jourDe(debut) <= f.fin;
  }

  // Toutes les entrees, tous mois confondus, en un seul flux. La fenetre
  // de l'accueil peut chevaucher deux mois : le moteur ne doit pas avoir a
  // savoir dans quelle entree de "mois" une donnee a ete saisie. Doublons
  // ecartes au passage, au cas ou un evenement a cheval serait declare des
  // deux cotes.
  function aplatir(cle) {
    const vus = new Set();
    const sortie = [];
    (donnees.mois || []).forEach(mois => {
      (mois[cle] || []).forEach(entree => {
        const id = (entree.nom || entree.long || entree.court || entree.categorie)
                 + '|' + entree.debut + '|' + (entree.fin || '');
        if (vus.has(id)) return;
        vus.add(id);
        sortie.push(entree);
      });
    });
    return sortie;
  }

  // --- Sprites et dimensionnement --------------------------------------

  // Rangee de sprites, ou libelle de repli si aucune image n'est disponible.
  function rangeeSprites(fichiers, replis) {
    if (fichiers && fichiers.length) {
      return '<div class="cal-sprites">' + fichiers
        .map(f => '<img src="Images/' + f + '" alt="" loading="lazy">')
        .join('') + '</div>';
    }
    return '<span class="cal-repli">' + echapper(replis) + '</span>';
  }

  // Taille de sprite d'un segment de Raids. Deux contraintes se croisent :
  // la largeur (LARGEUR px pour N sprites cote a cote) et la hauteur (PAS*D-2
  // pixels pour D jours, moins l'ecart entre rangees et les marges,
  // divises par les deux rangees). On prend la plus petite, arrondie a
  // la classe inferieure. Sur la page, un segment d'un jour tombe donc a
  // 22px, ce qui est son maximum physique, tandis qu'une rotation de sept
  // jours monte a 56px au lieu de laisser un grand vide. Dans l'apercu
  // compact, ou le pas est de 46px, les memes segments descendent d'un
  // cran : c'est le prix de la ligne a 44px, et c'est voulu.
  const PALIERS = [16, 22, 28, 36, 44, 56];
  const ECARTS  = [4, 10, 16, 24, 32, 40];

  function palier(valeur, table) {
    let choisi = table[0];
    table.forEach(p => { if (p <= valeur) choisi = p; });
    return choisi;
  }

  function largeurDispo(n) { return (LARGEUR - 8 - (n - 1) * 2) / n; }

  // L'ecart entre legendaires et megas grandit avec la duree : un segment
  // de sept jours a de la hauteur a occuper, un segment d'un jour non. Il
  // suit le pas vertical, sans quoi l'apercu compact decrocherait ses
  // megas hors du bloc. Il se calcule AVANT la taille des sprites, qui
  // occupe la hauteur qu'il laisse.
  function valeurEcart(jours) {
    return palier((10 + (jours - 1) * 6) * PAS / 60, ECARTS);
  }

  // Taille en deux rangees empilees. Hauteur reellement disponible d'un
  // segment de D jours : PAS*D-2 pour le bloc, moins 4px de marges, moins
  // l'ecart entre les deux rangees ; le reste se partage en deux.
  function tailleEmpilee(nbMax, jours, ecart) {
    return palier(Math.min(largeurDispo(nbMax), (PAS * jours - 6 - ecart) / 2), PALIERS);
  }

  // Taille sur une rangee unique : toute la hauteur pour un seul niveau,
  // mais tous les Pokemon se partagent la largeur.
  function tailleFusionnee(total, jours) {
    return palier(Math.min(largeurDispo(total), PAS * jours - 6), PALIERS);
  }

  // Plusieurs rangees par niveau. Quatre Deoxys ou cinq Megas cote a cote
  // tombent a 16px dans 98px de large, alors qu'un segment de six jours
  // laisse un grand vide au-dessus et en dessous. On essaie donc de
  // repartir chaque niveau sur plusieurs rangees (5 Megas = 3 + 2) et on
  // garde la combinaison qui donne les plus gros sprites, a taille egale
  // celle qui a le moins de rangees. Le resultat ne descend jamais sous
  // tailleEmpilee : sur un segment court, rien ne change.
  const ENTRE_RANGEES = 2;   // .cal-sprites + .cal-sprites

  function rangeesOptimales(nbLeg, nbMega, jours, ecart) {
    let meilleur = { taille: tailleEmpilee(Math.max(nbLeg, nbMega, 1), jours, ecart), rLeg: 1, rMega: 1 };
    for (let rL = 1; rL <= Math.max(nbLeg, 1); rL++) {
      for (let rM = 1; rM <= Math.max(nbMega, 1); rM++) {
        const rangees = (nbLeg ? rL : 0) + (nbMega ? rM : 0);
        const dispo = PAS * jours - 6
                    - (nbLeg && nbMega ? ecart : 0)
                    - (rangees - (nbLeg && nbMega ? 2 : 1)) * ENTRE_RANGEES;
        const parRangee = Math.max(nbLeg ? Math.ceil(nbLeg / rL) : 1,
                                   nbMega ? Math.ceil(nbMega / rM) : 1);
        const taille = palier(Math.min(largeurDispo(parRangee), dispo / rangees), PALIERS);
        if (taille > meilleur.taille) meilleur = { taille, rLeg: rL, rMega: rM };
      }
    }
    return meilleur;
  }

  // Decoupe une liste en N rangees equilibrees, les plus longues en haut.
  function decouper(liste, n) {
    const rangees = [];
    let debut = 0;
    for (let k = 0; k < n; k++) {
      const taille = Math.ceil((liste.length - debut) / (n - k));
      rangees.push(liste.slice(debut, debut + taille));
      debut += taille;
    }
    return rangees.filter(r => r.length);
  }

  function rangeesSprites(liste, n) {
    const avecImage = liste.filter(p => p.img);
    if (!avecImage.length) return rangeeSprites(null, liste.map(p => p.nom).join(', '));
    return decouper(avecImage, n)
      .map(r => rangeeSprites(r.map(p => p.img), ''))
      .join('');
  }

  // Une rotation regionalisee coute bien plus cher qu'une rotation
  // ordinaire : les legendaires ne sont plus cote a cote mais EMPILES,
  // chacun sous son etiquette de zone, et les megas s'ajoutent encore en
  // dessous. Trois regions plus un mega, ce sont quatre rangees la ou
  // tailleEmpilee n'en compte que deux. Sur un segment court - les deux
  // jours que l'apercu de l'accueil laisse voir d'une rotation qui
  // commence en fin de fenetre - plus rien ne tient, et .cal-raids etant
  // en overflow: hidden, le bloc rognait le contenu sans rien dire.
  // On mesure donc la hauteur reellement occupee (voir plus bas), et on
  // renonce aux etiquettes quand elle deborde : les legendaires repassent
  // cote a cote comme une rotation ordinaire, et les zones restent
  // lisibles dans le panneau de detail, au clic.
  const ZONE          = 11;  // .cal-raids-zone : 0.55rem a 1.1, plus 1px
  const ENTRE_REGIONS = 6;   // .cal-raids-region + .cal-raids-region

  function tailleRegionalisee(nbLeg, nbMega, jours, ecart) {
    const dispo = PAS * jours - 6
                - nbLeg * ZONE
                - (nbLeg - 1) * ENTRE_REGIONS
                - (nbMega ? ecart : 0);
    const rangees = nbLeg + (nbMega ? 1 : 0);
    return palier(Math.min(largeurDispo(Math.max(nbMega, 1)), dispo / rangees), PALIERS);
  }

  function hauteurRegionalisee(nbLeg, nbMega, taille, ecart) {
    return nbLeg * (ZONE + taille)
         + (nbLeg - 1) * ENTRE_REGIONS
         + (nbMega ? ecart + taille : 0);
  }

  // Rangee ou chaque Pokemon porte le nom de sa zone, empiles.
  function rangeeRegions(liste) {
    return liste.map(p =>
      '<span class="cal-raids-region">' +
        '<span class="cal-raids-zone">' + echapper(p.region) + '</span>' +
        (p.img
          ? '<span class="cal-sprites"><img src="Images/' + p.img + '" alt="" loading="lazy"></span>'
          : '<span class="cal-repli">' + echapper(p.nom) + '</span>') +
      '</span>'
    ).join('');
  }

  function bloc(colonne, ligne, portee, classes, html) {
    const d = document.createElement('div');
    d.className = classes;
    d.style.gridColumn = colonne;
    d.style.gridRow = ligne + ' / span ' + portee;
    d.innerHTML = html;
    return d;
  }

  // --- Panneau de detail ------------------------------------------------

  function fermerDetail() {
    elDetail.classList.remove('cal-detail-ouvert');
    elDetail.innerHTML = '';
  }

  // "forme" est le sous-titre d'une entree : le costume, la variante, ce qui
  // precise le Pokemon sans changer son nom. Meme vocabulaire que la cle
  // "forme" des Pokemon de raid, et meme rendu en italique.
  function afficherDetail(titre, heures, lignes, page, forme) {
    let html = '<button type="button" class="cal-detail-fermer" aria-label="Fermer">×</button>'
             + '<h3>' + echapper(titre)
             + (forme ? ' <em class="cal-forme">' + echapper(forme) + '</em>' : '')
             + '</h3>';
    if (heures) html += '<p class="cal-detail-heures">' + echapper(heures) + '</p>';
    lignes.forEach(l => { if (l) html += '<p>' + l + '</p>'; });
    if (page) html += '<p><a href="' + page + '">Voir la page de l\'Évènement</a></p>';
    elDetail.innerHTML = html;
    elDetail.classList.add('cal-detail-ouvert');
    elDetail.querySelector('.cal-detail-fermer').addEventListener('click', fermerDetail);
  }

  // Le panneau flotte au-dessus de la grille : on le ferme a la touche
  // Echap et au clic hors de lui, sans quoi il resterait a l'ecran.
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') fermerDetail();
  });

  document.addEventListener('click', e => {
    if (!elDetail.classList.contains('cal-detail-ouvert')) return;
    if (elDetail.contains(e.target)) return;
    if (e.target.closest('.cal-bloc, .cal-raids')) return;
    fermerDetail();
  });

  // --- Rendu -------------------------------------------------------------

  function rendre() {
    const f = fenetre();
    const aujourdhui = new Date();

    // Navigation et notes n'existent que sur la page : l'apercu de
    // l'accueil n'a ni l'une ni les autres.
    if (elMois) {
      const mois = donnees.mois[indexMois];
      elMois.textContent = mois.libelle;
      btnPrec.disabled = (indexMois === 0);
      btnSuiv.disabled = (indexMois >= donnees.mois.length - 1);
      elNotes.innerHTML = (mois.notes || []).map(n => '<p>' + echapper(n) + '</p>').join('');
      elNotes.style.display = (mois.notes && mois.notes.length) ? '' : 'none';
    }

    fermerDetail();
    grille.innerHTML = '';

    // Ligne 1 : en-tetes de pistes. La colonne des jours n'en porte pas,
    // son contenu se lit seul. L'apercu de l'accueil s'en passe : sur sept
    // lignes, une rangee d'etiquettes coute proportionnellement trop cher,
    // et les couleurs de pistes suffisent a la lecture.
    if (!semaine) [['Évènements', 'evenements'], null, ['Raids', 'raids'], ['Quotidien', 'quotidien']]
      .forEach((h, i) => {
        if (!h) return;
        const e = document.createElement('div');
        e.className = 'cal-entete cal-entete-' + h[1];
        e.style.gridColumn = i + 1;
        e.style.gridRow = '1';
        e.textContent = h[0];
        grille.appendChild(e);
      });

    // Piste 1 : evenements longs. Deux evenements qui se chevauchent ne
    // sont plus decales a la main dans evenements.json (decision de Cam du
    // 20/10) : comme pour les raids, on calcule jour par jour les
    // evenements actifs, puis on fusionne les jours consecutifs identiques.
    // Les jours communs forment ainsi un seul bloc « A & B », dont le clic
    // presente chacun des evenements avec ses dates et le lien vers sa page.
    // Les evenements sont pris dans l'ordre de saisie du JSON.
    // Un relais n'est pas un chevauchement : quand un evenement se termine
    // le jour meme ou un autre commence, mais AVANT qu'il commence (Halloween
    // Partie 1 jusqu'a 9h59, Partie 2 des 10h le 1er novembre), le jour
    // revient au nouvel evenement seul.
    const evtParJour = [];
    for (let i = 0; i < f.nb; i++) {
      const date = ajouterJours(f.debut, i);
      const duJour = tout.evenements.filter(ev =>
        date >= jourDe(versDate(ev.debut)) && date <= jourDe(versDate(ev.fin)));
      evtParJour.push(duJour.filter(ev => !duJour.some(autre =>
        autre !== ev
        && memeJour(versDate(autre.debut), date)
        && versDate(ev.fin) < versDate(autre.debut))));
    }
    const signatureEvt = liste => liste.map(ev => ev.nom + '|' + ev.debut).join('#');

    let j = 0;
    while (j < f.nb) {
      const actifs = evtParJour[j];
      const cle = signatureEvt(actifs);
      let fin = j;
      while (fin + 1 < f.nb && signatureEvt(evtParJour[fin + 1]) === cle) fin++;

      if (actifs.length) {
        const noms = joindre(actifs.map(ev => echapper(ev.nom)));
        const el = bloc(1, j + DECALAGE, fin - j + 1, 'cal-bloc cal-cat-evenement',
          '<span class="cal-evt-nom">' + noms + '</span>');
        el.addEventListener('click', () => {
          if (actifs.length === 1) {
            const ev = actifs[0];
            afficherDetail(ev.nom, null,
              ['Du ' + dateLongue(ev.debut) + ' au ' + dateLongue(ev.fin)], ev.page);
            return;
          }
          // Plusieurs evenements : le panneau n'a qu'un lien de page en bas,
          // chaque nom porte donc le sien.
          afficherDetail(actifs.map(ev => ev.nom).join(' & '), null,
            actifs.map(ev =>
              '<strong>' + (ev.page
                ? '<a href="' + ev.page + '">' + echapper(ev.nom) + '</a>'
                : echapper(ev.nom)) + '</strong> : du '
              + dateLongue(ev.debut) + ' au ' + dateLongue(ev.fin)),
            null);
        });
        grille.appendChild(el);
      }
      j = fin + 1;
    }

    // Piste 2 : les jours
    for (let i = 0; i < f.nb; i++) {
      const date = ajouterJours(f.debut, i);
      const idx = (date.getDay() + 6) % 7;
      let cls = 'cal-jour';
      if (idx === 5) cls += ' cal-jour-samedi';
      if (memeJour(date, aujourdhui)) cls += ' cal-jour-aujourdhui';
      grille.appendChild(bloc(2, i + DECALAGE, 1, cls,
        '<span class="cal-jour-lettre">' + JOURS[idx] + '</span>' +
        '<span class="cal-jour-num">' + date.getDate() + '</span>'));
    }

    // Piste 3 : raids, recalcules jour par jour puis fusionnes
    const idPokemon = p => p.nom + '|' + (p.forme || '');
    const memePokemon = (a, b) => idPokemon(a) === idPokemon(b);
    const parJour = [];
    for (let i = 0; i < f.nb; i++) {
      const date = ajouterJours(f.debut, i);
      const actifs = { legendaire: [], mega: [], obscur: [] };
      tout.raids.forEach(r => {
        if (!actifs[r.categorie]) return;
        if (date >= jourDe(versDate(r.debut)) && date <= jourDe(versDate(r.fin))) {
          r.pokemon.forEach(p => {
            // Doublon = même nom ET même forme : les 4 formes de Deoxys
            // portent toutes le nom « Deoxys » et doivent rester distinctes.
            if (!actifs[r.categorie].some(x => memePokemon(x, p))) actifs[r.categorie].push(p);
          });
        }
      });
      parJour.push(actifs);
    }

    const signature = a => JSON.stringify([a.legendaire.map(idPokemon), a.mega.map(idPokemon)]);

    let i = 0;
    while (i < f.nb) {
      const cle = signature(parJour[i]);
      let fin = i;
      while (fin + 1 < f.nb && signature(parJour[fin + 1]) === cle) fin++;

      const a = parJour[i];
      if (a.legendaire.length || a.mega.length) {
        const jours = fin - i + 1;
        const ecart = valeurEcart(jours);

        // Les etiquettes de zone ne sont pas un droit acquis : on les garde
        // si la pile qu'elles imposent tient dans la hauteur du segment,
        // sinon on retombe sur une rotation ordinaire.
        let regionalise = a.legendaire.some(p => p.region);
        let tailleRegion = 0;
        if (regionalise) {
          tailleRegion = tailleRegionalisee(a.legendaire.length, a.mega.length, jours, ecart);
          if (hauteurRegionalisee(a.legendaire.length, a.mega.length, tailleRegion, ecart)
              > PAS * jours - 6) regionalise = false;
        }

        // En mode regionalise les legendaires sont empiles, pas cote a
        // cote : seuls les megas contraignent alors la largeur.
        const nbMax = Math.max(regionalise ? 1 : a.legendaire.length, a.mega.length, 1);
        const total = a.legendaire.length + a.mega.length;

        // Sur un segment court, mettre tout le monde sur une seule rangee
        // donne parfois des sprites plus grands que de les empiler. C'est
        // le cas du 30 septembre : Xerneas et Mega-Empiflor passent de 22
        // a 44px en se placant cote a cote.
        const empile = rangeesOptimales(regionalise ? 1 : a.legendaire.length,
                                        a.mega.length, jours, ecart);
        const fusion = !regionalise
                    && a.legendaire.length && a.mega.length
                    && tailleFusionnee(total, jours) > empile.taille;

        const taille = regionalise
          ? tailleRegion
          : (fusion ? tailleFusionnee(total, jours) : empile.taille);

        let html = '';
        if (fusion) {
          html = '<span class="cal-sprites">'
               + a.legendaire.concat(a.mega).map(p => p.img
                   ? '<img src="Images/' + p.img + '" alt="" loading="lazy">'
                   : '<span class="cal-repli">' + echapper(p.nom) + '</span>').join('')
               + '</span>';
        } else {
          if (a.legendaire.length) {
            html += regionalise
              ? rangeeRegions(a.legendaire)
              : rangeesSprites(a.legendaire, empile.rLeg);
          }
          if (a.mega.length) {
            html += '<span class="cal-raids-megas">'
                  + rangeesSprites(a.mega, regionalise ? 1 : empile.rMega)
                  + '</span>';
          }
        }

        const dSeg = ajouterJours(f.debut, i);
        const fSeg = ajouterJours(f.debut, fin);
        const obscurs = parJour[i].obscur;
        const el = bloc(3, i + DECALAGE, jours,
          'cal-raids cal-sp-' + taille + ' cal-ec-' + ecart, html);
        el.addEventListener('click', () => {
          const jourTexte = d => JOURS_LONGS[(d.getDay() + 6) % 7] + ' ' + d.getDate();
          const titre = memeJour(dSeg, fSeg)
            ? 'Raids du ' + jourTexte(dSeg)
            : 'Raids du ' + jourTexte(dSeg) + ' au ' + jourTexte(fSeg);
          afficherDetail(titre, 'De 6h à 21h44', [
            a.legendaire.length
              ? 'Légendaires : ' + (regionalise
                  ? joindre(a.legendaire.map(p => nomHtml(p) + ' en ' + echapper(p.region)))
                  : listeNoms(a.legendaire))
              : null,
            a.mega.length  ? 'Méga-Raids : ' + listeNoms(a.mega) : null,
            obscurs.length ? 'Obscurs : ' + listeNoms(obscurs)   : null
          ]);
        });
        grille.appendChild(el);
      }
      i = fin + 1;
    }

    // Piste 4 : evenements quotidiens, horaire au-dessus du sprite
    tout.quotidiens.forEach(q => {
      const dDeb = versDate(q.debut);
      const dFin = q.fin ? versDate(q.fin) : dDeb;
      if (!chevauche(dDeb, dFin, f)) return;

      const l1 = ligneDe(dDeb, f);
      const l2 = ligneDe(dFin, f);
      const saisies = q.lignes || (q.heures ? [q.heures] : []);

      // Une ligne de 44px ne tient pas deux lignes de texte ET un sprite :
      // dans l'apercu compact on ne garde donc qu'une ligne, celle que
      // porte la cle "compact" si elle existe, sinon la PREMIERE saisie.
      // C'est la categorie et non l'horaire : sans les en-tetes de pistes,
      // c'est elle qui dit ce qu'on regarde, et l'horaire reste a un clic
      // dans le panneau de detail.
      const lignes = semaine
        ? (q.compact ? [q.compact] : saisies.slice(0, 1))
        : saisies;

      // Le repli textuel ne sert qu'a remplacer un sprite manquant, et il
      // porte souvent une information que le libelle n'a pas : "Heure ???"
      // dit que le Pokemon vedette n'est pas encore annonce. On ne l'ecarte
      // donc que s'il redit un libelle deja saisi — le cas du Go Fest, dont
      // "court" reprend mot pour mot sa premiere ligne. La comparaison se
      // fait sur les lignes SAISIES, pas sur les lignes affichees : en
      // compact il n'en reste qu'une, ce qui ferait resurgir le doublon.
      const aSprites = !!(q.sprites && q.sprites.length);
      const repliRedondant = saisies.indexOf(q.court) !== -1;
      const html = (lignes.length
                     ? '<span class="cal-libelle">' + lignes.map(echapper).join('<br>') + '</span>'
                     : '')
                 + ((aSprites || !repliRedondant) ? rangeeSprites(q.sprites, q.court) : '');
      const el = bloc(4, l1, l2 - l1 + 1, 'cal-bloc cal-cat-' + q.categorie, html);
      // "details" accueille les entrees qui ne rentrent pas dans le couple
      // horaire/bonus : une journee qui cumule deux annonces sans rapport,
      // typiquement. Chaque chaine devient un paragraphe du panneau.
      el.addEventListener('click', () => afficherDetail(
        q.long, q.heures,
        (q.details || []).map(echapper).concat(q.bonus ? ['Bonus : ' + echapper(q.bonus)] : []),
        q.page, q.forme
      ));
      grille.appendChild(el);
    });
  }

  fetch('evenements.json')
    .then(r => {
      if (!r.ok) throw new Error('reponse ' + r.status);
      return r.json();
    })
    .then(d => {
      donnees = d;
      if (!donnees.mois || !donnees.mois.length) throw new Error('aucun mois');
      tout = {
        evenements: aplatir('evenements'),
        raids:      aplatir('raids'),
        quotidiens: aplatir('quotidiens')
      };
      // La page s'ouvre sur le mois en cours s'il est present, sinon sur
      // le premier. L'apercu de l'accueil n'a pas de mois a choisir.
      if (!semaine) {
        const maintenant = new Date();
        const cleActuelle = maintenant.getFullYear() + '-' + String(maintenant.getMonth() + 1).padStart(2, '0');
        const trouve = donnees.mois.findIndex(x => x.cle === cleActuelle);
        indexMois = (trouve >= 0) ? trouve : 0;
      }
      rendre();
    })
    .catch(() => {
      // Sur la page, on le dit. Sur l'accueil, on efface la section : une
      // page d'accueil n'a pas a porter un message d'erreur pour un
      // apercu qui n'est pas son contenu principal.
      if (semaine) {
        const section = grille.closest('.home-section');
        if (section) section.style.display = 'none';
        return;
      }
      elMois.textContent = 'Calendrier indisponible';
      grille.innerHTML = '';
      elNotes.innerHTML = '<p>Les données du calendrier n\'ont pas pu être chargées. Réessayez plus tard.</p>';
    });

  if (btnPrec) btnPrec.addEventListener('click', () => { if (indexMois > 0) { indexMois--; rendre(); } });
  if (btnSuiv) btnSuiv.addEventListener('click', () => { if (donnees && indexMois < donnees.mois.length - 1) { indexMois++; rendre(); } });
})();

// 20. BASE POKÉMON (types, météo, PC du 100 %)
// Une carte porte data-pk="cle" et le script va chercher le reste dans
// pokemon-data.json. La clé est une FORME, pas une espèce : contrairement aux
// classes pk- de pokemon.css, Wimessir ♀ et Wimessir ♂ ont deux entrées, et une
// Méga a la sienne. Deux formes de la même espèce n'ont ni les mêmes PC ni
// forcément les mêmes types.
//
// RÈGLE D'OR : le script ne remplit que ce qui est VIDE. Un conteneur de types,
// un bloc météo ou un PC déjà écrit en dur dans la page est laissé intact. Les
// pages existantes continuent donc de fonctionner sans être touchées, et on
// bascule une carte à la fois en vidant l'élément concerné. Un Pokémon absent
// du JSON ne casse rien non plus : sa carte reste telle quelle.
//
// PC : n15 = tâche d'étude, n20 = raid, œuf ET Dynamax, n25 = boost météo. Ces
// trois-là sont capturés au niveau 20, donc une seule valeur pour les trois : ni
// champ « œuf » ni champ « dynamax ». Les cartes Dynamax n'ont pas de bloc météo,
// le script n'y touche donc pas.
// L'élément qui reçoit la valeur porte data-pc="n15|n20|n25" :
//   <span class="boost-value" data-pc="n20"></span>
//   <span class="research-cp" data-pc="n15"></span>
//
// La météo n'est jamais stockée : elle se déduit des types, table ci-dessous.
// Un double type peut donc donner deux météos (ex. Eau/Vol → Pluvieux + Vent).
//
// ATTENTION : la météo ne concerne QUE les raids. Un œuf, un Dynamax et une
// tâche d'étude ne sont jamais boostés — leur PC ne bouge pas avec le temps
// qu'il fait. Donc pas de .weather-container et pas de data-pc="n25" ailleurs
// que sur une carte de raid, même si le Pokémon a bien un n25 renseigné.
//
// remplirBasePokemon(racine) : fonction nommée depuis le 09/11, pour que la
// §24 puisse remplir les cartes qu'elle ajoute après le chargement. Sans
// argument, elle traite toute la page ; le JSON n'est téléchargé qu'une fois.

let promesseBasePokemon = null;

function remplirBasePokemon(racine) {
  racine = racine || document;
  if (!racine.querySelector('[data-pk]')) return;

  // Les 18 types et la météo qui les boost. Ensoleillé couvre aussi la
  // variante de nuit (« Clair » en jeu) : le site n'affiche que « Ensoleillé ».
  const METEO_PAR_TYPE = {
    'Plante': 'Ensoleillé', 'Sol': 'Ensoleillé', 'Feu': 'Ensoleillé',
    'Eau': 'Pluvieux', 'Électrik': 'Pluvieux', 'Insecte': 'Pluvieux',
    'Normal': 'Q. Nuages', 'Roche': 'Q. Nuages',
    'Fée': 'Couvert', 'Combat': 'Couvert', 'Poison': 'Couvert',
    'Dragon': 'Vent', 'Vol': 'Vent', 'Psy': 'Vent',
    'Glace': 'Neige', 'Acier': 'Neige',
    'Ténèbres': 'Brouillard', 'Spectre': 'Brouillard'
  };

  // Le libellé est « Q. Nuages » partout, texte affiché comme attribut alt :
  // « Quelques Nuages » ne tient pas sur mobile. Seul le fichier garde la
  // forme longue. Règle tranchée par Cam le 16/09.
  const METEO = {
    'Ensoleillé': { img: 'Ensoleille.webp',      alt: 'Ensoleillé' },
    'Pluvieux':   { img: 'Pluvieux.webp',        alt: 'Pluvieux' },
    'Q. Nuages':  { img: 'Quelques_Nuages.webp', alt: 'Q. Nuages' },
    'Couvert':    { img: 'Couvert.webp',         alt: 'Couvert' },
    'Vent':       { img: 'Vent.webp',            alt: 'Vent' },
    'Neige':      { img: 'Neige.webp',           alt: 'Neige' },
    'Brouillard': { img: 'Brouillard.webp',      alt: 'Brouillard' }
  };

  // Les images de types sont sans accent : Électrik → Electrik.webp.
  function imageType(type) {
    return type.normalize('NFD').replace(/[\u0300-\u036f]/g, '') + '.webp';
  }

  // Séparateur de milliers : une espace INSÉCABLE. Une espace ordinaire
  // autorise le navigateur à couper la ligne au milieu du nombre, et « 1 509 »
  // se lit alors comme deux nombres sur une carte étroite. Tranché le 16/09 :
  // insécable partout sur le site, ici comme dans les PC écrits en dur.
  function formatePC(nombre) {
    return String(nombre).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0');
  }

  function estVide(el) {
    return el && el.innerHTML.trim() === '';
  }

  function blocType(type) {
    return '<div class="type-block"><span class="type-text">' + type + '</span>'
         + '<img src="Images/' + imageType(type) + '" alt="' + type + '" class="type-icon"></div>';
  }

  function blocMeteo(nom) {
    const m = METEO[nom];
    return '<div class="weather-block"><span class="weather-text">' + nom + '</span>'
         + '<img src="Images/' + m.img + '" alt="' + m.alt + '" class="weather-icon"></div>';
  }

  if (!promesseBasePokemon) {
    promesseBasePokemon = fetch('pokemon-data.json').then(r => {
      if (!r.ok) throw new Error('pokemon-data.json introuvable (HTTP ' + r.status + ')');
      return r.json();
    });
  }

  promesseBasePokemon
    .then(donnees => {
      const base = donnees.pokemon || {};
      const manquants = [];
      const sansTypes = [];
      const sansPC = [];

      racine.querySelectorAll('[data-pk]').forEach(carte => {
        const cle = carte.dataset.pk;
        const fiche = base[cle];
        if (!fiche) { manquants.push(cle); return; }

        // Un Pokémon peut entrer dans la base sans ses types : une page qui ne
        // les affiche pas (les tâches d'étude) n'en donne aucun à relever. La
        // clé existe donc, mais l'entrée est incomplète — le signaler ici,
        // sinon le trou ne se voit que le jour où le Pokémon passe en raid.
        if (!Array.isArray(fiche.types) || !fiche.types.length) sansTypes.push(cle);

        // Types. .rocket-types : cartes de la page Team Go Rocket, plus
        // petites, qui ont leur propre conteneur dans rocket.css.
        const contType = carte.querySelector('.pokemon-types-container, .rocket-types');
        if (estVide(contType) && Array.isArray(fiche.types)) {
          contType.innerHTML = fiche.types.map(blocType).join('');
        }

        // Météo, déduite des types. Deux types de la même météo ne la
        // donnent qu'une fois (ex. Glace/Acier → Neige, pas Neige + Neige).
        const contMeteo = carte.querySelector('.weather-container');
        if (estVide(contMeteo) && Array.isArray(fiche.types)) {
          const meteos = [];
          fiche.types.forEach(t => {
            const m = METEO_PAR_TYPE[t];
            if (m && !meteos.includes(m)) meteos.push(m);
          });
          contMeteo.innerHTML = meteos.map(blocMeteo).join('');
        }

        // PC du 100 %
        carte.querySelectorAll('[data-pc]').forEach(el => {
          if (!estVide(el)) return;
          const valeur = (fiche.pc || {})[el.dataset.pc];
          if (typeof valeur === 'number') el.textContent = formatePC(valeur);
          else sansPC.push(cle + ' (' + el.dataset.pc + ')');
        });
      });

      // Liste des Pokémon à renseigner : c'est le pense-bête de remplissage,
      // pas une erreur. La page reste parfaitement utilisable sans eux.
      if (manquants.length) {
        console.info('pokemon-data.json — clés absentes :', [...new Set(manquants)].join(', '));
      }
      if (sansTypes.length) {
        console.info('pokemon-data.json — types à renseigner :', [...new Set(sansTypes)].join(', '));
      }
      if (sansPC.length) {
        console.info('pokemon-data.json — PC à relever :', [...new Set(sansPC)].join(', '));
      }
    })
    .catch(error => console.error('Erreur lors du chargement de pokemon-data.json :', error));
}
remplirBasePokemon();


// 21. ONGLETS D'ÉDITIONS (évènement récurrent sur une seule page, et
// Sbires / Chefs de TeamRocket.html)
// PluieMeteno.html : un onglet par édition, un panneau .edition-panel par
// onglet, relié par aria-controls. Chaque panneau porte data-debut et
// data-fin, au même format obligatoire que §18 ("AAAA-MM-JJTHH:MM", partie
// horaire comprise). Au chargement, on ouvre l'édition en cours, sinon la
// prochaine ; une fois la dernière passée, la dernière reste ouverte.
// Une adresse en #onglet-<id du panneau> (Halloween2026.html#onglet-partie-2,
// depuis la carte d'accueil) ouvre ce panneau-là, quelle que soit la date. Le
// préfixe « onglet- » est voulu : aucun élément ne porte cet id, donc le
// navigateur ne fait pas défiler la page jusqu'au panneau (titre et onglets
// restent visibles).
// Sans JS, le HTML laisse le premier panneau visible.
(function () {
  const liste = document.querySelector('.onglets-editions');
  if (!liste) return;
  const onglets = [...liste.querySelectorAll('[role="tab"]')];
  if (!onglets.length) return;

  function ouvrir(onglet) {
    onglets.forEach(o => {
      const actif = (o === onglet);
      o.setAttribute('aria-selected', actif ? 'true' : 'false');
      const panneau = document.getElementById(o.getAttribute('aria-controls'));
      if (panneau) panneau.hidden = !actif;
    });
    // Contenus hors des panneaux qui dépendent de l'onglet ouvert (id du
    // panneau, plusieurs séparés par des espaces) :
    //  - data-edition : visible seulement avec son ou ses onglets ;
    //  - data-edition-defaut : visible quand l'onglet n'a pas de data-edition ;
    //  - data-edition-sauf : masqué avec son ou ses onglets.
    const id = onglet.getAttribute('aria-controls');
    const liste = v => (v || '').split(/\s+/);
    let propre = false;
    document.querySelectorAll('[data-edition]').forEach(el => {
      const ici = liste(el.dataset.edition).includes(id);
      el.hidden = !ici;
      if (ici) propre = true;
    });
    document.querySelectorAll('[data-edition-defaut]').forEach(el => { el.hidden = propre; });
    document.querySelectorAll('[data-edition-sauf]').forEach(el => {
      el.hidden = liste(el.dataset.editionSauf).includes(id);
    });
  }

  onglets.forEach(o => o.addEventListener('click', () => ouvrir(o)));

  const demande = location.hash.startsWith('#onglet-')
    ? onglets.find(o => o.getAttribute('aria-controls') === location.hash.slice(8))
    : null;
  if (demande) {
    ouvrir(demande);
    return;
  }

  // Panneaux sans dates (TeamRocket.html, Sbires / Chefs) : on garde
  // l'onglet marqué aria-selected="true" dans le HTML.
  const dates = onglets.some(o => {
    const panneau = document.getElementById(o.getAttribute('aria-controls'));
    return panneau && panneau.dataset.fin;
  });
  if (!dates) {
    ouvrir(onglets.find(o => o.getAttribute('aria-selected') === 'true') || onglets[0]);
    return;
  }

  const maintenant = Date.now();
  const aOuvrir = onglets.find(o => {
    const panneau = document.getElementById(o.getAttribute('aria-controls'));
    if (!panneau) return false;
    const fin = new Date(panneau.dataset.fin).getTime();
    return !isNaN(fin) && fin >= maintenant;
  }) || onglets[onglets.length - 1];
  ouvrir(aOuvrir);
})();


// 22. STATUT DE LA ROTATION DE RAIDS (raids.html, raids_obscurs.html)
// La ligne .raids-date porte data-debut et data-fin, au même format
// obligatoire que §18 ("AAAA-MM-JJTHH:MM", partie horaire comprise). Même
// logique que les badges de l'accueil : rien avant le début, « À jour »
// pendant, « Raids terminés. La mise à jour arrive très vite ! » après :
// une rotation périmée se signale d'elle-même quand la mise à jour n'a pas
// encore été faite.
// Le badge va sur sa propre ligne, sous les dates. Une date illisible ne
// produit aucun badge. Relecture toutes les minutes, comme §18.
// Interruption facultative au milieu d'une rotation : data-pause-debut,
// data-pause-fin (même format) et data-pause-texte. Pendant cette fenêtre,
// le badge « À jour » cède la place au texte de la pause (badge orange).
// Une pause aux dates illisibles est ignorée, la rotation reste « À jour ».
function majStatutRaids() {
  const maintenant = Date.now();

  document.querySelectorAll('.raids-date[data-debut][data-fin]').forEach(ligne => {
    const debut = new Date(ligne.dataset.debut).getTime();
    const fin   = new Date(ligne.dataset.fin).getTime();

    ligne.querySelectorAll('.raids-statut').forEach(b => b.remove());
    if (isNaN(debut) || isNaN(fin) || debut > fin) return;

    let classe = null;
    if (maintenant >= debut && maintenant <= fin) classe = 'en-cours';
    else if (maintenant > fin)                    classe = 'termine';
    if (!classe) return;

    const pauseDebut = new Date(ligne.dataset.pauseDebut).getTime();
    const pauseFin   = new Date(ligne.dataset.pauseFin).getTime();
    if (classe === 'en-cours' && ligne.dataset.pauseTexte
        && maintenant >= pauseDebut && maintenant <= pauseFin) classe = 'pause';

    const textes = {
      'en-cours': 'À jour',
      'pause':    ligne.dataset.pauseTexte,
      'termine':  'Raids terminés. La mise à jour arrive très vite !'
    };
    const badge = document.createElement('span');
    badge.className = 'raids-statut raids-statut-' + classe;
    badge.textContent = textes[classe];
    ligne.append(badge);
  });
}

if (document.querySelector('.raids-date[data-debut]')) {
  majStatutRaids();
  setInterval(majStatutRaids, 60000);
}


// 23. NIVEAU DE DÉTAIL (TeamRocket.html)
// Trois pastilles .rocket-details, une par onglet : « Version simplifiée »,
// « Uniquement les types » (défaut), « Détails complets ». Le choix se pose
// sur body[data-rocket-detail], lu par rocket.css, et vaut pour les deux
// onglets (leurs pastilles restent synchronisées). Il est retenu dans le
// navigateur du visiteur ; sans stockage disponible, retour au défaut.
(function () {
  const groupes = document.querySelectorAll('.rocket-details');
  if (!groupes.length) return;
  const CLE = 'goeon-rocket-detail';
  const NIVEAUX = ['simple', 'types', 'complet'];

  function appliquer(niveau) {
    document.body.dataset.rocketDetail = niveau;
    groupes.forEach(g => g.querySelectorAll('button[data-detail]').forEach(b => {
      b.setAttribute('aria-pressed', b.dataset.detail === niveau ? 'true' : 'false');
    }));
  }

  let depart = 'types';
  try {
    const memo = localStorage.getItem(CLE);
    if (NIVEAUX.includes(memo)) depart = memo;
  } catch (e) { /* stockage indisponible : défaut */ }
  appliquer(depart);

  groupes.forEach(g => g.addEventListener('click', e => {
    const b = e.target.closest('button[data-detail]');
    if (!b || !NIVEAUX.includes(b.dataset.detail)) return;
    appliquer(b.dataset.detail);
    try { localStorage.setItem(CLE, b.dataset.detail); } catch (e) { /* rien */ }
  }));
})();


// 24. SECTIONS DES ÉVÈNEMENTS EN COURS (TachesEtude.html, oeufs.html)
// En haut de la page Tâches d'Étude, les tâches des évènements en cours ; en
// haut de la page Œufs, leurs Œufs. Tout est recopié depuis la page de
// l'évènement : elle reste la SEULE source, rien n'est écrit deux fois
// (décision de Cam, 09/11 pour les tâches, 07/12 pour les Œufs).
//  - evenements.json dit ce qui est en cours : un évènement long entre ses
//    debut / fin, un quotidien (Community Day, Go Fest…) du début de son
//    premier jour à la fin du dernier. Seules les entrées avec "page" comptent ;
//    une même page n'est prise qu'une fois (Heure de Raid + évènement long).
//  - Dans la page, on prend la section dont le h2 a un id finissant par
//    « taches » (taches, p1-taches…) ou par « oeufs », jusqu'au h2 suivant.
//    Page à onglets (§21) : la section du panneau dont les dates couvrent
//    maintenant.
//  - Le research-helper est sauté (la page d'arrivée a le sien), et un
//    évènement sans aucune carte (« Détails à venir ») n'est pas montré.
//  - Plusieurs évènements à la fois : un titre chacun, dans l'ordre du JSON.
//  - Œufs : les cartes de la page d'évènement n'ont que le nom (pas de détail
//    sur les pages d'évènement) ; le PC du 100 % (n20) leur est ajouté ici.
//    Un sous-titre portant data-km="2" REMPLACE les Œufs 2 km de la saison :
//    la section #km2 de oeufs.html et son lien de section-nav sont masqués
//    (choix de Cam du 07/12).
// Les cartes ajoutées repassent ensuite par la §20 (PC), la §6 (shiny) et la
// §17 (séparateurs de rangée).
(function () {
  const RECOPIES = [
    {
      bloc: 'taches-evenements',
      fin: 'taches',
      carte: '.research-card',
      titre: nom => nom
    },
    {
      bloc: 'oeufs-evenements',
      fin: 'oeufs',
      carte: '.pokemon-card',
      titre: nom => "Œufs de l'évènement " + nom,
      preparer: preparerOeufs
    }
  ];
  const recopie = RECOPIES.find(r => document.getElementById(r.bloc));
  if (!recopie) return;
  const bloc = document.getElementById(recopie.bloc);

  const maintenant = Date.now();
  const heure = d => d.getHours() + 'h' + (d.getMinutes() ? String(d.getMinutes()).padStart(2, '0') : '');
  const jour = d => d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });

  function enCours(debut, fin) {
    const d = new Date(debut).getTime(), f = new Date(fin).getTime();
    return !isNaN(d) && !isNaN(f) && d <= maintenant && maintenant <= f;
  }

  // Section voulue d'une page d'évènement, déjà analysée.
  function sectionEvenement(doc) {
    const selTitre = 'h2[id$="' + recopie.fin + '"]';
    let portee = doc;
    const panneaux = [...doc.querySelectorAll('[data-debut][data-fin]')]
      .filter(p => p.querySelector(selTitre));
    if (panneaux.length) {
      portee = panneaux.find(p => enCours(p.dataset.debut, p.dataset.fin));
      if (!portee) return null;
    }
    const titre = portee.querySelector(selTitre);
    if (!titre) return null;
    const morceaux = [];
    for (let el = titre.nextElementSibling; el && !el.matches('h2.category-title'); el = el.nextElementSibling) {
      if (!el.matches('.research-helper')) morceaux.push(el);
    }
    return morceaux.some(el => el.matches(recopie.carte) || el.querySelector(recopie.carte)) ? morceaux : null;
  }

  // Œufs : ajoute le PC du 100 % aux cartes, et masque les Œufs de saison
  // que l'évènement remplace (data-km sur le sous-titre).
  function preparerOeufs(racine) {
    racine.querySelectorAll('.pokemon-card[data-pk] .card-content').forEach(c => {
      if (c.querySelector('.pokemon-stats')) return;
      c.insertAdjacentHTML('beforeend',
        '<hr class="separator"><div class="pokemon-stats"><p>PC du 100% : <span class="boost-value" data-pc="n20"></span></p></div>');
    });
    racine.querySelectorAll('[data-km]').forEach(st => {
      const km = st.dataset.km;
      const titre = document.getElementById('km' + km);
      if (!titre) return;
      titre.style.display = 'none';
      for (let el = titre.nextElementSibling; el && !el.matches('h2.category-title'); el = el.nextElementSibling) {
        if (!bloc.contains(el)) el.style.display = 'none';
      }
      const lien = document.querySelector('.section-nav a[href="#km' + km + '"]');
      if (lien) lien.style.display = 'none';
    });
  }

  fetch('evenements.json')
    .then(r => {
      if (!r.ok) throw new Error('evenements.json introuvable (HTTP ' + r.status + ')');
      return r.json();
    })
    .then(donnees => {
      const actifs = [];
      const pages = new Set();
      function retenir(page, fin) {
        if (pages.has(page)) return;
        pages.add(page);
        actifs.push({ page, fin: new Date(fin) });
      }
      (donnees.mois || []).forEach(mois => {
        (mois.evenements || []).forEach(e => {
          if (e.page && enCours(e.debut, e.fin)) retenir(e.page, e.fin);
        });
        (mois.quotidiens || []).forEach(q => {
          const fin = (q.fin || q.debut) + 'T23:59';
          if (q.page && enCours(q.debut + 'T00:00', fin)) retenir(q.page, fin);
        });
      });
      if (!actifs.length) return;

      return Promise.all(actifs.map(a =>
        fetch(a.page)
          .then(r => (r.ok ? r.text() : null))
          .then(html => {
            if (!html) return null;
            const doc = new DOMParser().parseFromString(html, 'text/html');
            const morceaux = sectionEvenement(doc);
            if (!morceaux) return null;
            const h1 = doc.querySelector('h1');
            return { ...a, nom: h1 ? h1.textContent.trim() : a.page, morceaux };
          })
          .catch(() => null)
      )).then(sections => {
        sections.filter(Boolean).forEach(sec => {
          const h2 = document.createElement('h2');
          h2.className = 'category-title tier-1';
          h2.textContent = recopie.titre(sec.nom);
          const lien = document.createElement('p');
          lien.className = 'category-link';
          const quand = sec.fin.toDateString() === new Date().toDateString()
            ? "Jusqu'à " + heure(sec.fin) + " aujourd'hui"
            : "Jusqu'au " + jour(sec.fin) + ' à ' + heure(sec.fin);
          lien.innerHTML = quand + '&nbsp;-&nbsp;<a href="' + sec.page + '">voir l\'évènement</a>';
          bloc.append(h2, lien);
          sec.morceaux.forEach(el => bloc.appendChild(document.importNode(el, true)));
        });
        if (!bloc.children.length) return;
        if (recopie.preparer) recopie.preparer(bloc);
        bloc.hidden = false;
        remplirBasePokemon(bloc);
        initShinyToggle();
        insererSeparateurRangee();
      });
    })
    .catch(error => console.error('Sections des évènements en cours :', error));
})();

// 25. NOTIFICATIONS PUSH (Notifications.html)
// ------------------------------------------
// L'abonnement est propre à chaque appareil. Les réglages sont gardés dans
// le navigateur (localStorage) ET envoyés au Worker (worker.js), qui fait les
// envois. À chaque visite de la page, un appareil abonné renvoie son
// abonnement : le serveur reste à jour si le navigateur l'a renouvelé.
// En local (Live Server), /api/ n'existe pas : seul goeon.fr répond.
(function () {
  const page = document.getElementById('notif-page');
  if (!page) return;

  const CLE_LOCALE = 'goeon-notifications';
  const DEFAUT = { matin: true, avant: true, fin: false, veille: true, jours: 'tous', maj: true };

  const $ = id => document.getElementById(id);
  const message = $('notif-message'), btnActiver = $('notif-activer'), btnTest = $('notif-test'), btnDesactiver = $('notif-desactiver');
  const cases = [...page.querySelectorAll('[data-reglage]')];
  const boutonsJours = [...page.querySelectorAll('[data-jours]')];
  const enregistre = $('notif-enregistre');

  const supporte = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const installee = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

  function lireReglages() {
    try { return { ...DEFAUT, ...JSON.parse(localStorage.getItem(CLE_LOCALE) || '{}') }; }
    catch (e) { return { ...DEFAUT }; }
  }
  function garderReglages(r) {
    try { localStorage.setItem(CLE_LOCALE, JSON.stringify(r)); } catch (e) { /* navigation privée */ }
  }
  let reglages = lireReglages();

  function afficherReglages() {
    cases.forEach(c => { c.checked = reglages[c.dataset.reglage] === true; });
    boutonsJours.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.jours === reglages.jours)));
  }

  function bloquerReglages(oui) {
    cases.forEach(c => { c.disabled = oui; });
    boutonsJours.forEach(b => { b.disabled = oui; });
  }

  function etat(texte, boutons) {
    message.textContent = texte;
    btnActiver.hidden = !boutons.includes('activer');
    btnTest.hidden = !boutons.includes('test');
    btnDesactiver.hidden = !boutons.includes('desactiver');
  }

  function cleVersOctets(b64) {
    const s = b64.replace(/-/g, '+').replace(/_/g, '/');
    const bin = atob(s + '==='.slice((s.length + 3) % 4));
    return Uint8Array.from(bin, c => c.charCodeAt(0));
  }

  function appel(route, corps) {
    return fetch('/api/' + route, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(corps)
    }).then(r => r.json().catch(() => ({})).then(j => ({ ok: r.ok, statut: r.status, ...j })));
  }

  const abonnementActuel = () => navigator.serviceWorker.ready.then(reg => reg.pushManager.getSubscription());

  function envoyerAbonnement(abonnement) {
    return appel('abonnement', { abonnement: abonnement.toJSON(), reglages });
  }

  function etatAbonne() {
    etat('Les notifications sont activées sur cet appareil.', ['test', 'desactiver']);
  }

  function etatNonAbonne() {
    if (Notification.permission === 'denied') {
      etat('Les notifications sont bloquées pour GoEon. Autorisez-les dans les réglages de votre navigateur, puis rechargez la page.', []);
    } else {
      etat('Les notifications ne sont pas activées sur cet appareil.', ['activer']);
    }
  }

  // Enregistrement des réglages : immédiat en local, groupé côté serveur
  let minuterie = null;
  function reglagesChanges() {
    garderReglages(reglages);
    afficherReglages();
    if (!supporte) return;
    clearTimeout(minuterie);
    minuterie = setTimeout(() => {
      abonnementActuel().then(ab => {
        if (!ab) { enregistre.textContent = 'Réglages enregistrés. Activez les notifications pour les recevoir.'; return; }
        return envoyerAbonnement(ab).then(r => {
          enregistre.textContent = r.ok ? 'Réglages enregistrés ✓' : 'Les réglages n\'ont pas pu être envoyés. Réessayez dans un instant.';
        });
      }).catch(() => { enregistre.textContent = 'Le serveur des notifications ne répond pas.'; });
    }, 600);
  }

  cases.forEach(c => c.addEventListener('change', () => {
    reglages[c.dataset.reglage] = c.checked;
    reglagesChanges();
  }));
  boutonsJours.forEach(b => b.addEventListener('click', () => {
    if (reglages.jours === b.dataset.jours) return;
    reglages.jours = b.dataset.jours;
    reglagesChanges();
  }));

  afficherReglages();

  // Appareil incompatible : sur iPhone, il faut l'application installée
  if (!supporte) {
    bloquerReglages(true);
    if (ios && !installee) {
      etat('Sur iPhone et iPad, installez d\'abord GoEon sur votre écran d\'accueil (Partager, puis « Sur l\'écran d\'accueil »), puis ouvrez-le depuis son icône pour activer les notifications.', []);
    } else {
      etat('Votre navigateur ne permet pas de recevoir des notifications.', []);
    }
    return;
  }

  btnActiver.addEventListener('click', () => {
    btnActiver.disabled = true;
    Notification.requestPermission()
      .then(permission => {
        if (permission !== 'granted') { etatNonAbonne(); return; }
        return fetch('/api/cle')
          .then(r => r.json())
          .then(({ cle }) => {
            if (!cle) throw new Error('clé publique absente');
            return navigator.serviceWorker.ready
              .then(reg => reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: cleVersOctets(cle) }));
          })
          .then(ab => envoyerAbonnement(ab).then(r => {
            if (!r.ok) throw new Error(r.erreur || 'HTTP ' + r.statut);
            garderReglages(reglages);
            etatAbonne();
            enregistre.textContent = 'C\'est fait ! Vous pouvez envoyer une notification test.';
          }));
      })
      .catch(err => {
        console.error('Notifications :', err);
        etat('L\'activation n\'a pas fonctionné. Réessayez dans un instant.', ['activer']);
      })
      .finally(() => { btnActiver.disabled = false; });
  });

  btnTest.addEventListener('click', () => {
    btnTest.disabled = true;
    abonnementActuel()
      .then(ab => ab ? appel('test', { endpoint: ab.endpoint }) : Promise.reject(new Error('pas abonné')))
      .then(r => {
        enregistre.textContent = r.ok ? 'Notification envoyée, elle arrive dans quelques secondes.'
          : r.statut === 429 ? 'Patientez une minute entre deux tests.'
          : 'L\'envoi n\'a pas fonctionné.';
      })
      .catch(() => { enregistre.textContent = 'L\'envoi n\'a pas fonctionné.'; })
      .finally(() => { setTimeout(() => { btnTest.disabled = false; }, 3000); });
  });

  btnDesactiver.addEventListener('click', () => {
    btnDesactiver.disabled = true;
    abonnementActuel()
      .then(ab => {
        if (!ab) return;
        return appel('desabonnement', { endpoint: ab.endpoint }).catch(() => null).then(() => ab.unsubscribe());
      })
      .then(() => { etatNonAbonne(); enregistre.textContent = 'Notifications désactivées sur cet appareil.'; })
      .catch(err => console.error('Notifications :', err))
      .finally(() => { btnDesactiver.disabled = false; });
  });

  // État de départ, et mise à jour silencieuse d'un appareil déjà abonné
  abonnementActuel()
    .then(ab => {
      if (!ab) { etatNonAbonne(); return; }
      etatAbonne();
      envoyerAbonnement(ab).catch(() => null);
    })
    .catch(() => etatNonAbonne());
})();


// 26. RECHERCHE DANS LA PAGE (TachesEtude.html, dynamax.html)
// ------------------------------------------
// Idée de Johann : taper un nom de Pokémon (ou son début) mène à sa carte,
// comme Ctrl+F. On cherche aussi dans les tâches.
//  - Pokémon : le nom ou l'un de ses mots COMMENCE par la saisie
//    (« ram » trouve Ramoloss, « galar » trouve Ramoloss de Galar).
//  - Tâches : la saisie peut être n'importe où (« lancer », « raid »).
//  - Sans accent ni majuscule : « eto » trouve Étourmi.
//  - 2 caractères minimum. Entrée (ou ▼) : résultat suivant,
//    Maj+Entrée (ou ▲) : précédent, Échap : on efface.
//  - Dès 3 caractères, les noms complets des Pokémon trouvés sont proposés
//    sous le champ (idée de Cam du 11/12) ; un clic y mène directement.
//  - Les éléments masqués sont sautés ; la recherche se refait à chaque
//    frappe, donc les tâches d'évènement ajoutées par la §24 sont prises.
//  - Les noms se lisent avec innerText : « Caninos<br>de Hisui » donne
//    « Caninos de Hisui » (textContent collerait les deux mots).
//  - Dynamax : le sous-titre compte dans le nom (« Salarsen Forme Aiguë »),
//    pas l'appel de note. Les évolutions listées dans data-evolutions mènent
//    à la carte à combattre : « Dracaufeu → Salamèche » dans les suggestions.
(function () {
  const zone = document.querySelector('.recherche');
  if (!zone) return;
  const champ = zone.querySelector('.recherche-champ');
  const compteur = zone.querySelector('.recherche-compteur');
  const boutons = [...zone.querySelectorAll('.recherche-btn')];
  const liste = document.createElement('ul');
  liste.className = 'recherche-suggestions';
  liste.hidden = true;
  zone.appendChild(liste);

  const lire = el => (el.innerText || el.textContent).replace(/\s+/g, ' ').trim();
  const normaliser = t => t.normalize('NFD').replace(/[̀-ͯ­]/g, '')
    .toLowerCase().replace(/\s+/g, ' ').trim();
  const commencePar = (texte, q) => texte.startsWith(q) || texte.includes(' ' + q);

  let resultats = [];
  let actuel = -1;

  function effacerMarques() {
    resultats.forEach(el => el.classList.remove('recherche-trouve', 'recherche-actuel'));
  }

  // versCarte : évolution → nom du Pokémon à combattre (Dynamax)
  function proposer(q, noms, versCarte) {
    liste.innerHTML = '';
    const uniques = [...new Set(noms)];
    if (q.length < 3 || !uniques.length ||
        (uniques.length === 1 && normaliser(uniques[0]) === q && !versCarte.has(uniques[0]))) {
      liste.hidden = true;
      return;
    }
    uniques.slice(0, 8).forEach(nom => {
      const li = document.createElement('li');
      li.textContent = versCarte.has(nom) ? nom + ' → ' + versCarte.get(nom) : nom;
      // mousedown plutôt que click : passe avant la perte de focus du champ
      li.addEventListener('mousedown', e => {
        e.preventDefault();
        champ.value = nom;
        chercher();
        liste.hidden = true;
        champ.blur();
      });
      liste.appendChild(li);
    });
    liste.hidden = false;
  }

  function chercher() {
    effacerMarques();
    resultats = [];
    actuel = -1;
    const q = normaliser(champ.value);
    const noms = [];
    const versCarte = new Map();
    if (q.length < 2) {
      compteur.textContent = '';
      boutons.forEach(b => { b.hidden = true; });
      liste.hidden = true;
      return;
    }
    document.querySelectorAll('.research-task, .research-reward-name').forEach(el => {
      if (!el.offsetParent) return;
      const brut = lire(el);
      const texte = normaliser(brut);
      if (el.classList.contains('research-task')) {
        if (texte.includes(q)) resultats.push(el);
      } else if (commencePar(texte, q)) {
        const carte = el.closest('.research-reward-item') || el;
        if (!resultats.includes(carte)) resultats.push(carte);
        if (carte.querySelector('.research-image-container .pokemon-img')) noms.push(brut);
      }
    });
    // Cartes Dynamax
    document.querySelectorAll('.pokemon-card').forEach(carte => {
      if (!carte.offsetParent) return;
      const titre = carte.querySelector('.pokemon-name').cloneNode(true);
      titre.querySelectorAll('.footnote-ref').forEach(n => n.remove());
      titre.querySelectorAll('br').forEach(n => n.replaceWith(' '));
      const sousTitre = carte.querySelector('.pokemon-subtitle');
      const nom = lire(titre);
      const complet = (nom + ' ' + (sousTitre ? lire(sousTitre) : '')).trim();
      const evolutions = (carte.dataset.evolutions || '').split(',').map(e => e.trim())
        .filter(e => e && commencePar(normaliser(e), q));
      const direct = commencePar(normaliser(complet), q);
      if (!direct && !evolutions.length) return;
      resultats.push(carte);
      if (direct) noms.push(complet);
      evolutions.forEach(e => { noms.push(e); versCarte.set(e, nom); });
    });
    resultats.forEach(el => el.classList.add('recherche-trouve'));
    boutons.forEach(b => { b.hidden = resultats.length < 2; });
    proposer(q, noms, versCarte);
    if (!resultats.length) { compteur.textContent = 'Aucun résultat'; return; }
    aller(0);
  }

  function aller(i) {
    if (!resultats.length) return;
    if (actuel >= 0) resultats[actuel].classList.remove('recherche-actuel');
    actuel = (i + resultats.length) % resultats.length;
    const el = resultats[actuel];
    el.classList.add('recherche-actuel');
    compteur.textContent = (actuel + 1) + '/' + resultats.length;
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  champ.addEventListener('input', chercher);
  champ.addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); liste.hidden = true; aller(actuel + (e.shiftKey ? -1 : 1)); }
    if (e.key === 'Escape') { champ.value = ''; chercher(); }
  });
  champ.addEventListener('blur', () => { liste.hidden = true; });
  boutons.forEach(b => b.addEventListener('click', () => aller(actuel + Number(b.dataset.sens))));
})();

// 27. MÉGA / OBSCURS / HORS-TYPES (pages Top)
// Les cartes sont écrites dans l'ordre complet du classement, tout affiché.
// data-mega, data-obscur, data-hors-type disent à quel bouton elles
// répondent ; une carte n'est visible que si tous ses boutons sont actifs.
// Les rangs se recalculent, le classement des Méga restant à part.
// data-copie-de="x" : Obscur aux mêmes Attaques que sa forme normale. La
// carte est copiée depuis data-pokemon="x", rien n'est écrit deux fois.
(function () {
  const filtres = document.querySelector('.top-filtres');
  if (!filtres) return;
  const cartes = [...document.querySelectorAll('.pokemon-grid .grid-item')];
  const boutons = [...filtres.querySelectorAll('button[data-filtre]')];
  const ligneAjouts = document.querySelector('.top-ajouts');

  cartes.filter(c => c.dataset.copieDe).forEach(c => {
    const modele = document.querySelector('.grid-item[data-pokemon="' + c.dataset.copieDe + '"]');
    if (!modele) { console.warn('Top : carte normale introuvable pour', c.dataset.copieDe); return; }
    c.innerHTML = modele.innerHTML;
    // Les ids de la copie prennent un suffixe, pour que ses boutons ouvrent
    // la copie et non la carte d'origine.
    const ids = new Set([...c.querySelectorAll('[id]')].map(el => el.id));
    c.querySelectorAll('[id]').forEach(el => { el.id += '-ob'; });
    c.querySelectorAll('[onclick]').forEach(el => {
      el.setAttribute('onclick', el.getAttribute('onclick')
        .replace(/[\w-]+/g, mot => ids.has(mot) ? mot + '-ob' : mot));
    });
    c.querySelector('.card-image').insertAdjacentHTML('afterbegin',
      '<div class="card-badges"><img src="Images/Obscur.png" alt="Obscur" title="Obscur"></div>');
  });

  // La 2e Attaque d'un Obscur coute 20 % de plus. Le HTML garde toujours le
  // cout normal, même sur une carte écrite en entier pour un Obscur.
  cartes.filter(c => c.hasAttribute('data-obscur')).forEach(c => {
    c.querySelectorAll('.attack-cost-value').forEach(v => {
      v.innerHTML = v.innerHTML.replace(/\d+(?: \d{3})*/g, n =>
        String(Math.round(n.replace(/ /g, '') * 1.2)).replace(/\B(?=(\d{3})+$)/g, ' '));
    });
  });

  function appliquer() {
    const actifs = {};
    boutons.forEach(b => { actifs[b.dataset.filtre] = b.getAttribute('aria-pressed') === 'true'; });
    let rang = 0, rangMega = 0;
    const ajouts = { mega: 0, obscur: 0, 'hors-type': 0 };
    cartes.forEach(c => {
      const visible = Object.keys(actifs).every(f => actifs[f] || !c.hasAttribute('data-' + f));
      c.hidden = !visible;
      const zone = c.querySelector('.card-rank');
      if (!visible || !zone) return;
      // Chaque carte compte une fois : un Méga ou un Obscur Hors-Type est un Hors-Type.
      const genre = ['hors-type', 'mega', 'obscur'].find(f => c.hasAttribute('data-' + f));
      if (genre) ajouts[genre]++;
      zone.textContent = c.hasAttribute('data-mega') ? 'Méga ' + (++rangMega) : ++rang;
    });
    // Le titre reste « Top 25 » : ces 25-là sont toujours affichés, les boutons
    // ne font qu'ajouter des cartes, comptées juste en dessous.
    if (ligneAjouts) {
      const noms = { mega: 'Méga', obscur: 'Obscurs', 'hors-type': 'Hors-Types' };
      ligneAjouts.innerHTML = Object.keys(noms).filter(f => ajouts[f])
        .map(f => '<span class="ajout-' + f + '">+ ' + ajouts[f] + ' ' + noms[f] + '</span>').join('');
    }
    // Un palier disparait, bandeau compris, s'il n'a plus aucune carte visible.
    document.querySelectorAll('.top-section').forEach(s => {
      s.hidden = !s.querySelector('.grid-item:not([hidden])');
    });
  }

  boutons.forEach(b => b.addEventListener('click', () => {
    const actif = b.getAttribute('aria-pressed') !== 'true';
    b.setAttribute('aria-pressed', actif);
    b.querySelector('.top-filtre-action').textContent = actif ? 'Cacher' : 'Afficher';
    appliquer();
  }));
  appliquer();
})();

// 28. RECHERCHE DANS LES TOPS (index.html)
// On tape un Pokémon, on obtient tous les Tops où il se trouve.
//  - Rien à tenir à jour : les 17 pages Top sont lues au premier clic dans le
//    champ, à partir des cartes de types de l'accueil (page, nom, icône).
//  - Une ligne par forme : Méga, normale, Obscur.
//  - La place est toujours celle du Top COMPLET, Obscurs et Hors-Types
//    compris (choix de Cam). Un seul classement pour tous : un Obscur a donc
//    toujours un meilleur numéro que sa forme normale, s'il est meilleur.
//    À l'arrivée sur le Top, tout est affiché : la carte porte ce numéro.
//  - Les Hors-Types sont à part, sinon on ne verrait plus le vrai type.
//  - Le lien porte le nom de la carte (#carte=Lugulabre&obscur) : c'est la
//    fin de cette section qui l'ouvre une fois sur la page Top.
(function () {
  const zone = document.querySelector('.recherche-tops');
  if (!zone) return;
  const champ = zone.querySelector('.recherche-tops-champ');
  const sortie = zone.querySelector('.recherche-tops-resultats');
  const MAX = 10;
  const normaliser = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[-'’\s]+/g, ' ').trim();

  let fiches = null;     // Map « nom|obscur » -> { nom, obscur, mega, img, places, hors }
  let chargement = null;

  function lirePage(doc, type) {
    let rang = 0, rangMega = 0;
    doc.querySelectorAll('.pokemon-grid .grid-item').forEach(c => {
      const source = c.dataset.copieDe
        ? doc.querySelector('.grid-item[data-pokemon="' + c.dataset.copieDe + '"]') : c;
      const img = source && source.querySelector('.card-img');
      if (!img) return;
      const nom = img.getAttribute('alt');
      const obscur = c.hasAttribute('data-obscur');
      const mega = !!source.querySelector('.mega-card');
      const cle = nom + '|' + obscur;
      if (!fiches.has(cle)) {
        fiches.set(cle, { nom, obscur, mega, img: img.getAttribute('src'), places: [], hors: [],
          base: normaliser(nom.replace(/^(Méga|Primo)-/, '').replace(/ [XY]$/, '')) });
      }
      const n = mega ? ++rangMega : ++rang;
      const place = { type, rang: n, texte: mega ? 'M' + n : n === 1 ? '1er' : n + 'e' };
      fiches.get(cle)[c.hasAttribute('data-hors-type') ? 'hors' : 'places'].push(place);
    });
  }

  function charger() {
    if (chargement) return chargement;
    const types = [...document.querySelectorAll('.type-card[href^="Top"]')].map(a => ({
      page: a.getAttribute('href'),
      nom: a.textContent.trim(),
      icone: a.querySelector('img').getAttribute('src')
    }));
    chargement = Promise.all(types.map(t =>
      fetch(t.page).then(r => { if (!r.ok) throw new Error(t.page); return r.text(); })
    )).then(textes => {
      fiches = new Map();
      textes.forEach((texte, i) => lirePage(new DOMParser().parseFromString(texte, 'text/html'), types[i]));
      fiches.forEach(f => { f.places.sort((a, b) => a.rang - b.rang); f.hors.sort((a, b) => a.rang - b.rang); });
    }).catch(err => { chargement = null; fiches = null; throw err; });
    return chargement;
  }

  function etiquette(f, p) {
    const a = document.createElement('a');
    a.className = 'top-place';
    a.href = p.type.page + '#carte=' + encodeURIComponent(f.nom) + (f.obscur ? '&obscur' : '');
    const img = document.createElement('img');
    img.src = p.type.icone;
    img.alt = p.type.nom;
    a.title = 'Top ' + p.type.nom;
    a.append(img, p.texte);
    return a;
  }

  function ligne(f) {
    const div = document.createElement('div');
    div.className = 'recherche-tops-ligne';
    const img = document.createElement('img');
    img.className = 'recherche-tops-img';
    img.src = f.img;
    img.alt = '';
    const nom = document.createElement('span');
    nom.className = 'recherche-tops-nom';
    nom.textContent = f.nom + (f.obscur ? ' Obscur' : '');
    const places = document.createElement('span');
    places.className = 'recherche-tops-places';
    places.append(...f.places.map(p => etiquette(f, p)));
    if (f.hors.length) {
      const hors = document.createElement('span');
      hors.className = 'recherche-tops-hors';
      hors.append('Hors-Type : ', ...f.hors.map(p => etiquette(f, p)));
      places.append(hors);
    }
    div.append(img, nom, places);
    return div;
  }

  function message(texte) {
    const p = document.createElement('p');
    p.className = 'recherche-tops-message';
    p.textContent = texte;
    return p;
  }

  function afficher() {
    const q = normaliser(champ.value);
    if (q.length < 2) { sortie.hidden = true; sortie.replaceChildren(); return; }
    sortie.hidden = false;
    if (!fiches) {
      sortie.replaceChildren(message('Recherche en cours…'));
      charger().then(afficher).catch(() =>
        sortie.replaceChildren(message('La recherche a besoin d\'une connexion Internet.')));
      return;
    }
    // Le nom, ou l'un de ses mots, commence par la saisie (comme en §26).
    const trouves = [...fiches.values()].filter(f => (' ' + normaliser(f.nom + (f.obscur ? ' Obscur' : ''))).includes(' ' + q));
    const poids = f => f.mega ? 0 : f.obscur ? 2 : 1;
    trouves.sort((a, b) => (b.base.startsWith(q) - a.base.startsWith(q))
      || a.base.localeCompare(b.base) || poids(a) - poids(b));
    if (!trouves.length) { sortie.replaceChildren(message('Ce Pokémon n\'est dans aucun Top.')); return; }
    sortie.replaceChildren(...trouves.slice(0, MAX).map(ligne));
    if (trouves.length > MAX) sortie.append(message('Et ' + (trouves.length - MAX) + ' autres : précisez le nom.'));
  }

  champ.addEventListener('focus', () => { charger().catch(() => {}); });
  champ.addEventListener('input', afficher);
  champ.addEventListener('keydown', e => {
    if (e.key === 'Escape') { champ.value = ''; afficher(); }
  });
  if (champ.value) afficher(); // retour arrière depuis un Top
})();

// Arrivée sur une page Top depuis la recherche : on affiche tout, pour que la
// carte porte la place annoncée, puis on l'amène au milieu de l'écran.
(function () {
  const m = window.location.hash.match(/^#carte=([^&]+)(&obscur)?$/);
  if (!m || !document.querySelector('.ranking-container')) return;
  let nom;
  try { nom = decodeURIComponent(m[1]); } catch (e) { return; }
  const carte = [...document.querySelectorAll('.pokemon-grid .grid-item')].find(c => {
    const img = c.querySelector('.card-img');
    return img && img.alt === nom && c.hasAttribute('data-obscur') === !!m[2];
  });
  if (!carte) return;
  document.querySelectorAll('.top-filtre[aria-pressed="false"]').forEach(b => b.click());
  carte.classList.add('carte-visee');
  const viser = () => carte.scrollIntoView({ block: 'center' });
  viser();
  window.addEventListener('load', viser); // les images au-dessus ont pu décaler la page
})();
