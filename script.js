// ==========================================
// شبنم گالری - منطق اصلی سایت
// ==========================================

let products = JSON.parse(localStorage.getItem('shabnam_products')) || [
    { id: 1, name: 'دستبند طلای سلطنتی', category: 'bracelet', price: 4500000, image: 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=600', desc: 'دستبند طلای 18 عیار با طراحی منحصر به فرد و نگین‌های اصل، مناسب مجالس خاص', inStock: true },
    { id: 2, name: 'گردنبند الماس پادشاهی', category: 'necklace', price: 12000000, image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600', desc: 'گردنبند طلای سفید با نگین الماس، نماد شکوه و زیبایی', inStock: true },
    { id: 3, name: 'گوشواره طلای نیلوفری', category: 'earring', price: 3200000, image: 'https://images.unsplash.com/photo-1635767798638-3e25273a8236?w=600', desc: 'گوشواره طلای 18 عیار با طرح نیلوفر، ظرافت و زیبایی در کنار هم', inStock: true },
    { id: 4, name: 'دستبند طلای دو ردیفه', category: 'bracelet', price: 6800000, image: 'https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?w=600', desc: 'دستبند دو ردیفه طلای 18 عیار با طراحی مدرن و چشم‌نواز', inStock: false },
    { id: 5, name: 'گردنبند طلای پلکانی', category: 'necklace', price: 8900000, image: 'https://images.unsplash.com/photo-1602173574767-37ac01994b2a?w=600', desc: 'گردنبند طلای 18 عیار با طرح پلکانی و ظاهری لوکس', inStock: true },
    { id: 6, name: 'گوشواره الماس ستاره', category: 'earring', price: 5500000, image: 'https://images.unsplash.com/photo-1671591791872-4984e0aa4b0b?w=600', desc: 'گوشواره با نگین الماس و طرح ستاره‌ای، درخشش بی‌نظیر', inStock: true }
];

let cart = JSON.parse(localStorage.getItem('shabnam_cart')) || [];
let currentUser = JSON.parse(localStorage.getItem('shabnam_currentUser')) || null;
let users = JSON.parse(localStorage.getItem('shabnam_users')) || [];
let orders = JSON.parse(localStorage.getItem('shabnam_orders')) || [];
let favorites = JSON.parse(localStorage.getItem('shabnam_favorites')) || [];
let currentFilter = 'all';
let currentSlide = 0;
let slideInterval;
let generatedOTP = '';
let authStep = 'phone';
let selectedPayment = 'online';

function saveData() {
    localStorage.setItem('shabnam_products', JSON.stringify(products));
    localStorage.setItem('shabnam_cart', JSON.stringify(cart));
    localStorage.setItem('shabnam_users', JSON.stringify(users));
    localStorage.setItem('shabnam_orders', JSON.stringify(orders));
    localStorage.setItem('shabnam_favorites', JSON.stringify(favorites));
    if (currentUser) localStorage.setItem('shabnam_currentUser', JSON.stringify(currentUser));
    else localStorage.removeItem('shabnam_currentUser');
}

function formatPrice(price) { return price.toLocaleString('fa-IR') + ' تومان'; }

function showPage(pageId) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById(pageId).classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (pageId === 'home') initSlider();
    if (pageId === 'products') renderProducts();
    if (pageId === 'gallery') renderGallery();
}

function initSlider() {
    const track = document.getElementById('sliderTrack');
    const dotsContainer = document.getElementById('sliderDots');
    const sliderProducts = products.slice(0, 6);
    if (sliderProducts.length === 0) { track.innerHTML = '<div class="slide"><div class="slide-content"><h2>به شبنم گالری خوش آمدید</h2></div></div>'; return; }
    track.innerHTML = sliderProducts.map(p => `
        <div class="slide" onclick="showProductDetail(${p.id})">
            <div class="slide-bg" style="background-image: url('${p.image}')"></div>
            <div class="slide-overlay"></div>
            <div class="slide-content">
                <h2>${p.name}</h2>
                <p>${p.desc}</p>
                <div class="slide-price">${formatPrice(p.price)}</div>
                <button class="btn-gold" onclick="event.stopPropagation(); showProductDetail(${p.id})">مشاهده محصول</button>
            </div>
        </div>`).join('');
    dotsContainer.innerHTML = sliderProducts.map((_, i) => `<div class="dot ${i === 0 ? 'active' : ''}" onclick="goToSlide(${i})"></div>`).join('');
    currentSlide = 0;
    updateSlider();
    clearInterval(slideInterval);
    slideInterval = setInterval(() => changeSlide(1), 5000);
}

function changeSlide(direction) {
    const slides = document.querySelectorAll('.slide');
    if (slides.length === 0) return;
    currentSlide = (currentSlide + direction + slides.length) % slides.length;
    updateSlider();
}

function goToSlide(index) { currentSlide = index; updateSlider(); clearInterval(slideInterval); slideInterval = setInterval(() => changeSlide(1), 5000); }

function updateSlider() {
    const track = document.getElementById('sliderTrack');
    if (track) track.style.transform = `translateX(${currentSlide * 100}%)`;
    document.querySelectorAll('.dot').forEach((dot, i) => dot.classList.toggle('active', i === currentSlide));
}

function renderProducts() {
    const grid = document.getElementById('productsGrid');
    let filtered = currentFilter === 'all' ? products : products.filter(p => p.category === currentFilter);
    if (filtered.length === 0) { grid.innerHTML = '<p style="text-align:center; color:var(--gray); padding:40px;">محصولی یافت نشد</p>'; return; }
    grid.innerHTML = filtered.map(p => `
        <div class="product-card" onclick="showProductDetail(${p.id})">
            <div class="product-image-wrapper">
                <span class="stock-badge ${p.inStock ? 'in-stock' : 'out-stock'}">${p.inStock ? 'موجود' : 'ناموجود'}</span>
                <img src="${p.image}" alt="${p.name}" class="product-image" onerror="this.src='https://via.placeholder.com/600x600/0a0a0a/d4af37?text=شبنم+گالری'">
            </div>
            <div class="product-info">
                <h3 class="product-name">${p.name}</h3>
                <p class="product-desc">${p.desc}</p>
                <div class="product-price">${formatPrice(p.price)}</div>
                <div class="product-actions">
                    <button class="btn-gold" onclick="event.stopPropagation(); addToCart(${p.id})" ${!p.inStock ? 'disabled style="opacity:0.5;cursor:not-allowed"' : ''}>${p.inStock ? 'افزودن به سبد' : 'ناموجود'}</button>
                    <button class="btn-outline" onclick="event.stopPropagation(); toggleFavorite(${p.id})">${isFavorite(p.id) ? '❤️' : '🤍'}</button>
                </div>
            </div>
        </div>`).join('');
}

function filterCategory(category) {
    currentFilter = category;
    document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
    const btns = document.querySelectorAll('.filter-btn');
    if (category === 'all') btns[0].classList.add('active');
    else { btns.forEach(b => { if (b.textContent.trim() === getCategoryName(category)) b.classList.add('active'); }); }
    showPage('products');
}

function getCategoryName(cat) { const names = { all: 'همه', bracelet: 'دستبند', necklace: 'گردنبند', earring: 'گوشواره' }; return names[cat] || cat; }

function renderGallery() {
    const grid = document.getElementById('galleryGrid');
    grid.innerHTML = products.map(p => `<div class="gallery-item" onclick="showProductDetail(${p.id})"><img src="${p.image}" alt="${p.name}" onerror="this.src='https://via.placeholder.com/400x400/0a0a0a/d4af37?text=💎'"></div>`).join('');
}

function showProductDetail(id) {
    const product = products.find(p => p.id === id);
    if (!product) return;
    document.getElementById('productModalTitle').textContent = product.name;
    document.getElementById('productModalBody').innerHTML = `
        <div class="product-detail">
            <img src="${product.image}" alt="${product.name}" class="product-detail-image" onerror="this.src='https://via.placeholder.com/600x600/0a0a0a/d4af37?text=💎'">
            <div class="product-detail-info">
                <h3>${product.name}</h3>
                <p>${product.desc}</p>
                <div class="product-detail-price">${formatPrice(product.price)}</div>
                <p style="margin-bottom:15px;"><span class="stock-badge ${product.inStock ? 'in-stock' : 'out-stock'}">${product.inStock ? 'موجود در انبار' : 'ناموجود'}</span></p>
                <div style="display:flex; gap:10px; flex-wrap:wrap;">
                    <button class="btn-gold" onclick="addToCart(${product.id})" ${!product.inStock ? 'disabled style="opacity:0.5;cursor:not-allowed"' : ''}>${product.inStock ? 'افزودن به سبد خرید' : 'ناموجود'}</button>
                    <button class="btn-outline" onclick="toggleFavorite(${product.id})">${isFavorite(product.id) ? '❤️ حذف از علاقه‌مندی' : '🤍 افزودن به علاقه‌مندی'}</button>
                </div>
            </div>
        </div>`;
    openModal('productModal');
}

function addToCart(id) {
    const product = products.find(p => p.id === id);
    if (!product || !product.inStock) { showToast('این محصول موجود نیست', 'error'); return; }
    const existing = cart.find(item => item.id === id);
    if (existing) existing.qty++;
    else cart.push({ ...product, qty: 1 });
    saveData(); updateCartCount();
    showToast(`${product.name} به سبد خرید اضافه شد`, 'success');
}

function removeFromCart(id) { cart = cart.filter(item => item.id !== id); saveData(); updateCartCount(); renderCart(); showToast('محصول از سبد حذف شد', 'success'); }

function changeQty(id, delta) {
    const item = cart.find(i => i.id === id);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) removeFromCart(id);
    else { saveData(); renderCart(); updateCartCount(); }
}

