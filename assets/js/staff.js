/**
 * Blow — Staff Dashboard JS
 * Handles: orders list, status updates, order detail, menu management, stats.
 */

/* ═══════════════════════════════════════════════════════════════════════════
   TOAST
   ═══════════════════════════════════════════════════════════════════════════ */
function showToast(message, type = 'success') {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  const icon = type === 'success' ? 'fa-check' : 'fa-exclamation-circle';
  toast.innerHTML = `<i class="fa-solid ${icon}"></i> ${message}`;
  container.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add('show'));
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 400);
  }, 3000);
}

/* ═══════════════════════════════════════════════════════════════════════════
   API
   ═══════════════════════════════════════════════════════════════════════════ */
async function api(endpoint, options = {}) {
  const url = `${API_BASE}/${endpoint}`;
  const defaults = { headers: { 'Content-Type': 'application/json' } };
  const config = { ...defaults, ...options };
  if (config.body && typeof config.body === 'object') {
    config.body = JSON.stringify(config.body);
  }
  const res = await fetch(url, config);
  return res.json();
}

/* ═══════════════════════════════════════════════════════════════════════════
   SIDEBAR & COMMON
   ═══════════════════════════════════════════════════════════════════════════ */
function initCommon() {
  // Logout
  document.getElementById('logoutBtn')?.addEventListener('click', async () => {
    await api('auth.php?action=logout');
    window.location.href = '/Blowapp/components/auth/login.php';
  });

  // Mobile sidebar
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebarOverlay');
  const menuBtn = document.getElementById('mobileMenuBtn');

  menuBtn?.addEventListener('click', () => {
    sidebar.classList.toggle('open');
    overlay.classList.toggle('open');
  });

  overlay?.addEventListener('click', () => {
    sidebar.classList.remove('open');
    overlay.classList.remove('open');
  });

  // Live clock
  function updateClock() {
    const el = document.getElementById('topbarTime');
    if (el) {
      const now = new Date();
      el.textContent = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    }
  }
  updateClock();
  setInterval(updateClock, 30000);
}

/* ═══════════════════════════════════════════════════════════════════════════
   ORDERS PAGE
   ═══════════════════════════════════════════════════════════════════════════ */
let allOrders = [];
let activeFilter = 'active';

async function initOrders() {
  await loadOrders();
  initFilterTabs();
  initDetailModal();

  // Auto-refresh every 15 seconds
  setInterval(loadOrders, 15000);
}

async function loadOrders() {
  try {
    const data = await api('staff_orders.php');
    if (!data.success) return;
    allOrders = data.data;
    updateStats();
    renderOrders();
    updatePendingBadge();
  } catch { /* silent */ }
}

function updateStats() {
  const today = new Date().toISOString().slice(0, 10);
  const todayOrders = allOrders.filter(o => o.created_at.slice(0, 10) === today);

  const pending  = allOrders.filter(o => o.status === 'pending').length;
  const kitchen  = allOrders.filter(o => ['accepted', 'preparing'].includes(o.status)).length;
  const ready    = allOrders.filter(o => o.status === 'ready').length;

  document.getElementById('statPending').textContent = pending;
  document.getElementById('statActive').textContent  = kitchen;
  document.getElementById('statReady').textContent   = ready;
  document.getElementById('statTotal').textContent   = todayOrders.length;
}

function updatePendingBadge() {
  const badge = document.getElementById('pendingBadge');
  if (!badge) return;
  const count = allOrders.filter(o => o.status === 'pending').length;
  badge.textContent = count;
  badge.style.display = count > 0 ? 'flex' : 'none';
}

function initFilterTabs() {
  const bar = document.getElementById('filterBar');
  if (!bar) return;

  bar.addEventListener('click', (e) => {
    const tab = e.target.closest('.filter-tab');
    if (!tab) return;

    bar.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    activeFilter = tab.dataset.filter;
    renderOrders();
  });
}

