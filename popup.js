const STORAGE_KEY = 'sdt_enabled';
const PALETTE_KEY = 'sdt_palette';

const toggle = document.getElementById('darkToggle');
const statusDot = document.getElementById('statusDot');
const statusText = document.getElementById('statusText');
const paletteItems = document.querySelectorAll('.palette-item');

function updateStatus(enabled) {
  if (enabled) {
    statusDot.classList.remove('off');
    statusText.textContent = 'Actif sur cette page';
  } else {
    statusDot.classList.add('off');
    statusText.textContent = 'Désactivé';
  }
}

// Charger l'état
chrome.storage.local.get([STORAGE_KEY, PALETTE_KEY], (result) => {
  const enabled = result[STORAGE_KEY] !== false;
  const palette = result[PALETTE_KEY] || 'default';
  toggle.checked = enabled;
  updateStatus(enabled);
  paletteItems.forEach(item => {
    item.classList.toggle('active', item.dataset.palette === palette);
  });
});

// Toggle thème
toggle.addEventListener('change', () => {
  const enabled = toggle.checked;
  chrome.storage.local.set({ [STORAGE_KEY]: enabled });
  updateStatus(enabled);
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs[0]?.id) {
      chrome.tabs.sendMessage(tabs[0].id, { type: 'SDT_TOGGLE', enabled });
    }
  });
});

// Changer de palette
paletteItems.forEach(item => {
  item.addEventListener('click', () => {
    const paletteName = item.dataset.palette;
    paletteItems.forEach(i => i.classList.remove('active'));
    item.classList.add('active');
    chrome.storage.local.set({ [PALETTE_KEY]: paletteName });
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]?.id) {
        chrome.tabs.sendMessage(tabs[0].id, { type: 'SDT_PALETTE', paletteName });
      }
    });
  });
});