function updateCartCount() { const count = cart.reduce((sum, item) => sum + item.qty, 0); document.getElementById('cart-count').textContent = count; }

function openCart() { renderCart(); openModal('cartModal'); }

function renderCart() {
    const container = document.getElementById('cartItems');
    const totalEl = document.getElementById('cartTotal');
    if (cart.length === 0) { container.innerHTML = '<div class="empty-cart">🛒 سبد خرید شما خالی است</div>'; totalEl.textContent = '0 تومان'; return; }
    let total = 0;
    container.innerHTML = cart.map(item => {
        total += item.price * item.qty;
        return `<div class="cart-item">
            <img src="${item.image}" alt="${item.name}" onerror="this.src='https://via.placeholder.com/100x100/0a0a0a/d4af37?text=💎'">
            <div class="cart-item-info"><h4>${item.name}</h4><p>${formatPrice(item.price)}</p></div>
            <div class="cart-qty"><button onclick="changeQty(${item.id}, -1)">−</button><span>${item.qty}</span><button onclick="changeQty(${item.id}, 1)">+</button></div>
            <button class="cart-item-remove" onclick="removeFromCart(${item.id})">🗑️</button>
        </div>`; }).join('');
    totalEl.textContent = formatPrice(total);
}

function toggleFavorite(id) {
    if (!currentUser) { showToast('برای افزودن به علاقه‌مندی، ابتدا وارد شوید', 'error'); openAccount(); return; }
    const index = favorites.findIndex(f => f.id === id && f.userPhone === currentUser.phone);
    if (index > -1) { favorites.splice(index, 1); showToast('از علاقه‌مندی حذف شد', 'success'); }
    else { const product = products.find(p => p.id === id); favorites.push({ ...product, userPhone: currentUser.phone }); showToast('به علاقه‌مندی اضافه شد', 'success'); }
    saveData(); renderProducts();
}

