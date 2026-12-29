// ============================================================
// HörMäuschen — main.js
// ============================================================

// --- State ---
let artistStreaming = {};
let youtubeVideos  = [];
let shopProducts   = [];
let books          = [];

// --- DOM Ready ---
document.addEventListener('DOMContentLoaded', () => {
  loadContent();
  initMobileMenu();
  initNavHighlight();
  initFaq();
});

// ============================================================
// CONTENT — Load from songs.json
// ============================================================

async function loadContent() {
  try {
    const res = await fetch('songs.json');
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    artistStreaming = data.artist_streaming || {};
    youtubeVideos  = data.youtube_videos   || [];
    shopProducts   = data.shop_products    || [];
    books          = data.books            || [];
    renderStreamingBar();
    renderFooterStreamingLinks();
    renderYouTubeVideos();

    renderPlatformLinks();
    renderShopProducts();
    renderBooks();
  } catch (e) {
    console.error('Fehler beim Laden:', e);
  }
}

// ============================================================
// STREAMING BAR — with platform logos via Simple Icons CDN
// ============================================================

// Inline SVG icons with brand colours — no CDN dependency.
const PLATFORM_ICONS = {
  spotify: `<svg viewBox="0 0 24 24" width="18" height="18" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path fill="#1DB954" d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/></svg>`,

  youtube: `<svg viewBox="0 0 24 24" width="18" height="18" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path fill="#FF0000" d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>`,

  apple: `<svg viewBox="0 0 24 24" width="18" height="18" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path fill="#FC3C44" d="M23.994 6.124a9.23 9.23 0 0 0-.24-2.19c-.317-1.31-1.062-2.31-2.18-3.043a6.133 6.133 0 0 0-1.903-.737 9.55 9.55 0 0 0-1.41-.109c-.03 0-9.535.004-9.535.004V5.17l.004.186V8.01c-.638-.34-1.35-.536-2.108-.536C3.605 7.474.862 10.197.862 13.56c0 3.362 2.743 6.085 6.12 6.085 3.378 0 6.12-2.723 6.12-6.085V7.07h6.986a3.77 3.77 0 0 1-.01-.337V4.86h.014c.024 0 .048-.002.072-.002 1.254 0 2.306.94 2.455 2.18a2.48 2.48 0 0 1 .02.32v1.77a.9.9 0 0 1-.898.9h-.834v1.794h.834c.497 0 .898.4.898.898v1.768a2.47 2.47 0 0 1-2.475 2.475h-.038V16.8h.038c2.356 0 4.269-1.913 4.269-4.268v-1.769a2.68 2.68 0 0 0-.898-1.993 2.68 2.68 0 0 0 .898-1.993V5.008a4.247 4.247 0 0 0-.44-1.884zM6.982 17.851c-2.356 0-4.268-1.912-4.268-4.268s1.912-4.268 4.268-4.268c2.357 0 4.269 1.912 4.269 4.268s-1.912 4.268-4.269 4.268z"/></svg>`,

  amazon: `<svg viewBox="0 0 24 24" width="18" height="18" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path fill="#FF9900" d="M.288 17.108c3.107 1.94 6.763 3.12 10.685 3.12 3.28 0 7.205-.87 10.012-2.854.43-.303.047-.747-.42-.534-2.87 1.196-5.969 1.783-8.852 1.783-3.789 0-7.45-.99-10.566-2.735-.39-.22-.7.29-.36.52M.015 15.56c-.14.095-.168.299-.06.433 3.064 3.816 7.665 6.268 12.867 6.268 3.94 0 8.36-1.52 11.39-4.16.334-.288.164-.78-.27-.694-4.008.804-8.37 1.205-12.403.388C7.635 17.046 3.593 15.42.015 15.56M14.75 6.978c-.018.065.033.13.1.13h1.756c.058 0 .108-.038.12-.094l.713-4.1h2.657l.716 4.1a.123.123 0 0 0 .12.094h1.757c.067 0 .118-.065.1-.13L20.04 0H17.71l-2.96 6.978zm-7.384 0c-.017.065.033.13.1.13H9.23a.12.12 0 0 0 .12-.094l.714-4.1H12.7l.716 4.1c.013.056.063.094.12.094h1.758c.067 0 .118-.065.1-.13L12.636 0h-2.33L7.366 6.978z"/></svg>`,

  youtubeMusic: `<svg viewBox="0 0 24 24" width="18" height="18" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path fill="#FF0000" d="M12 0C5.376 0 0 5.376 0 12s5.376 12 12 12 12-5.376 12-12S18.624 0 12 0zm0 19.2C7.128 19.2 3.2 15.272 3.2 12 3.2 8.728 7.128 4.8 12 4.8c4.872 0 8.8 3.928 8.8 7.2 0 3.272-3.928 7.2-8.8 7.2zm-2.4-10.8v7.2l6-3.6-6-3.6z"/></svg>`,
};

