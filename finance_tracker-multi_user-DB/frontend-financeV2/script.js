// --- CONFIGURATION ---
const API_BASE = 'http://localhost:8080/api';
const ENDPOINTS = {
    AUTH: `${API_BASE}/auth`,
    TX: `${API_BASE}/transactions`
};

// --- STATE MANAGEMENT ---
let currentUser = JSON.parse(localStorage.getItem('user')) || null;

// --- DOM ELEMENTS ---
const authView = document.getElementById('auth-view');
const dashboardView = document.getElementById('dashboard-view');
const loginForm = document.getElementById('login-form');
const signupForm = document.getElementById('signup-form');
const transForm = document.getElementById('trans-form');
const balanceEl = document.getElementById('balance');
const incomeEl = document.getElementById('money-plus');
const expenseEl = document.getElementById('money-minus');
const listEl = document.getElementById('list');
const toastEl = document.getElementById('toast');

// --- INITIALIZATION ---
document.addEventListener('DOMContentLoaded', () => {
    if (currentUser) {
        showDashboard();
    } else {
        showAuth();
    }
});

// --- AUTH FUNCTIONS ---

function toggleAuth(target) {
    if (target === 'signup') {
        loginForm.classList.add('hidden');
        signupForm.classList.remove('hidden');
    } else {
        signupForm.classList.add('hidden');
        loginForm.classList.remove('hidden');
    }
}

// 1. SIGNUP
signupForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('signup-user').value;
    const password = document.getElementById('signup-pass').value;

    try {
        const res = await fetch(`${ENDPOINTS.AUTH}/signup`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });

        if (res.ok) {
            showToast('Account created! Please Login.', 'success');
            toggleAuth('login');
        } else {
            showToast('Username already taken!', 'error');
        }
    } catch (err) {
        showToast('Server Error', 'error');
    }
});

// 2. LOGIN
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('login-user').value;
    const password = document.getElementById('login-pass').value;

    try {
        const res = await fetch(`${ENDPOINTS.AUTH}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });

        if (res.ok) {
            const user = await res.json();
            loginUser(user);
        } else {
            showToast('Invalid Credentials', 'error');
        }
    } catch (err) {
        showToast('Login Failed', 'error');
    }
});

function loginUser(user) {
    currentUser = user;
    localStorage.setItem('user', JSON.stringify(user)); // Persist session
    showToast(`Welcome back, ${user.username}!`);
    showDashboard();
}

function logout() {
    currentUser = null;
    localStorage.removeItem('user');
    showAuth();
    showToast('Logged out successfully');
}

// --- VIEW SWITCHING ---
function showAuth() {
    dashboardView.classList.add('hidden');
    authView.classList.remove('hidden');
    // Clear inputs
    document.querySelectorAll('input').forEach(i => i.value = '');
}

function showDashboard() {
    authView.classList.add('hidden');
    dashboardView.classList.remove('hidden');
    document.getElementById('welcome-message').innerText = `Hello, ${currentUser.username}`;
    fetchTransactions();
}

// --- DASHBOARD FUNCTIONS ---

async function fetchTransactions() {
    try {
        const res = await fetch(ENDPOINTS.TX);
        const data = await res.json();
        
        // CLIENT-SIDE FILTERING (Since API returns all)
        const myTransactions = data.filter(t => t.user && t.user.id === currentUser.id);
        
        updateDOM(myTransactions);
    } catch (err) {
        console.error(err);
    }
}

function updateDOM(transactions) {
    listEl.innerHTML = '';

    const amounts = transactions.map(t => t.amount);
    
    // Calculate Totals
    const total = amounts.reduce((acc, item) => (acc += item), 0).toFixed(2);
    const income = amounts.filter(item => item > 0).reduce((acc, item) => (acc += item), 0).toFixed(2);
    const expense = (amounts.filter(item => item < 0).reduce((acc, item) => (acc += item), 0) * -1).toFixed(2);

    balanceEl.innerText = `$${total}`;
    incomeEl.innerText = `+$${income}`;
    expenseEl.innerText = `-$${expense}`;

    // Render List
    transactions.forEach(t => {
        const sign = t.amount < 0 ? '-' : '+';
        const item = document.createElement('li');
        item.classList.add(t.amount < 0 ? 'minus' : 'plus');
        
        item.innerHTML = `
            ${t.text} 
            <span>${sign}$${Math.abs(t.amount)}</span>
            <button class="delete-btn" onclick="removeTransaction(${t.id})"><i class="fas fa-trash"></i></button>
        `;
        listEl.appendChild(item);
    });
}

// 3. ADD TRANSACTION
transForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = document.getElementById('text');
    const amount = document.getElementById('amount');

    if (text.value.trim() === '' || amount.value.trim() === '') {
        showToast('Please fill in all fields', 'error');
        return;
    }

    const transaction = {
        text: text.value,
        amount: +amount.value,
        user: { id: currentUser.id } // Link to current user
    };

    try {
        await fetch(ENDPOINTS.TX, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(transaction)
        });
        
        text.value = '';
        amount.value = '';
        fetchTransactions();
        showToast('Transaction Added');
    } catch (err) {
        showToast('Failed to add transaction', 'error');
    }
});

// 4. REMOVE TRANSACTION
// Attach to window so HTML onclick can see it
window.removeTransaction = async (id) => {
    if(!confirm("Delete this item?")) return;

    try {
        await fetch(`${ENDPOINTS.TX}/${id}`, { method: 'DELETE' });
        fetchTransactions();
        showToast('Transaction Removed');
    } catch (err) {
        showToast('Failed to delete', 'error');
    }
};

// --- UTILITIES ---
function showToast(message, type = 'success') {
    toastEl.innerText = message;
    toastEl.style.backgroundColor = type === 'error' ? '#e74c3c' : '#2ecc71';
    toastEl.classList.add('show');
    setTimeout(() => toastEl.classList.remove('show'), 3000);
}