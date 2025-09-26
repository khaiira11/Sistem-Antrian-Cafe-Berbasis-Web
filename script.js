/* Final script.js — Queue (Linked List) + Stack (LIFO) + History
    Diperbarui: queue diubah menjadi linked list, tombol demo dihapus, dan visualisasi disesuaikan.
*/

// --- Node dan Queue Class (LINKED LIST) ---
class Node {
    constructor(data) {
        this.data = data;
        this.next = null;
    }
}

class Queue {
    constructor() {
        this.front = null;
        this.rear = null;
        this.count = 0;
    }

    enqueue(order) {
        const newNode = new Node(order);
        if (this.rear === null) {
            this.front = this.rear = newNode;
        } else {
            this.rear.next = newNode;
            this.rear = newNode;
        }
        this.count++;
    }

    dequeue() {
        if (this.front === null) {
            return null;
        }
        const removedNode = this.front;
        this.front = this.front.next;
        if (this.front === null) {
            this.rear = null;
        }
        this.count--;
        return removedNode.data;
    }

    peekFront() {
        return this.front ? this.front.data : null;
    }

    peekRear() {
        return this.rear ? this.rear.data : null;
    }

    toArray() {
        const arr = [];
        let current = this.front;
        while (current) {
            arr.push(current.data);
            current = current.next;
        }
        return arr;
    }
}

const orderQueue = new Queue();
const stack = [];
let totalIncome = 0;
const historyArr = JSON.parse(localStorage.getItem('antrian_history') || '[]');
let nextOrderId = 1;

// DOM
const liveClock = document.getElementById('liveClock');
const pageEls = document.querySelectorAll('.page');
const navBtns = document.querySelectorAll('.nav-btn');

const menuList = document.getElementById('menuList');
const queueWrap = document.getElementById('queueWrap');
const stackWrap = document.getElementById('stackWrap');
const frontIdx = document.getElementById('frontIdx');
const rearIdx = document.getElementById('rearIdx');
const countLabel = document.getElementById('countLabel');
const totalLabel = document.getElementById('totalLabel');
const capLabel = document.getElementById('capLabel');

const historyEl = document.getElementById('history');
const receiptPre = document.getElementById('receiptPre');
const selectedReceipt = document.getElementById('selectedReceipt');

const miniQueue = document.getElementById('miniQueue');
const miniStack = document.getElementById('miniStack');

const addOrderBtn = document.getElementById('addOrderBtn');
const serveBtn = document.getElementById('serveBtn');
const cancelBtn = document.getElementById('cancelBtn');
const undoCancelBtn = document.getElementById('undoCancel');
const printReceipt = document.getElementById('printReceipt');
const clearStackBtn = document.getElementById('clearStack');
const backToMenu = document.getElementById('backToMenu');
const backToMenu2 = document.getElementById('backToMenu2');
const btnExportHistory = document.getElementById('btnExportHistory');
const btnClearHistory = document.getElementById('btnClearHistory');

// Menu items (lebih banyak — gabungan makanan & minuman)
const menu = [
    { id: 1, name: "Espresso (single)", price: 12000, icon: '☕' },
    { id: 2, name: "Americano", price: 15000, icon: '☕' },
    { id: 3, name: "Cappuccino", price: 20000, icon: '🥛' },
    { id: 4, name: "Latte", price: 22000, icon: '🥛' },
    { id: 5, name: "Flat White", price: 21000, icon: '☕' },
    { id: 6, name: "Mocha", price: 24000, icon: '🍫' },
    { id: 7, name: "Matcha Latte", price: 25000, icon: '🍵' },
    { id: 8, name: "Iced Coffee", price: 18000, icon: '🧊' },
    { id: 9, name: "Lemon Tea", price: 14000, icon: '🍋' },
    { id: 10, name: "Milkshake", price: 20000, icon: '🥤' },
    { id: 11, name: "Chocolate Frappe", price: 23000, icon: '🍫' },
    { id: 12, name: "Green Tea", price: 15000, icon: '🍵' },
    { id: 13, name: "Honey Lemon", price: 15000, icon: '🍯' },
    { id: 14, name: "Taro Latte", price: 21000, icon: '🟪' },
    { id: 15, name: "Caramel Macchiato", price: 24000, icon: '🍮' },
    { id: 101, name: "Croissant", price: 12000, icon: '🥐' },
    { id: 102, name: "Donut", price: 8000, icon: '🍩' },
    { id: 103, name: "Sandwich", price: 22000, icon: '🥪' },
    { id: 104, name: "Burger", price: 25000, icon: '🍔' },
    { id: 105, name: "Pizza Slice", price: 26000, icon: '🍕' },
    { id: 106, name: "French Fries", price: 15000, icon: '🍟' },
    { id: 107, name: "Salad", price: 18000, icon: '🥗' },
    { id: 108, name: "Brownies", price: 12000, icon: '🍫' },
    { id: 109, name: "Ice Cream", price: 10000, icon: '🍦' }
];

