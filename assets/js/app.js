const STORAGE_KEY = 'pizzahouse-state';
let state = loadState();
let currentUser = null;
let currentEditingOrderId = null;
let toastTimer = null;

document.addEventListener('DOMContentLoaded', () => {
  bindBaseEvents();
  seedSession();
  renderAll();
});

function loadState() {
  const saved = localStorage.getItem(STORAGE_KEY);

  if (saved) {
    return JSON.parse(saved);
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(PIZZAHOUSE_DEMO_DATA));
  return structuredClone(PIZZAHOUSE_DEMO_DATA);
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function seedSession() {
  const savedUser = localStorage.getItem('pizzahouse-current-user');

  if (savedUser) {
    currentUser = JSON.parse(savedUser);
    closeLoginModal();
    updateUserUI();
  } else {
    openLoginModal();
  }
}

function bindBaseEvents() {
  document.querySelectorAll('.nav-link').forEach(btn => {
    btn.addEventListener('click', () => switchView(btn.dataset.view));
  });

  document.querySelectorAll('[data-view-link]').forEach(btn => {
    btn.addEventListener('click', () => switchView(btn.dataset.viewLink));
  });

  document.getElementById('toggleSidebar').addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('open');
  });

  document.getElementById('logoutBtn').addEventListener('click', logout);
  document.getElementById('loginForm').addEventListener('submit', handleLogin);
  document.getElementById('closeOrderModal').addEventListener('click', closeOrderModal);
  document.getElementById('refreshKitchenBtn').addEventListener('click', renderKitchenBoard);
  document.getElementById('purchaseForm').addEventListener('submit', createPurchase);
  document.getElementById('newOrderBtn').addEventListener('click', createQuickOrder);

  document.getElementById('sendOrderToKitchenBtn')
    .addEventListener('click', () => updateCurrentOrderStatus('en cocina'));

  document.getElementById('saveOrderDraftBtn')
    .addEventListener('click', () => updateCurrentOrderStatus('abierto', true));

  document.getElementById('markOrderPaidBtn')
    .addEventListener('click', markCurrentOrderPaid);
}

function handleLogin(e) {
  e.preventDefault();

  const email = document.getElementById('loginEmail').value.trim().toLowerCase();
  const password = document.getElementById('loginPassword').value.trim();

  const user = state.users.find(u =>
    u.email.toLowerCase() === email &&
    u.password === password
  );

  if (!user) {
    showToast('Credenciales incorrectas.');
    return;
  }

  currentUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role
  };

  localStorage.setItem(
    'pizzahouse-current-user',
    JSON.stringify(currentUser)
  );

  closeLoginModal();
  updateUserUI();
  renderAll();

  showToast('Bienvenido a Pizza House');
}

function logout() {
  currentUser = null;
  localStorage.removeItem('pizzahouse-current-user');
  openLoginModal();
  updateUserUI();
}

function openLoginModal() {
  document.getElementById('loginModal').classList.remove('hidden');
}

function closeLoginModal() {
  document.getElementById('loginModal').classList.add('hidden');
}

function updateUserUI() {
  const userName = currentUser?.name || 'Invitado';
  const role = currentUser?.role || 'Sin sesión';

  document.getElementById('userName').textContent = userName;
  document.getElementById('userRole').textContent = role;

  const initials = userName
    .split(' ')
    .map(w => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  document.getElementById('userInitials').textContent = initials || 'PH';
}

function switchView(viewName) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.getElementById(viewName + 'View').classList.add('active');

  document.querySelectorAll('.nav-link').forEach(link => {
    link.classList.toggle('active', link.dataset.view === viewName);
  });
}

function renderAll() {
  renderTables();
  renderKitchenBoard();
  renderMenuCatalog();
  renderPurchases();
  renderSales();
}

function renderTables() {
  const grid = document.getElementById('mesasGrid');

  grid.innerHTML = state.tables.map(table => {
    return `
      <article class="mesa-card">
        <header>
          <h4>${table.name}</h4>
          <span>${table.status}</span>
        </header>

        <p>${table.seats} puestos</p>
        <p>Mesero: ${table.waiter}</p>

        <button class="btn btn-primary"
          onclick="openOrderForTable(${table.id})">
          Abrir pedido
        </button>
      </article>
    `;
  }).join('');
}

function renderKitchenBoard() {
  const board = document.getElementById('kitchenBoard');

  const kitchenOrders = state.orders.filter(o =>
    o.status === 'en cocina' || o.status === 'listo'
  );

  if (!kitchenOrders.length) {
    board.innerHTML = '<p>No hay pedidos en cocina.</p>';
    return;
  }

  board.innerHTML = kitchenOrders.map(order => `
    <article class="kitchen-ticket">
      <h4>${order.tableName}</h4>
      <p>Pedido #${order.id}</p>
      <p>${order.status}</p>
      <button class="btn btn-primary"
        onclick="openOrderById(${order.id})">
        Ver pedido
      </button>
    </article>
  `).join('');
}

function renderMenuCatalog() {
  const grid = document.getElementById('menuGrid');

  grid.innerHTML = state.menu.map(item => `
    <article class="menu-card">
      <h4>${item.name}</h4>
      <p>${item.description}</p>
      <strong>${formatCurrency(item.price)}</strong>
    </article>
  `).join('');
}

function renderPurchases() {
  const tbody = document.getElementById('purchasesTableBody');

  tbody.innerHTML = state.purchases.map(item => `
    <tr>
      <td>${item.date}</td>
      <td>${item.item}</td>
      <td>${item.supplier}</td>
      <td>${item.qty}</td>
      <td>${formatCurrency(item.unitPrice)}</td>
      <td>${formatCurrency(item.qty * item.unitPrice)}</td>
    </tr>
  `).join('');
}