function renderStreamingBar() {
  const section   = document.getElementById('streaming-bar-section');
  const container = document.getElementById('streaming-bar');
  if (!section || !container) return;

  const platforms = [
    { key: 'spotify',      label: 'Spotify',       icon: PLATFORM_ICONS.spotify },
    { key: 'apple',        label: 'Apple Music',    icon: PLATFORM_ICONS.apple },
    { key: 'youtubeMusic', label: 'YouTube Music',  icon: PLATFORM_ICONS.youtubeMusic },
    { key: 'amazon',       label: 'Amazon Music',   icon: PLATFORM_ICONS.amazon },
    { key: 'youtube',      label: 'YouTube',        icon: PLATFORM_ICONS.youtube },
  ];

  const links = platforms
    .filter(p => artistStreaming[p.key])
    .map(p => `
      <a href="${artistStreaming[p.key]}" target="_blank" rel="noopener noreferrer"
         class="inline-flex items-center gap-2.5 px-5 py-2.5 border border-surface/15 rounded-full text-sm font-semibold text-surface/75 hover:bg-surface/10 hover:text-surface hover:border-surface/30 transition-all duration-200">
        ${p.icon}
        ${p.label}
      </a>`)
    .join('');

  if (links) {
    container.innerHTML = links;
    section.classList.remove('hidden');
  }
}

// ============================================================
// FOOTER — Streaming Links
// ============================================================

function renderFooterStreamingLinks() {
  const container = document.getElementById('footer-streaming-links');
  if (!container) return;

  const platforms = [
    { key: 'spotify',      label: 'Spotify' },
    { key: 'youtube',      label: 'YouTube' },
    { key: 'apple',        label: 'Apple Music' },
    { key: 'amazon',       label: 'Amazon Music' },
    { key: 'youtubeMusic', label: 'YouTube Music' }
  ];

  container.innerHTML = platforms
    .filter(p => artistStreaming[p.key])
    .map(p => `<li><a href="${artistStreaming[p.key]}" target="_blank" rel="noopener noreferrer" class="hover:text-surface transition-colors">${p.label}</a></li>`)
    .join('');
}

// ============================================================
// PLATFORM LINKS
// ============================================================

function renderPlatformLinks() {
  const spotifyLink  = document.getElementById('link-spotify');
  const youtubeLink  = document.getElementById('link-youtube');

  if (spotifyLink && artistStreaming.spotify) {
    spotifyLink.href = artistStreaming.spotify;
    spotifyLink.classList.remove('hidden');
  }

  if (youtubeLink && artistStreaming.youtube) {
    youtubeLink.href = artistStreaming.youtube;
    youtubeLink.classList.remove('hidden');
  }
}

// ============================================================
// BOOKS — Malbuch und Probepaket
// ============================================================