let currentSelection = null;

// --- Utilities ---
function saveHistory() {
    localStorage.setItem('antrian_history', JSON.stringify(historyArr));
}

function money(v) {
    return 'Rp ' + (v || 0).toLocaleString();
}

// --- Clock ---
function startClock() {
    setInterval(() => liveClock.textContent = new Date().toLocaleString(), 1000);
}

// --- Build UI pieces ---
function buildMenu() {
    if (!menuList) return;
    menuList.innerHTML = '';
    menu.forEach(it => {
        const el = document.createElement('div');
        el.className = 'menu-item compact';
        el.innerHTML = `<div class="icon">${it.icon}</div>
            <div style="flex:1">
                <div class="menu-title">${it.name}</div>
                <div class="meta">Harga: ${money(it.price)}</div>
            </div>
            <div style="display:flex;flex-direction:column;gap:6px">
                <input class="qty" type="number" min="1" value="1" style="width:68px;padding:6px;border-radius:6px"/>
                <select class="temp" style="padding:6px;border-radius:6px"><option>Hot</option><option>Ice</option></select>
                <button class="btn select-btn" data-id="${it.id}" style="margin-top:6px">Pilih</button>
            </div>`;
        menuList.appendChild(el);
    });

    document.querySelectorAll('.select-btn').forEach(b => {
        b.addEventListener('click', () => {
            const id = +b.dataset.id;
            const parent = b.closest('.menu-item');
            const qty = Math.max(1, +(parent.querySelector('.qty').value || 1));
            const temp = parent.querySelector('.temp').value;
            const m = menu.find(x => x.id === id);
            currentSelection = {
                orderId: nextOrderId,
                cashier: document.getElementById('namaKasir').value || 'Kasir',
                buyer: document.getElementById('namaPembeli').value || 'Pembeli',
                menu: m,
                qty,
                temp,
                total: m.price * qty,
                time: new Date().toISOString()
            };
            receiptPre.textContent = renderReceiptText(currentSelection);
            alert(`${m.name} x${qty} (${temp}) — Siap ditambahkan. Tekan "Tambah Antrian".`);
        });
    });
}

// Fungsi ini tidak lagi relevan untuk linked list, tetapi dipertahankan untuk menghindari error
function buildSlots() {}

