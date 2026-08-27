/**
 * Blow — Customer Marketplace JS
 * Handles: food grid, categories, search, cart, orders, account, modal, toasts.
 */

/* ═══════════════════════════════════════════════════════════════════════════
   TOAST NOTIFICATIONS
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
   API HELPER
   ═══════════════════════════════════════════════════════════════════════════ */
async function api(endpoint, options = {}) {
  const url = `${API_BASE}/${endpoint}`;
  const defaults = { headers: { 'Content-Type': 'application/json' } };
  const config = { ...defaults, ...options };

  if (config.body && typeof config.body === 'object' && !(config.body instanceof FormData)) {
    config.body = JSON.stringify(config.body);
  }

  const res = await fetch(url, config);
  return res.json();
}

/* ═══════════════════════════════════════════════════════════════════════════
   CART BADGE
   ═══════════════════════════════════════════════════════════════════════════ */
async function updateCartBadge() {
  try {
    const data = await api('cart.php');
    const badge = document.getElementById('cartBadge');
    if (badge && data.success) {
      const count = data.count || 0;
      badge.textContent = count;
      badge.classList.toggle('visible', count > 0);
    }
  } catch { /* silent */ }
}

/* ═══════════════════════════════════════════════════════════════════════════
   ACCOUNT DROPDOWN
   ═══════════════════════════════════════════════════════════════════════════ */
function initAccountMenu() {
  const toggle = document.getElementById('accountToggle');
  const menu   = document.getElementById('accountMenu');
  if (!toggle || !menu) return;

  toggle.addEventListener('click', (e) => {
    e.stopPropagation();
    menu.classList.toggle('open');
  });

  document.addEventListener('click', (e) => {
    if (!menu.contains(e.target) && e.target !== toggle) {
      menu.classList.remove('open');
    }
  });
}

/* ═══════════════════════════════════════════════════════════════════════════
   LOGOUT
   ═══════════════════════════════════════════════════════════════════════════ */
function initLogout() {
  const btns = document.querySelectorAll('#logoutBtn, #accountLogoutBtn');
  btns.forEach(btn => {
    btn.addEventListener('click', async () => {
      await api('auth.php?action=logout');
      window.location.href = '/Blowapp/components/auth/login.php';
    });
  });
}

/* ═══════════════════════════════════════════════════════════════════════════
   SHOP PAGE — Categories, Food Grid, Search, Modal
   ═══════════════════════════════════════════════════════════════════════════ */
let allFoodItems = [];
let allCategories = [];
let activeCategory = 'all';
let searchTimer = null;

async function initShop() {
  await Promise.all([loadCategories(), loadFood()]);
  initSearch();
  initModal();
}

/* ── Categories ─────────────────────────────────────────────────────────── */
async function loadCategories() {
  try {
    const data = await api('categories.php');
    if (!data.success) return;

    allCategories = data.data;
    const scroll = document.getElementById('categoryScroll');
    if (!scroll) return;

    data.data.forEach(cat => {
      const pill = document.createElement('button');
      pill.className = 'cat-pill';
      pill.dataset.category = cat.id;
      pill.innerHTML = `<i class="fa-solid ${cat.icon}"></i> ${cat.name}`;
      scroll.appendChild(pill);
    });

    // Pill click handlers
    scroll.addEventListener('click', (e) => {
      const pill = e.target.closest('.cat-pill');
      if (!pill) return;

      scroll.querySelectorAll('.cat-pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');

      activeCategory = pill.dataset.category;
      renderFood();
    });
  } catch { /* silent */ }
}

/* ── Food Grid ──────────────────────────────────────────────────────────── */
async function loadFood() {
  const grid = document.getElementById('foodGrid');
  if (!grid) return;

  // Show skeletons
  grid.innerHTML = Array(8).fill(0).map(() => `
    <div class="food-card food-card-skeleton">
      <div class="food-card-img skeleton"></div>
      <div class="food-card-body">
        <div class="skel-line w80 skeleton"></div>
        <div class="skel-line w60 skeleton"></div>
        <div class="skel-line w40 skeleton"></div>
      </div>
    </div>
  `).join('');

  try {
    const data = await api('food.php');
    if (!data.success) return;

    allFoodItems = data.data;
    renderFood();
  } catch {
    grid.innerHTML = '<p style="text-align:center;color:var(--text-secondary);padding:2rem;">Failed to load food items.</p>';
  }
}

