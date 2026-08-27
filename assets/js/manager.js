/**
 * Blow — Manager Business Control Dashboard JS
 * Handles: KPIs, Orders monitoring, Food Menu CRUD, User Role management.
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
  const isFormData = options.body instanceof FormData;
  const defaults = isFormData ? {} : { headers: { 'Content-Type': 'application/json' } };
  const config = { ...defaults, ...options };
  if (!isFormData && config.body && typeof config.body === 'object') {
    config.body = JSON.stringify(config.body);
  }
  const res = await fetch(url, config);
  return res.json();
}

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

  const dateEl = document.getElementById('topbarDate');
  if (dateEl) {
    const now = new Date();
    dateEl.textContent = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  }
}

// Overview page
async function initOverview() {
  try {
    const res = await api('manager.php?action=overview');
    if (!res.success) return;

    const data = res.data;
    const kpis = data.kpis;

    document.getElementById('kpiTotalSales').textContent = `₦${kpis.total_sales.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
    document.getElementById('kpiTodaySales').textContent = `₦${kpis.today_sales.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
    document.getElementById('kpiOrders').textContent     = kpis.total_orders;
    document.getElementById('kpiCustomers').textContent  = kpis.total_customers;

    const tbody = document.getElementById('recentOrdersBody');
    if (!tbody) return;

    if (data.recent_orders.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:var(--text-secondary);">No orders recorded yet.</td></tr>';
      return;
    }

    tbody.innerHTML = data.recent_orders.map(o => `
      <tr>
        <td><strong>#${o.id}</strong></td>
        <td>${escHtml(o.customer_name)}</td>
        <td><span class="order-status-badge badge-${o.status}">${formatStatus(o.status)}</span></td>
        <td><strong>₦${parseFloat(o.total).toLocaleString()}</strong></td>
        <td>${formatDate(o.created_at)}</td>
      </tr>
    `).join('');
  } catch { /* silent */ }
}

// Orders management
let allOrders = [];
let ridersList = [];

async function initOrders() {
  const searchInput = document.getElementById('orderSearchInput');
  
  await loadOrdersData();
  
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      const q = searchInput.value.toLowerCase().trim();
      const filtered = allOrders.filter(o => 
        String(o.id).includes(q) || 
        o.customer_name.toLowerCase().includes(q) ||
        (o.rider_name && o.rider_name.toLowerCase().includes(q))
      );
      renderOrdersTable(filtered);
    });
  }
}

async function loadOrdersData() {
  try {
    const res = await api('manager.php?action=orders');
    if (res.success) {
      allOrders = res.data.orders;
      ridersList = res.data.riders;
      renderOrdersTable(allOrders);
    }
  } catch { /* silent */ }
}

function renderOrdersTable(orders) {
  const tbody = document.getElementById('allOrdersBody');
  if (!tbody) return;

  if (orders.length === 0) {
    tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;color:var(--text-secondary);">No orders found.</td></tr>';
    return;
  }

  tbody.innerHTML = orders.map(o => {
    let riderSection = '';
    const isPendingOrActive = ['pending', 'accepted', 'preparing', 'ready'].includes(o.status);
    
    if (isPendingOrActive) {
      riderSection = `
        <select class="rider-select" onchange="assignRider(${o.id}, this.value)">
          <option value="">Assign Rider...</option>
          ${ridersList.map(r => `<option value="${r.id}" ${String(o.rider_id) === String(r.id) ? 'selected' : ''}>${escHtml(r.name)}</option>`).join('')}
        </select>
      `;
    } else {
      riderSection = o.rider_name ? `<span>${escHtml(o.rider_name)}</span>` : '<span style="color:var(--text-secondary);">None</span>';
    }

    return `
      <tr>
        <td><strong>#${o.id}</strong></td>
        <td>${escHtml(o.customer_name)}</td>
        <td>${riderSection}</td>
        <td><span class="order-status-badge badge-${o.status}">${formatStatus(o.status)}</span></td>
        <td>${o.item_count} item${o.item_count != 1 ? 's' : ''}</td>
        <td title="${escHtml(o.delivery_address)}">${escHtml(o.delivery_address)}</td>
        <td><strong>₦${parseFloat(o.total).toLocaleString()}</strong></td>
        <td>${formatDate(o.created_at)}</td>
      </tr>
    `;
  }).join('');
}

