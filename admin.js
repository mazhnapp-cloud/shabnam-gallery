// ==========================================
// شبنم گالری - پنل مدیریت
// ==========================================

let admins = JSON.parse(localStorage.getItem('shabnam_admins')) || [
    { username: 'admin', password: 'admin123', name: 'مدیر ارشد', role: 'super' }
];
let currentAdmin = null;

function saveAdmins() { localStorage.setItem('shabnam_admins', JSON.stringify(admins)); }

function adminLogin(e) {
    e.preventDefault();
    const username = document.getElementById('adminUser').value.trim();
    const password = document.getElementById('adminPass').value;
    const admin = admins.find(a => a.username === username && a.password === password);
    if (!admin) { showToast('نام کاربری یا رمز عبور اشتباه است', 'error'); return; }
    currentAdmin = admin;
    document.getElementById('adminLogin').style.display = 'none';
    document.getElementById('adminPanel').style.display = 'block';
    document.getElementById('adminName').textContent = `👤 ${admin.name} (${admin.role === 'super' ? 'مدیر ارشد' : 'ویرایشگر'})`;
    renderAdminProducts(); renderAdminUsers(); renderAdminOrders(); renderAdminAdmins();
    showToast(`خوش آمدید ${admin.name}`, 'success');
}

function adminLogout() {
    currentAdmin = null;
    document.getElementById('adminLogin').style.display = 'block';
    document.getElementById('adminPanel').style.display = 'none';
    document.getElementById('adminUser').value = '';
    document.getElementById('adminPass').value = '';
    showToast('از پنل مدیریت خارج شدید', 'success');
}

function switchAdminTab(tab, btn) {
    if (currentAdmin.role === 'editor' && tab !== 'products') { showToast('شما به این بخش دسترسی ندارید', 'error'); return; }
    document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.admin-tab-content').forEach(c => c.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('admin' + tab.charAt(0).toUpperCase() + tab.slice(1)).classList.add('active');
}

function addProduct(e) {
    e.preventDefault();
    const name = document.getElementById('prodName').value.trim();
    const category = document.getElementById('prodCategory').value;
    const price = parseInt(document.getElementById('prodPrice').value);
    const desc = document.getElementById('prodDesc').value.trim();
    const inStock = document.getElementById('prodStock').value === 'true';
    const imageUrl = document.getElementById('prodImageUrl').value.trim();
    const imageFile = document.getElementById('prodImage').files[0];
    if (!name || !category || !price) { showToast('لطفاً نام، دسته و قیمت را وارد کنید', 'error'); return; }
    let image = imageUrl || `https://via.placeholder.com/600x600/0a0a0a/d4af37?text=${encodeURIComponent(name)}`;
    if (imageFile) {
        const reader = new FileReader();
        reader.onload = function(evt) { image = evt.target.result; createProduct(name, category, price, desc, inStock, image); };
        reader.readAsDataURL(imageFile);
    } else { createProduct(name, category, price, desc, inStock, image); }
}

function createProduct(name, category, price, desc, inStock, image) {
    const newProduct = { id: Date.now(), name: name, category: category, price: price, desc: desc || 'توضیحات این محصول به زودی اضافه خواهد شد.', inStock: inStock, image: image };
    products.push(newProduct);
    saveData(); renderAdminProducts(); renderProducts();
    document.querySelector('.admin-form').reset();
    showToast('محصول با موفقیت اضافه شد', 'success');
}

function editProduct(id) {
    const product = products.find(p => p.id === id);
    if (!product) return;
    const newName = prompt('نام محصول:', product.name); if (newName === null) return;
    const newPrice = prompt('قیمت (تومان):', product.price); if (newPrice === null) return;
    const newDesc = prompt('توضیحات:', product.desc); if (newDesc === null) return;
    const newStock = confirm('محصول موجود است؟ (تایید = موجود، لغو = ناموجود)');
    const newImage = prompt('آدرس عکس (خالی بگذارید = بدون تغییر):', '');
    product.name = newName || product.name;
    product.price = parseInt(newPrice) || product.price;
    product.desc = newDesc || product.desc;
    product.inStock = newStock;
    if (newImage && newImage.trim()) product.image = newImage.trim();
    saveData(); renderAdminProducts(); renderProducts();
    showToast('محصول ویرایش شد', 'success');
}