// --- Visual refresh (dipanggil setiap perubahan) ---
function refreshVisuals() {
    // queue slots
    if (queueWrap) {
        queueWrap.innerHTML = '';
        const queueData = orderQueue.toArray();
        if (queueData.length > 0) {
            queueData.forEach(o => {
                const slot = document.createElement('div');
                slot.className = 'slot';
                slot.innerHTML = `<div class="slot-body"><div class="order-card enter-up" data-id="${o.orderId}">
                    <div class="order-head"><b>#${o.orderId}</b><div style="margin-left:auto">${o.menu.icon}</div></div>
                    <div class="order-info smaller">${o.menu.name} x${o.qty} • ${o.temp}<div style="margin-top:6px">${money(o.total)}</div></div>
                </div></div>`;
                queueWrap.appendChild(slot);
            });
        } else {
            const emptySlot = document.createElement('div');
            emptySlot.className = 'slot empty';
            emptySlot.innerHTML = `<div class="slot-body">Antrian kosong</div>`;
            queueWrap.appendChild(emptySlot);
        }
    }

    frontIdx && (frontIdx.textContent = orderQueue.peekFront() ? orderQueue.peekFront().orderId : '-');
    rearIdx && (rearIdx.textContent = orderQueue.peekRear() ? orderQueue.peekRear().orderId : '-');
    countLabel && (countLabel.textContent = orderQueue.count);
    capLabel && (capLabel.textContent = `Unlimited (Linked List)`);
    totalLabel && (totalLabel.textContent = money(totalIncome));

    // stack (horizontal) -> stackWrap
    if (stackWrap) {
        stackWrap.innerHTML = '';
        if (stack.length > 0) {
            for (let i = stack.length - 1; i >= 0; i--) {
                const it = document.createElement('div');
                it.className = 'slot stack-slot';
                it.innerHTML = `<div class="slot-body"><div style="font-weight:800">#${stack[i].orderId}</div><div style="font-size:12px;margin-top:6px">${stack[i].menu.icon} ${stack[i].menu.name}</div></div>`;
                stackWrap.appendChild(it);
            }
        } else {
            const empty = document.createElement('div');
            empty.className = 'slot empty';
            empty.innerHTML = `<div class="slot-body">— kosong —</div>`;
            stackWrap.appendChild(empty);
        }
    }

    // mini header (top-right)
    if (miniQueue) {
        miniQueue.innerHTML = '';
        const queueData = orderQueue.toArray();
        queueData.slice(0, 3).forEach(o => {
            const d = document.createElement('div');
            d.className = 'mini-dot';
            d.textContent = o.orderId;
            miniQueue.appendChild(d);
        });
        if (queueData.length === 0) {
            const d = document.createElement('div');
            d.className = 'mini-dot';
            d.textContent = '-';
            miniQueue.appendChild(d);
        }
    }
    if (miniStack) {
        miniStack.innerHTML = '';
        stack.slice(-3).reverse().forEach(o => {
            const d = document.createElement('div');
            d.className = 'mini-dot';
            d.textContent = o.orderId;
            miniStack.appendChild(d);
        });
    }

    renderHistory(); // update history UI
}

// --- Enqueue / Dequeue / Cancel / Undo ---
function enqueueOrder(order) {
    orderQueue.enqueue(order);
    nextOrderId++;
    refreshVisuals();
    return true;
}

function dequeueOrder() {
    const served = orderQueue.dequeue();
    if (served === null) {
        alert('Antrian kosong.');
        return;
    }
    pushHistory(served);
    totalIncome += served.total;
    selectedReceipt && (selectedReceipt.innerHTML = `<pre>${renderReceiptText(served)}</pre>`);
    refreshVisuals();
}

function cancelLast() {
    if (orderQueue.count === 0) {
        alert('Tidak ada pesanan untuk dibatalkan.');
        return;
    }
    const tempQueue = new Queue();
    let itemToCancel = null;
    while (orderQueue.count > 1) {
        tempQueue.enqueue(orderQueue.dequeue());
    }
    itemToCancel = orderQueue.dequeue();
    while (tempQueue.count > 0) {
        orderQueue.enqueue(tempQueue.dequeue());
    }

    if (itemToCancel) {
        stack.push(itemToCancel);
    }
    refreshVisuals();
}

function undoCancel() {
    if (stack.length === 0) {
        alert('Stack kosong.');
        return;
    }
    const o = stack.pop();
    enqueueOrder(o);
}

// --- History ---
function pushHistory(order) {
    historyArr.unshift({
        orderId: order.orderId,
        buyer: order.buyer,
        item: order.menu.name,
        price: order.total,
        time: new Date().toLocaleString()
    });
    while (historyArr.length > 200) historyArr.pop();
    saveHistory();
}