function renderBooks() {
  const section = document.getElementById('buecher');
  const list    = document.getElementById('books-list');
  if (!section || !list) return;

  const visible = books.filter(b => b.visible === true && b.title && b.cover);
  if (!visible.length) return;

  const stores = [
    { key: 'amazon_url', label: 'Bei Amazon' },
    { key: 'etsy_url',   label: 'Zum Malbuch auf Etsy' },
    { key: 'payhip_url', label: 'Als Download', primary: true },
  ];

  list.innerHTML = visible.map(b => {
    const sample = shopProducts.find(p => p.visible && p.price === 'kostenlos' &&
      p.title.startsWith(b.title) && p.payhip_url && p.cover);

    const buttons = stores
      .filter(s => b[s.key])
      .map(s => `
        <a href="${b[s.key]}" target="_blank" rel="noopener noreferrer"
           class="inline-flex items-center gap-2 px-4 py-2 rounded-full font-bold text-sm transition-all duration-300 ${
             s.primary
               ? 'bg-primary text-on-primary hover:bg-primary-dark hover:scale-105 shadow-lg shadow-primary/25'
               : 'border-2 border-primary text-primary hover:bg-primary hover:text-on-primary'
           }">
          ${s.label}
        </a>`)
      .join('');

    return `
      <article>
        <img src="${b.cover}" alt="${b.title}">
        <div><h3>${b.title}</h3>
          <p>Begleite Pino auf den Bauernhof und erwecke seine kleine Welt mit deinen Lieblingsfarben zum Leben.</p>
          <div class="flex flex-wrap gap-2">${buttons}</div>
          ${sample ? '<a class="try" href="#gratis">Kostenlos ausprobieren</a>' : ''}
        </div>
      </article>`;
  }).join('');

  const gift = document.getElementById('gratis');
  const sample = shopProducts.find(p => p.visible && p.price === 'kostenlos' && p.payhip_url && p.type === 'Ausmalbilder');
  if (sample) {
    gift.innerHTML = `<img src="assets/geschenk.webp" alt="">
      <div><h2 class="font-headline">Ein kleines Geschenk von Pino</h2>
      <p>Ein paar Buntstifte, ein Platz am Küchentisch und schon geht’s los. Hol dir kostenlose Ausmalbilder aus Pinos Bauernhofwelt.</p>
      <a class="gold" href="${sample.payhip_url}">Gratis-Probepaket herunterladen</a></div>`;
    gift.classList.remove('hidden');
    if (location.hash === '#gratis') gift.scrollIntoView();
  }
  section.classList.remove('hidden');
}

// ============================================================
// SHOP PRODUCTS
// ============================================================

const descriptions = {
  'Alle meine Gefühle': 'Wut im Bauch oder Freude bis in die Zehenspitzen? Singt zusammen darüber, wie sich das anfühlt.',
  'So wie du bist': 'Ein Lied zum Ankuscheln und Erinnern. Du bist wertvoll, genau so, wie du bist.',
  '5 zauberhafte Schlaflieder': 'Fünf Lieder für die Zeit zwischen Zähneputzen und dem letzten Gutenachtkuss. Das Druckpaket ist separat geplant.',
  'Pino auf dem Bauernhof': 'Entdeckt Pinos Bauernhof mit euren Lieblingsfarben. Als Download oder als gedrucktes Buch erhältlich.'
};

