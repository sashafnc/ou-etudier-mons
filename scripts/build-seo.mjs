import fs from 'node:fs';
import path from 'node:path';

const SITE_URL = 'https://ou-etudier-mons.app';
const TODAY = new Date().toISOString().slice(0, 10);

const dataPath = path.resolve('data/lieux.json');
const outDir = path.resolve('lieux');
const imagesDir = path.resolve('images/lieux');

const lieux = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

const JOURS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
const LABELS_JOURS = {
  lundi: 'Lundi',
  mardi: 'Mardi',
  mercredi: 'Mercredi',
  jeudi: 'Jeudi',
  vendredi: 'Vendredi',
  samedi: 'Samedi',
  dimanche: 'Dimanche',
};

const TYPES = {
  bibliotheque: 'Bibliothèque',
  cafe: 'Café',
  'cafe-librairie': 'Café-librairie',
  'cafe-coworking': 'Café-coworking',
  coworking: 'Coworking',
};

function slugify(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function equipHtml(nom, val) {
  const etat = val === true ? 'oui' : val === false ? 'non' : 'inconnu';
  const sym = { oui: '✓', non: '✕', inconnu: '?' }[etat];
  const txt = { oui: 'oui', non: 'non', inconnu: 'à vérifier' }[etat];
  return `<li class="equip equip-${etat}"><span class="equip-icone">${sym}</span>${esc(nom)}<span class="sr-only"> : ${txt}</span></li>`;
}

function horairesHtml(lieu) {
  if (!lieu.horaires) {
    return '<p class="vide">Horaires non renseignés pour le moment.</p>';
  }
  const rows = JOURS.map((j) => {
    const plage = lieu.horaires[j];
    const pause = lieu.pauses?.[j];
    let txt = 'Fermé';
    let cls = ' class="ferme"';
    if (Array.isArray(plage) && plage.length === 2) {
      txt = `${plage[0]} – ${plage[1]}`;
      if (Array.isArray(pause) && pause.length === 2) {
        txt += ` (pause ${pause[0]} – ${pause[1]})`;
      }
      cls = '';
    }
    return `<tr><th>${LABELS_JOURS[j]}</th><td${cls}>${esc(txt)}</td></tr>`;
  }).join('\n');
  return `<table class="horaires"><tbody>${rows}</tbody></table>`;
}

function jsonLd(lieu, slug) {
  const ld = {
    '@context': 'https://schema.org',
    '@type': lieu.type === 'bibliotheque' ? 'Library' : 'Place',
    name: lieu.nom,
    url: `${SITE_URL}/lieux/${slug}.html`,
    address: {
      '@type': 'PostalAddress',
      streetAddress: lieu.adresse,
      addressLocality: 'Mons',
      postalCode: '7000',
      addressCountry: 'BE',
    },
  };
  if (lieu.lat != null && lieu.lng != null) {
    ld.geo = { '@type': 'GeoCoordinates', latitude: lieu.lat, longitude: lieu.lng };
  }
  return JSON.stringify(ld, null, 2);
}

fs.mkdirSync(outDir, { recursive: true });

const enriched = lieux.map((l) => ({ ...l, slug: slugify(l.nom) }));

for (const lieu of enriched) {
  const slug = lieu.slug;
  const url = `${SITE_URL}/lieux/${slug}.html`;
  const banniereName = lieu.photo ? lieu.photo.replace(/\.\w+$/, '-banniere.webp') : null;
  const hasBanniere = banniereName && fs.existsSync(path.join(imagesDir, banniereName));
  const ogImage = lieu.photo && fs.existsSync(path.join(imagesDir, lieu.photo))
    ? `${SITE_URL}/images/lieux/${lieu.photo}`
    : `${SITE_URL}/images/partage.jpg`;

  const desc = `${lieu.nom} à Mons (${lieu.adresse}) : horaires, accès, wifi, prises et calme pour réviser.`;
  const hasCoords = lieu.lat != null && lieu.lng != null;
  const typeLabel = TYPES[lieu.type] || '';

  const html = `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(lieu.nom)} | Où étudier à Mons</title>
  <meta name="description" content="${esc(desc)}" />
  <link rel="canonical" href="${url}" />
  <meta name="theme-color" content="#397b9b" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Où étudier à Mons" />
  <meta property="og:locale" content="fr_BE" />
  <meta property="og:title" content="${esc(lieu.nom)}" />
  <meta property="og:description" content="${esc(desc)}" />
  <meta property="og:url" content="${url}" />
  <meta property="og:image" content="${ogImage}" />
  <link rel="icon" href="/favicon.ico" sizes="48x48" />
  <link rel="icon" href="/favicon-192.png" type="image/png" sizes="192x192" />
  <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
  <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
  <link rel="stylesheet" href="/vendor/leaflet/leaflet.css" />
  <link rel="stylesheet" href="/css/style.css" />
  <script defer src="https://cloud.umami.is/script.js" data-website-id="2ee5a734-d189-4f86-a3d3-8d2bee427b9f"></script>
  <script type="application/ld+json">
${jsonLd(lieu, slug)}
  </script>
</head>
<body class="page-texte">
  <div id="head">
    <h1><a href="/">Où étudier<br><span id="amons">à Mons</span></a></h1>
  </div>

  <div class="hero${hasBanniere ? ' hero-photo' : ''}">
    ${hasBanniere ? `<img class="hero-img" src="/images/lieux/${esc(banniereName)}" alt="Photo de ${esc(lieu.nom)}">` : ''}
    <div class="hero-contenu">
      ${typeLabel ? `<p class="hero-type">${esc(typeLabel)}</p>` : ''}
      <h1>${esc(lieu.nom)}</h1>
    </div>
  </div>

  <main class="fiche${hasCoords ? '' : ' fiche-seule'}">
    <div class="fiche-col">
      <section class="carte-info">
        <h2>En bref</h2>
        <ul class="equipements">
          ${equipHtml('Wi-Fi', lieu.wifi)}
          ${equipHtml('Prises', lieu.prises)}
          ${equipHtml('Calme', lieu.calme)}
          ${lieu.umons === true ? equipHtml('UMONS', true) : ''}
        </ul>
        <dl class="infos">
          <dt>Adresse</dt><dd>${esc(lieu.adresse)}</dd>
          <dt>Accès</dt><dd>${esc(lieu.acces || 'À vérifier')}</dd>
        </dl>
        ${lieu.remarque ? `<p class="remarque">${esc(lieu.remarque)}</p>` : ''}
      </section>

      <section class="carte-info">
        <h2>Horaires</h2>
        ${horairesHtml(lieu)}
      </section>
    </div>

    ${hasCoords ? `<div class="fiche-col">
      <section class="carte-info">
        <h2>Plan</h2>
        <div id="mini-carte" data-lat="${lieu.lat}" data-lng="${lieu.lng}"></div>
        <div class="actions">
          <a class="btn-itineraire btn-it-principal" href="https://www.google.com/maps/dir/?api=1&destination=${lieu.lat},${lieu.lng}" target="_blank" rel="noopener">Google Maps</a>
          <a class="btn-itineraire btn-it-secondaire" href="https://maps.apple.com/?daddr=${lieu.lat},${lieu.lng}" target="_blank" rel="noopener">Plans</a>
        </div>
      </section>
    </div>` : ''}

    <div class="fiche-pied">
      <p>${lieu.verifie_le ? `Informations vérifiées le ${esc(lieu.verifie_le)}. ` : ''}${lieu.source ? `<a href="${esc(lieu.source)}" target="_blank" rel="noopener">Source officielle</a>` : ''}</p>
      <a class="lien-retour" href="/">Retour à la carte</a>
    </div>
  </main>

  <footer id="pied">
    <a href="/mentions-legales.html">Mentions légales</a>
    <span aria-hidden="true">·</span>
    <a href="/vie-privee.html">Vie privée</a>
  </footer>

  ${hasCoords ? `<script src="/vendor/leaflet/leaflet.js"></script>
  <script>
    const el = document.getElementById('mini-carte');
    if (el && typeof L !== 'undefined') {
      const lat = Number(el.dataset.lat), lng = Number(el.dataset.lng);
      const carte = L.map(el, { scrollWheelZoom: false }).setView([lat, lng], 17);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      }).addTo(carte);
      L.circleMarker([lat, lng], { radius: 10, color: '#ffffff', weight: 3, fillColor: '#2779a7', fillOpacity: 1 }).addTo(carte);
    }
  </script>` : ''}
</body>
</html>
`;
  fs.writeFileSync(path.join(outDir, `${slug}.html`), html, 'utf8');
}

const urls = [
  `${SITE_URL}/`,
  `${SITE_URL}/mentions-legales.html`,
  `${SITE_URL}/vie-privee.html`,
  ...enriched.map((l) => `${SITE_URL}/lieux/${l.slug}.html`),
];

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((loc) => `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${TODAY}</lastmod>\n  </url>`).join('\n')}
</urlset>
`;
fs.writeFileSync(path.resolve('sitemap.xml'), sitemap, 'utf8');
console.log(`OK : ${enriched.length} fiches dans /lieux/ + sitemap.xml`);