function renderHistory() {
    if (!historyEl) return;
    historyEl.innerHTML = '';
    historyArr.forEach(h => {
        const el = document.createElement('div');
        el.className = 'h-item';
        el.innerHTML = `<b>#${h.orderId}</b> ${h.item} — ${money(h.price)} <div style="color:var(--muted);font-size:12px">${h.buyer} • ${h.time}</div>`;
        el.addEventListener('click', () => {
            selectedReceipt.innerHTML = `<pre>${renderReceiptText({
                cashier: '—',
                buyer: h.buyer,
                menu: {
                    name: h.item,
                    price: h.price
                },
                qty: 1,
                total: h.price,
                time: h.time
            })}</pre>`;
        });
        historyEl.appendChild(el);
    });
}

// --- Receipt ---
function renderReceiptText(order) {
    if (!order) return 'Belum ada struk.';
    const t = order.time ? new Date(order.time).toLocaleString() : new Date().toLocaleString();
    return `===== STRUK =====
Kasir     : ${order.cashier || '-'}
Pembeli   : ${order.buyer || '-'}
Waktu     : ${t}
-------------------------
${order.menu.name} (${order.temp || '-'}) x${order.qty || 1}
Harga satuan: ${money(order.menu.price || 0)}
Total: ${money(order.total || 0)}
-------------------------
Terima kasih!`;
}

// --- UI event bindings ---
addOrderBtn && addOrderBtn.addEventListener('click', () => {
    if (!currentSelection) {
        alert('Pilih menu terlebih dahulu (tekan "Pilih" pada salah satu menu).');
        return;
    }
    currentSelection.cashier = document.getElementById('namaKasir').value || 'Kasir';
    currentSelection.buyer = document.getElementById('namaPembeli').value || 'Pembeli';
    currentSelection.orderId = nextOrderId;
    currentSelection.time = new Date().toISOString();
    const ok = enqueueOrder(currentSelection);
    if (ok) {
        receiptPre.textContent = renderReceiptText(currentSelection);
        currentSelection = null;
        selectedReceipt && (selectedReceipt.innerHTML = `<pre>${receiptPre.textContent}</pre>`);
    }
});

serveBtn && serveBtn.addEventListener('click', () => dequeueOrder());
cancelBtn && cancelBtn.addEventListener('click', () => cancelLast());
undoCancelBtn && undoCancelBtn.addEventListener('click', () => undoCancel());

printReceipt && printReceipt.addEventListener('click', () => {
    const content = receiptPre.textContent || 'Belum ada struk.';
    const w = window.open('', '_blank');
    w.document.write(`<pre style="font-family:monospace">${content}</pre>`);
    w.print();
    w.close();
});

clearStackBtn && clearStackBtn.addEventListener('click', () => {
    if (confirm('Kosongkan semua item di stack?')) {
        stack.length = 0;
        refreshVisuals();
    }
});

backToMenu && backToMenu.addEventListener('click', () => {
    navigateTo('menuPage');
    setActiveNav('menuPage');
});
backToMenu2 && backToMenu2.addEventListener('click', () => {
    navigateTo('menuPage');
    setActiveNav('menuPage');
});

btnExportHistory && btnExportHistory.addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(historyArr, null, 2)], {
        type: 'application/json'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'riwayat_antrian.json';
    a.click();
    URL.revokeObjectURL(url);
});

btnClearHistory && btnClearHistory.addEventListener('click', () => {
    if (confirm('Hapus seluruh riwayat dari localStorage?')) {
        historyArr.length = 0;
        saveHistory();
        renderHistory();
        alert('Riwayat dihapus.');
    }
});

// --- SPA nav ---
navBtns.forEach(b => b.addEventListener('click', () => {
    navigateTo(b.dataset.target);
    setActiveNav(b.dataset.target);
}));

function navigateTo(id) {
    pageEls.forEach(p => p.style.display = 'none');
    const el = document.getElementById(id);
    if (el) el.style.display = 'block';
    refreshVisuals();
}

function setActiveNav(target) {
    navBtns.forEach(n => n.classList.remove('active'));
    const btn = Array.from(navBtns).find(x => x.dataset.target === target);
    if (btn) btn.classList.add('active');
}

// --- Init ---
function init() {
    buildMenu();
    buildSlots();
    startClock();
    setActiveNav('menuPage');
    navigateTo('menuPage');
    renderHistory();
    refreshVisuals();
}
init();