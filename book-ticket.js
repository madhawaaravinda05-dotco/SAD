// ===== Nexus Rail — Book Ticket Logic =====

document.addEventListener('DOMContentLoaded', () => {
    if (localStorage.getItem('nexus_auth') !== 'true') {
        window.location.href = 'index.html';
        return;
    }
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('date').value = today;
    document.getElementById('date').min = today;
});

function handleLogout() {
    localStorage.removeItem('nexus_auth');
    window.location.href = 'index.html';
}

const trains = [
    { id: 'T1', name: 'Intercity Express', no: 'EXP-1042', departure: '08:30 AM', arrival: '11:15 AM', duration: '2h 45m', durationMin: 165, price: 1500, class: '1st Class' },
    { id: 'T2', name: 'Yal Devi', no: 'EXP-4011', departure: '05:45 AM', arrival: '09:30 AM', duration: '3h 45m', durationMin: 225, price: 1200, class: '2nd Class' },
    { id: 'T3', name: 'Podi Menike', no: 'EXP-1015', departure: '03:00 PM', arrival: '06:20 PM', duration: '3h 20m', durationMin: 200, price: 1800, class: '1st Class' },
    { id: 'T4', name: 'Udarata Menike', no: 'EXP-2055', departure: '08:00 AM', arrival: '04:30 PM', duration: '8h 30m', durationMin: 510, price: 2500, class: 'Observation' },
    { id: 'T5', name: 'Rajarata Rejini', no: 'EXP-3022', departure: '06:15 AM', arrival: '10:45 AM', duration: '4h 30m', durationMin: 270, price: 950, class: '3rd Class' },
    { id: 'T6', name: 'Ruhunu Kumari', no: 'EXP-5018', departure: '10:30 AM', arrival: '02:00 PM', duration: '3h 30m', durationMin: 210, price: 1350, class: '2nd Class' }
];

let filteredTrains = [...trains];
let state = { selectedTrain: null, selectedSeats: [], passengers: 1, baseFare: 0, searchParams: {} };

function showSection(id) {
    document.querySelectorAll('main > section').forEach(s => s.classList.add('hidden'));
    document.getElementById(`${id}-section`).classList.remove('hidden');
    updateStepIndicator(id === 'home' ? 1 : id === 'seat' ? 2 : 3);
}

function updateStepIndicator(step) {
    ['step1Label','step2Label','step3Label'].forEach((id, i) => {
        const el = document.getElementById(id);
        if (el) {
            el.className = (i + 1) <= step ? 'text-cyan' : 'text-dim';
        }
    });
}

function showLoader(text = 'Processing...', duration = 1000) {
    return new Promise(resolve => {
        const loader = document.getElementById('loader');
        document.getElementById('loaderText').innerText = text;
        loader.classList.remove('hidden');
        setTimeout(() => { loader.classList.add('hidden'); resolve(); }, duration);
    });
}

function showNotification(msg) {
    const toast = document.getElementById('notificationToast');
    document.getElementById('toastMsg').innerText = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3500);
}

function selectPayment(el) {
    document.querySelectorAll('.pay-method').forEach(m => m.classList.remove('active'));
    el.classList.add('active');
}

// ===== Search =====
async function handleSearch(e) {
    e.preventDefault();
    state.searchParams = {
        origin: document.getElementById('origin').value,
        destination: document.getElementById('destination').value,
        date: document.getElementById('date').value,
        passengers: parseInt(document.getElementById('passengers').value)
    };
    state.passengers = state.searchParams.passengers;
    await showLoader('Searching available trains...', 1000);
    filteredTrains = [...trains];
    renderTrainResults();
    document.getElementById('search-results').classList.remove('hidden');
    const el = document.getElementById('search-results');
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function renderTrainResults() {
    const list = document.getElementById('trainList');
    list.innerHTML = '';
    filteredTrains.forEach(t => {
        const avail = Math.floor(Math.random() * 30) + 5;
        const div = document.createElement('div');
        div.className = 'train-card glass-panel';
        div.innerHTML = `
            <div class="train-info">
                <span class="train-no">${t.no} &bull; ${t.class}</span>
                <h3 style="margin-top:0.3rem;">${t.name}</h3>
                <div class="train-times">
                    <div><small>Departs</small><strong>${t.departure}</strong></div>
                    <div><small>Duration</small><strong>${t.duration}</strong></div>
                    <div><small>Arrives</small><strong>${t.arrival}</strong></div>
                </div>
                <p style="font-size:0.78rem;color:var(--seat-available);margin-top:0.5rem;"><i class="fa-solid fa-circle" style="font-size:0.5rem;vertical-align:middle;"></i> ${avail} seats available</p>
            </div>
            <div class="train-price">
                <div class="price">LKR ${t.price.toLocaleString()}</div>
                <small class="text-dim">per person</small>
                <button class="btn-primary mt-3 w-100" style="font-size:0.85rem;" onclick="selectTrain('${t.id}')"><i class="fa-solid fa-couch"></i> Select Seats</button>
            </div>`;
        list.appendChild(div);
    });
}

function sortResults() {
    const val = document.getElementById('sortSelect').value;
    if (val === 'price-asc') filteredTrains.sort((a,b) => a.price - b.price);
    else if (val === 'price-desc') filteredTrains.sort((a,b) => b.price - a.price);
    else if (val === 'duration') filteredTrains.sort((a,b) => a.durationMin - b.durationMin);
    else filteredTrains.sort((a,b) => a.departure.localeCompare(b.departure));
    renderTrainResults();
}

// ===== Seat Selection =====
async function selectTrain(trainId) {
    const train = trains.find(t => t.id === trainId);
    state.selectedTrain = train;
    state.baseFare = train.price;
    state.selectedSeats = [];
    await showLoader('Loading seat map...', 700);
    document.getElementById('seatTrainInfo').innerText = `${train.name} (${train.no}) — ${state.searchParams.origin} → ${state.searchParams.destination}`;
    renderSeatMap();
    updateSeatUI();
    showSection('seat');
    window.scrollTo(0, 0);
}

function renderSeatMap() {
    const map = document.getElementById('seatMap');
    map.innerHTML = '';
    for (let i = 1; i <= 12; i++) {
        ['A','B','C','D'].forEach(col => {
            const id = `${col}${i}`;
            const occ = Math.random() < 0.3;
            const div = document.createElement('div');
            div.className = `seat ${occ ? 'occupied' : 'available'}`;
            div.innerText = id;
            if (!occ) div.onclick = () => toggleSeat(div, id);
            map.appendChild(div);
        });
    }
}

function toggleSeat(el, id) {
    if (state.selectedSeats.includes(id)) {
        state.selectedSeats = state.selectedSeats.filter(s => s !== id);
        el.classList.remove('selected');
        el.classList.add('available');
    } else {
        if (state.selectedSeats.length >= state.passengers) {
            showNotification(`Max ${state.passengers} seat(s) allowed`);
            return;
        }
        state.selectedSeats.push(id);
        el.classList.remove('available');
        el.classList.add('selected');
    }
    updateSeatUI();
}

function updateSeatUI() {
    const n = state.selectedSeats.length;
    document.getElementById('selectedSeatsList').innerText = n > 0 ? state.selectedSeats.join(', ') : '—';
    document.getElementById('totalPrice').innerText = (n * state.baseFare).toLocaleString();
    document.getElementById('proceedBtn').disabled = n !== state.passengers;
}

function backToSearch() {
    showSection('home');
    const el = document.getElementById('search-results');
    if (!el.classList.contains('hidden')) setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 100);
}

