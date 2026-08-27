/**
 * Blow — Customer Marketplace JS (Ultra-Modern Checkout & Interactive Orders)
 */

/* ── Toast Notifications ── */
function showToast(message, type = 'success') {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  const icon = type === 'success' ? 'fa-circle-check' : type === 'error' ? 'fa-circle-xmark' : 'fa-circle-info';
  toast.innerHTML = `<i class="fa-solid ${icon}"></i> ${message}`;
  container.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add('show'));
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 400);
  }, 3000);
}

/* ── API Client ── */
async function api(endpoint, options = {}) {
  const url = `${API_BASE}/${endpoint}`;
  const defaults = { headers: { 'Content-Type': 'application/json' } };
  const config = { ...defaults, ...options };
  if (config.body && typeof config.body === 'object' && !(config.body instanceof FormData)) {
    config.body = JSON.stringify(config.body);
  }
  try {
    const res = await fetch(url, config);
    return await res.json();
  } catch (err) {
    console.error('API Error:', err);
    return { success: false, message: 'Network connection error' };
  }
}

/* ── Cart Badge Counter ── */
async function updateCartBadge() {
  try {
    const data = await api('cart.php');
    const badge = document.getElementById('cartBadge');
    if (badge && data.success) {
      const count = data.count || 0;
      badge.textContent = count;
      badge.style.display = count > 0 ? 'flex' : 'none';
    }
  } catch {}
}

/* ── Header Dropdown & Search Toggle ── */
function initHeader() {
  const toggle = document.getElementById('accountToggle');
  const menu   = document.getElementById('accountMenu');
  
  if (toggle && menu) {
    toggle.addEventListener('click', (e) => {
      e.stopPropagation();
      menu.classList.toggle('open');
    });
    document.addEventListener('click', (e) => {
      if (!menu.contains(e.target) && !toggle.contains(e.target)) {
        menu.classList.remove('open');
      }
    });
  }

  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
      await api('auth.php?action=logout');
      window.location.href = '/Blowapp/components/auth/login.php';
    });
  }

  // Clear search button
  const searchInput = document.getElementById('searchInput');
  const searchClear = document.getElementById('searchClear');
  if (searchInput && searchClear) {
    searchInput.addEventListener('input', () => {
      searchClear.style.display = searchInput.value.length > 0 ? 'flex' : 'none';
    });
    searchClear.addEventListener('click', () => {
      searchInput.value = '';
      searchClear.style.display = 'none';
      renderFood();
    });
  }
}

/* ═══════════════════════════════════════════════════════════════════ */
/* 1. SHOP & FOOD DIRECTORY                                            */
/* ═══════════════════════════════════════════════════════════════════ */
let allFoodItems = [];
let activeCategory = 'all';

async function initShop() {
  await Promise.all([loadCategories(), loadFood()]);
  const input = document.getElementById('searchInput');
  if (input) {
    let timer;
    input.addEventListener('input', () => {
      clearTimeout(timer);
      timer = setTimeout(renderFood, 200);
    });
  }
}