function deleteProduct(id) {
    if (!confirm('آیا از حذف این محصول مطمئن هستید؟')) return;
    products = products.filter(p => p.id !== id);
    saveData(); renderAdminProducts(); renderProducts();
    showToast('محصول حذف شد', 'success');
}

function renderAdminProducts() {
    const list = document.getElementById('adminProductsList');
    if (products.length === 0) { list.innerHTML = '<p style="color:var(--gray); text-align:center; padding:20px;">هیچ محصولی وجود ندارد</p>'; return; }
    list.innerHTML = products.map(p => `
        <div class="admin-product-item">
            <img src="${p.image}" alt="${p.name}" onerror="this.src='https://via.placeholder.com/100x100/0a0a0a/d4af37?text=💎'">
            <div class="admin-product-info">
                <h4>${p.name}</h4>
                <p>دسته: ${getCategoryName(p.category)} | قیمت: ${formatPrice(p.price)} | <span style="color:${p.inStock ? '#2ecc71' : '#e74c3c'}">${p.inStock ? 'موجود' : 'ناموجود'}</span></p>
            </div>
            <button class="admin-action-btn btn-edit" onclick="editProduct(${p.id})">✏️ ویرایش</button>
            <button class="admin-action-btn btn-delete" onclick="deleteProduct(${p.id})">🗑️ حذف</button>
        </div>`).join('');
}

function renderAdminUsers() {
    const list = document.getElementById('adminUsersList');
    if (users.length === 0) { list.innerHTML = '<p style="color:var(--gray); text-align:center; padding:20px;">هیچ کاربری ثبت‌نام نکرده است</p>'; return; }
    list.innerHTML = users.map(u => {
        const userOrders = orders.filter(o => o.userPhone === u.phone);
        return `<div class="admin-user-item">
            <div class="admin-product-info"><h4>${u.name}</h4><p>📱 ${u.phone} | 📅 ${u.joinDate} | 🛒 ${userOrders.length} سفارش</p></div>
            <button class="admin-action-btn btn-delete" onclick="deleteUser('${u.phone}')">🗑️ حذف</button>
        </div>`; }).join('');
}

function deleteUser(phone) {
    if (!confirm('آیا از حذف این کاربر مطمئن هستید؟')) return;
    users = users.filter(u => u.phone !== phone);
    saveData(); renderAdminUsers();
    showToast('کاربر حذف شد', 'success');
}

