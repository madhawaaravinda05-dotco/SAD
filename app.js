// ===== Nexus Rail — Landing Page Logic =====

// Seed mock bookings if none exist
if (!localStorage.getItem('nexus_bookings')) {
    localStorage.setItem('nexus_bookings', JSON.stringify([
        { id: 'BK-20260510093012', status: 'past', trainNo: 'EXP-4011', trainName: 'Yal Devi', origin: 'Kandy', destination: 'Colombo Fort', date: '2026-05-10', time: '05:45 AM', seats: 'C3, C4' },
        { id: 'BK-20260602141523', status: 'upcoming', trainNo: 'EXP-1042', trainName: 'Intercity Express', origin: 'Colombo Fort', destination: 'Galle', date: '2026-06-20', time: '08:30 AM', seats: 'A1' },
        { id: 'BK-20260528110045', status: 'cancelled', trainNo: 'EXP-1015', trainName: 'Podi Menike', origin: 'Colombo Fort', destination: 'Badulla', date: '2026-05-28', time: '03:00 PM', seats: 'B5, B6' }
    ]));
}

// ===== Redirect logged-in users =====
document.addEventListener('DOMContentLoaded', () => {
    if (localStorage.getItem('nexus_auth') === 'true') {
        window.location.href = 'dashboard.html';
        return;
    }
});

// ===== Smooth Scroll =====
function scrollToEl(id) {
    const el = document.getElementById(id);
    if (el) {
        const y = el.getBoundingClientRect().top + window.scrollY - 80;
        window.scrollTo({ top: y, behavior: 'smooth' });
    }
}

// ===== Loader =====
function showLoader(text = 'Processing...', duration = 1000) {
    return new Promise(resolve => {
        const loader = document.getElementById('loader');
        document.getElementById('loaderText').innerText = text;
        loader.classList.remove('hidden');
        setTimeout(() => { loader.classList.add('hidden'); resolve(); }, duration);
    });
}

// ===== Notifications =====
function showNotification(msg) {
    const toast = document.getElementById('notificationToast');
    document.getElementById('toastMsg').innerText = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3500);
}

// ===== Modals =====
function openModal(id) {
    const modal = document.getElementById(id);
    modal.querySelectorAll('input').forEach(i => i.value = '');
    const err = document.getElementById('loginError');
    if (err) err.classList.add('hidden');
    modal.classList.add('active');
}
function closeModal(id) { document.getElementById(id).classList.remove('active'); }

// Close modals on overlay click
document.addEventListener('click', e => {
    if (e.target.classList.contains('modal-overlay') && e.target.classList.contains('active')) {
        e.target.classList.remove('active');
    }
});

// ===== Auth =====
function fillDemoAccount() {
    document.getElementById('loginEmail').value = 'demo@nexusrail.com';
    document.getElementById('loginPass').value = 'password123';
    showNotification('Demo credentials filled — click Login!');
}

async function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const pass = document.getElementById('loginPass').value;

    await showLoader('Authenticating...', 1200);

    if (email === 'demo@nexusrail.com' && pass === 'password123') {
        localStorage.setItem('nexus_auth', 'true');
        closeModal('loginModal');
        showNotification('Login successful! Redirecting...');
        setTimeout(() => { window.location.href = 'dashboard.html'; }, 600);
    } else {
        document.getElementById('loginError').classList.remove('hidden');
    }
}

async function handleRegister(e) {
    e.preventDefault();
    await showLoader('Creating your account...', 1500);
    closeModal('registerModal');
    showNotification('Account created! Please login.');
    setTimeout(() => openModal('loginModal'), 600);
}
