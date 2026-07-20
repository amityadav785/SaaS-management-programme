// Mock Initial Data
let subscriptions = [
    { id: 1, name: 'Netflix', plan: 'Premium 4K', cost: 649, cycle: 'Monthly', renewal: '2026-07-15', status: 'Active' },
    { id: 2, name: 'AWS Cloud', plan: 'Pay-as-you-go', cost: 4200, cycle: 'Monthly', renewal: '2026-07-01', status: 'Active' },
    { id: 3, name: 'Adobe CC', plan: 'All Apps', cost: 2399, cycle: 'Monthly', renewal: '2026-07-22', status: 'Paused' }
];

// DOM Elements
const tableBody = document.getElementById('subs-table-body');
const totalSpendEl = document.getElementById('total-spend');
const activeCountEl = document.getElementById('active-count');
const nextRenewalEl = document.getElementById('next-renewal-date');

const modal = document.getElementById('subscription-modal');
const modalTitle = document.getElementById('modal-title');
const subForm = document.getElementById('subscription-form');
const openModalBtn = document.getElementById('open-modal-btn');
const closeModalBtn = document.getElementById('close-modal-btn');
const cancelModalBtn = document.getElementById('cancel-modal-btn');

// Form Inputs
const subIdInput = document.getElementById('sub-id');
const subNameInput = document.getElementById('sub-name');
const subPlanInput = document.getElementById('sub-plan');
const subCostInput = document.getElementById('sub-cost');
const subCycleSelect = document.getElementById('sub-cycle');
const subRenewalInput = document.getElementById('sub-renewal');
const subStatusSelect = document.getElementById('sub-status');

// Initialize Dashboard Application
function initApp() {
    renderTable();
    calculateMetrics();
}

// Render Table Rows Dynamic
function renderTable() {
    tableBody.innerHTML = '';
    
    if (subscriptions.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="7" style="text-align:center; color:#888;">No subscriptions added yet.</td></tr>`;
        return;
    }

    subscriptions.forEach(sub => {
        const row = document.createElement('tr');
        
        row.innerHTML = `
            <td><strong>${sub.name}</strong></td>
            <td>${sub.plan}</td>
            <td>₹${parseFloat(sub.cost).toFixed(2)}</td>
            <td>${sub.cycle}</td>
            <td>${formatDate(sub.renewal)}</td>
            <td><span class="status-badge ${sub.status.toLowerCase()}">${sub.status}</span></td>
            <td class="action-btns">
                <button class="btn-edit" onclick="editSubscription(${sub.id})"><i class="fa-solid fa-pen-to-square"></i></button>
                <button class="btn-delete" onclick="deleteSubscription(${sub.id})"><i class="fa-solid fa-trash"></i></button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

// Calculate Dashboard Numbers
function calculateMetrics() {
    let totalMonthlySpend = 0;
    let activeCount = 0;
    let upcomingRenewals = [];

    subscriptions.forEach(sub => {
        if (sub.status === 'Active') {
            activeCount++;
            // Normalize cost to monthly if cycle is yearly
            if (sub.cycle === 'Yearly') {
                totalMonthlySpend += (parseFloat(sub.cost) / 12);
            } else {
                totalMonthlySpend += parseFloat(sub.cost);
            }
            upcomingRenewals.push(new Date(sub.renewal));
        }
    });

    totalSpendEl.innerText = totalMonthlySpend.toLocaleString('en-IN', { maximumFractionDigits: 2 });
    activeCountEl.innerText = activeCount;

    // Find closest next renewal date
    if (upcomingRenewals.length > 0) {
        upcomingRenewals.sort((a, b) => a - b);
        nextRenewalEl.innerText = formatDate(upcomingRenewals[0].toISOString().split('T')[0]);
    } else {
        nextRenewalEl.innerText = 'N/A';
    }
}

// Helper: Format Date Structure
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-IN', options);
}

// Modal Toggle Functions
function openModal(isEdit = false) {
    modal.classList.add('active');
    if (!isEdit) {
        modalTitle.innerText = "Add New Subscription";
        subForm.reset();
        subIdInput.value = '';
    }
}

function closeModal() {
    modal.classList.remove('active');
}

// Form Submission (Add & Edit Action)
subForm.addEventListener('submit', function(e) {
    e.preventDefault();

    const subData = {
        id: subIdInput.value ? parseInt(subIdInput.value) : Date.now(),
        name: subNameInput.value,
        plan: subPlanInput.value,
        cost: parseFloat(subCostInput.value),
        cycle: subCycleSelect.value,
        renewal: subRenewalInput.value,
        status: subStatusSelect.value
    };

    if (subIdInput.value) {
        // Update existing record
        const index = subscriptions.findIndex(s => s.id === subData.id);
        subscriptions[index] = subData;
    } else {
        // Add new record
        subscriptions.push(subData);
    }

    closeModal();
    renderTable();
    calculateMetrics();
});

// Edit Triggered from table
window.editSubscription = function(id) {
    const sub = subscriptions.find(s => s.id === id);
    if (!sub) return;

    modalTitle.innerText = "Edit Subscription";
    subIdInput.value = sub.id;
    subNameInput.value = sub.name;
    subPlanInput.value = sub.plan;
    subCostInput.value = sub.cost;
    subCycleSelect.value = sub.cycle;
    subRenewalInput.value = sub.renewal;
    subStatusSelect.value = sub.status;

    openModal(true);
}

// Delete Triggered from table
window.deleteSubscription = function(id) {
    if (confirm("Are you sure you want to delete this subscription?")) {
        subscriptions = subscriptions.filter(s => s.id !== id);
        renderTable();
        calculateMetrics();
    }
}

// Event Listeners for Modal
openModalBtn.addEventListener('click', () => openModal(false));
closeModalBtn.addEventListener('click', closeModal);
cancelModalBtn.addEventListener('click', closeModal);

// Initialize application on DOM load
document.addEventListener('DOMContentLoaded', initApp);