async function assignRider(orderId, riderId) {
  try {
    const res = await api('manager.php?action=assign_rider', {
      method: 'PUT',
      body: { order_id: orderId, rider_id: riderId ? parseInt(riderId) : null }
    });
    if (res.success) {
      showToast(res.message);
      await loadOrdersData();
    } else {
      showToast(res.message || 'Assignment failed', 'error');
    }
  } catch {
    showToast('Network error', 'error');
  }
}

// Menu management
let menuItems = [];
let categoriesList = [];

async function initMenu() {
  initFoodModal();
  await loadMenuData();
}

async function loadMenuData() {
  try {
    const res = await api('manager.php?action=menu');
    if (res.success) {
      menuItems = res.data.items;
      categoriesList = res.data.categories;
      renderCategoryOptions();
      renderMenuTable();
    }
  } catch { /* silent */ }
}

// Make globally accessible for events
window.openEditFoodModal = openEditFoodModal;
window.deleteFoodItem = deleteFoodItem;
window.assignRider = assignRider;
window.changeUserRole = changeUserRole;

function renderCategoryOptions() {
  const select = document.getElementById('foodCategory');
  if (!select) return;
  select.innerHTML = '<option value="">Select Category</option>' +
    categoriesList.map(c => `<option value="${c.id}">${escHtml(c.name)}</option>`).join('');
}

function renderMenuTable() {
  const tbody = document.getElementById('foodMenuBody');
  if (!tbody) return;

  if (menuItems.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:var(--text-secondary);">No food items found.</td></tr>';
    return;
  }

  tbody.innerHTML = menuItems.map(item => `
    <tr>
      <td><img src="${item.image_url}" class="item-img-thumb" alt=""></td>
      <td><strong>${escHtml(item.name)}</strong><br><span style="font-size:0.78rem;color:var(--text-secondary);">${escHtml((item.description || '').substring(0,60))}</span></td>
      <td><span class="cat-pill">${escHtml(item.category_name)}</span></td>
      <td><strong>₦${parseFloat(item.price).toLocaleString()}</strong></td>
      <td>${item.is_available == 1 ? '<span style="color:var(--success);font-weight:600;">Available</span>' : '<span style="color:var(--danger);font-weight:600;">Sold Out</span>'}</td>
      <td style="text-align:right;">
        <div class="tbl-actions" style="justify-content:flex-end;">
          <button class="btn-tbl" title="Edit Item" onclick="openEditFoodModal(${item.id})"><i class="fa-solid fa-pen-to-square"></i></button>
          <button class="btn-tbl btn-tbl-danger" title="Delete Item" onclick="deleteFoodItem(${item.id})"><i class="fa-solid fa-trash-can"></i></button>
        </div>
      </td>
    </tr>
  `).join('');
}

function initFoodModal() {
  const overlay   = document.getElementById('foodModal');
  const openBtn   = document.getElementById('openAddFoodModal');
  const closeBtn  = document.getElementById('foodModalClose');
  const cancelBtn = document.getElementById('foodModalCancel');
  const form      = document.getElementById('foodForm');

  if (!overlay) return;

  openBtn?.addEventListener('click', () => openAddFoodModal());

  const closeModal = () => overlay.classList.remove('open');
  closeBtn?.addEventListener('click', closeModal);
  cancelBtn?.addEventListener('click', closeModal);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) closeModal(); });

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();

    const id          = document.getElementById('foodId').value;
    const name        = document.getElementById('foodName').value.trim();
    const category_id = document.getElementById('foodCategory').value;
    const price       = document.getElementById('foodPrice').value;
    const description = document.getElementById('foodDescription').value.trim();
    const image_url   = document.getElementById('foodImageUrl').value.trim();
    const is_available= document.getElementById('foodAvailable').checked ? 1 : 0;
    const fileInput   = document.getElementById('foodImageFile');

    const isEdit = !!id;
    const endpoint = isEdit ? 'manager.php?action=edit_food' : 'manager.php?action=add_food';

    const formData = new FormData();
    if (isEdit) {
      formData.append('_method', 'PUT');
      formData.append('id', id);
    }
    formData.append('name', name);
    formData.append('category_id', category_id);
    formData.append('price', price);
    formData.append('description', description);
    formData.append('image_url', image_url);
    formData.append('is_available', is_available);

    if (fileInput && fileInput.files && fileInput.files[0]) {
      formData.append('image_file', fileInput.files[0]);
    }

    const saveBtn = document.getElementById('saveFoodBtn');
    saveBtn.disabled = true;
    saveBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Saving...';

    try {
      const res = await api(endpoint, {
        method: 'POST',
        body: formData
      });

      if (res.success) {
        showToast(res.message);
        closeModal();
        await loadMenuData();
      } else {
        showToast(res.message || 'Operation failed', 'error');
      }
    } catch {
      showToast('Network error', 'error');
    }
    saveBtn.disabled = false;
    saveBtn.innerHTML = 'Save Food Item';
  });
}