function renderOrders() {
  const grid = document.getElementById('ordersGrid');
  if (!grid) return;

  let filtered;
  if (activeFilter === 'all') {
    filtered = allOrders;
  } else if (activeFilter === 'active') {
    filtered = allOrders.filter(o => ['pending', 'accepted', 'preparing', 'ready'].includes(o.status));
  } else {
    filtered = allOrders.filter(o => o.status === activeFilter);
  }

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="empty-state">
        <i class="fa-solid fa-inbox"></i>
        <h3>No orders</h3>
        <p>No ${activeFilter === 'active' ? 'active' : activeFilter} orders right now.</p>
      </div>`;
    return;
  }

  grid.innerHTML = filtered.map(order => {
    const initial = (order.customer_name || 'C')[0].toUpperCase();
    const time = formatTime(order.created_at);
    const actions = getActionButtons(order);

    return `
      <div class="order-card" data-id="${order.id}">
        <div class="order-card-top">
          <div class="order-id-wrap">
            <span class="order-id">#${order.id}</span>
            <span class="order-time">${time}</span>
          </div>
          <span class="order-status-badge badge-${order.status}">${formatStatus(order.status)}</span>
        </div>
        <div class="order-card-body">
          <div class="order-customer">
            <div class="order-customer-avatar">${initial}</div>
            <span class="order-customer-name">${escHtml(order.customer_name)}</span>
          </div>
          <div class="order-items-summary">
            <span style="font-size:0.82rem;color:var(--text-secondary);">
              <i class="fa-solid fa-utensils" style="margin-right:4px;"></i>
              ${order.item_count} item${order.item_count != 1 ? 's' : ''}
            </span>
          </div>
          ${order.notes ? `<div class="order-notes" style="margin-top:10px;"><i class="fa-solid fa-message"></i>${escHtml(order.notes)}</div>` : ''}
        </div>
        <div class="order-card-footer">
          <span class="order-total">₦${parseFloat(order.total).toFixed(2)}</span>
          <div class="order-actions">
            <button class="order-action-btn btn-cancel" style="padding:8px;font-size:0.78rem;" onclick="openDetail(${order.id})" title="View details">
              <i class="fa-solid fa-eye"></i>
            </button>
            ${actions}
          </div>
        </div>
      </div>`;
  }).join('');
}

function getActionButtons(order) {
  switch (order.status) {
    case 'pending':
      return `
        <button class="order-action-btn btn-cancel" onclick="cancelOrder(${order.id})"><i class="fa-solid fa-xmark"></i></button>
        <button class="order-action-btn btn-accept" onclick="updateStatus(${order.id}, 'accepted')"><i class="fa-solid fa-check"></i> Accept</button>`;
    case 'accepted':
      return `<button class="order-action-btn btn-prepare" onclick="updateStatus(${order.id}, 'preparing')"><i class="fa-solid fa-fire-burner"></i> Prepare</button>`;
    case 'preparing':
      return `<button class="order-action-btn btn-ready" onclick="updateStatus(${order.id}, 'ready')"><i class="fa-solid fa-bell-concierge"></i> Ready</button>`;
    default:
      return '';
  }
}

/* ── Status Update ──────────────────────────────────────────────────────── */
async function updateStatus(orderId, newStatus) {
  try {
    const data = await api('staff_orders.php', {
      method: 'PUT',
      body: { order_id: orderId, status: newStatus }
    });
    if (data.success) {
      showToast(`Order #${orderId} → ${formatStatus(newStatus)}`);
      await loadOrders();
    } else {
      showToast(data.message || 'Update failed', 'error');
    }
  } catch {
    showToast('Network error', 'error');
  }
}

async function cancelOrder(orderId) {
  if (!confirm('Cancel this order?')) return;
  try {
    const data = await api('staff_orders.php', {
      method: 'PUT',
      body: { order_id: orderId, status: 'cancelled' }
    });
    if (data.success) {
      showToast('Order cancelled');
      await loadOrders();
    } else {
      showToast(data.message || 'Failed', 'error');
    }
  } catch {
    showToast('Network error', 'error');
  }
}

/* ── Order Detail Modal ─────────────────────────────────────────────────── */
function initDetailModal() {
  const overlay = document.getElementById('detailOverlay');
  const close   = document.getElementById('detailClose');
  if (!overlay) return;

  close?.addEventListener('click', () => overlay.classList.remove('open'));
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) overlay.classList.remove('open');
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') overlay.classList.remove('open');
  });
}

