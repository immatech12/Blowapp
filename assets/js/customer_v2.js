/**
 * Blow — Customer Marketplace JS v2
 */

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

async function updateCartBadge() {
  try {
    const data = await api('cart.php');
    const badge = document.getElementById('cartBadge');
    if (badge && data.success) {
      const count = data.count || 0;
      badge.textContent = count;
      badge.classList.toggle('visible', count > 0);
    }
  } catch {}
}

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

function initLogout() {
  const btns = document.querySelectorAll('#logoutBtn, #accountLogoutBtn');
  btns.forEach(btn => {
    btn.addEventListener('click', async () => {
      await api('auth.php?action=logout');
      window.location.href = '/Blowapp/components/auth/login.php';
    });
  });
}

/* ── Shop Page ── */
let allFoodItems = [];
let allCategories = [];
let activeCategory = 'all';

async function initShop() {
  await Promise.all([loadCategories(), loadFood()]);
  const input = document.getElementById('searchInput');
  if (input) {
    input.addEventListener('input', () => {
      setTimeout(() => renderFood(), 300);
    });
  }
}

async function loadCategories() {
  try {
    const data = await api('categories.php');
    if (!data.success) return;
    allCategories = data.data;
    const scroll = document.getElementById('categoryScroll');
    if (!scroll) return;
    data.data.forEach(cat => {
      const pill = document.createElement('button');
      pill.className = 'modern-cat-btn';
      pill.dataset.category = cat.id;
      pill.innerHTML = `<i class="fa-solid ${cat.icon}"></i> ${cat.name}`;
      scroll.appendChild(pill);
    });
    scroll.addEventListener('click', (e) => {
      const pill = e.target.closest('.modern-cat-btn');
      if (!pill) return;
      scroll.querySelectorAll('.modern-cat-btn').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      activeCategory = pill.dataset.category;
      renderFood();
    });
  } catch {}
}

async function loadFood() {
  try {
    const data = await api('food.php');
    if (data.success) {
      allFoodItems = data.data;
      renderFood();
    }
  } catch {}
}

function renderFood() {
  const grid = document.getElementById('foodGrid');
  if (!grid) return;
  const searchTerm = (document.getElementById('searchInput')?.value || '').toLowerCase().trim();
  
  let filtered = allFoodItems.filter(item => {
    const matchCat = activeCategory === 'all' || String(item.category_id) === String(activeCategory);
    const matchSearch = !searchTerm || item.name.toLowerCase().includes(searchTerm);
    return matchCat && matchSearch;
  });

  if (filtered.length === 0) {
    grid.innerHTML = '<p>No food found.</p>';
    return;
  }

  grid.innerHTML = filtered.map(item => `
    <div class="food-card" data-id="${item.id}">
      <div class="food-card-img">
        <img src="${item.image_url}" alt="${item.name}" loading="lazy">
        <span class="food-card-cat">${item.category_name}</span>
      </div>
      <div class="food-card-body">
        <div class="food-card-name">${item.name}</div>
        <div class="food-card-desc">${item.description || ''}</div>
        <div class="food-card-footer">
          <span class="food-card-price">₦${parseFloat(item.price).toFixed(2)}</span>
          <button class="food-add-btn" data-id="${item.id}" title="Add to cart"><i class="fa-solid fa-plus"></i></button>
        </div>
      </div>
    </div>
  `).join('');

  // Routing to detail page instead of modal
  grid.querySelectorAll('.food-card').forEach(card => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('.food-add-btn')) return;
      window.location.href = `index.php?page=food_detail&id=${card.dataset.id}`;
    });
  });

  grid.querySelectorAll('.food-add-btn').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const id = btn.dataset.id;
      const res = await api('cart.php', { method: 'POST', body: { food_id: id } });
      if (res.success) { showToast('Added to cart'); updateCartBadge(); }
    });
  });
}