function renderSales() {
  const tbody = document.getElementById('salesTableBody');

  const paid = state.orders.filter(o => o.status === 'pagado');

  tbody.innerHTML = paid.map(order => `
    <tr>
      <td>${order.paidAt || '-'}</td>
      <td>${order.tableName}</td>
      <td>${order.waiter}</td>
      <td>${order.items.map(i => i.name).join(', ')}</td>
      <td>${formatCurrency(getOrderTotal(order))}</td>
    </tr>
  `).join('');
}

function openOrderForTable(tableId) {
  const table = state.tables.find(t => t.id === tableId);

  if (!table) return;

  let order = state.orders.find(o => o.id === table.currentOrderId);

  if (!order) {
    order = {
      id: generateId(),
      tableId: table.id,
      tableName: table.name,
      waiter: table.waiter,
      status: 'abierto',
      createdAt: nowText(),
      paidAt: null,
      sentToKitchenAt: null,
      items: []
    };

    state.orders.push(order);
    table.currentOrderId = order.id;
    table.status = 'ocupada';
    saveState();
  }

  currentEditingOrderId = order.id;

  document.getElementById('orderModalTitle').textContent =
    table.name + ' - Pedido #' + order.id;

  document.getElementById('orderModal').classList.remove('hidden');

  renderOrderEditor();
}

function openOrderById(id) {
  const order = state.orders.find(o => o.id === id);
  if (order) openOrderForTable(order.tableId);
}

function closeOrderModal() {
  document.getElementById('orderModal').classList.add('hidden');
}

function renderOrderEditor() {
  const order = state.orders.find(o => o.id === currentEditingOrderId);
  if (!order) return;

  const menu = document.getElementById('orderMenuList');

  menu.innerHTML = state.menu.map(item => `
    <article class="selector-item">
      <h4>${item.name}</h4>
      <p>${formatCurrency(item.price)}</p>
      <button class="btn btn-primary"
        onclick="addItemToCurrentOrder(${item.id})">
        Agregar
      </button>
    </article>
  `).join('');

  const wrap = document.getElementById('currentOrderItems');

  wrap.innerHTML = order.items.map((item, index) => `
    <article class="selector-item">
      <h4>${item.name}</h4>
      <p>${item.qty} x ${formatCurrency(item.price)}</p>

      <button class="btn btn-danger"
        onclick="removeItemFromCurrentOrder(${index})">
        Quitar
      </button>
    </article>
  `).join('');

  document.getElementById('orderTotal').textContent =
    formatCurrency(getOrderTotal(order));
}

function addItemToCurrentOrder(menuId) {
  const order = state.orders.find(o => o.id === currentEditingOrderId);
  const menuItem = state.menu.find(m => m.id === menuId);

  if (!order || !menuItem) return;

  const existing = order.items.find(i => i.menuId === menuId);

  if (existing) {
    existing.qty++;
  } else {
    order.items.push({
      menuId: menuItem.id,
      name: menuItem.name,
      qty: 1,
      price: menuItem.price
    });
  }

  saveState();
  renderOrderEditor();
}

function removeItemFromCurrentOrder(index) {
  const order = state.orders.find(o => o.id === currentEditingOrderId);
  if (!order) return;

  order.items.splice(index, 1);

  saveState();
  renderOrderEditor();
}

function updateCurrentOrderStatus(status) {
  const order = state.orders.find(o => o.id === currentEditingOrderId);
  if (!order) return;

  order.status = status;

  if (status === 'en cocina') {
    order.sentToKitchenAt = nowText();
  }

  saveState();
  renderAll();
  renderOrderEditor();
}

function markCurrentOrderPaid() {
  const order = state.orders.find(o => o.id === currentEditingOrderId);
  if (!order) return;

  order.status = 'pagado';
  order.paidAt = nowText();

  const table = state.tables.find(t => t.id === order.tableId);

  if (table) {
    table.status = 'libre';
    table.currentOrderId = null;
  }

  saveState();
  closeOrderModal();
  renderAll();
}

function createPurchase(e) {
  e.preventDefault();

  const item = document.getElementById('purchaseItem').value;
  const supplier = document.getElementById('purchaseSupplier').value;
  const qty = Number(document.getElementById('purchaseQty').value);
  const unitPrice = Number(document.getElementById('purchaseUnitPrice').value);

  state.purchases.push({
    id: Date.now(),
    date: new Date().toISOString().slice(0,10),
    item,
    supplier,
    qty,
    unitPrice
  });

  saveState();
  renderPurchases();
}

function createQuickOrder() {
  const free = state.tables.find(t => t.currentOrderId === null);

  if (free) openOrderForTable(free.id);
}

function getOrderSubtotal(order) {
  return order.items.reduce((sum, i) => sum + i.qty * i.price, 0);
}

function getOrderTotal(order) {
  return getOrderSubtotal(order) * 1.08;
}

function generateId() {
  return Number('5' + Date.now().toString().slice(-6));
}

function nowText() {
  const d = new Date();

  return d.getFullYear() + '-' +
    String(d.getMonth()+1).padStart(2,'0') + '-' +
    String(d.getDate()).padStart(2,'0') + ' ' +
    String(d.getHours()).padStart(2,'0') + ':' +
    String(d.getMinutes()).padStart(2,'0');
}

function formatCurrency(value) {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0
  }).format(value || 0);
}

function showToast(msg) {
  const toast = document.getElementById('toast');

  toast.textContent = msg;
  toast.classList.add('show');

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
  }, 2500);
}