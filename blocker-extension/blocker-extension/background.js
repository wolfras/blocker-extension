// background.js - Service Worker
// Manages dynamic blocking rules via chrome.declarativeNetRequest

const STORAGE_KEY = 'blocked_domains';

// Load domains from storage and rebuild all rules
async function rebuildRules() {
  const data = await chrome.storage.local.get(STORAGE_KEY);
  const domains = data[STORAGE_KEY] || [];

  // Remove all existing dynamic rules
  const existing = await chrome.declarativeNetRequest.getDynamicRules();
  const removeIds = existing.map(r => r.id);

  const addRules = [];
  let id = 1;

  for (const domain of domains) {
    const clean = domain.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/$/, '');
    if (!clean) continue;

    // Block bare domain
    addRules.push({
      id: id++,
      priority: 1,
      action: { type: 'block' },
      condition: {
        urlFilter: `||${clean}^`,
        resourceTypes: [
          'main_frame', 'sub_frame', 'stylesheet', 'script',
          'image', 'font', 'object', 'xmlhttprequest',
          'ping', 'csp_report', 'media', 'websocket', 'other'
        ]
      }
    });
  }

  await chrome.declarativeNetRequest.updateDynamicRules({
    removeRuleIds: removeIds,
    addRules: addRules
  });
}

// Add domains
async function blockDomains(domains) {
  const data = await chrome.storage.local.get(STORAGE_KEY);
  const existing = new Set(data[STORAGE_KEY] || []);
  let added = 0;

  for (const d of domains) {
    const clean = d.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/$/, '');
    if (clean && !existing.has(clean)) {
      existing.add(clean);
      added++;
    }
  }

  await chrome.storage.local.set({ [STORAGE_KEY]: [...existing] });
  await rebuildRules();
  return added;
}

// Remove specific domains
async function unblockDomains(domains) {
  const data = await chrome.storage.local.get(STORAGE_KEY);
  const existing = new Set(data[STORAGE_KEY] || []);
  const toRemove = new Set(domains.map(d => d.trim().toLowerCase()));

  for (const d of toRemove) existing.delete(d);

  await chrome.storage.local.set({ [STORAGE_KEY]: [...existing] });
  await rebuildRules();
  return toRemove.size;
}

// Remove all domains
async function unblockAll() {
  await chrome.storage.local.set({ [STORAGE_KEY]: [] });
  const existing = await chrome.declarativeNetRequest.getDynamicRules();
  await chrome.declarativeNetRequest.updateDynamicRules({
    removeRuleIds: existing.map(r => r.id),
    addRules: []
  });
}

// Get all blocked domains
async function getBlockedDomains() {
  const data = await chrome.storage.local.get(STORAGE_KEY);
  return (data[STORAGE_KEY] || []).sort();
}

// Message listener from popup
chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  (async () => {
    try {
      switch (msg.action) {
        case 'block':
          sendResponse({ ok: true, added: await blockDomains(msg.domains) });
          break;
        case 'unblock':
          sendResponse({ ok: true, removed: await unblockDomains(msg.domains) });
          break;
        case 'unblockAll':
          await unblockAll();
          sendResponse({ ok: true });
          break;
        case 'getBlocked':
          sendResponse({ ok: true, domains: await getBlockedDomains() });
          break;
        default:
          sendResponse({ ok: false, error: 'Unknown action' });
      }
    } catch (e) {
      sendResponse({ ok: false, error: e.message });
    }
  })();
  return true; // keep channel open for async
});

// On install, initialize storage
chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get(STORAGE_KEY, data => {
    if (!data[STORAGE_KEY]) {
      chrome.storage.local.set({ [STORAGE_KEY]: [] });
    }
  });
});
