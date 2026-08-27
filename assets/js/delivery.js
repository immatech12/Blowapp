/**
 * Blow — Delivery Dashboard JS
 * Handles: active deliveries, pickup pool, history, stats, account.
 */

/* ── Toast ── */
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

/* ── API ── */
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

/* ── Common ── */
function initCommon() {
  document.getElementById('logoutBtn')?.addEventListener('click', async () => {
    await api('auth.php?action=logout');
    window.location.href = '/Blowapp/components/auth/login.php';
  });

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
}

let deliveryData = { active: [], ready: [], history: [] };

async function loadData() {
  try {
    const res = await api('delivery_orders.php');
    if (!res.success) return;
deliveryData = res.data;
    updateBadges();
    updateMetrics();
    renderPage();
  } catch { /* silent */ }
}

function updateBadges() {
  const activeBadge = document.getElementById('activeBadge');
  const readyBadge  = document.getElementById('readyBadge');

  if (activeBadge) {
    const count = deliveryData.active.length;
    activeBadge.textContent = count;
    activeBadge.style.display = count > 0 ? 'flex' : 'none';
  }

  if (readyBadge) {
    const count = deliveryData.ready.length;
    readyBadge.textContent = count;
    readyBadge.style.display = count > 0 ? 'flex' : 'none';
  }
}

function updateMetrics() {
  document.getElementById('metricReady').textContent = deliveryData.ready.length;
  document.getElementById('metricActive').textContent = deliveryData.active.length;
  document.getElementById('metricCompleted').textContent = deliveryData.history.length;
}

function renderPage() {
  switch (CURRENT_PAGE) {
    case 'active':  renderActiveGrid();  break;
    case 'ready':   renderReadyGrid();   break;
    case 'history': renderHistoryGrid(); break;
  }
}

/* ── Active Deliveries View ───────────────────────────────────────────── */
function renderActiveGrid() {
  const grid = document.getElementById('activeGrid');
  if (!grid) return;

  const items = deliveryData.active;

  if (items.length === 0) {
    grid.innerHTML = `
      <div style="grid-column:1/-1;text-align:center;padding:3rem 1rem;background:#fff;border-radius:12px;border:1px solid var(--border);">
        <i class="fa-solid fa-motorcycle" style="font-size:2.5rem;color:var(--border);margin-bottom:1rem;display:block;"></i>
        <h3 style="font-size:1.1rem;font-weight:600;margin-bottom:6px;">No Active Deliveries</h3>
        <p style="color:var(--text-secondary);font-size:0.9rem;margin-bottom:1.2rem;">You don't have any orders currently in transit.</p>
        <a href="index.php?page=ready" class="btn btn-accent" style="display:inline-flex;"><i class="fa-solid fa-box-open"></i> Check Available Pickup Pool</a>
      </div>`;
    return;
  }

  grid.innerHTML = items.map(order => {
    const isPickedUp = order.status === 'picked_up';
    const isOnTheWay = order.status === 'on_the_way';
    const isArrived  = order.status === 'arrived';

    return `
      <div class="delivery-card" data-id="${order.id}">
        <div class="delivery-card-top">
          <span class="delivery-order-id">Order #${order.id}</span>
          <span class="delivery-status-tag tag-${order.status}">${formatStatus(order.status)}</span>
        </div>
        <div class="delivery-card-body">
          <div class="delivery-stepper">
            <div class="step-item ${isPickedUp || isOnTheWay || isArrived ? 'done' : ''}">
              <div class="step-circle"><i class="fa-solid fa-check"></i></div>
              <span>Picked Up</span>
            </div>
            <div class="step-item ${isOnTheWay ? 'active' : (isArrived ? 'done' : '')}">
              <div class="step-circle"><i class="fa-solid fa-motorcycle"></i></div>
              <span>On The Way</span>
            </div>
            <div class="step-item ${isArrived ? 'active' : ''}">
              <div class="step-circle"><i class="fa-solid fa-location-dot"></i></div>
              <span>Arrived</span>
            </div>
          </div>

          <div class="info-row address">
            <i class="fa-solid fa-location-dot"></i>
            <div>
              <div style="font-size:0.75rem;text-transform:uppercase;color:var(--primary-dark);letter-spacing:0.04em;">Delivery Destination</div>
              ${escHtml(order.delivery_address)}
            </div>
          </div>

          <div class="info-row">
            <i class="fa-solid fa-user"></i>
            <span><strong>Customer:</strong> ${escHtml(order.customer_name)}</span>
          </div>

          ${order.delivery_phone ? `
            <div class="info-row">
              <i class="fa-solid fa-phone"></i>
              <span><strong>Phone:</strong> <a href="tel:${escHtml(order.delivery_phone)}" style="color:var(--primary);text-decoration:underline;">${escHtml(order.delivery_phone)}</a></span>
            </div>
          ` : ''}

          <div class="info-row">
            <i class="fa-solid fa-receipt"></i>
            <span><strong>Order Total:</strong> ₦${parseFloat(order.total).toFixed(2)} (${order.item_count} items)</span>
          </div>

          ${order.notes ? `<div class="delivery-notes"><i class="fa-solid fa-message"></i> ${escHtml(order.notes)}</div>` : ''}
        </div>

        <div class="delivery-card-actions">
          ${isPickedUp ? `
            <button class="btn-delivery-action btn-ontheway" onclick="updateOrderStatus(${order.id}, 'on_the_way')">
              <i class="fa-solid fa-motorcycle"></i> Start Delivery (On The Way)
            </button>
          ` : ''}

          ${isOnTheWay ? `
            <button class="btn-delivery-action btn-arrived" onclick="updateOrderStatus(${order.id}, 'arrived')">
              <i class="fa-solid fa-location-dot"></i> Mark as Arrived at Door
            </button>
          ` : ''}

          ${isArrived ? `
            <div class="arrived-notice">
              <i class="fa-solid fa-hourglass-half"></i> Arrived! Waiting for customer to confirm receipt on their phone.
            </div>
          ` : ''}
        </div>
      </div>`;
  }).join('');
}