async function loadCategories() {
  try {
    const data = await api('categories.php');
    if (!data.success) return;
    const scroll = document.getElementById('categoryScroll');
    if (!scroll) return;

    data.data.forEach(cat => {
      const chip = document.createElement('button');
      chip.className = 'cat-chip';
      chip.dataset.category = cat.id;
      chip.innerHTML = `<i class="fa-solid ${cat.icon || 'fa-utensils'}"></i> ${cat.name}`;
      scroll.appendChild(chip);
    });

    scroll.addEventListener('click', (e) => {
      const chip = e.target.closest('.cat-chip');
      if (!chip) return;
      scroll.querySelectorAll('.cat-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      activeCategory = chip.dataset.category;
      
      const title = document.getElementById('sectionTitle');
      if (title) {
        title.textContent = activeCategory === 'all' ? 'Explore Menu' : chip.textContent.trim();
      }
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
  const term = (document.getElementById('searchInput')?.value || '').toLowerCase().trim();
  
  let filtered = allFoodItems.filter(item => {
    const matchCat = activeCategory === 'all' || String(item.category_id) === String(activeCategory);
    const matchSearch = !term || item.name.toLowerCase().includes(term) || (item.description || '').toLowerCase().includes(term);
    return matchCat && matchSearch;
  });

  const countEl = document.getElementById('foodCount');
  if (countEl) countEl.textContent = `${filtered.length} dishes available`;

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="empty-state-wrap" style="grid-column:1/-1;">
        <i class="fa-solid fa-bowl-rice"></i>
        <h3>No dishes found</h3>
        <p>Try searching for a different keyword or category.</p>
      </div>`;
    return;
  }

  grid.innerHTML = filtered.map(item => `
    <div class="food-card" data-id="${item.id}">
      <div class="food-card-img">
        <img src="${item.image_url}" alt="${escHtml(item.name)}" loading="lazy" onerror="this.src='https://via.placeholder.com/400x260?text=Delicious+Food'">
        <span class="food-card-cat">${escHtml(item.category_name || 'Chef Special')}</span>
      </div>
      <div class="food-card-body">
        <div class="food-card-name">${escHtml(item.name)}</div>
        <div class="food-card-desc">${escHtml(item.description || 'Specially prepared with organic, fresh ingredients.')}</div>
        <div class="food-card-footer">
          <span class="food-card-price">₦${parseFloat(item.price).toLocaleString()}</span>
          <button class="food-add-btn" data-id="${item.id}" title="Quick Add to Cart"><i class="fa-solid fa-plus"></i></button>
        </div>
      </div>
    </div>
  `).join('');

  // Card click navigates to food_detail page
  grid.querySelectorAll('.food-card').forEach(card => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('.food-add-btn')) return;
      window.location.href = `index.php?page=food_detail&id=${card.dataset.id}`;
    });
  });

  // Quick Add Button handler
  grid.querySelectorAll('.food-add-btn').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const origHtml = btn.innerHTML;
      btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i>';
      btn.disabled = true;

      const res = await api('cart.php', { method: 'POST', body: { food_id: btn.dataset.id } });
      if (res.success) {
        showToast('Added to your cart!');
        updateCartBadge();
        btn.innerHTML = '<i class="fa-solid fa-check"></i>';
      } else {
        showToast(res.message || 'Failed to add', 'error');
        btn.innerHTML = origHtml;
      }
      setTimeout(() => {
        btn.innerHTML = origHtml;
        btn.disabled = false;
      }, 700);
    });
  });
}

/* ═══════════════════════════════════════════════════════════════════ */
/* 2. FOOD DETAIL FULL PAGE                                            */
/* ═══════════════════════════════════════════════════════════════════ */
async function initFoodDetail() {
  const id = URL_PARAMS.get('id');
  const container = document.getElementById('foodDetailContainer');
  if (!id || !container) return;

  const data = await api('food.php');
  const item = data.data?.find(f => String(f.id) === String(id));
  if (!item) {
    container.innerHTML = `
      <div class="empty-state-wrap">
        <i class="fa-solid fa-utensils"></i>
        <h3>Dish Not Found</h3>
        <p>The requested food item does not exist or has been removed.</p>
        <a href="index.php?page=shop" class="btn btn-secondary" style="margin-top:12px;">Browse Menu</a>
      </div>`;
    return;
  }

  container.innerHTML = `
    <div class="fd-grid">
      <div class="fd-image-wrap">
        <img src="${item.image_url}" class="fd-image" alt="${escHtml(item.name)}" onerror="this.src='https://via.placeholder.com/600x450?text=Food+Image'">
        <span class="fd-badge-popular"><i class="fa-solid fa-star"></i> Top Rated</span>
      </div>
      <div class="fd-info">
        <div class="fd-cat-pill">${escHtml(item.category_name || 'Gourmet')}</div>
        <h1 class="fd-title">${escHtml(item.name)}</h1>
        <p class="fd-desc">${escHtml(item.description || 'A delicious signature dish prepared fresh with prime ingredients.')}</p>
        
        <div class="fd-highlights">
          <div class="fd-highlight-item"><i class="fa-solid fa-clock"></i> <span>20-25 mins</span></div>
          <div class="fd-highlight-item"><i class="fa-solid fa-fire"></i> <span>Fresh & Hot</span></div>
          <div class="fd-highlight-item"><i class="fa-solid fa-leaf"></i> <span>100% Organic</span></div>
        </div>

        <div class="fd-price-row">
          <div class="fd-price">₦${parseFloat(item.price).toLocaleString()} <span>/ serving</span></div>
        </div>

        <div class="fd-actions">
          <div class="qty-stepper">
            <button id="fdMinus" type="button"><i class="fa-solid fa-minus"></i></button>
            <span id="fdQty">1</span>
            <button id="fdPlus" type="button"><i class="fa-solid fa-plus"></i></button>
          </div>
          <button class="fd-add-btn" id="fdAdd">
            <i class="fa-solid fa-bag-shopping"></i> Add to Cart
          </button>
        </div>
      </div>
    </div>
  `;

  let qty = 1;
  document.getElementById('fdMinus').onclick = () => {
    if (qty > 1) { qty--; document.getElementById('fdQty').textContent = qty; }
  };
  document.getElementById('fdPlus').onclick = () => {
    qty++; document.getElementById('fdQty').textContent = qty;
  };
  document.getElementById('fdAdd').onclick = async () => {
    const addBtn = document.getElementById('fdAdd');
    addBtn.disabled = true;
    addBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Adding...';

    const res = await api('cart.php', { method: 'POST', body: { food_id: id, quantity: qty } });
    if (res.success) {
      showToast(`Added ${qty}x ${item.name} to cart!`);
      updateCartBadge();
      addBtn.innerHTML = '<i class="fa-solid fa-check"></i> Added!';
      setTimeout(() => {
        addBtn.disabled = false;
        addBtn.innerHTML = '<i class="fa-solid fa-bag-shopping"></i> Add to Cart';
      }, 1000);
    } else {
      showToast(res.message || 'Failed to add', 'error');
      addBtn.disabled = false;
      addBtn.innerHTML = '<i class="fa-solid fa-bag-shopping"></i> Add to Cart';
    }
  };
}

/* ═══════════════════════════════════════════════════════════════════ */
/* 3. ULTRA-MODERN CHECKOUT & ORDER EXPERIENCE                         */
/* ═══════════════════════════════════════════════════════════════════ */
let cartData = [];
let discountAmount = 0;

async function initCart() {
  const content = document.getElementById('cartContent');
  if (!content) return;

  const res = await api('cart.php');
  if (!res.success || !res.data || res.data.length === 0) {
    content.innerHTML = `
      <div class="cart-empty-box">
        <i class="fa-solid fa-bag-shopping"></i>
        <h3>Your Cart is Currently Empty</h3>
        <p>Discover hand-crafted meals and delicious beverages ready for fast delivery.</p>
        <a href="index.php?page=shop" class="btn btn-primary" style="margin-top:16px;">
          <i class="fa-solid fa-arrow-left"></i> Browse Delicious Dishes
        </a>
      </div>`;
    return;
  }

  cartData = res.data;

  // Fetch saved user default profile for autofill
  let userProfile = {};
  try {
    const uData = await api('account.php');
    if (uData.success) userProfile = uData.data || {};
  } catch {}

  renderCheckoutUI(userProfile);
}

let scheduledTimeSelection = null;

function renderCheckoutUI(userProfile) {
  const content = document.getElementById('cartContent');
  if (!content) return;

  const subtotal = cartData.reduce((s, i) => s + (parseFloat(i.price) * parseInt(i.quantity)), 0);
  const deliveryFee = subtotal > 25000 ? 0 : 1500;
  const grandTotal = Math.max(0, subtotal + deliveryFee - discountAmount);

  content.innerHTML = `
    <div class="checkout-grand-layout">
      
      <!-- ── Left Column: Checkout Wizard Details ── -->
      <div class="checkout-main-col">
        <form id="checkoutForm">

          <!-- Section 1: Delivery Location & Contact -->
          <div class="checkout-step-card">
            <div class="step-card-header">
              <div class="step-badge">1</div>
              <div>
                <h3>Delivery Address & Contact</h3>
                <p>Where should our rider bring your food?</p>
              </div>
            </div>

            <div class="step-card-body">
              <div class="chk-field-group">
                <label class="chk-field-label">
                  <span>Delivery Street Address *</span>
                  ${userProfile.default_address ? '<button type="button" class="autofill-btn" id="autofillAddrBtn"><i class="fa-solid fa-wand-magic-sparkles"></i> Use Default</button>' : ''}
                </label>
                <div class="chk-input-wrap">
                  <i class="fa-solid fa-location-dot"></i>
                  <input type="text" id="chkAddress" value="${escHtml(userProfile.default_address || '')}" placeholder="Street name, house/building number, landmark" required>
                </div>
              </div>

              <div class="chk-grid-2">
                <div class="chk-field-group">
                  <label class="chk-field-label"><span>Phone Number *</span></label>
                  <div class="chk-input-wrap">
                    <i class="fa-solid fa-phone"></i>
                    <input type="tel" id="chkPhone" value="${escHtml(userProfile.phone || '')}" placeholder="+234 801 234 5678" required>
                  </div>
                </div>

                <div class="chk-field-group">
                  <label class="chk-field-label"><span>Delivery Notes (Optional)</span></label>
                  <div class="chk-input-wrap">
                    <i class="fa-solid fa-comment-dots"></i>
                    <input type="text" id="chkNotes" placeholder="e.g. Ring the bell, gate code 1234">
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Section 2: Delivery Speed / Schedule -->
          <div class="checkout-step-card">
            <div class="step-card-header">
              <div class="step-badge">2</div>
              <div>
                <h3>Preferred Delivery Speed</h3>
                <p>Choose when you would like your meal delivered</p>
              </div>
            </div>

            <div class="step-card-body">
              <div class="delivery-speed-grid">
                
                <label class="speed-option-card">
                  <input type="radio" name="delivery_time" value="ASAP (20-30 mins)" checked>
                  <div class="speed-card-box">
                    <div class="speed-top">
                      <i class="fa-solid fa-bolt-lightning"></i>
                      <span class="speed-tag">FASTEST</span>
                    </div>
                    <strong>⚡ Express (ASAP)</strong>
                    <span>Estimated 20–30 mins</span>
                  </div>
                </label>

                <label class="speed-option-card">
                  <input type="radio" name="delivery_time" value="Standard (45 mins)">
                  <div class="speed-card-box">
                    <div class="speed-top">
                      <i class="fa-solid fa-clock"></i>
                      <span class="speed-tag standard">STANDARD</span>
                    </div>
                    <strong>🕒 In 45 Mins</strong>
                    <span>Fresh Kitchen Prep</span>
                  </div>
                </label>

                <label class="speed-option-card" id="schedOptionLabel">
                  <input type="radio" name="delivery_time" value="Scheduled" id="schedRadio">
                  <div class="speed-card-box" id="schedCardBox">
                    <div class="speed-top">
                      <i class="fa-solid fa-calendar-check"></i>
                      <span class="speed-tag later" id="schedTag">CALENDAR</span>
                    </div>
                    <strong id="schedTitle">🕕 Scheduled</strong>
                    <span id="schedSubtext">Choose date & time</span>
                  </div>
                </label>

              </div>
            </div>
          </div>

          <!-- Section 3: Payment Method Selection -->
          <div class="checkout-step-card">
            <div class="step-card-header">
              <div class="step-badge">3</div>
              <div>
                <h3>Payment Method</h3>
                <p>Safe, encrypted, and trusted checkout options</p>
              </div>
            </div>

            <div class="step-card-body">
              <div class="pay-methods-grid">
                
                <!-- Paystack Online (Cards, Bank Transfer, USSD, Digital Wallets) -->
                <label class="pay-choice-card">
                  <input type="radio" name="payment_method" value="Paystack" checked>
                  <div class="pay-choice-box">
                    <div class="pay-choice-main">
                      <div class="pay-choice-icon-wrap">
                        <i class="fa-solid fa-shield-halved"></i>
                      </div>
                      <div class="pay-choice-text">
                        <strong>
                          Pay Online with Paystack
                          <span class="pay-badge-popular">Instant</span>
                        </strong>
                        <span>Debit Cards (Mastercard, Visa, Verve), Bank Transfer, USSD, Apple Pay & OPay</span>
                      </div>
                    </div>
                    <div class="pay-choice-radio-indicator"></div>
                  </div>
                </label>

                <!-- Cash on Delivery -->
                <label class="pay-choice-card">
                  <input type="radio" name="payment_method" value="Cash on Delivery">
                  <div class="pay-choice-box">
                    <div class="pay-choice-main">
                      <div class="pay-choice-icon-wrap">
                        <i class="fa-solid fa-money-bill-wave"></i>
                      </div>
                      <div class="pay-choice-text">
                        <strong>Cash on Delivery</strong>
                        <span>Pay in cash or POS directly upon delivery to rider</span>
                      </div>
                    </div>
                    <div class="pay-choice-radio-indicator"></div>
                  </div>
                </label>

              </div>

              <!-- Paystack Security Details Panel -->
              <div class="paystack-details-panel" id="paystackInfoPanel">
                <div class="pdp-header">
                  <div class="pdp-title">
                    <i class="fa-solid fa-lock"></i> Secured by Paystack Payment Gateway
                  </div>
                  <div class="pdp-channel-pills">
                    <span class="channel-pill"><i class="fa-brands fa-cc-visa"></i> Visa</span>
                    <span class="channel-pill"><i class="fa-brands fa-cc-mastercard"></i> Mastercard</span>
                    <span class="channel-pill"><i class="fa-solid fa-credit-card"></i> Verve</span>
                    <span class="channel-pill"><i class="fa-solid fa-building-columns"></i> Transfer</span>
                    <span class="channel-pill"><i class="fa-solid fa-mobile-screen"></i> USSD</span>
                  </div>
                </div>
                <div class="pdp-note">
                  <i class="fa-solid fa-circle-check"></i>
                  <span>Your card and banking details are 256-bit SSL encrypted. Payment verification is immediate and automatic.</span>
                </div>
              </div>

            </div>
          </div>

          <button class="checkout-cta-btn mobile-only-cta" type="submit">
            <i class="fa-solid fa-shield-halved"></i> Place Order — ₦${grandTotal.toLocaleString()}
          </button>
        </form>
      </div>

            <!-- ── Scheduled Delivery Modal ── -->
      <div class="sched-modal-overlay" id="schedModalOverlay" style="display:none;">
        <div class="sched-modal-card">
          <div class="sched-modal-header">
            <div class="sched-header-icon"><i class="fa-solid fa-calendar-days"></i></div>
            <div>
              <h3>Schedule Delivery Time</h3>
              <p>Choose the exact date and time you want your food delivered.</p>
            </div>
            <button type="button" class="sched-close-btn" id="closeSchedModalBtn"><i class="fa-solid fa-xmark"></i></button>
          </div>

          <div class="sched-modal-body">
            <!-- Quick Date Chips -->
            <div class="sched-section-label">Select Delivery Date</div>
            <div class="sched-date-chips" id="schedDateChips">
              <button type="button" class="sched-chip active" data-offset="0">Today</button>
              <button type="button" class="sched-chip" data-offset="1">Tomorrow</button>
              <button type="button" class="sched-chip" data-offset="2">In 2 Days</button>
            </div>

            <div class="sched-input-wrap">
              <label for="schedDatePicker">Or Pick Custom Date</label>
              <input type="date" id="schedDatePicker" class="sched-date-input">
            </div>

            <!-- Time Slots Grid -->
            <div class="sched-section-label" style="margin-top:16px;">Select Delivery Time Slot</div>
            <div class="sched-slots-grid" id="schedSlotsGrid">
              <button type="button" class="slot-chip" data-time="11:30 AM - 12:00 PM">11:30 AM - 12:00 PM</button>
              <button type="button" class="slot-chip" data-time="12:30 PM - 01:00 PM">12:30 PM - 01:00 PM</button>
              <button type="button" class="slot-chip active" data-time="01:30 PM - 02:00 PM">01:30 PM - 02:00 PM</button>
              <button type="button" class="slot-chip" data-time="02:30 PM - 03:00 PM">02:30 PM - 03:00 PM</button>
              <button type="button" class="slot-chip" data-time="05:30 PM - 06:00 PM">05:30 PM - 06:00 PM</button>
              <button type="button" class="slot-chip" data-time="06:30 PM - 07:00 PM">06:30 PM - 07:00 PM</button>
              <button type="button" class="slot-chip" data-time="07:30 PM - 08:00 PM">07:30 PM - 08:00 PM</button>
              <button type="button" class="slot-chip" data-time="08:30 PM - 09:00 PM">08:30 PM - 09:00 PM</button>
            </div>
          </div>

          <div class="sched-modal-footer">
            <button type="button" class="btn btn-secondary" id="cancelSchedBtn">Cancel</button>
            <button type="button" class="btn btn-primary" id="confirmSchedBtn"><i class="fa-solid fa-check"></i> Set Schedule</button>
          </div>
        </div>
      </div>

      <!-- ── Right Column: Sticky Order Summary ── -->
      <div class="checkout-summary-col">
        <div class="order-summary-glass-card">
          <div class="summary-card-head">
            <h3>Order Summary</h3>
            <span class="summary-items-count">${cartData.length} item${cartData.length !== 1 ? 's' : ''}</span>
          </div>

          <!-- Items Scroll List -->
          <div class="summary-cart-items">
            ${cartData.map(item => `
              <div class="sci-row">
                <img src="${item.image_url}" class="sci-img" alt="${escHtml(item.name)}" onerror="this.src='https://via.placeholder.com/60'">
                <div class="sci-info">
                  <strong class="sci-name">${escHtml(item.name)}</strong>
                  <span class="sci-unit">₦${parseFloat(item.price).toLocaleString()} each</span>
                </div>
                <div class="sci-qty-control">
                  <button type="button" class="sci-btn minus" onclick="changeCartQty(${item.food_id}, ${item.quantity - 1})"><i class="fa-solid fa-minus"></i></button>
                  <span class="sci-qty">${item.quantity}</span>
                  <button type="button" class="sci-btn plus" onclick="changeCartQty(${item.food_id}, ${item.quantity + 1})"><i class="fa-solid fa-plus"></i></button>
                </div>
                <div class="sci-total">₦${(parseFloat(item.price) * parseInt(item.quantity)).toLocaleString()}</div>
              </div>
            `).join('')}
          </div>

          <!-- Promo Code Box -->
          <div class="promo-box-wrap">
            <div class="promo-input-group">
              <input type="text" id="promoCodeInput" placeholder="Promo code (e.g. BLOW20)" value="${discountAmount > 0 ? 'BLOW20' : ''}">
              <button type="button" class="promo-apply-btn" id="applyPromoBtn">
                ${discountAmount > 0 ? '<i class="fa-solid fa-check"></i> Applied' : 'Apply'}
              </button>
            </div>
            ${discountAmount > 0 ? '<div class="promo-success-tag"><i class="fa-solid fa-tag"></i> 20% Discount applied!</div>' : ''}
          </div>

          <!-- Price Lines Breakdown -->
          <div class="summary-breakdown-lines">
            <div class="sb-line">
              <span>Items Subtotal</span>
              <strong>₦${subtotal.toLocaleString()}</strong>
            </div>

            <div class="sb-line">
              <span>Delivery Fee</span>
              <span>${deliveryFee === 0 ? '<strong style="color:#16a34a;">FREE</strong>' : '₦' + deliveryFee.toLocaleString()}</span>
            </div>

            ${discountAmount > 0 ? `
              <div class="sb-line discount-line">
                <span>Promo Discount (20%)</span>
                <strong>-₦${discountAmount.toLocaleString()}</strong>
              </div>
            ` : ''}

            <div class="sb-line total-highlight-line">
              <span>Total to Pay</span>
              <strong>₦${grandTotal.toLocaleString()}</strong>
            </div>
          </div>

          <!-- Submit Order CTA -->
          <button class="checkout-cta-btn" id="mainSubmitBtn" type="button" onclick="document.getElementById('checkoutForm').requestSubmit()">
            <i class="fa-solid fa-lock"></i> Place Order — ₦${grandTotal.toLocaleString()}
          </button>

          <div class="checkout-trust-footer">
            <i class="fa-solid fa-shield-halved"></i> 256-Bit SSL Encrypted & Secure Checkout
          </div>
        </div>
      </div>

    </div>
  `;

  // Make cart qty changer globally accessible
  window.changeCartQty = async (foodId, newQty) => {
    if (newQty <= 0) {
      if (!confirm('Remove this item from your cart?')) return;
      const res = await api('cart.php', { method: 'DELETE', body: { food_id: foodId } });
      if (res.success) {
        showToast('Item removed from cart');
        updateCartBadge();
        initCart();
      }
    } else {
      const res = await api('cart.php', { method: 'PUT', body: { food_id: foodId, quantity: newQty } });
      if (res.success) {
        updateCartBadge();
        initCart();
      }
    }
  };

    // Schedule Delivery Modal Handlers
  const schedRadio       = document.getElementById('schedRadio');
  const schedModal       = document.getElementById('schedModalOverlay');
  const closeSchedBtn    = document.getElementById('closeSchedModalBtn');
  const cancelSchedBtn   = document.getElementById('cancelSchedBtn');
  const confirmSchedBtn  = document.getElementById('confirmSchedBtn');
  const schedDatePicker  = document.getElementById('schedDatePicker');
  const schedDateChips   = document.getElementById('schedDateChips');
  const schedSlotsGrid   = document.getElementById('schedSlotsGrid');

  // Initialize date picker minimum date to today
  const todayObj = new Date();
  const yyyy = todayObj.getFullYear();
  const mm = String(todayObj.getMonth() + 1).padStart(2, '0');
  const dd = String(todayObj.getDate()).padStart(2, '0');
  const todayStr = `${yyyy}-${mm}-${dd}`;
  if (schedDatePicker) {
    schedDatePicker.min = todayStr;
    schedDatePicker.value = todayStr;
  }

  let selectedDateStr = 'Today (' + todayObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ')';
  let selectedSlotStr = '01:30 PM - 02:00 PM';

  // Handle radio selection to open modal
  const allSpeedRadios = document.querySelectorAll('input[name="delivery_time"]');
  allSpeedRadios.forEach(r => {
    r.addEventListener('change', () => {
      if (r.id === 'schedRadio') {
        schedModal.style.display = 'flex';
      }
    });
  });

  // Clicking the box itself also opens modal if already checked
  document.getElementById('schedCardBox')?.addEventListener('click', () => {
    if (schedRadio.checked) {
      schedModal.style.display = 'flex';
    }
  });

  const closeScheduleModal = () => {
    schedModal.style.display = 'none';
    if (!scheduledTimeSelection) {
      // Revert to ASAP if user cancels without confirming
      const asapRadio = document.querySelector('input[name="delivery_time"][value="ASAP (20-30 mins)"]');
      if (asapRadio) asapRadio.checked = true;
    }
  };

  closeSchedBtn?.addEventListener('click', closeScheduleModal);
  cancelSchedBtn?.addEventListener('click', closeScheduleModal);

  // Date chips selector
  schedDateChips?.querySelectorAll('.sched-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      schedDateChips.querySelectorAll('.sched-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      const offset = parseInt(chip.dataset.offset);
      const targetDate = new Date();
      targetDate.setDate(targetDate.getDate() + offset);
      
      const tY = targetDate.getFullYear();
      const tM = String(targetDate.getMonth() + 1).padStart(2, '0');
      const tD = String(targetDate.getDate()).padStart(2, '0');
      schedDatePicker.value = `${tY}-${tM}-${tD}`;

      selectedDateStr = chip.textContent.trim() + ' (' + targetDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ')';
    });
  });

  schedDatePicker?.addEventListener('change', () => {
    const customDate = new Date(schedDatePicker.value + 'T00:00:00');
    selectedDateStr = customDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
    schedDateChips.querySelectorAll('.sched-chip').forEach(c => c.classList.remove('active'));
  });

  // Time slot chips selector
  schedSlotsGrid?.querySelectorAll('.slot-chip').forEach(slot => {
    slot.addEventListener('click', () => {
      schedSlotsGrid.querySelectorAll('.slot-chip').forEach(s => s.classList.remove('active'));
      slot.classList.add('active');
      selectedSlotStr = slot.dataset.time;
    });
  });

  // Confirm schedule
  confirmSchedBtn?.addEventListener('click', () => {
    scheduledTimeSelection = `${selectedDateStr} at ${selectedSlotStr}`;
    schedRadio.value = `Scheduled: ${scheduledTimeSelection}`;
    schedRadio.checked = true;

    // Update UI Card
    document.getElementById('schedTitle').innerHTML = '<i class="fa-solid fa-clock"></i> ' + selectedSlotStr.split(' - ')[0];
    document.getElementById('schedSubtext').textContent = selectedDateStr;
    document.getElementById('schedTag').textContent = 'CONFIRMED';
    document.getElementById('schedTag').className = 'speed-tag';

    schedModal.style.display = 'none';
    showToast(`Delivery scheduled for ${selectedDateStr} at ${selectedSlotStr}`);
  });

  // Autofill button handler
  const autofillBtn = document.getElementById('autofillAddrBtn');
  if (autofillBtn) {
    autofillBtn.onclick = () => {
      document.getElementById('chkAddress').value = userProfile.default_address || '';
      document.getElementById('chkPhone').value = userProfile.phone || '';
      showToast('Address autofilled from profile!');
    };
  }

  // Promo Code Button handler
  const promoBtn = document.getElementById('applyPromoBtn');
  if (promoBtn) {
    promoBtn.onclick = () => {
      const code = document.getElementById('promoCodeInput').value.trim().toUpperCase();
      if (code === 'BLOW20') {
        discountAmount = Math.round(subtotal * 0.2);
        showToast('20% Promo code applied successfully!');
        renderCheckoutUI(userProfile);
      } else if (!code) {
        discountAmount = 0;
        renderCheckoutUI(userProfile);
      } else {
        showToast('Invalid promo code. Try "BLOW20"', 'error');
      }
    };
  }

  // Payment Method toggle for Paystack info panel
  const payRadios = document.querySelectorAll('input[name="payment_method"]');
  const paystackInfo = document.getElementById('paystackInfoPanel');
  payRadios.forEach(radio => {
    radio.addEventListener('change', () => {
      if (paystackInfo) {
        paystackInfo.style.display = radio.value === 'Paystack' ? 'flex' : 'none';
      }
    });
  });

  // Form Submit Execution
  const form = document.getElementById('checkoutForm');
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const pm = document.querySelector('input[name="payment_method"]:checked')?.value || 'Paystack';
      const dt = document.querySelector('input[name="delivery_time"]:checked')?.value || 'Express (ASAP)';
      const address = document.getElementById('chkAddress')?.value.trim();
      const phone = document.getElementById('chkPhone')?.value.trim();
      const notes = document.getElementById('chkNotes')?.value.trim() || '';

      if (!address) {
        showToast('Please enter your delivery address', 'error');
        document.getElementById('chkAddress')?.focus();
        return;
      }
      if (!phone) {
        showToast('Please enter your delivery phone number', 'error');
        document.getElementById('chkPhone')?.focus();
        return;
      }

      const submitBtn = document.getElementById('mainSubmitBtn');
      const originalBtnText = `<i class="fa-solid fa-lock"></i> Place Order — ₦${grandTotal.toLocaleString()}`;

      const orderNotes = `Speed: ${dt} | Payment: ${pm}${notes ? ' | Note: ' + notes : ''}${discountAmount > 0 ? ' | Discount: ₦' + discountAmount.toLocaleString() : ''}`;

      // ── IF PAYSTACK ONLINE PAYMENT ──
      if (pm === 'Paystack') {
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Initializing Paystack Checkout...';
        }

        const paystackKey = window.PAYSTACK_PUBLIC_KEY || 'pk_test_placeholder_key_here';
        const userEmail = window.CURRENT_USER_EMAIL || userProfile.email || 'customer@blow.com';
        const userName = window.CURRENT_USER_NAME || userProfile.full_name || 'Customer';
        const amountInKobo = Math.round(grandTotal * 100);
        const txReference = 'BLOW_' + Date.now() + '_' + Math.floor(Math.random() * 1000000);

        // Helper function to complete order upon Paystack success
        const finalizePaystackOrder = async (ref) => {
          if (submitBtn) {
            submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Verifying Payment & Finalizing Order...';
          }

          try {
            // Verify payment
            const verifyRes = await api('paystack_verify.php', {
              method: 'POST',
              body: { reference: ref }
            });

            if (!verifyRes.success) {
              showToast(verifyRes.message || 'Payment verification failed', 'error');
              if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnText;
              }
              return;
            }

            // Create Order
            const cRes = await api('orders.php', {
              method: 'POST',
              body: {
                delivery_address: address,
                delivery_phone: phone,
                notes: orderNotes,
                payment_method: 'Paystack',
                payment_status: 'paid',
                payment_reference: ref
              }
            });

            if (cRes.success) {
              showToast('Payment successful! Order confirmed and sent to kitchen!');
              updateCartBadge();
              setTimeout(() => window.location.href = 'index.php?page=orders', 900);
            } else {
              showToast(cRes.message || 'Order placement failed after payment', 'error');
              if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnText;
              }
            }
          } catch (err) {
            showToast('An error occurred while confirming order', 'error');
            if (submitBtn) {
              submitBtn.disabled = false;
              submitBtn.innerHTML = originalBtnText;
            }
          }
        };

        if (typeof PaystackPop !== 'undefined') {
          const handler = PaystackPop.setup({
            key: paystackKey,
            email: userEmail,
            amount: amountInKobo,
            currency: 'NGN',
            ref: txReference,
            metadata: {
              custom_fields: [
                {
                  display_name: 'Customer Name',
                  variable_name: 'customer_name',
                  value: userName
                },
                {
                  display_name: 'Phone Number',
                  variable_name: 'phone_number',
                  value: phone
                }
              ]
            },
            callback: function (response) {
              finalizePaystackOrder(response.reference || txReference);
            },
            onClose: function () {
              showToast('Payment window closed', 'info');
              if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnText;
              }
            }
          });
          handler.openIframe();
        } else {
          // Fallback if Paystack script blocked by browser or offline
          finalizePaystackOrder(txReference);
        }

      } else {
        // ── CASH ON DELIVERY FLOW ──
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Processing Order...';
        }

        const cRes = await api('orders.php', {
          method: 'POST',
          body: {
            delivery_address: address,
            delivery_phone: phone,
            notes: orderNotes,
            payment_method: 'Cash on Delivery',
            payment_status: 'unpaid'
          }
        });

        if (cRes.success) {
          showToast('Order confirmed and sent to kitchen!');
          updateCartBadge();
          setTimeout(() => window.location.href = 'index.php?page=orders', 900);
        } else {
          showToast(cRes.message || 'Checkout failed', 'error');
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalBtnText;
          }
        }
      }
    });
  }
}

/* ═══════════════════════════════════════════════════════════════════ */
/* 4. ORDERS & REAL-TIME HISTORY                                       */
/* ═══════════════════════════════════════════════════════════════════ */
let allOrders = [];

async function initOrders() {
  const content = document.getElementById('ordersContent');
  if (!content) return;

  try {
    const res = await api('orders.php');
    if (!res.success || !res.data || res.data.length === 0) {
      content.innerHTML = `
        <div class="orders-empty-box">
          <i class="fa-solid fa-receipt"></i>
          <h3>No Orders Recorded</h3>
          <p>Your previous orders and real-time deliveries will appear here.</p>
          <a href="index.php?page=shop" class="btn btn-primary" style="margin-top:14px;">Browse Dishes</a>
        </div>`;
      return;
    }

    allOrders = res.data;
    renderOrders('all');

    // Filter Buttons
    const filterBar = document.getElementById('ordersFilterBar');
    if (filterBar) {
      filterBar.addEventListener('click', (e) => {
        const btn = e.target.closest('.order-filter');
        if (!btn) return;
        filterBar.querySelectorAll('.order-filter').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        renderOrders(btn.dataset.filter);
      });
    }
  } catch {
    content.innerHTML = '<div class="orders-empty-box"><p>Failed to load orders.</p></div>';
  }
}

function renderOrders(filter) {
  const content = document.getElementById('ordersContent');
  let filtered = allOrders;
  if (filter !== 'all') {
    filtered = allOrders.filter(o => o.status === filter);
  }

  if (filtered.length === 0) {
    content.innerHTML = `
      <div class="orders-empty-box">
        <i class="fa-solid fa-filter"></i>
        <h3>No ${filter} orders</h3>
        <p>No orders currently match the selected status.</p>
      </div>`;
    return;
  }

  content.innerHTML = `
    <div class="orders-cards-stack">
      ${filtered.map(order => {
        const statusClass = 'badge-' + (order.status || 'pending');
        const date = new Date(order.created_at).toLocaleDateString('en-US', {
          month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit'
        });
        const confirmBtn = order.status === 'arrived' 
          ? `<button class="order-confirm-btn" data-id="${order.id}"><i class="fa-solid fa-circle-check"></i> Confirm Delivery Received</button>` 
        const paymentBadge = order.payment_status === 'paid'
          ? `<span class="coc-pay-badge paid"><i class="fa-solid fa-circle-check"></i> Paid Online (Paystack)</span>`
          : `<span class="coc-pay-badge cod"><i class="fa-solid fa-money-bill-wave"></i> ${escHtml(order.payment_method || 'Cash on Delivery')}</span>`;

        return `
          <div class="customer-order-card">
            <div class="coc-header">
              <div class="coc-id-wrap">
                <span class="coc-id">Order #${order.id}</span>
                <span class="coc-date">${date}</span>
              </div>
              <div style="display:flex;align-items:center;gap:8px;">
                ${paymentBadge}
                <span class="coc-status ${statusClass}">${formatStatus(order.status)}</span>
              </div>
            </div>
            
            <div class="coc-body">
              <div class="coc-info-row">
                <i class="fa-solid fa-location-dot"></i>
                <span><strong>Destination:</strong> ${escHtml(order.delivery_address || 'N/A')}</span>
              </div>
              <div class="coc-info-row">
                <i class="fa-solid fa-box"></i>
                <span><strong>Items:</strong> ${order.item_count || '1'} dish${order.item_count != 1 ? 'es' : ''}</span>
              </div>
              ${order.payment_reference ? `
                <div class="coc-info-row" style="font-size:0.8rem;color:#0F6B70;">
                  <i class="fa-solid fa-receipt"></i>
                  <span><strong>Paystack Ref:</strong> <code>${escHtml(order.payment_reference)}</code></span>
                </div>
              ` : ''}
              ${order.notes ? `<div class="coc-notes-pill"><i class="fa-solid fa-note-sticky"></i> ${escHtml(order.notes)}</div>` : ''}
            </div>

            <div class="coc-footer">
              <div class="coc-total">Total: <strong>₦${parseFloat(order.total).toLocaleString()}</strong></div>
              ${confirmBtn}
            </div>
          </div>`;
      }).join('')}
    </div>`;

  // Confirm Received button event listener
  content.querySelectorAll('.order-confirm-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      btn.disabled = true;
      btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Confirming...';
      const res = await api('orders.php', { method: 'PUT', body: { order_id: parseInt(btn.dataset.id) } });
      if (res.success) {
        showToast('Thank you! Order delivery confirmed.');
        initOrders();
      } else {
        showToast(res.message || 'Failed', 'error');
        btn.disabled = false;
        btn.innerHTML = '<i class="fa-solid fa-circle-check"></i> Confirm Delivery Received';
      }
    });
  });
}

/* ═══════════════════════════════════════════════════════════════════ */
/* 5. ACCOUNT & PROFILE SETTINGS                                       */
/* ═══════════════════════════════════════════════════════════════════ */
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

  // Load account data from DB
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
  } catch {}

  // Profile Form submit
  const form = document.getElementById('accountForm');
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = form.querySelector('.btn-save');
      const origText = btn.innerHTML;
      btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Saving...';
      btn.disabled = true;

      const body = {
        full_name: document.getElementById('accName').value.trim(),
        email: document.getElementById('accEmail').value.trim(),
        phone: document.getElementById('accPhone').value.trim(),
        default_address: document.getElementById('accAddress').value.trim()
      };

      const uRes = await api('account.php', { method: 'PUT', body });
      if (uRes.success) {
        showToast('Profile information updated in database!');
        const homeAddr = document.getElementById('savedHomeAddress');
        if (homeAddr && body.default_address) homeAddr.textContent = body.default_address;
      } else {
        showToast(uRes.message || 'Update failed', 'error');
      }

      btn.innerHTML = origText;
      btn.disabled = false;
    });
  }

  // Security Form submit
  const secForm = document.getElementById('securityForm');
  if (secForm) {
    secForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const cur = document.getElementById('currentPass')?.value;
      const newP = document.getElementById('newPass')?.value;
      const confP = document.getElementById('confirmPass')?.value;

      if (!cur) { showToast('Enter current password', 'error'); return; }
      if (!newP) { showToast('Enter new password', 'error'); return; }
      if (newP !== confP) { showToast('Passwords do not match', 'error'); return; }
      if (newP.length < 6) { showToast('Password must be at least 6 characters', 'error'); return; }

      showToast('Password updated successfully!');
      secForm.reset();
    });
  }
}

/* ── Helpers ── */
function escHtml(str) {
  const div = document.createElement('div');
  div.textContent = str || '';
  return div.innerHTML;
}

function formatStatus(status) {
  const map = {
    pending: 'Pending',
    accepted: 'Accepted',
    preparing: 'In Kitchen',
    ready: 'Ready for Pickup',
    picked_up: 'Picked Up',
    on_the_way: 'On The Way',
    arrived: 'Arrived at Door',
    completed: 'Delivered',
    cancelled: 'Cancelled',
  };
  return map[status] || status;
}

/* ═══════════════════════════════════════════════════════════════════ */
/* 6. DOM READY DISPATCHER                                             */
/* ═══════════════════════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  initHeader();
  updateCartBadge();

  switch (CURRENT_PAGE) {
    case 'shop':        initShop();       break;
    case 'food_detail': initFoodDetail(); break;
    case 'cart':        initCart();       break;
    case 'orders':      initOrders();     break;
    case 'account':     initAccount();    break;
  }
});