/* ── Food Detail Page ── */
async function initFoodDetail() {
  const id = URL_PARAMS.get('id');
  const container = document.getElementById('foodDetailContainer');
  if (!id || !container) return;

  try {
    const data = await api('food.php');
    const item = data.data.find(f => String(f.id) === String(id));
    if (!item) {
      container.innerHTML = '<p>Food item not found.</p>';
      return;
    }

    container.innerHTML = `
      <div class="fd-grid">
        <img src="${item.image_url}" class="fd-image" alt="${item.name}">
        <div class="fd-info">
          <span class="fd-cat">${item.category_name}</span>
          <h1>${item.name}</h1>
          <p class="fd-desc">${item.description}</p>
          <div class="fd-price">₦${parseFloat(item.price).toFixed(2)}</div>
          <div class="fd-actions">
            <div class="qty-stepper" style="height: 54px; width: 140px;">
              <button id="fdMinus"><i class="fa-solid fa-minus"></i></button>
              <span id="fdQty" style="width: 60px;">1</span>
              <button id="fdPlus"><i class="fa-solid fa-plus"></i></button>
            </div>
            <button class="fd-add-btn" id="fdAdd">
              <i class="fa-solid fa-cart-shopping"></i> Add to Cart
            </button>
          </div>
        </div>
      </div>
    `;

    let qty = 1;
    document.getElementById('fdMinus').onclick = () => { if(qty > 1) { qty--; document.getElementById('fdQty').innerText = qty; } };
    document.getElementById('fdPlus').onclick = () => { qty++; document.getElementById('fdQty').innerText = qty; };
    document.getElementById('fdAdd').onclick = async () => {
      const res = await api('cart.php', { method: 'POST', body: { food_id: id, quantity: qty } });
      if (res.success) { showToast('Added to cart'); updateCartBadge(); }
    };
  } catch {}
}

/* ── Cart & Checkout ── */
async function initCart() {
  const content = document.getElementById('cartContent');
  if (!content) return;
  const res = await api('cart.php');
  if (!res.success || res.data.length === 0) {
    content.innerHTML = '<p>Cart is empty.</p>';
    return;
  }
  
  let html = '<div class="cart-list">';
  res.data.forEach(item => {
    html += `
      <div class="cart-item">
        <img class="cart-item-img" src="${item.image_url}">
        <div class="cart-item-info">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-price">₦${parseFloat(item.price).toFixed(2)}</div>
          <div>Qty: ${item.quantity}</div>
        </div>
      </div>
    `;
  });
  html += '</div>';

  html += `
    <div class="cart-summary" style="margin-top: 20px;">
      <h2>Total: ₦${res.total.toFixed(2)}</h2>
      <form id="checkoutForm" class="checkout-form">
        <label>Delivery Address
          <input type="text" id="chkAddress" required>
        </label>
        <label>Phone Number
          <input type="text" id="chkPhone" required>
        </label>
        <label>Payment Method</label>
        <div class="payment-methods">
          <label class="payment-option">
            <input type="radio" name="payment_method" value="Credit Card" checked>
            <i class="fa-regular fa-credit-card"></i> Credit Card
          </label>
          <label class="payment-option">
            <input type="radio" name="payment_method" value="Cash on Delivery">
            <i class="fa-solid fa-money-bill-wave"></i> Cash on Delivery
          </label>
          <label class="payment-option">
            <input type="radio" name="payment_method" value="PayPal">
            <i class="fa-brands fa-paypal"></i> PayPal
          </label>
        </div>
        <button class="checkout-btn" type="submit" style="margin-top: 20px;">Place Order</button>
      </form>
    </div>
  `;
  content.innerHTML = html;

  document.getElementById('checkoutForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const pm = document.querySelector('input[name="payment_method"]:checked').value;
    const body = {
      delivery_address: document.getElementById('chkAddress').value,
      delivery_phone: document.getElementById('chkPhone').value,
      payment_method: pm,
      notes: "Additional Note if any..."
    };
    const cRes = await api('orders.php', { method: 'POST', body });
    if (cRes.success) {
      showToast('Order placed!');
      updateCartBadge();
      setTimeout(() => window.location.href = 'index.php?page=orders', 1000);
    }
  });
}

/* ── Account Form ── */
async function initAccount() {
  const form = document.getElementById('accountForm');
  if (!form) return;
  const res = await api('account.php');
  if (res.success) {
    document.getElementById('accName').value = res.data.full_name;
    document.getElementById('accEmail').value = res.data.email;
    document.getElementById('accPhone').value = res.data.phone || '';
    document.getElementById('accAddress').value = res.data.default_address || '';
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const body = {
      full_name: document.getElementById('accName').value,
      email: document.getElementById('accEmail').value,
      phone: document.getElementById('accPhone').value,
      default_address: document.getElementById('accAddress').value
    };
    const uRes = await api('account.php', { method: 'PUT', body });
    if (uRes.success) showToast('Profile updated!');
  });
}

/* ── Init ── */
document.addEventListener('DOMContentLoaded', () => {
  initAccountMenu();
  initLogout();
  updateCartBadge();
  switch (CURRENT_PAGE) {
    case 'shop': initShop(); break;
    case 'food_detail': initFoodDetail(); break;
    case 'cart': initCart(); break;
    case 'account': initAccount(); break;
    // orders handled similarly...
  }
});