function renderShopProducts() {
  const grid = document.getElementById('shop-grid');
  if (!grid) return;

  const visible = shopProducts.filter(p => p.visible === true && p.payhip_url && !p.payhip_url.includes('XXXXX'));

  visible.push(...books.filter(b => b.visible && b.payhip_url).map(b => ({ ...b, type: 'Malbuch' })));
  visible.sort((a,b) => Number(/bundle/i.test(b.type)) - Number(/bundle/i.test(a.type)));
  const describe = p => descriptions[p.title] || p.description ||
    (p.price === 'kostenlos' ? 'Ein paar Seiten zum Ausprobieren, bevor ihr euch für das Malbuch entscheidet.' : '');
  const key = p => encodeURIComponent(p.payhip_url.split('/').pop());
  const detail = document.getElementById('produkt');
  function showProduct() {
    const p = visible.find(item => location.hash === '#produkt-' + key(item));
    if (!p) return detail.close();
    const music = /lied/i.test(p.type);
    const sample = p.price === 'kostenlos';
    detail.innerHTML = `<form method="dialog"><button aria-label="Schliessen">×</button></form>
      <img src="${p.cover}" alt="${p.type}">
      <h2 id="produktname" class="font-headline">${p.title}</h2>
      <p>${describe(p)}</p>
      <p>Unser Tipp · ${music ? (p.type === 'Kinderlied' ? 'ab dem Kindergartenalter' : 'auch für die Kleinsten zum gemeinsamen Hören') : 'ab dem Vorschulalter mit Begleitung'}</p>
      <a class="gold" href="${p.payhip_url}">${sample ? 'Gratis herunterladen' : 'Download kaufen'}${!sample && p.price ? ' · ' + p.price : ''}</a>
      ${p.amazon_url ? `<a class="try" href="${p.amazon_url}">Gedrucktes Buch bei Amazon</a>` : ''}
      ${p.title === 'Alle meine Gefühle' ? '<a class="try" href="#hoerprobe">Zum Musikplayer</a>' : ''}`;
    if (!detail.open) detail.showModal();
  }
  detail.onclose = () => {
    if (location.hash.startsWith('#produkt-')) history.replaceState(null, '', '#shop');
  };
  window.addEventListener('hashchange', showProduct);
  showProduct();
  if (!visible.length) {
    grid.innerHTML = `<p class="col-span-full text-text-muted text-center py-12 italic">Produkte werden bald hinzugefügt.</p>`;
    return;
  }

  grid.innerHTML = visible.map(p => `
    <a href="#produkt-${key(p)}"
       data-free="${p.price === 'kostenlos'}" class="group bg-surface rounded-2xl overflow-hidden shadow-md border border-surface-container-high hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col">
      <div class="relative aspect-square bg-surface-container overflow-hidden">
        <span class="badge" data-kind="${p.type}">${p.type === 'Ausmalbilder' ? '✎' : p.type === 'Schlafliederbundle' ? '☾' : '♫'} ${p.type || ''}</span>
        ${p.cover
          ? `<img src="${p.cover}" alt="${p.title}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />`
          : `<div class="w-full h-full flex items-center justify-center"><span class="material-symbols-outlined text-text-muted text-5xl">music_note</span></div>`
        }
      </div>
      <div class="p-4 flex flex-col gap-2 flex-1">
        <p class="text-xs font-bold text-primary uppercase tracking-widest">${p.type || ''}</p>
        <p class="font-bold font-headline text-on-surface text-sm leading-tight">${p.title}</p>
        <p class="text-sm">${describe(p)}</p>
        <div class="mt-auto flex flex-wrap gap-2 items-center justify-between pt-2">
          <span class="font-bold text-on-surface">${p.price || 'Preis beim Anbieter'}</span>
          <span class="text-xs bg-primary text-on-primary px-3 py-1.5 rounded-full font-bold">Mehr entdecken</span>
        </div>
      </div>
    </a>`).join('');

  const filters = document.getElementById('shop-filters');
  const categories = {
    Alle: () => true,
    Lieder: p => /lied/i.test(p.type),
    Malbücher: p => /mal/i.test(p.type),
    Geschichten: p => /geschichte/i.test(p.type),
    Themenpakete: p => /bundle|paket/i.test(p.type),
    Gratis: p => p.price === 'kostenlos',
  };
  filters.replaceChildren();
  for (const [name, matches] of Object.entries(categories)) {
    if (!visible.some(matches)) continue;
    const button = document.createElement('button');
    button.textContent = name;
    button.setAttribute('aria-pressed', String(name === 'Alle'));
    button.onclick = () => {
      for (const item of filters.children) item.setAttribute('aria-pressed', String(item === button));
      visible.forEach((product, i) => { grid.children[i].hidden = !matches(product); });
    };
    filters.append(button);
  }
}

// ============================================================
// YOUTUBE — Hörproben (managed via CMS in songs.json)
// ============================================================

function renderYouTubeVideos() {
  const grid = document.getElementById('youtube-grid');
  if (!grid) return;

  const titles = {
    xsf8JAjZgnI: 'Alle meine Gefühle',
    cb6ZKqJ9SPE: 'Hurra, wir kommen in die Schule!',
    'aL-Hxjwi5dA': 'Dino-Alarm!',
    X4An0e05vk8: 'Der Mond hat Schluckauf'
  };
  const tracks = youtubeVideos.map(video =>
    ({ audio: video.preview_url, id: video.embed_code?.match(/embed\/([a-zA-Z0-9_-]{11})/)?.[1] })
  ).filter(track => track.id).map(({id, audio}, i) => ({
    audio,
    id,
    title: titles[id] || `HörMäuschen – Lied ${i + 1}`,
    type: id === 'X4An0e05vk8' ? 'Schlaflied' : 'Kinderlied',
    cover: id === 'xsf8JAjZgnI' ? 'assets/song covers/Alle meine Gefühle-Cover.jpg'
      : `https://i.ytimg.com/vi/${id}/hqdefault.jpg`
  }));
  if (!tracks.length) {
    grid.textContent = 'Hörproben werden bald hinzugefügt.';
    return;
  }
  grid.innerHTML = `
    <article>
      <div class="screen"></div>
      <small></small><h3 aria-live="polite"></h3>
      <audio preload="metadata"></audio>
      <label class="timeline" hidden>
        <span>0:00</span><input type="range" aria-label="Position der Hörprobe" min="0" value="0" step="0.1"><span>0:00</span>
      </label>
      <div class="controls">
        <button class="listen">▷ &nbsp; Anhören</button>
        <button aria-label="Vorheriges Lied">|◀</button>
        <button aria-label="Nächstes Lied">▶|</button>
      </div>
      <div class="purchase"></div>
      <a class="try" href="#streaming-bar-section">Auf Musikplattformen hören</a>
    </article>
    <div class="tracks">${tracks.map(t => `
      <button><img src="${t.cover}" alt=""><span>${t.title}<small>${t.type}</small></span></button>
    `).join('')}</div>`;
  const screen = grid.querySelector('.screen');
  const buttons = grid.querySelectorAll('.tracks button');
  const [listen, previous, next] = grid.querySelectorAll('.controls button');
  const audio = grid.querySelector('audio');
  const timeline = grid.querySelector('.timeline');
  const seek = timeline.querySelector('input');
  const [elapsed, duration] = timeline.querySelectorAll('span');
  const time = seconds => Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
  audio.onloadedmetadata = () => {
    seek.max = audio.duration;
    duration.textContent = time(audio.duration);
    timeline.hidden = false;
  };
  audio.ontimeupdate = () => {
    seek.value = audio.currentTime;
    elapsed.textContent = time(audio.currentTime);
  };
  seek.oninput = () => { audio.currentTime = Number(seek.value); };
  audio.onplay = () => { listen.textContent = 'Ⅱ Pause'; };
  audio.onpause = () => { if (audio.hasAttribute('src')) listen.textContent = '▷ Anhören'; };
  function useVideo() {
    audio.removeAttribute('src');
    audio.load();
    timeline.hidden = true;
    listen.textContent = '▷ Auf YouTube anhören';
  }
  audio.onerror = useVideo;
  let current = 0;
  function select(i) {
    current = (i + tracks.length) % tracks.length;
    const track = tracks[current];
    const offer = shopProducts.find(p => p.visible && p.title === track.title && p.payhip_url && !p.payhip_url.includes('XXXXX'));
    grid.querySelector('.purchase').innerHTML = offer
      ? `<p>${descriptions[track.title] || ''}</p><a class="gold" href="${offer.payhip_url}">Lied kaufen · ${offer.price}</a>` : '';
    screen.innerHTML = `<img src="${track.cover}" alt="">`;
    grid.querySelector('h3').textContent = track.title;
    grid.querySelector('small').textContent = track.type;
    buttons.forEach((button, j) => button.setAttribute('aria-pressed', j === current));
    useVideo();
    if (track.audio) {
      audio.src = track.audio;
      listen.textContent = '▷ Anhören';
    }
    listen.hidden = false;
  }
  listen.onclick = () => {
    if (audio.hasAttribute('src')) {
      if (audio.paused) audio.play().catch(error => {
        if (error.name !== 'AbortError') useVideo();
      });
      else audio.pause();
      return;
    }
    const track = tracks[current];
    screen.innerHTML = `<iframe title="${track.title}" src="https://www.youtube.com/embed/${track.id}?autoplay=1" allow="autoplay; fullscreen" allowfullscreen></iframe>`;
    listen.hidden = true;
    screen.querySelector('iframe').focus();
  };
  previous.onclick = () => select(current - 1);
  next.onclick = () => select(current + 1);
  buttons.forEach((button, i) => button.onclick = () => select(i));
  select(0);
}