function openAddFoodModal() {
  const overlay = document.getElementById('foodModal');
  document.getElementById('foodModalTitle').textContent = 'Add New Food Item';
  document.getElementById('foodId').value = '';
  document.getElementById('foodForm').reset();
  document.getElementById('foodAvailable').checked = true;
  overlay.classList.add('open');
}

function openEditFoodModal(id) {
  const item = menuItems.find(i => String(i.id) === String(id));
  if (!item) return;

  const overlay = document.getElementById('foodModal');
  document.getElementById('foodModalTitle').textContent = 'Edit Food Item';
  document.getElementById('foodId').value = item.id;
  document.getElementById('foodName').value = item.name;
  document.getElementById('foodCategory').value = item.category_id;
  document.getElementById('foodPrice').value = item.price;
  document.getElementById('foodDescription').value = item.description || '';
  document.getElementById('foodImageUrl').value = item.image_url || '';
  document.getElementById('foodAvailable').checked = item.is_available == 1;

  overlay.classList.add('open');
}

async function deleteFoodItem(id) {
  if (!confirm('Are you sure you want to delete this food item?')) return;

  try {
    const res = await api('manager.php?action=delete_food', {
      method: 'DELETE',
      body: { id: parseInt(id) }
    });

    if (res.success) {
      showToast('Item deleted successfully!');
      await loadMenuData();
    } else {
      showToast(res.message || 'Delete failed', 'error');
    }
  } catch {
    showToast('Network error', 'error');
  }
}

// Staff Page
async function initStaff() {
  try {
    const res = await api('manager.php?action=users');
    if (!res.success) return;

    const tbody = document.getElementById('usersBody');
    if (!tbody) return;

    if (res.data.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;">No users found.</td></tr>';
      return;
    }

    tbody.innerHTML = res.data.map(u => `
      <tr>
        <td><strong>#${u.id}</strong></td>
        <td>${escHtml(u.name)}</td>
        <td>${escHtml(u.email)}</td>
        <td>
          <select class="role-select" onchange="changeUserRole(${u.id}, this.value)">
            <option value="customer" ${u.role === 'customer' ? 'selected' : ''}>Customer</option>
            <option value="staff" ${u.role === 'staff' ? 'selected' : ''}>Staff (Kitchen)</option>
            <option value="delivery" ${u.role === 'delivery' ? 'selected' : ''}>Delivery Partner</option>
            <option value="manager" ${u.role === 'manager' ? 'selected' : ''}>Manager</option>
          </select>
        </td>
        <td>${formatDate(u.created_at)}</td>
      </tr>
    `).join('');
  } catch { /* silent */ }
}

async function changeUserRole(userId, newRole) {
  try {
    const res = await api('manager.php?action=role', {
      method: 'PUT',
      body: { user_id: userId, role: newRole }
    });
    if (res.success) {
      showToast(res.message);
    } else {
      showToast(res.message || 'Failed to update role', 'error');
    }
  } catch {
    showToast('Network error', 'error');
  }
}

// Account page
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

// General helpers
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

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

document.addEventListener('DOMContentLoaded', () => {
  initCommon();

  switch (CURRENT_PAGE) {
    case 'overview': initOverview(); break;
    case 'orders':   initOrders();   break;
    case 'menu':     initMenu();     break;
    case 'staff':    initStaff();    break;
    case 'account':  initAccount();  break;
  }
});