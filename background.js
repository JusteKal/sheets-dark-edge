// Background service worker - Sheets Dark Theme
chrome.runtime.onInstalled.addListener(() => {
  // Activé par défaut à l'installation
  chrome.storage.local.set({ sdt_enabled: true });
});
