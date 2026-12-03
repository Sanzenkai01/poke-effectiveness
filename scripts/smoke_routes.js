const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const baseUrl = String(process.argv[2] || 'http://127.0.0.1:8001').replace(/\/+$/, '');

const routes = [
  {
    path: '/',
    label: 'root',
    checks: [
      { pattern: /data-active-tab="pokemons"/i, description: 'pokemons active tab' },
      { pattern: /aria-label="Lista de Pokémon"/i, description: 'main pokemon grid' },
      { pattern: /data-global-search-ready="true"/i, description: 'global search initialized' }
    ]
  },
  {
    path: '/home',
    label: 'home',
    checks: [
      { pattern: /data-active-tab="pokemons"/i, description: 'legacy home redirects to pokemons' },
      { pattern: /aria-label="Lista de Pokémon"/i, description: 'main pokemon grid' }
    ]
  },
  {
    path: '/fossils',
    label: 'fossils',
    checks: [
      { pattern: /data-active-tab="fossils"/i, description: 'fossils active tab' }
    ]
  },
  {
    path: '/treinamento',
    label: 'treinamento',
    checks: [
      { pattern: /data-active-tab="calculator"/i, description: 'treinamento active tab' }
    ]
  },
  {
    path: '/boost',
    label: 'boost',
    checks: [
      { pattern: /data-active-tab="boost"/i, description: 'boost active tab' },
      { pattern: /id="boost-heading"/i, description: 'boost calculator heading' }
    ]
  },
  {
    path: '/pokemon',
    label: 'pokemon',
    checks: [
      { pattern: /data-active-tab="pokemons"/i, description: 'pokemon active tab' },
      { pattern: /aria-label="Lista de Pokémon"/i, description: 'unified pokemon grid' }
    ]
  },
  {
    path: '/pokemons',
    label: 'pokemons',
    checks: [
      { pattern: /data-active-tab="pokemons"/i, description: 'pokemons active tab' },
      { pattern: /aria-label="Lista de Pokémon"/i, description: 'canonical pokemon grid' }
    ]
  },
  {
    path: '/team-builder',
    label: 'team-builder',
    checks: [
      { pattern: /data-active-tab="team-builder"/i, description: 'team builder active tab' },
      { pattern: /id="team-builder-slots"/i, description: 'team builder slots' }
    ]
  },
  {
    path: '/planejador',
    label: 'legacy planner redirect',
    checks: [
      { pattern: /data-active-tab="pokemons"/i, description: 'redirect to pokemon catalog' },
      { pattern: /aria-label="Lista de Pokémon"/i, description: 'pokemon catalog loaded' }
    ]
  },
  {
    path: '/police-operation',
    label: 'police-operation',
    checks: [
      { pattern: /data-active-tab="police-operation"/i, description: 'police operation active tab' },
      { pattern: /id="content-police-operation"/i, description: 'police operation panel' },
      { pattern: /id="police-operation-rewards-title"/i, description: 'police operation rewards section' },
      { pattern: /<strong>8 Rockets<\/strong>/i, description: 'weekly Rocket limit' },
      { pattern: /<strong>1 investiga\u00e7\u00e3o<\/strong>/i, description: 'investigations per city' },
      { pattern: /<strong>5 Rockets<\/strong>/i, description: 'Easy quest progression' },
      { pattern: /<strong>Lv\. 150 \/ 8 Rockets<\/strong>/i, description: 'Medium quest progression' },
      { pattern: /<strong>Lv\. 200 \/ 16 Rockets<\/strong>/i, description: 'Hard quest progression' },
      { pattern: /<strong>Lv\. 250\+ \/ 40 Rockets<\/strong>/i, description: 'Expert quest progression' },
      { pattern: /<tr><td>Expert<\/td><td>125<\/td><td>25<\/td><\/tr>/i, description: 'Expert token rewards' },
      { pattern: /<tr><td>ADMIN<\/td><td>500<\/td><td>-<\/td><\/tr>/i, description: 'ADMIN token reward' },
      { pattern: /\(Informa\u00e7\u00f5es n\u00e3o divulgadas\)\./i, description: 'undisclosed recurring reward' }
    ]
  },
  {
    path: '/slowpoke-well',
    label: 'slowpoke-well',
    checks: [
      { pattern: /data-active-tab="slowpoke-well"/i, description: 'slowpoke well active tab' },
      { pattern: /id="content-slowpoke-well"/i, description: 'slowpoke well panel' },
      { pattern: /id="slowpoke-well-rewards-title"/i, description: 'slowpoke rewards section' }
    ]
  },
  {
    path: '/liga-pokemon',
    label: 'liga-pokemon',
    checks: [
      { pattern: /data-active-tab="liga-pokemon"/i, description: 'liga pokemon active tab' },
      { pattern: /id="content-liga-pokemon"/i, description: 'liga pokemon panel' },
      { pattern: /id="liga-pokemon-kanto-grid"/i, description: 'kanto capture grid' },
      { pattern: /id="liga-pokemon-victory-title"/i, description: 'victory road section' }
    ]
  },
  {
    path: '/fusao-de-held',
    label: 'fusao-de-held',
    checks: [
      { pattern: /data-active-tab="fusao-de-held"/i, description: 'fusao de held active tab' },
      { pattern: /id="content-fusao-de-held"/i, description: 'fusao de held panel' },
      { pattern: /id="held-fusion-cost-title"/i, description: 'fusao de held costs section' }
    ]
  },
  {
    path: '/helds',
    label: 'helds',
    checks: [
      { pattern: /data-active-tab="helds"/i, description: 'helds active tab' },
      { pattern: /id="content-helds"/i, description: 'helds panel' },
      { pattern: /id="primary-helds-title"/i, description: 'primary helds section' },
      { pattern: />Gems<\/h4>/i, description: 'gems section' },
      { pattern: /id="boss-consumables-title"/i, description: 'boss consumables section' }
    ]
  },
  {
    path: '/profissoes',
    label: 'profissoes',
    checks: [
      { pattern: /data-active-tab="profissoes"/i, description: 'profissoes active tab' },
      { pattern: /id="content-profissoes"/i, description: 'profissoes panel' },
      { pattern: /data-profession-select="designer"/i, description: 'designer selection card' },
      { pattern: /data-profession-select="breeder"/i, description: 'breeder selection card' },
      { pattern: /data-profession-select="photographer"/i, description: 'photographer selection card' },
      { pattern: /data-profession-select="researcher"/i, description: 'researcher selection card' }
    ]
  },
  {
    path: '/bosses-info',
    label: 'bosses-info',
    checks: [
      { pattern: /data-active-tab="bosses-info"/i, description: 'bosses info active tab' },
      { pattern: /id="content-bosses-info"/i, description: 'bosses info panel' },
      { pattern: /id="bosses-info-grid"/i, description: 'bosses info grid' }
    ]
  },
  {
    path: '/passe-de-batalha',
    label: 'passe-de-batalha',
    checks: [
      { pattern: /data-active-tab="passe-de-batalha"/i, description: 'battle pass active tab' },
      { pattern: /class="sidebar-sublink is-active"[^>]*data-nav-target="passe-de-batalha"/i, description: 'battle pass selected sidebar link' }
    ]
  },
  {
    path: '/pokebolas',
    label: 'pokebolas',
    checks: [
      { pattern: /data-active-tab="pokebolas"/i, description: 'pokebolas active tab' },
      { pattern: /class="sidebar-sublink is-active"[^>]*data-nav-target="pokebolas"/i, description: 'pokebolas selected sidebar link' },
      { pattern: /class="pokebolas-recipe__pokemon-image"/i, description: 'pokebolas pokemon recipe images' }
    ]
  },
  {
    path: '/pescaria',
    label: 'pescaria',
    checks: [
      { pattern: /data-active-tab="pescaria"/i, description: 'fishing active tab' },
      { pattern: /class="sidebar-sublink is-active"[^>]*data-nav-target="pescaria"/i, description: 'fishing selected sidebar link' }
    ]
  },
  {
    path: '/trainer-plus',
    label: 'trainer-plus',
    checks: [
      { pattern: /data-active-tab="trainer-plus"/i, description: 'Trainer Plus active tab' },
      { pattern: /class="sidebar-sublink is-active"[^>]*data-nav-target="trainer-plus"/i, description: 'Trainer Plus selected sidebar link' },
      { pattern: /<h1 id="trainer-plus-title">Trainer Plus<\/h1>/i, description: 'Trainer Plus page heading' },
      { pattern: /id="trainer-plus-points"[^>]*max="7600"/i, description: 'level 6 progress requirement' },
      { pattern: /class="trainer-plus-progress__intro"/i, description: 'progress section introduction' },
      { pattern: /data-level="8"/i, description: 'level 8 bonus tooltip' },
      { pattern: /id="trainer-plus-charm-bonus"[^>]*>\+2%/i, description: 'level 6 Shiny Charm bonus' }
    ]
  },
  {
    path: '/streamers',
    label: 'streamers',
    checks: [
      { pattern: /data-active-tab="streamers"/i, description: 'streamers active tab' },
      { pattern: /id="streamer-grid"/i, description: 'streamer grid' }
    ]
  },
  {
    path: '/youtube',
    label: 'youtube',
    checks: [
      { pattern: /data-active-tab="community"/i, description: 'youtube active tab' },
      { pattern: /id="community-video-frame"/i, description: 'community player iframe' }
    ]
  },
  {
    path: '/hoopa',
    label: 'hoopa',
    checks: [
      { pattern: /data-active-tab="bosses"/i, description: 'bosses active tab' },
      { pattern: /data-boss-mode="hoopa"/i, description: 'hoopa boss mode' },
      { pattern: /id="speedster-grid"[^>]*data-boss-mode="hoopa"/i, description: 'hoopa boss grid rendered' },
      { pattern: /class="speedster-card(?:\s|")/i, description: 'hoopa boss cards rendered' }
    ]
  },
  {
    path: '/hoopa/mega-absol',
    label: 'hoopa-mega-absol',
    checks: [
      { pattern: /id="speedster-modal"[^>]*aria-hidden="false"|aria-hidden="false"[^>]*id="speedster-modal"/i, description: 'mega absol modal open' },
      { pattern: /Picks para Mega Absol/i, description: 'mega absol recommendation target' },
      { pattern: /speedster-reco-name[^>]*>Dedenne</i, description: 'instinct speedster recommendation' },
      { pattern: /speedster-reco-name[^>]*>Dachsbun</i, description: 'mystic speedster recommendation' },
      { pattern: /speedster-reco-name[^>]*>Heracross</i, description: 'valor automatic recommendation' }
    ]
  },
  {
    path: '/champion',
    label: 'champion',
    checks: [
      { pattern: /data-active-tab="bosses"/i, description: 'bosses active tab' },
      { pattern: /data-boss-mode="champion"/i, description: 'champion boss mode' },
      { pattern: /id="speedster-grid"[^>]*data-boss-mode="champion"/i, description: 'champion boss grid rendered' },
      { pattern: /class="boss-role-card(?:\s|")/i, description: 'champion boss cards rendered' }
    ]
  },
  {
    path: '/mewtwo',
    label: 'mewtwo',
    checks: [
      { pattern: /data-active-tab="bosses"/i, description: 'bosses active tab' },
      { pattern: /data-boss-mode="mew2"/i, description: 'mewtwo boss mode' }
    ]
  },
  {
    path: '/ranger-bosses',
    label: 'ranger-bosses',
    checks: [
      { pattern: /data-active-tab="bosses"/i, description: 'bosses active tab' },
      { pattern: /data-boss-mode="special"/i, description: 'special boss mode' },
      { pattern: /id="speedster-grid"[^>]*data-boss-mode="special"/i, description: 'ranger boss grid rendered' },
      { pattern: /class="speedster-card(?:\s|")/i, description: 'ranger boss cards rendered' },
      { pattern: /Ranger Bosses/i, description: 'ranger bosses label' }
    ]
  },
  {
    path: '/main-quest',
    label: 'main-quest',
    checks: [
      { pattern: /data-active-tab="bosses"/i, description: 'bosses active tab' },
      { pattern: /data-boss-mode="mainquest"/i, description: 'main quest boss mode' },
      { pattern: /Main Quest/i, description: 'main quest label' }
    ]
  },
  {
    path: '/horizons',
    label: 'horizons',
    checks: [
      { pattern: /data-active-tab="bosses"/i, description: 'bosses active tab' },
      { pattern: /data-boss-mode="horizons"/i, description: 'horizons boss mode' },
      { pattern: /id="speedster-grid"[^>]*data-boss-mode="horizons"/i, description: 'horizons boss grid rendered' },
      { pattern: /class="horizons-board"/i, description: 'horizons selectors rendered' }
    ]
  }
];