function renderFood() {
  const grid = document.getElementById('foodGrid');
  const title = document.getElementById('sectionTitle');
  const count = document.getElementById('foodCount');
  if (!grid) return;

  const searchTerm = (document.getElementById('searchInput')?.value || '').toLowerCase().trim();

  let filtered = allFoodItems.filter(item => {
    const matchCat = activeCategory === 'all' || String(item.category_id) === String(activeCategory);
    const matchSearch = !searchTerm ||
      item.name.toLowerCase().includes(searchTerm) ||
      (item.description && item.description.toLowerCase().includes(searchTerm));
    return matchCat && matchSearch;
  });

  // Update title
  if (title) {
    if (activeCategory === 'all') {
      title.textContent = searchTerm ? `Results for "${searchTerm}"` : 'All Food';
    } else {
      const catName = allCategories.find(c => String(c.id) === String(activeCategory))?.name || 'Food';
      title.textContent = catName;
    }
  }

  if (count) {
    count.textContent = `${filtered.length} item${filtered.length !== 1 ? 's' : ''}`;
  }

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div style="grid-column:1/-1;text-align:center;padding:3rem 1rem;">
        <i class="fa-solid fa-bowl-food" style="font-size:2.5rem;color:var(--border);margin-bottom:1rem;display:block;"></i>
        <p style="color:var(--text-secondary);font-size:0.95rem;">No food items found.</p>
      </div>`;
    return;
  }

  grid.innerHTML = filtered.map(item => `
    <div class="food-card" data-id="${item.id}">
      <div class="food-card-img">
        <img src="${item.image_url}" alt="${escHtml(item.name)}" loading="lazy">
        <span class="food-card-cat">${escHtml(item.category_name)}</span>
      </div>
      <div class="food-card-body">
        <div class="food-card-name">${escHtml(item.name)}</div>
        <div class="food-card-desc">${escHtml(item.description || '')}</div>
        <div class="food-card-footer">
          <span class="food-card-price">₦${parseFloat(item.price).toFixed(2)}</span>
          <button class="food-add-btn" data-id="${item.id}" title="Add to cart">
            <i class="fa-solid fa-plus"></i>
          </button>
        </div>
      </div>
    </div>
  `).join('');

  // Card click → open modal
  grid.querySelectorAll('.food-card').forEach(card => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('.food-add-btn')) return;
      const id = card.dataset.id;
      openModal(id);
    });
  });

  // Quick-add buttons
  grid.querySelectorAll('.food-add-btn').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const foodId = btn.dataset.id;
      btn.disabled = true;

      try {
        const data = await api('cart.php', { method: 'POST', body: { food_id: foodId } });
        if (data.success) {
          btn.classList.add('added');
          btn.innerHTML = '<i class="fa-solid fa-check"></i>';
          showToast('Added to cart');
          updateCartBadge();
          setTimeout(() => {
            btn.classList.remove('added');
            btn.innerHTML = '<i class="fa-solid fa-plus"></i>';
          }, 1200);
        } else {
          showToast(data.message || 'Failed to add', 'error');
        }
      } catch {
        showToast('Network error', 'error');
      }

      btn.disabled = false;
    });
  });
}

/* ── Search ─────────────────────────────────────────────────────────────── */
function initSearch() {
  const input = document.getElementById('searchInput');
  if (!input) return;

  input.addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => renderFood(), 300);
  });
}

/* ── Food Detail Modal ──────────────────────────────────────────────────── */
let modalItem = null;
let modalQty = 1;

function initModal() {
  const overlay = document.getElementById('foodModal');
  const close   = document.getElementById('modalClose');
  const minus   = document.getElementById('modalQtyMinus');
  const plus    = document.getElementById('modalQtyPlus');
  const addBtn  = document.getElementById('modalAddBtn');

  if (!overlay) return;

  close?.addEventListener('click', closeModal);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) closeModal(); });

  minus?.addEventListener('click', () => { if (modalQty > 1) { modalQty--; updateModalQty(); } });
  plus?.addEventListener('click',  () => { modalQty++; updateModalQty(); });

  addBtn?.addEventListener('click', async () => {
    if (!modalItem) return;
    addBtn.disabled = true;

    try {
      const data = await api('cart.php', { method: 'POST', body: { food_id: modalItem.id, quantity: modalQty } });
      if (data.success) {
        showToast(`${modalItem.name} added to cart`);
        updateCartBadge();
        closeModal();
      } else {
        showToast(data.message || 'Failed', 'error');
      }
    } catch {
      showToast('Network error', 'error');
    }

    addBtn.disabled = false;
  });

  // ESC key
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
}

function openModal(foodId) {
  const item = allFoodItems.find(f => String(f.id) === String(foodId));
  if (!item) return;

  modalItem = item;
  modalQty  = 1;

  document.getElementById('modalImg').src  = item.image_url;
  document.getElementById('modalImg').alt  = item.name;
  document.getElementById('modalCat').textContent  = item.category_name;
  document.getElementById('modalName').textContent = item.name;
  document.getElementById('modalDesc').textContent = item.description || '';
  document.getElementById('modalPrice').textContent = `₦${parseFloat(item.price).toFixed(2)}`;

  updateModalQty();
  document.getElementById('foodModal').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  document.getElementById('foodModal')?.classList.remove('open');
  document.body.style.overflow = '';
  modalItem = null;
}

function updateModalQty() {
  document.getElementById('modalQty').textContent = modalQty;
  if (modalItem) {
    const total = (parseFloat(modalItem.price) * modalQty).toFixed(2);
    document.getElementById('modalTotal').textContent = `₦${total}`;
  }
}

/* ═══════════════════════════════════════════════════════════════════════════
   CART PAGE
   ═══════════════════════════════════════════════════════════════════════════ */
async function initCart() {
  const content = document.getElementById('cartContent');
  if (!content) return;

  try {
    const data = await api('cart.php');
    if (!data.success) {
      content.innerHTML = '<p style="text-align:center;padding:2rem;color:var(--text-secondary);">Failed to load cart.</p>';
      return;
    }

    if (data.data.length === 0) {
      content.innerHTML = `
        <div class="cart-empty">
          <i class="fa-solid fa-bag-shopping"></i>
          <h3>Your cart is empty</h3>
          <p>Browse the menu and add some delicious food.</p>
          <a href="index.php" class="btn btn-primary">Browse Food</a>
        </div>`;
      return;
    }

    renderCartPage(data);
  } catch {
    content.innerHTML = '<p style="text-align:center;padding:2rem;color:var(--danger);">Network error.</p>';
  }
}

function renderCartPage(cartData) {
  const content = document.getElementById('cartContent');
  const items = cartData.data;
  const total = cartData.total;

  let html = '<div class="cart-list">';

  items.forEach(item => {
    const subtotal = (parseFloat(item.price) * parseInt(item.quantity)).toFixed(2);
    html += `
      <div class="cart-item" data-food-id="${item.food_id}">
        <img class="cart-item-img" src="${item.image_url}" alt="${escHtml(item.name)}">
        <div class="cart-item-info">
          <div class="cart-item-name">${escHtml(item.name)}</div>
          <div class="cart-item-price">₦${parseFloat(item.price).toFixed(2)} each</div>
          <div class="qty-stepper" style="margin-top:8px;">
            <button type="button" class="cart-qty-minus" data-food="${item.food_id}"><i class="fa-solid fa-minus"></i></button>
            <span>${item.quantity}</span>
            <button type="button" class="cart-qty-plus" data-food="${item.food_id}"><i class="fa-solid fa-plus"></i></button>
          </div>
        </div>
        <span class="cart-item-subtotal">₦${subtotal}</span>
        <button class="cart-item-remove" data-food="${item.food_id}" title="Remove"><i class="fa-solid fa-trash-can"></i></button>
      </div>`;
  });

  html += '</div>';

  // Summary
  html += `
    <div class="cart-summary">
      <div class="cart-summary-row">
        <span>Subtotal (${items.length} item${items.length !== 1 ? 's' : ''})</span>
        <span>₦${total.toFixed(2)}</span>
      </div>
      <div class="cart-summary-row">
        <span>Delivery</span>
        <span style="color:var(--success);font-weight:600;">Free</span>
      </div>
      <div class="cart-summary-row total">
        <span>Total</span>
        <span>₦${total.toFixed(2)}</span>
      </div>

      <form class="checkout-form" id="checkoutForm">
        <label>
          Delivery Address *
          <input type="text" id="checkoutAddress" placeholder="123 Main St, Apt 4B" required>
        </label>
        <label>
          Phone (optional)
          <input type="tel" id="checkoutPhone" placeholder="+1 234 567 8900">
        </label>
        <label>
          Notes (optional)
          <textarea id="checkoutNotes" rows="2" placeholder="Ring the doorbell, leave at the door…"></textarea>
        </label>
        <button type="submit" class="checkout-btn" id="checkoutBtn">
          <i class="fa-solid fa-lock"></i>
          <span>Place Order — ₦${total.toFixed(2)}</span>
        </button>
      </form>
    </div>`;

  content.innerHTML = html;

  // Event: quantity changes
  content.querySelectorAll('.cart-qty-minus').forEach(btn => {
    btn.addEventListener('click', () => updateCartQty(btn.dataset.food, -1));
  });
  content.querySelectorAll('.cart-qty-plus').forEach(btn => {
    btn.addEventListener('click', () => updateCartQty(btn.dataset.food, 1));
  });

  // Event: remove
  content.querySelectorAll('.cart-item-remove').forEach(btn => {
    btn.addEventListener('click', () => removeCartItem(btn.dataset.food));
  });

  // Event: checkout
  document.getElementById('checkoutForm')?.addEventListener('submit', handleCheckout);
}

async function updateCartQty(foodId, delta) {
  const item = document.querySelector(`.cart-item[data-food-id="${foodId}"]`);
  const qtyEl = item?.querySelector('.qty-stepper span');
  if (!qtyEl) return;

  const currentQty = parseInt(qtyEl.textContent);
  const newQty = currentQty + delta;

  if (newQty <= 0) {
    removeCartItem(foodId);
    return;
  }

  try {
    const data = await api('cart.php', { method: 'PUT', body: { food_id: parseInt(foodId), quantity: newQty } });
    if (data.success) {
      initCart(); // Re-render
      updateCartBadge();
    }
  } catch { showToast('Failed to update', 'error'); }
}

async function removeCartItem(foodId) {
  try {
    const data = await api('cart.php', { method: 'DELETE', body: { food_id: parseInt(foodId) } });
    if (data.success) {
      showToast('Item removed');
      initCart();
      updateCartBadge();
    }
  } catch { showToast('Failed to remove', 'error'); }
}

async function handleCheckout(e) {
  e.preventDefault();
  const btn = document.getElementById('checkoutBtn');
  const address = document.getElementById('checkoutAddress').value.trim();

  if (!address) {
    showToast('Please enter a delivery address', 'error');
    return;
  }

  btn.disabled = true;
  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Placing order…';

  try {
    const data = await api('orders.php', {
      method: 'POST',
      body: {
        delivery_address: address,
        delivery_phone: document.getElementById('checkoutPhone').value.trim(),
        notes: document.getElementById('checkoutNotes').value.trim(),
      }
    });

    if (data.success) {
      showToast('Order placed successfully!');
      updateCartBadge();
      setTimeout(() => { window.location.href = 'index.php?page=orders'; }, 1000);
    } else {
      showToast(data.message || 'Checkout failed', 'error');
      btn.disabled = false;
      btn.innerHTML = '<i class="fa-solid fa-lock"></i> <span>Place Order</span>';
    }
  } catch {
    showToast('Network error', 'error');
    btn.disabled = false;
    btn.innerHTML = '<i class="fa-solid fa-lock"></i> <span>Place Order</span>';
  }
}

/* ═══════════════════════════════════════════════════════════════════════════
   ORDERS PAGE
   ═══════════════════════════════════════════════════════════════════════════ */
async function initOrders() {
  const content = document.getElementById('ordersContent');
  if (!content) return;

  try {
    const data = await api('orders.php');
    if (!data.success) {
      content.innerHTML = '<p style="text-align:center;padding:2rem;color:var(--text-secondary);">Failed to load orders.</p>';
      return;
    }

    if (data.data.length === 0) {
      content.innerHTML = `
        <div class="orders-empty">
          <i class="fa-solid fa-receipt"></i>
          <h3>No orders yet</h3>
          <p style="color:var(--text-secondary);margin-bottom:1rem;">Your order history will appear here.</p>
          <a href="index.php" class="btn btn-primary">Start Ordering</a>
        </div>`;
      return;
    }

    renderOrders(data.data);
  } catch {
    content.innerHTML = '<p style="text-align:center;padding:2rem;color:var(--danger);">Network error.</p>';
  }
}

function renderOrders(orders) {
  const content = document.getElementById('ordersContent');

  const statusLabels = {
    pending: 'Pending',
    accepted: 'Accepted',
    preparing: 'Preparing',
    ready: 'Ready',
    picked_up: 'Picked Up',
    on_the_way: 'On The Way',
    arrived: 'Arrived',
    completed: 'Completed',
    cancelled: 'Cancelled',
  };

  const statusIcons = {
    pending: 'fa-clock',
    accepted: 'fa-circle-check',
    preparing: 'fa-fire-burner',
    ready: 'fa-bell-concierge',
    picked_up: 'fa-box',
    on_the_way: 'fa-motorcycle',
    arrived: 'fa-location-dot',
    completed: 'fa-circle-check',
    cancelled: 'fa-circle-xmark',
  };

  let html = '<div class="order-list">';

  orders.forEach(order => {
    const date = new Date(order.created_at).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit'
    });

    html += `
      <div class="order-card" data-order-id="${order.id}">
        <div class="order-card-header">
          <span class="order-id">Order #${order.id}</span>
          <span class="order-status status-${order.status}">
            <i class="fa-solid ${statusIcons[order.status] || 'fa-circle'}"></i>
            ${statusLabels[order.status] || order.status}
          </span>
        </div>
        <div class="order-meta">
          <span><i class="fa-regular fa-calendar"></i> ${date}</span>
          <span><i class="fa-solid fa-utensils"></i> ${order.item_count} item${order.item_count != 1 ? 's' : ''}</span>
          <span><i class="fa-solid fa-location-dot"></i> ${escHtml(order.delivery_address.substring(0, 40))}${order.delivery_address.length > 40 ? '…' : ''}</span>
        </div>
        <div class="order-card-footer">
          <span class="order-total">₦${parseFloat(order.total).toFixed(2)}</span>
          ${order.status === 'arrived' ? `<button class="order-confirm-btn" data-order="${order.id}"><i class="fa-solid fa-check"></i> Confirm Received</button>` : ''}
        </div>
      </div>`;
  });

  html += '</div>';
  content.innerHTML = html;

  // Confirm delivery buttons
  content.querySelectorAll('.order-confirm-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      btn.disabled = true;
      btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i>';

      try {
        const data = await api('orders.php', { method: 'PUT', body: { order_id: parseInt(btn.dataset.order) } });
        if (data.success) {
          showToast('Order confirmed as received!');
          initOrders(); // Refresh
        } else {
          showToast(data.message || 'Failed', 'error');
          btn.disabled = false;
          btn.innerHTML = '<i class="fa-solid fa-check"></i> Confirm Received';
        }
      } catch {
        showToast('Network error', 'error');
        btn.disabled = false;
        btn.innerHTML = '<i class="fa-solid fa-check"></i> Confirm Received';
      }
    });
  });
}

/* ═══════════════════════════════════════════════════════════════════════════
   HELPERS
   ═══════════════════════════════════════════════════════════════════════════ */
function escHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

/* ═══════════════════════════════════════════════════════════════════════════
   INIT
   ═══════════════════════════════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  initAccountMenu();
  initLogout();
  updateCartBadge();

  switch (CURRENT_PAGE) {
    case 'shop':    initShop();   break;
    case 'cart':    initCart();   break;
    case 'orders':  initOrders(); break;
    // account page is static PHP, no JS init needed
  }
});