function isFavorite(id) { if (!currentUser) return false; return favorites.some(f => f.id === id && f.userPhone === currentUser.phone); }
function getUserFavorites() { if (!currentUser) return []; return favorites.filter(f => f.userPhone === currentUser.phone); }

function openAccount() { if (currentUser) renderDashboard(); else renderAuthForm(); openModal('accountModal'); }

function renderAuthForm() {
    document.getElementById('accountModalTitle').textContent = 'ورود / ثبت‌نام';
    document.getElementById('accountBody').innerHTML = `
        <div class="auth-form">
            <p style="text-align:center; color:var(--cream-dark); margin-bottom:10px;">با شماره موبایل خود وارد شوید</p>
            <input type="tel" id="authPhone" placeholder="شماره موبایل (مثال: 09123456789)" pattern="09[0-9]{9}" maxlength="11">
            <div id="otpSection" style="display:none;">
                <input type="text" id="authOtp" placeholder="کد تایید (4 رقم)" maxlength="4">
                <p style="text-align:center; color:var(--gold); font-size:0.85rem;" id="otpHint"></p>
            </div>
            <input type="text" id="authName" placeholder="نام و نام خانوادگی" style="display:none;">
            <button class="btn-gold" id="authSubmitBtn" onclick="handleAuth()">ارسال کد تایید</button>
            <p style="text-align:center; color:var(--gray); font-size:0.85rem;">با ورود، قوانین شبنم گالری را می‌پذیرید</p>
        </div>`;
    authStep = 'phone';
}

