// ===== Nexus Rail — Dashboard Logic =====

let bookings = [];
let pendingCancelId = null;

document.addEventListener('DOMContentLoaded', () => {
    if (localStorage.getItem('nexus_auth') !== 'true') {
        window.location.href = 'index.html';
        return;
    }
    bookings = JSON.parse(localStorage.getItem('nexus_bookings')) || [];
    renderStats();
    renderBookings('upcoming');
});

function handleLogout() {
    localStorage.removeItem('nexus_auth');
    window.location.href = 'index.html';
}

function showNotification(msg) {
    const toast = document.getElementById('notificationToast');
    document.getElementById('toastMsg').innerText = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3500);
}

function openModal(id) { document.getElementById(id).classList.add('active'); }
function closeModal(id) { document.getElementById(id).classList.remove('active'); }

// Close modals on overlay click
document.addEventListener('click', e => {
    if (e.target.classList.contains('modal-overlay') && e.target.classList.contains('active')) {
        e.target.classList.remove('active');
    }
});

// ===== Stats =====
function renderStats() {
    const upcoming = bookings.filter(b => b.status === 'upcoming').length;
    const completed = bookings.filter(b => b.status === 'past').length;
    const cancelled = bookings.filter(b => b.status === 'cancelled').length;
    const total = bookings.length;

    document.getElementById('dashStats').innerHTML = `
        <div class="dash-stat-card">
            <div class="dash-stat-icon cyan"><i class="fa-regular fa-clock"></i></div>
            <div class="dash-stat-info"><h3>${upcoming}</h3><p>Upcoming</p></div>
        </div>
        <div class="dash-stat-card">
            <div class="dash-stat-icon purple"><i class="fa-solid fa-check"></i></div>
            <div class="dash-stat-info"><h3>${completed}</h3><p>Completed</p></div>
        </div>
        <div class="dash-stat-card">
            <div class="dash-stat-icon amber"><i class="fa-solid fa-xmark"></i></div>
            <div class="dash-stat-info"><h3>${cancelled}</h3><p>Cancelled</p></div>
        </div>
        <div class="dash-stat-card">
            <div class="dash-stat-icon cyan"><i class="fa-solid fa-ticket"></i></div>
            <div class="dash-stat-info"><h3>${total}</h3><p>Total Bookings</p></div>
        </div>
    `;
}

// ===== Tabs =====
function switchTab(status, btn) {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderBookings(status);
}

// ===== Render Bookings =====
function renderBookings(statusFilter) {
    const container = document.getElementById('dashboardBookings');
    container.innerHTML = '';

    const filtered = bookings
        .filter(b => b.status === statusFilter)
        .sort((a, b) => new Date(b.date) - new Date(a.date));

    if (filtered.length === 0) {
        const icons = { upcoming: 'fa-calendar-xmark', past: 'fa-box-archive', cancelled: 'fa-ban' };
        const msgs = { upcoming: 'No upcoming journeys', past: 'No completed trips yet', cancelled: 'No cancelled bookings' };
        container.innerHTML = `
            <div class="empty-state">
                <i class="fa-solid ${icons[statusFilter] || 'fa-inbox'}"></i>
                <h3>${msgs[statusFilter] || 'Nothing here'}</h3>
                <p>${statusFilter === 'upcoming' ? '<a href="book-ticket.html" style="color:var(--cyan);text-decoration:none;">Book your first journey →</a>' : 'Your completed trips will appear here.'}</p>
            </div>`;
        return;
    }

    filtered.forEach(b => {
        let badgeClass = '', badgeText = '', actions = '';
        if (b.status === 'upcoming') {
            badgeClass = 'confirmed'; badgeText = 'Confirmed';
            actions = `
                <button class="btn-ghost btn-sm" onclick="showQR('${b.id}','${b.trainName}','${b.date}','${b.time}','${b.seats}')"><i class="fa-solid fa-qrcode"></i> E-Ticket</button>
                <button class="btn-ghost btn-sm" style="color:var(--seat-occupied);" onclick="requestCancel('${b.id}')"><i class="fa-solid fa-xmark"></i> Cancel</button>`;
        } else if (b.status === 'past') {
            badgeClass = 'completed'; badgeText = 'Completed';
            actions = `<button class="btn-ghost btn-sm" onclick="showQR('${b.id}','${b.trainName}','${b.date}','${b.time}','${b.seats}')"><i class="fa-solid fa-qrcode"></i> View Ticket</button>`;
        } else {
            badgeClass = 'cancelled'; badgeText = 'Cancelled';
            actions = `<span class="text-dim" style="font-size:0.8rem;"><i class="fa-solid fa-rotate-left"></i> Refund processed</span>`;
        }

        const card = document.createElement('div');
        card.className = `ticket-card glass-panel ${b.status === 'cancelled' ? 'cancelled-card' : ''}`;
        card.innerHTML = `
            <div class="ticket-header">
                <div><span class="train-no">${b.trainNo}</span><h4 style="margin-top:0.3rem;font-size:1rem;">${b.trainName}</h4></div>
                <span class="status-badge ${badgeClass}">${badgeText}</span>
            </div>
            <div class="route-info">
                <div class="station"><span>${b.origin.substring(0,3).toUpperCase()}</span><small>${b.origin}</small></div>
                <div class="route-line"><i class="fa-solid fa-arrow-right-long"></i></div>
                <div class="station" style="text-align:right;"><span>${b.destination.substring(0,3).toUpperCase()}</span><small>${b.destination}</small></div>
            </div>
            <div class="time-info">
                <div><small>Date</small><strong>${b.date}</strong></div>
                <div><small>Departure</small><strong>${b.time}</strong></div>
                <div><small>Seats</small><strong class="text-cyan">${b.seats}</strong></div>
            </div>
            <div class="ticket-footer">${actions}</div>`;
        container.appendChild(card);
    });
}

// ===== QR Modal =====
function showQR(id, name, date, time, seats) {
    document.getElementById('qrBookingRef').innerText = id;
    document.getElementById('qrTrainName').innerText = name;
    document.getElementById('qrDate').innerText = date;
    document.getElementById('qrTime').innerText = time;
    document.getElementById('qrSeats').innerText = seats;
    document.getElementById('qrImage').src = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(id)}&color=06d6a0&bgcolor=111827`;
    openModal('qrModal');
}

// ===== Cancel Booking =====
function requestCancel(id) {
    pendingCancelId = id;
    openModal('cancelModal');
}

function confirmCancel() {
    if (!pendingCancelId) return;
    bookings = bookings.map(b => b.id === pendingCancelId ? { ...b, status: 'cancelled' } : b);
    localStorage.setItem('nexus_bookings', JSON.stringify(bookings));
    pendingCancelId = null;
    closeModal('cancelModal');
    showNotification('Booking cancelled. Refund will be processed within 3-5 business days.');
    renderStats();
    // Re-render current active tab
    const activeTab = document.querySelector('.tab-btn.active');
    if (activeTab) activeTab.click();
}