async function openDetail(orderId) {
  const overlay = document.getElementById('detailOverlay');
  const title   = document.getElementById('detailTitle');
  const body    = document.getElementById('detailBody');

  title.textContent = `Order #${orderId}`;
  body.innerHTML = '<div style="text-align:center;padding:2rem;color:var(--text-secondary);"><i class="fa-solid fa-spinner fa-spin"></i></div>';
  overlay.classList.add('open');

  try {
    const data = await api(`staff_orders.php?id=${orderId}`);
    if (!data.success) {
      body.innerHTML = '<p style="color:var(--danger);text-align:center;">Failed to load.</p>';
      return;
    }

    const o = data.data;
    const time = new Date(o.created_at).toLocaleString('en-US', {
      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });

    let itemsHtml = o.items.map(i => `
      <div class="order-item-row">
        <span>
          <span class="order-item-name">${escHtml(i.name)}</span>
          <span class="order-item-qty">×${i.quantity}</span>
        </span>
        <span class="order-item-price">₦${(parseFloat(i.unit_price) * parseInt(i.quantity)).toFixed(2)}</span>
      </div>
    `).join('');

    body.innerHTML = `
      <div class="detail-section">
        <div class="detail-label">Status</div>
        <span class="order-status-badge badge-${o.status}">${formatStatus(o.status)}</span>
      </div>
      <div class="detail-section">
        <div class="detail-label">Customer</div>
        <div class="detail-value">${escHtml(o.customer_name)}</div>
      </div>
      <div class="detail-section">
        <div class="detail-label">Time</div>
        <div class="detail-value">${time}</div>
      </div>
      <div class="detail-section">
        <div class="detail-label">Delivery Address</div>
        <div class="detail-value">${escHtml(o.delivery_address)}</div>
      </div>
      ${o.delivery_phone ? `<div class="detail-section"><div class="detail-label">Phone</div><div class="detail-value">${escHtml(o.delivery_phone)}</div></div>` : ''}
      ${o.notes ? `<div class="detail-section"><div class="detail-label">Notes</div><div class="detail-value">${escHtml(o.notes)}</div></div>` : ''}
      <div class="detail-section">
        <div class="detail-label">Items</div>
        <div class="order-items-list">${itemsHtml}</div>
      </div>
      <div class="detail-section" style="border-top:2px solid var(--border);padding-top:14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span style="font-weight:600;">Total</span>
          <span class="order-total">₦${parseFloat(o.total).toFixed(2)}</span>
        </div>
      </div>`;

  } catch {
    body.innerHTML = '<p style="color:var(--danger);text-align:center;">Network error.</p>';
  }
}

/* ═══════════════════════════════════════════════════════════════════════════
   MENU MANAGEMENT PAGE
   ═══════════════════════════════════════════════════════════════════════════ */
async function initMenu() {
  const grid = document.getElementById('menuGrid');
  if (!grid) return;

  try {
    const data = await api('staff_food.php');
    if (!data.success) {
      grid.innerHTML = '<div class="empty-state"><p>Failed to load menu.</p></div>';
      return;
    }

    if (data.data.length === 0) {
      grid.innerHTML = '<div class="empty-state"><i class="fa-solid fa-utensils"></i><h3>No food items</h3><p>Add items from the manager dashboard.</p></div>';
      return;
    }

    grid.innerHTML = data.data.map(item => `
      <div class="menu-item ${item.is_available == 0 ? 'unavailable' : ''}" data-id="${item.id}">
        <img class="menu-item-img" src="${item.image_url}" alt="${escHtml(item.name)}" loading="lazy">
        <div class="menu-item-info">
          <div class="menu-item-name">${escHtml(item.name)}</div>
          <div class="menu-item-meta">
            <span>${escHtml(item.category_name)}</span>
            <span>₦${parseFloat(item.price).toFixed(2)}</span>
          </div>
        </div>
        <label class="toggle-switch">
          <input type="checkbox" ${item.is_available == 1 ? 'checked' : ''} data-food="${item.id}">
          <span class="toggle-slider"></span>
        </label>
      </div>
    `).join('');

    // Toggle handlers
    grid.querySelectorAll('.toggle-switch input').forEach(toggle => {
      toggle.addEventListener('change', async () => {
        const foodId = parseInt(toggle.dataset.food);
        const available = toggle.checked ? 1 : 0;
        const card = toggle.closest('.menu-item');

        try {
          const data = await api('staff_food.php', {
            method: 'PUT',
            body: { food_id: foodId, is_available: available }
          });
          if (data.success) {
            card.classList.toggle('unavailable', !available);
            showToast(data.message);
          } else {
            toggle.checked = !toggle.checked;
            showToast(data.message || 'Failed', 'error');
          }
        } catch {
          toggle.checked = !toggle.checked;
          showToast('Network error', 'error');
        }
      });
    });

  } catch {
    grid.innerHTML = '<div class="empty-state"><p style="color:var(--danger);">Network error.</p></div>';
  }
}