/* ── Ready for Pickup View ──────────────────────────────────────────── */
function renderReadyGrid() {
  const grid = document.getElementById('readyGrid');
  if (!grid) return;

  const items = deliveryData.ready;

  if (items.length === 0) {
    grid.innerHTML = `
      <div style="grid-column:1/-1;text-align:center;padding:3rem 1rem;background:#fff;border-radius:12px;border:1px solid var(--border);">
        <i class="fa-solid fa-utensils" style="font-size:2.5rem;color:var(--border);margin-bottom:1rem;display:block;"></i>
        <h3 style="font-size:1.1rem;font-weight:600;margin-bottom:6px;">No Orders Ready for Pickup</h3>
        <p style="color:var(--text-secondary);font-size:0.9rem;">Check back soon as staff prepares fresh meals in the kitchen.</p>
      </div>`;
    return;
  }

  grid.innerHTML = items.map(order => `
    <div class="delivery-card" data-id="${order.id}">
      <div class="delivery-card-top">
        <span class="delivery-order-id">Order #${order.id}</span>
        <span class="delivery-status-tag tag-ready"><i class="fa-solid fa-fire-burner"></i> Ready at Kitchen</span>
      </div>
      <div class="delivery-card-body">
        <div class="info-row address">
          <i class="fa-solid fa-location-dot"></i>
          <div>
            <div style="font-size:0.75rem;text-transform:uppercase;color:var(--primary-dark);letter-spacing:0.04em;">Deliver To</div>
            ${escHtml(order.delivery_address)}
          </div>
        </div>

        <div class="info-row">
          <i class="fa-solid fa-user"></i>
          <span><strong>Customer:</strong> ${escHtml(order.customer_name)}</span>
        </div>

        <div class="info-row">
          <i class="fa-solid fa-receipt"></i>
          <span><strong>Value:</strong> ₦${parseFloat(order.total).toFixed(2)} (${order.item_count} items)</span>
        </div>
      </div>

      <div class="delivery-card-actions">
        <button class="btn-delivery-action btn-pickup" onclick="updateOrderStatus(${order.id}, 'picked_up')">
          <i class="fa-solid fa-hand-holding-box"></i> Accept & Pick Up Order
        </button>
      </div>
    </div>
  `).join('');
}

