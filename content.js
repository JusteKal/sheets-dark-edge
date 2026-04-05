// Sheets Dark Theme v2 - Content Script
(function () {
  const STORAGE_KEY = 'sdt_enabled';
  const PALETTE_KEY = 'sdt_palette';

  const palettes = {
    default: { bg0: '#1a1b1e', bg1: '#1e1f22', bg2: '#25262b', bg3: '#2c2d31', bg4: '#373a40' },
    midnight: { bg0: '#0d1117', bg1: '#161b22', bg2: '#1c2128', bg3: '#22272e', bg4: '#2d333b' },
    ocean:    { bg0: '#0f1923', bg1: '#162030', bg2: '#1c2a3d', bg3: '#22344a', bg4: '#2e4460' },
    forest:   { bg0: '#0d1f0d', bg1: '#132013', bg2: '#182818', bg3: '#1e301e', bg4: '#274027' },
    mocha:    { bg0: '#1c1410', bg1: '#231a14', bg2: '#2a2018', bg3: '#31261c', bg4: '#3e3024' },
    slate:    { bg0: '#1e2030', bg1: '#252739', bg2: '#2a2d3e', bg3: '#30344a', bg4: '#3a3f58' },
  };

  function applyPalette(name) {
    const p = palettes[name] || palettes.default;
    const root = document.documentElement;
    root.style.setProperty('--sdt-bg-0', p.bg0);
    root.style.setProperty('--sdt-bg-1', p.bg1);
    root.style.setProperty('--sdt-bg-2', p.bg2);
    root.style.setProperty('--sdt-bg-3', p.bg3);
    root.style.setProperty('--sdt-bg-4', p.bg4);
    root.style.setProperty('--sdt-border', p.bg4);
  }

  function applyTheme(enabled, palette) {
    if (enabled) {
      document.body.classList.add('sdt-dark');
      applyPalette(palette || 'default');
    } else {
      document.body.classList.remove('sdt-dark');
    }
  }

  // Charger l'état depuis le storage
  chrome.storage.local.get([STORAGE_KEY, PALETTE_KEY], (result) => {
    const enabled = result[STORAGE_KEY] !== false;
    const palette = result[PALETTE_KEY] || 'default';
    applyTheme(enabled, palette);
  });

  // Écouter les changements depuis le popup
  chrome.runtime.onMessage.addListener((message) => {
    if (message.type === 'SDT_TOGGLE') {
      chrome.storage.local.get([PALETTE_KEY], (r) => {
        applyTheme(message.enabled, r[PALETTE_KEY] || 'default');
      });
    }
    if (message.type === 'SDT_PALETTE') {
      applyPalette(message.paletteName);
    }
  });

  // Ré-appliquer après les chargements dynamiques de Google Sheets
  const observer = new MutationObserver(() => {
    chrome.storage.local.get([STORAGE_KEY, PALETTE_KEY], (result) => {
      const enabled = result[STORAGE_KEY] !== false;
      const palette = result[PALETTE_KEY] || 'default';
      if (enabled && !document.body.classList.contains('sdt-dark')) {
        applyTheme(true, palette);
      }
    });
  });

  observer.observe(document.documentElement, { childList: true, subtree: false });
})();