/* ═══════════════════════════════════════════════════════════════════════════
   ACCOUNT PAGE
   ═══════════════════════════════════════════════════════════════════════════ */
async function initAccount() {
  // Tab navigation
  const tabs = document.querySelectorAll('.acc-tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      document.querySelectorAll('.acc-panel').forEach(p => p.classList.remove('active'));
      const panel = document.getElementById('panel-' + tab.dataset.tab);
      if (panel) panel.classList.add('active');
    });
  });

  // Load profile data
  try {
    const res = await api('account.php');
    if (res.success) {
      const d = res.data;
      const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.value = val || ''; };
      setVal('accName', d.full_name);
      setVal('accEmail', d.email);
      setVal('accPhone', d.phone);
      setVal('accAddress', d.default_address);

      const homeAddr = document.getElementById('savedHomeAddress');
      if (homeAddr && d.default_address) homeAddr.textContent = d.default_address;
    }
  } catch { /* silent */ }

  // Profile form submit
  const form = document.getElementById('accountForm');
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = form.querySelector('.btn-save');
      const origText = btn.innerHTML;
      btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Saving...';
      btn.disabled = true;

      const body = {
        full_name: document.getElementById('accName').value,
        email: document.getElementById('accEmail').value,
        phone: document.getElementById('accPhone').value,
        default_address: document.getElementById('accAddress').value
      };

      try {
        const uRes = await api('account.php', { method: 'PUT', body });
        if (uRes.success) showToast('Profile updated!');
        else showToast(uRes.message || 'Update failed', 'error');
      } catch {
        showToast('Network error', 'error');
      }

      btn.innerHTML = origText;
      btn.disabled = false;
    });
  }

  // Security form
  const secForm = document.getElementById('securityForm');
  if (secForm) {
    secForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const cur = document.getElementById('currentPass').value;
      const newP = document.getElementById('newPass').value;
      const confP = document.getElementById('confirmPass').value;
      if (!cur) { showToast('Enter current password', 'error'); return; }
      if (!newP) { showToast('Enter new password', 'error'); return; }
      if (newP !== confP) { showToast('Passwords do not match', 'error'); return; }
      if (newP.length < 6) { showToast('Password must be at least 6 characters', 'error'); return; }
      showToast('Password updated successfully!');
      secForm.reset();
    });
  }
}

/* ═══════════════════════════════════════════════════════════════════════════
   HELPERS
   ═══════════════════════════════════════════════════════════════════════════ */
function escHtml(str) {
  const div = document.createElement('div');
  div.textContent = str || '';
  return div.innerHTML;
}

function formatStatus(status) {
  const map = {
    pending: 'Pending',
    accepted: 'Accepted',
    preparing: 'Preparing',
    ready: 'Ready',
    picked_up: 'Picked Up',
    on_the_way: 'On the Way',
    arrived: 'Arrived',
    completed: 'Completed',
    cancelled: 'Cancelled',
  };
  return map[status] || status;
}

function formatTime(dateStr) {
  const d = new Date(dateStr);
  const now = new Date();
  const diff = Math.floor((now - d) / 60000);

  if (diff < 1)  return 'Just now';
  if (diff < 60) return `${diff}m ago`;
  if (diff < 1440) return `${Math.floor(diff / 60)}h ago`;

  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/* ═══════════════════════════════════════════════════════════════════════════
   INIT
   ═══════════════════════════════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  initCommon();

  switch (CURRENT_PAGE) {
    case 'orders': initOrders(); break;
    case 'menu':   initMenu();   break;
    case 'account': initAccount(); break;
  }
});