// ============================================================
// MOBILE MENU
// ============================================================

function initMobileMenu() {
  const btn     = document.getElementById('menu-btn');
  const drawer  = document.getElementById('mobile-drawer');
  const overlay = document.getElementById('drawer-overlay');
  if (!btn || !drawer || !overlay) return;

  btn.addEventListener('click', () => toggleMenu(drawer, overlay, btn));
  overlay.addEventListener('click', () => closeMenu(drawer, overlay, btn));

  drawer.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => closeMenu(drawer, overlay, btn));
  });
}

function toggleMenu(drawer, overlay, btn) {
  drawer.classList.contains('translate-x-full')
    ? openMenu(drawer, overlay, btn)
    : closeMenu(drawer, overlay, btn);
}

function openMenu(drawer, overlay, btn) {
  drawer.classList.remove('translate-x-full');
  overlay.classList.remove('opacity-0', 'pointer-events-none');
  overlay.classList.add('opacity-100');
  btn.querySelector('span').textContent = 'close';
  document.body.style.overflow = 'hidden';
}

function closeMenu(drawer, overlay, btn) {
  drawer.classList.add('translate-x-full');
  overlay.classList.add('opacity-0', 'pointer-events-none');
  overlay.classList.remove('opacity-100');
  btn.querySelector('span').textContent = 'menu';
  document.body.style.overflow = '';
}