function collectPlaywrightBrowserCandidates() {
  const localAppData = process.env.LOCALAPPDATA || '';
  if (!localAppData) return [];

  const playwrightRoot = path.join(localAppData, 'ms-playwright');
  if (!fs.existsSync(playwrightRoot)) return [];

  return fs.readdirSync(playwrightRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && entry.name.startsWith('chromium-'))
    .sort((a, b) => b.name.localeCompare(a.name, undefined, { numeric: true }))
    .flatMap((entry) => ([
      path.join(playwrightRoot, entry.name, 'chrome-win64', 'chrome.exe'),
      path.join(playwrightRoot, entry.name, 'chrome-win', 'chrome.exe')
    ]));
}

function findBrowserBinary() {
  const manual = String(process.env.SMOKE_BROWSER || '').trim();
  const candidates = [
    manual,
    ...collectPlaywrightBrowserCandidates(),
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
  ].filter(Boolean);

  return candidates.find((candidate) => fs.existsSync(candidate)) || '';
}

function fetchWithHeadlessBrowser(browserPath, url) {
  const sharedArgs = ['--disable-gpu', '--virtual-time-budget=15000', '--dump-dom', url];
  const candidateArgSets = [
    ['--headless=new', ...sharedArgs],
    ['--headless', ...sharedArgs]
  ];

  for (const args of candidateArgSets) {
    const result = spawnSync(browserPath, args, {
      encoding: 'utf8',
      timeout: 45000,
      windowsHide: true,
      maxBuffer: 8 * 1024 * 1024
    });

    if (result.status === 0 && result.stdout) {
      return result.stdout;
    }
  }

  throw new Error(`Nao foi possivel obter o DOM renderizado com ${browserPath}`);
}