function handleAuth() {
    const phone = document.getElementById('authPhone').value.trim();
    if (authStep === 'phone') {
        if (!/^09[0-9]{9}$/.test(phone)) { showToast('شماره موبایل نامعتبر است', 'error'); return; }
        generatedOTP = Math.floor(1000 + Math.random() * 9000).toString();
        authStep = 'otp';
        const existingUser = users.find(u => u.phone === phone);
        document.getElementById('otpSection').style.display = 'block';
        document.getElementById('otpHint').textContent = `کد تایید شما: ${generatedOTP} (در نسخه واقعی پیامک می‌شود)`;
        document.getElementById('authSubmitBtn').textContent = 'تایید کد';
        if (!existingUser) { document.getElementById('authName').style.display = 'block'; document.getElementById('authName').required = true; }
        showToast('کد تایید ارسال شد', 'success');
    } else if (authStep === 'otp') {
        const otp = document.getElementById('authOtp').value.trim();
        if (otp !== generatedOTP) { showToast('کد تایید اشتباه است', 'error'); return; }
        const existingUser = users.find(u => u.phone === phone);
        if (existingUser) currentUser = existingUser;
        else {
            const name = document.getElementById('authName').value.trim() || 'کاربر';
            currentUser = { phone: phone, name: name, joinDate: new Date().toLocaleDateString('fa-IR'), id: Date.now() };
            users.push(currentUser);
        }
        saveData();
        showToast(`خوش آمدید ${currentUser.name}`, 'success');
        renderDashboard();
    }
}

function renderDashboard() {
    document.getElementById('accountModalTitle').textContent = `پنل کاربری - ${currentUser.name}`;
    const userOrders = orders.filter(o => o.userPhone === currentUser.phone);
    const userFavs = getUserFavorites();
    document.getElementById('accountBody').innerHTML = `
        <div class="dashboard-tabs">
            <button class="dashboard-tab active" onclick="switchDashboardTab('orders', this)">سفارش‌ها</button>
            <button class="dashboard-tab" onclick="switchDashboardTab('favorites', this)">علاقه‌مندی</button>
            <button class="dashboard-tab" onclick="switchDashboardTab('profile', this)">اطلاعات شخصی</button>
        </div>
        <div id="dashOrders" class="dashboard-content active">
            <h3>سفارش‌های من</h3>
            ${userOrders.length === 0 ? '<p style="color:var(--gray); text-align:center; padding:20px;">سفارشی ثبت نشده است</p>' : userOrders.map(o => `
                <div class="order-card">
                    <div class="order-card-header"><h4>سفارش #${o.id}</h4><span class="order-status ${o.status === 'تکمیل شده' ? 'completed' : 'pending'}">${o.status}</span></div>
                    <p style="color:var(--cream-dark); font-size:0.85rem;">تاریخ: ${o.date}</p>
                    <p style="color:var(--gold); margin-top:5px;">مبلغ: ${formatPrice(o.total)}</p>
                    <p style="color:var(--cream-dark); font-size:0.85rem; margin-top:5px;">اقلام: ${o.items.map(i => `${i.name} (${i.qty})`).join('، ')}</p>
                </div>`).join('')}
        </div>
        <div id="dashFavorites" class="dashboard-content">
            <h3>علاقه‌مندی‌های من</h3>
            ${userFavs.length === 0 ? '<p style="color:var(--gray); text-align:center; padding:20px;">لیست علاقه‌مندی خالی است</p>' : userFavs.map(f => `
                <div class="fav-item">
                    <img src="${f.image}" alt="${f.name}" onerror="this.src='https://via.placeholder.com/100x100/0a0a0a/d4af37?text=💎'">
                    <div class="fav-item-info"><h4>${f.name}</h4><p>${formatPrice(f.price)}</p></div>
                    <button class="btn-outline" onclick="showProductDetail(${f.id}); closeModalDirect('accountModal');">مشاهده</button>
                    <button class="cart-item-remove" onclick="toggleFavorite(${f.id}); renderDashboard();">🗑️</button>
                </div>`).join('')}
        </div>
        <div id="dashProfile" class="dashboard-content">
            <h3>اطلاعات شخصی</h3>
            <div class="info-row"><span>نام:</span><span>${currentUser.name}</span></div>
            <div class="info-row"><span>شماره موبایل:</span><span>${currentUser.phone}</span></div>
            <div class="info-row"><span>تاریخ عضویت:</span><span>${currentUser.joinDate}</span></div>
            <div class="info-row"><span>تعداد سفارش‌ها:</span><span>${userOrders.length}</span></div>
            <div class="info-row"><span>علاقه‌مندی‌ها:</span><span>${userFavs.length}</span></div>
            <button class="btn-logout" style="width:100%; margin-top:20px; padding:12px;" onclick="logout()">خروج از حساب</button>
        </div>`;
}