// ============================================================
// NAV SCROLL HIGHLIGHT
// ============================================================

function initNavHighlight() {
  const sections = document.querySelectorAll('[data-nav-section]');
  const navLinks  = document.querySelectorAll('[data-nav-link]');

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navLinks.forEach(link => {
          const active = link.getAttribute('href') === '#' + id;
          link.classList.toggle('text-primary',    active);
          link.classList.toggle('border-b-2',      active);
          link.classList.toggle('border-primary',  active);
          link.classList.toggle('pb-0.5',          active);
          link.classList.toggle('text-text-muted', !active);
        });
      }
    });
  }, { rootMargin: '-30% 0px -60% 0px' });

  sections.forEach(s => observer.observe(s));
}

// ============================================================
// FAQ ACCORDION
// ============================================================

function initFaq() {
  document.querySelectorAll('.faq-item').forEach(item => {
    const btn    = item.querySelector('.faq-btn');
    const answer = item.querySelector('.faq-answer');
    const icon   = item.querySelector('.faq-icon');
    if (!btn || !answer) return;

    btn.addEventListener('click', () => {
      const isOpen = !answer.classList.contains('hidden');
      // Close all others
      document.querySelectorAll('.faq-answer').forEach(a => a.classList.add('hidden'));
      document.querySelectorAll('.faq-icon').forEach(i => { if (i) i.textContent = 'add'; });
      // Toggle current
      if (!isOpen) {
        answer.classList.remove('hidden');
        if (icon) icon.textContent = 'remove';
      }
    });
  });
}