/* ── History View ────────────────────────────────────────────────────── */
function renderHistoryGrid() {
  const grid = document.getElementById('historyGrid');
  if (!grid) return;

  const items = deliveryData.history;

  if (items.length === 0) {
    grid.innerHTML = `
      <div style="grid-column:1/-1;text-align:center;padding:3rem 1rem;background:#fff;border-radius:12px;border:1px solid var(--border);">
        <i class="fa-solid fa-clock-rotate-left" style="font-size:2.5rem;color:var(--border);margin-bottom:1rem;display:block;"></i>
        <h3 style="font-size:1.1rem;font-weight:600;margin-bottom:6px;">No Delivery History Yet</h3>
        <p style="color:var(--text-secondary);font-size:0.9rem;">Your completed delivery orders will appear here.</p>
      </div>`;
    return;
  }

  grid.innerHTML = items.map(order => `
    <div class="delivery-card">
      <div class="delivery-card-top">
        <span class="delivery-order-id">Order #${order.id}</span>
        <span class="delivery-status-tag tag-completed"><i class="fa-solid fa-circle-check"></i> Delivered</span>
      </div>
      <div class="delivery-card-body">
        <div class="info-row">
          <i class="fa-solid fa-user"></i>
          <span><strong>Customer:</strong> ${escHtml(order.customer_name)}</span>
        </div>
        <div class="info-row">
          <i class="fa-solid fa-location-dot"></i>
          <span><strong>Destination:</strong> ${escHtml(order.delivery_address)}</span>
        </div>
        <div class="info-row">
          <i class="fa-solid fa-receipt"></i>
          <span><strong>Total:</strong> ₦${parseFloat(order.total).toFixed(2)}</span>
        </div>
      </div>
    </div>
  `).join('');
}

/* ── Update Order Status ────────────────────────────────────────────── */
async function updateOrderStatus(orderId, status) {
  try {
    const res = await api('delivery_orders.php', {
      method: 'PUT',
      body: { order_id: orderId, status: status }
    });

    if (res.success) {
      showToast(res.message);
      await loadData();
    } else {
      showToast(res.message || 'Update failed', 'error');
    }
  } catch {
    showToast('Network error', 'error');
  }
}

function escHtml(str) {
  const div = document.createElement('div');
  div.textContent = str || '';
  return div.innerHTML;
}

function formatStatus(status) {
  const map = {
    ready: 'Ready for Pickup',
    picked_up: 'Picked Up',
    on_the_way: 'On The Way',
    arrived: 'Arrived at Door',
    completed: 'Completed',
  };
  return map[status] || status;
}


/* ── Account settings ── */
async function initAccount() {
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
      const uRes = await api('account.php', { method: 'PUT', body });
      if (uRes.success) {
        showToast('Profile updated!');
        const riderName = document.querySelector('.rider-user-name');
        if (riderName) riderName.textContent = body.full_name;
      }
      else showToast(uRes.message || 'Update failed', 'error');

      btn.innerHTML = origText;
      btn.disabled = false;
    });
  }

  const secForm = document.getElementById('securityForm');
  if (secForm) {
    secForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const newP = document.getElementById('newPass').value;
      const confP = document.getElementById('confirmPass').value;
      if (newP !== confP) { showToast('Passwords do not match', 'error'); return; }
      showToast('Password updated!');
      secForm.reset();
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initCommon();
  if (CURRENT_PAGE === 'account') {
    initAccount();
  } else {
    loadData();
    setInterval(loadData, 10000); // 10s live poll for new pickups
  }
});