async function assertHttpOk(url) {
  const response = await fetch(url, { redirect: 'follow', headers: { connection: 'close' } });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status} em ${url}`);
  }
  await response.arrayBuffer();
}

async function assertPanelAssets() {
  const appHtml = fs.readFileSync(path.join(__dirname, '..', 'app.html'), 'utf8');
  const panelTags = [...appHtml.matchAll(/<div\b[^>]*\bdata-panel-fragment="[^"]+"[^>]*>/g)];
  let stylesheetsChecked = 0;

  for (const [tag] of panelTags) {
    const name = tag.match(/\bdata-panel-fragment="([^"]+)"/)?.[1] || '';
    const fragmentPath = tag.match(/\bdata-panel-fragment-path="([^"]+)"/)?.[1] || '';
    if (!name || !fragmentPath) {
      throw new Error(`Caminho ausente para o painel "${name || 'sem nome'}" em app.html.`);
    }

    const fragmentUrl = new URL(`${fragmentPath}.html`, `${baseUrl}/`).toString();
    await assertHttpOk(fragmentUrl);

    const panelStyles = tag.match(/\bdata-panel-fragment-styles="([^"]+)"/)?.[1];
    if (panelStyles === 'none') continue;

    const stylesheetUrl = new URL(`${fragmentPath}.css`, `${baseUrl}/`).toString();
    await assertHttpOk(stylesheetUrl);
    stylesheetsChecked++;
  }

  if (panelTags.length === 0) {
    throw new Error('Nenhum painel lazy-loaded encontrado em app.html.');
  }

  console.log(`OK assets dos painéis -> ${panelTags.length} HTML, ${stylesheetsChecked} CSS`);
}

async function assertRemovedPagesAndSharedMap() {
  const appHtml = fs.readFileSync(path.join(__dirname, '..', 'app.html'), 'utf8');
  const removedPanelIds = [
    'content-effectiveness',
    'content-catch',
    'content-cla',
    'content-times',
    'content-rotom-phone',
    'content-faction-hunts'
  ];
  const removedNavTargets = [
    'effectiveness',
    'catch',
    'cla',
    'times',
    'rotom-phone',
    'police-expeditions',
    'mapa-interativo'
  ];

  removedPanelIds.forEach((id) => {
    if (new RegExp(`\\bid="${id}"`, 'i').test(appHtml)) {
      throw new Error(`Painel removido ainda declarado em app.html: ${id}`);
    }
  });
  removedNavTargets.forEach((target) => {
    if (new RegExp(`\\bdata-nav-target="${target}"`, 'i').test(appHtml)) {
      throw new Error(`Navegação removida ainda declarada em app.html: ${target}`);
    }
  });

  const sharedMapPanel = appHtml.match(/<div\b[^>]*\bid="content-mapa-interativo"[^>]*>/i)?.[0] || '';
  if (!sharedMapPanel
    || !/\bhidden\b/i.test(sharedMapPanel)
    || !/\bdata-panel-internal="true"/i.test(sharedMapPanel)
    || /\bdata-nav-target=/i.test(sharedMapPanel)) {
    throw new Error('Painel interno do mapa compartilhado ausente ou exposto como navegação.');
  }

  const removedPageFiles = [
    'tipos/index.html', 'tipos/effectiveness.html',
    'catch/index.html', 'catch/catch.html',
    'cla/index.html', 'cla/cla.html',
    'mapa-interativo/index.html',
    'times/index.html', 'times/times.html',
    'rotom-phone/index.html', 'rotom-phone/rotom-phone.html',
    'police-expeditions/index.html', 'police-expeditions/faction-hunts.html'
  ];
  removedPageFiles.forEach((file) => {
    if (fs.existsSync(path.join(__dirname, '..', file))) {
      throw new Error(`Arquivo de página removida ainda existe: ${file}`);
    }
  });

  for (const asset of [
    'mapa-interativo/mapa-interativo.css?v=20261105-map-reduced-motion-v1',
    'mapa-interativo/mapa-interativo.js?v=20261116-capture-tier-broke-v1'
  ]) {
    await assertHttpOk(new URL(asset, `${baseUrl}/`).toString());
  }

  console.log('OK páginas removidas e recursos compartilhados do mapa');
}

async function main() {
  const browserPath = findBrowserBinary();
  if (!browserPath) {
    throw new Error('Nenhum navegador compativel encontrado para smoke test headless.');
  }

  console.log(`Usando navegador: ${browserPath}`);
  await assertPanelAssets();
  await assertRemovedPagesAndSharedMap();

  for (const route of routes) {
    const url = new URL(`${baseUrl}${route.path}`);
    url.searchParams.set('skipCounter', '1');
    const routeUrl = url.toString();
    await assertHttpOk(routeUrl);
    const dom = fetchWithHeadlessBrowser(browserPath, routeUrl);

    route.checks.forEach((check) => {
      if (!check.pattern.test(dom)) {
        throw new Error(`${route.label}: marcador ausente (${check.description}) em ${routeUrl}`);
      }
    });

    console.log(`OK ${route.label} -> ${routeUrl}`);
  }
}

main().catch((error) => {
  console.error(`Smoke routes failed: ${error.message}`);
  process.exitCode = 1;
});
