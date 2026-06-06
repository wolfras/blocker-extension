// popup.js

// ── DOM refs ────────────────────────────────
const domainInput   = document.getElementById('domainInput');
const blockBtn      = document.getElementById('blockBtn');
const unblockAllBtn = document.getElementById('unblockAllBtn');
const domainList    = document.getElementById('domainList');
const searchInput   = document.getElementById('searchInput');
const statusText    = document.getElementById('statusText');
const statusDot     = document.getElementById('statusDot');
const badgeNum      = document.getElementById('badgeNum');
const countPill     = document.getElementById('countPill');
const wwwToggle     = document.getElementById('wwwToggle');

let allDomains = [];

// ── STATUS ──────────────────────────────────
function setStatus(msg, type = 'ok') {
  statusText.textContent = msg;
  statusDot.className = 'status-dot' + (type === 'loading' ? ' loading' : type === 'error' ? ' error' : '');
}

// ── BADGE ────────────────────────────────────
function updateBadge(n) {
  badgeNum.textContent = n;
  badgeNum.className = 'badge-num' + (n === 0 ? ' zero' : '');
  countPill.textContent = n;
}

// ── TABS ─────────────────────────────────────
document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById('panel-' + tab.dataset.tab).classList.add('active');
    if (tab.dataset.tab === 'manage') loadList();
  });
});

// ── QUICK CHIPS ──────────────────────────────
document.querySelectorAll('.quick-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    const domain = chip.dataset.domain;
    const lines = domainInput.value.trim().split('\n').map(l => l.trim()).filter(Boolean);
    if (!lines.includes(domain)) {
      domainInput.value = lines.length ? lines.join('\n') + '\n' + domain : domain;
    }
    chip.classList.add('added');
    setTimeout(() => chip.classList.remove('added'), 1200);
  });
});

// ── BLOCK BUTTON ─────────────────────────────
blockBtn.addEventListener('click', async () => {
  const raw = domainInput.value.trim().split('\n').map(l => l.trim()).filter(Boolean);
  if (raw.length === 0) {
    setStatus('Enter at least one domain', 'error');
    return;
  }

  // Optionally add www. variants
  const domains = [];
  for (const d of raw) {
    const clean = d.replace(/^https?:\/\//, '').replace(/\/$/, '').toLowerCase();
    domains.push(clean);
    if (wwwToggle.checked && !clean.startsWith('www.')) {
      domains.push('www.' + clean);
    }
  }

  blockBtn.disabled = true;
  setStatus('Blocking ' + raw.length + ' domain(s)...', 'loading');

  const resp = await chrome.runtime.sendMessage({ action: 'block', domains });

  blockBtn.disabled = false;

  if (resp.ok) {
    domainInput.value = '';
    setStatus(resp.added + ' new domain(s) blocked');
    await loadList();
    // Flash chips back to neutral
    document.querySelectorAll('.quick-chip').forEach(c => c.classList.remove('added'));
  } else {
    setStatus('Error: ' + resp.error, 'error');
  }
});

// ── UNBLOCK ALL ───────────────────────────────
unblockAllBtn.addEventListener('click', async () => {
  if (allDomains.length === 0) {
    setStatus('Nothing to unblock');
    return;
  }

  const confirmed = confirm(`Remove all ${allDomains.length} blocked domain(s)?`);
  if (!confirmed) return;

  unblockAllBtn.disabled = true;
  setStatus('Removing all blocks...', 'loading');

  const resp = await chrome.runtime.sendMessage({ action: 'unblockAll' });

  unblockAllBtn.disabled = false;

  if (resp.ok) {
    setStatus('All blocks removed');
    await loadList();
  } else {
    setStatus('Error: ' + resp.error, 'error');
  }
});

// ── DOMAIN LIST ───────────────────────────────
async function loadList() {
  const resp = await chrome.runtime.sendMessage({ action: 'getBlocked' });
  if (!resp.ok) { setStatus('Failed to load list', 'error'); return; }

  allDomains = resp.domains;
  updateBadge(allDomains.length);
  renderList(allDomains);
}

function renderList(domains) {
  if (domains.length === 0) {
    domainList.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">🛡️</div>
        <div class="empty-text">No domains blocked yet.<br>Go to the Block tab to add some.</div>
      </div>`;
    return;
  }

  domainList.innerHTML = domains.map(d => `
    <div class="domain-item" data-domain="${d}">
      <div class="domain-dot"></div>
      <div class="domain-name" title="${d}">${d}</div>
      <button class="domain-remove" data-domain="${d}" title="Unblock">&#x2715;</button>
    </div>
  `).join('');

  // Attach remove listeners
  domainList.querySelectorAll('.domain-remove').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const domain = btn.dataset.domain;
      btn.disabled = true;
      setStatus('Removing ' + domain + '...', 'loading');

      const resp = await chrome.runtime.sendMessage({ action: 'unblock', domains: [domain] });

      if (resp.ok) {
        setStatus('Unblocked: ' + domain);
        await loadList();
      } else {
        setStatus('Error: ' + resp.error, 'error');
        btn.disabled = false;
      }
    });
  });
}

// ── SEARCH FILTER ─────────────────────────────
searchInput.addEventListener('input', () => {
  const q = searchInput.value.trim().toLowerCase();
  const filtered = q ? allDomains.filter(d => d.includes(q)) : allDomains;
  renderList(filtered);
});

// ── INIT ─────────────────────────────────────
(async () => {
  await loadList();
  setStatus('Ready - ' + allDomains.length + ' domain(s) active');
})();