function renderAdminOrders() {
    const list = document.getElementById('adminOrdersList');
    if (orders.length === 0) { list.innerHTML = '<p style="color:var(--gray); text-align:center; padding:20px;">هیچ سفارشی ثبت نشده است</p>'; return; }
    list.innerHTML = orders.slice().reverse().map(o => `
        <div class="admin-order-item" style="flex-direction:column; align-items:stretch;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
                <h4 style="color:var(--gold);">سفارش #${o.id}</h4>
                <span class="order-status ${o.status === 'تکمیل شده' ? 'completed' : 'pending'}">${o.status}</span>
            </div>
            <div style="display:flex; gap:30px; flex-wrap:wrap; margin-bottom:10px;">
                <div>
                    <p style="color:var(--cream-dark); font-size:0.85rem;">👤 مشتری: ${o.userName}</p>
                    <p style="color:var(--cream-dark); font-size:0.85rem;">📱 تلفن: ${o.phone}</p>
                    <p style="color:var(--cream-dark); font-size:0.85rem;">📅 تاریخ: ${o.date}</p>
                </div>
                <div>
                    <p style="color:var(--cream-dark); font-size:0.85rem;">📍 آدرس: ${o.address}</p>
                    <p style="color:var(--cream-dark); font-size:0.85rem;">📮 کد پستی: ${o.postal || '-'}</p>
                    <p style="color:var(--cream-dark); font-size:0.85rem;">💳 پرداخت: ${o.payment === 'online' ? 'آنلاین' : 'در محل'}</p>
                </div>
            </div>
            <div style="background:var(--black); border-radius:10px; padding:10px; margin-bottom:10px;">
                ${o.items.map(i => `<p style="color:var(--cream-dark); font-size:0.85rem;">• ${i.name} × ${i.qty} = ${formatPrice(i.price * i.qty)}</p>`).join('')}
            </div>
            <div style="display:flex; justify-content:space-between; align-items:center;">
                <span style="color:var(--gold); font-weight:bold; font-size:1.1rem;">مجموع: ${formatPrice(o.total)}</span>
                <div style="display:flex; gap:8px;">
                    <button class="admin-action-btn btn-edit" onclick="updateOrderStatus(${o.id})">تغییر وضعیت</button>
                    <button class="admin-action-btn btn-delete" onclick="deleteOrder(${o.id})">حذف</button>
                </div>
            </div>
        </div>`).join('');
}

function updateOrderStatus(id) {
    const order = orders.find(o => o.id === id);
    if (!order) return;
    const statuses = ['در حال پردازش', 'ارسال شده', 'تکمیل شده', 'لغو شده'];
    const current = statuses.indexOf(order.status);
    order.status = statuses[(current + 1) % statuses.length];
    saveData(); renderAdminOrders();
    showToast(`وضعیت سفارش به "${order.status}" تغییر کرد`, 'success');
}

function deleteOrder(id) {
    if (!confirm('آیا از حذف این سفارش مطمئن هستید؟')) return;
    orders = orders.filter(o => o.id !== id);
    saveData(); renderAdminOrders();
    showToast('سفارش حذف شد', 'success');
}

function addAdmin(e) {
    e.preventDefault();
    if (currentAdmin.role !== 'super') { showToast('فقط مدیر ارشد می‌تواند مدیر جدید اضافه کند', 'error'); return; }
    const username = document.getElementById('newAdminUser').value.trim();
    const name = document.getElementById('newAdminName').value.trim();
    const password = document.getElementById('newAdminPass').value;
    const role = document.getElementById('newAdminRole').value;
    if (admins.find(a => a.username === username)) { showToast('این نام کاربری قبلاً ثبت شده', 'error'); return; }
    admins.push({ username, name, password, role });
    saveAdmins(); renderAdminAdmins();
    e.target.reset();
    showToast('مدیر جدید اضافه شد', 'success');
}

function deleteAdmin(username) {
    if (username === 'admin') { showToast('مدیر ارشد اصلی قابل حذف نیست', 'error'); return; }
    if (!confirm('آیا از حذف این مدیر مطمئن هستید؟')) return;
    admins = admins.filter(a => a.username !== username);
    saveAdmins(); renderAdminAdmins();
    showToast('مدیر حذف شد', 'success');
}

function renderAdminAdmins() {
    const list = document.getElementById('adminAdminsList');
    list.innerHTML = admins.map(a => `
        <div class="admin-admin-item">
            <div class="admin-product-info"><h4>${a.name}</h4><p>👤 ${a.username} | نقش: ${a.role === 'super' ? 'مدیر ارشد' : 'ویرایشگر'}</p></div>
            ${a.username !== 'admin' ? `<button class="admin-action-btn btn-delete" onclick="deleteAdmin('${a.username}')">حذف</button>` : '<span style="color:var(--gold); font-size:0.85rem;">مدیر اصلی</span>'}
        </div>`).join('');
}