// ===== Checkout =====
function proceedToCheckout() {
    renderPassengerFields();
    renderSummary();
    showSection('checkout');
    window.scrollTo(0, 0);
}

function backToSeats() { showSection('seat'); }

function renderPassengerFields() {
    const c = document.getElementById('passengerFields');
    c.innerHTML = '';
    state.selectedSeats.forEach((seat, i) => {
        c.innerHTML += `
            <div class="mb-4">
                <h4 style="font-size:0.95rem;">Passenger ${i+1} <span class="text-cyan">(Seat ${seat})</span></h4>
                <div class="form-row mt-2">
                    <div class="input-group"><i class="fa-regular fa-user"></i><input type="text" placeholder="Full Name" required value="${i===0?'Demo User':''}"></div>
                    <div class="input-group"><i class="fa-solid fa-id-card"></i><input type="text" placeholder="NIC / Passport" required value="${i===0?'951234567V':''}"></div>
                </div>
            </div>`;
    });
}

function renderSummary() {
    const total = state.passengers * state.baseFare;
    const tax = 250;
    document.getElementById('bookingSummary').innerHTML = `
        <div class="flex-between mb-3"><span class="text-dim">Train</span><strong>${state.selectedTrain.name}</strong></div>
        <div class="flex-between mb-3"><span class="text-dim">Class</span><strong>${state.selectedTrain.class}</strong></div>
        <div class="flex-between mb-3"><span class="text-dim">Route</span><strong>${state.searchParams.origin} → ${state.searchParams.destination}</strong></div>
        <div class="flex-between mb-3"><span class="text-dim">Date</span><strong>${state.searchParams.date}</strong></div>
        <div class="flex-between mb-3"><span class="text-dim">Departure</span><strong>${state.selectedTrain.departure}</strong></div>
        <div class="flex-between mb-3"><span class="text-dim">Seats</span><strong class="text-cyan">${state.selectedSeats.join(', ')}</strong></div>
        <hr class="divider">
        <div class="flex-between mb-2" style="font-size:0.9rem;"><span>Base (${state.passengers} × LKR ${state.baseFare.toLocaleString()})</span><span>LKR ${total.toLocaleString()}</span></div>
        <div class="flex-between mb-3 text-dim" style="font-size:0.85rem;"><span>Taxes & Fees</span><span>LKR ${tax}</span></div>
        <hr class="divider">
        <div class="flex-between" style="font-size:1.15rem;font-weight:700;"><span>Total</span><span class="glow-text">LKR ${(total+tax).toLocaleString()}</span></div>`;
}

async function handleCheckout(e) {
    e.preventDefault();
    await showLoader('Processing secure payment...', 2000);
    const bId = 'BK-' + Date.now().toString(36).toUpperCase();
    const booking = {
        id: bId, status: 'upcoming',
        trainNo: state.selectedTrain.no, trainName: state.selectedTrain.name,
        origin: state.searchParams.origin, destination: state.searchParams.destination,
        date: state.searchParams.date, time: state.selectedTrain.departure,
        seats: state.selectedSeats.join(', ')
    };
    const bookings = JSON.parse(localStorage.getItem('nexus_bookings')) || [];
    bookings.push(booking);
    localStorage.setItem('nexus_bookings', JSON.stringify(bookings));
    showNotification('🎉 Booking confirmed! Redirecting to dashboard...');
    setTimeout(() => { window.location.href = 'dashboard.html'; }, 1200);
}