function switchDashboardTab(tab, btn) {
    document.querySelectorAll('.dashboard-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.dashboard-content').forEach(c => c.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('dash' + tab.charAt(0).toUpperCase() + tab.slice(1)).classList.add('active');
}

function logout() { currentUser = null; saveData(); renderAuthForm(); showToast('از حساب کاربری خارج شدید', 'success'); }

function proceedToCheckout() {
    if (cart.length === 0) { showToast('سبد خرید خالی است', 'error'); return; }
    if (!currentUser) { showToast('برای تسویه حساب ابتدا وارد شوید', 'error'); closeModalDirect('cartModal'); openAccount(); return; }
    let total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    document.getElementById('checkoutBody').innerHTML = `
        <div class="checkout-form">
            <h3 style="color:var(--gold); margin-bottom:10px;">اطلاعات تحویل</h3>
            <input type="text" id="checkoutName" placeholder="نام و نام خانوادگی" value="${currentUser.name}">
            <input type="tel" id="checkoutPhone" placeholder="شماره تماس" value="${currentUser.phone}">
            <input type="text" id="checkoutAddress" placeholder="آدرس کامل">
            <input type="text" id="checkoutPostal" placeholder="کد پستی">
            <textarea id="checkoutNote" placeholder="توضیحات (اختیاری)" rows="2"></textarea>
            <div class="checkout-summary">
                <h4>خلاصه سفارش</h4>
                ${cart.map(i => `<div class="checkout-summary-item"><span>${i.name} × ${i.qty}</span><span>${formatPrice(i.price * i.qty)}</span></div>`).join('')}
                <div class="checkout-total"><span>مجموع:</span><span>${formatPrice(total)}</span></div>
            </div>
            <h4 style="color:var(--gold); margin:10px 0;">روش پرداخت</h4>
            <div class="payment-methods">
                <div class="payment-method selected" onclick="selectPayment(this, 'online')"><span class="pay-icon">💳</span><span class="pay-label">پرداخت آنلاین</span></div>
                <div class="payment-method" onclick="selectPayment(this, 'cod')"><span class="pay-icon">📦</span><span class="pay-label">پرداخت در محل</span></div>
            </div>
            <button class="btn-gold" style="margin-top:15px;" onclick="placeOrder()">ثبت سفارش</button>
        </div>`;
    closeModalDirect('cartModal');
    openModal('checkoutModal');
}

function selectPayment(el, method) { document.querySelectorAll('.payment-method').forEach(m => m.classList.remove('selected')); el.classList.add('selected'); selectedPayment = method; }

function placeOrder() {
    const name = document.getElementById('checkoutName').value.trim();
    const phone = document.getElementById('checkoutPhone').value.trim();
    const address = document.getElementById('checkoutAddress').value.trim();
    if (!name || !phone || !address) { showToast('لطفاً همه فیلدها را پر کنید', 'error'); return; }
    let total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const order = { id: Date.now(), userPhone: currentUser.phone, userName: name, phone: phone, address: address, postal: document.getElementById('checkoutPostal').value.trim(), note: document.getElementById('checkoutNote').value.trim(), items: [...cart], total: total, payment: selectedPayment, status: 'در حال پردازش', date: new Date().toLocaleDateString('fa-IR') };
    orders.push(order); cart = []; saveData(); updateCartCount();
    closeModalDirect('checkoutModal');
    showToast('سفارش شما با موفقیت ثبت شد! ✅', 'success');
    setTimeout(() => { renderDashboard(); openAccount(); }, 1000);
}

function submitContactForm(e) { e.preventDefault(); showToast('پیام شما ارسال شد. به زودی با شما تماس می‌گیریم. ✅', 'success'); e.target.reset(); }

function openModal(id) { document.getElementById(id).classList.add('active'); document.body.style.overflow = 'hidden'; }
function closeModal(id, e) { if (e.target.classList.contains('modal-overlay')) { document.getElementById(id).classList.remove('active'); document.body.style.overflow = ''; } }
function closeModalDirect(id) { document.getElementById(id).classList.remove('active'); document.body.style.overflow = ''; }

function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

document.addEventListener('DOMContentLoaded', () => { initSlider(); renderProducts(); updateCartCount(); saveData(); });