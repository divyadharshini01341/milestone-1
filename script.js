
// My Money Tracker JavaScript

const STORAGE_KEY = "myMoneyTrackerTransactions";

// Get HTML elements
const form = document.getElementById("transactionForm");

const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const transactionList = document.getElementById("transactionList");
const filterType = document.getElementById("filterType");
const errorMessage = document.getElementById("formError");

// Load saved transactions
let transactions = loadTransactions();

// Set today's date
const today = new Date();

dateInput.value = formatDateForInput(today);

document.getElementById("todayLabel").textContent =
    today.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });

// Format date for input
function formatDateForInput(date) {

    const year = date.getFullYear();

    const month = String(date.getMonth() + 1).padStart(2, "0");

    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// Load transactions from localStorage
function loadTransactions() {

    try {

        const savedData = localStorage.getItem(STORAGE_KEY);

        return savedData ? JSON.parse(savedData) : [];

    } catch (error) {

        console.error("Unable to load transactions", error);

        return [];

    }
}

// Save transactions
function saveTransactions() {

    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(transactions)
    );

}

// Format currency in Indian Rupees
function formatCurrency(amount) {

    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 2
    }).format(amount);

}

// Format transaction date
function formatDisplayDate(dateString) {

    const date = new Date(dateString + "T00:00:00");

    return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });

}

// Calculate income, expenses and balance
function updateSummary() {

    const totalIncome = transactions
        .filter(item => item.type === "income")
        .reduce((sum, item) => sum + item.amount, 0);

    const totalExpense = transactions
        .filter(item => item.type === "expense")
        .reduce((sum, item) => sum + item.amount, 0);

    const balance = totalIncome - totalExpense;

    document.getElementById("totalIncome").textContent =
        formatCurrency(totalIncome);

    document.getElementById("totalExpense").textContent =
        formatCurrency(totalExpense);

    document.getElementById("balance").textContent =
        formatCurrency(balance);

    document.getElementById("transactionCount").textContent =
        transactions.length + " entries";

}

// Display transaction history
function renderTransactions() {

    const selectedFilter = filterType.value;

    const visibleTransactions = transactions
        .filter(item =>
            selectedFilter === "all" ||
            item.type === selectedFilter
        )
        .slice()
        .sort((a, b) =>
            b.date.localeCompare(a.date) ||
            b.createdAt - a.createdAt
        );

    transactionList.innerHTML = "";

    // Show message if there are no transactions
    if (visibleTransactions.length === 0) {

        const message = transactions.length === 0
            ? "Add your first income or expense."
            : "No transactions found in this filter.";

        transactionList.innerHTML = `
            <div class="empty-state">
                <h3>No Transactions Found</h3>
                <p>${message}</p>
            </div>
        `;

        return;

    }

    // Display each transaction
    visibleTransactions.forEach(item => {

        const row = document.createElement("div");

        row.className = "transaction-item";

        const symbol = item.type === "income" ? "↗" : "↘";

        const sign = item.type === "income" ? "+" : "−";

        row.innerHTML = `
            <div class="transaction-symbol ${item.type}">
                ${symbol}
            </div>

            <div class="transaction-info">
                <h3></h3>
                <p></p>
            </div>

            <div class="transaction-right">
                <div class="transaction-amount ${item.type}">
                    ${sign}${formatCurrency(item.amount)}
                </div>

                <button
                    class="delete-button"
                    type="button"
                    data-id="${item.id}">
                    Delete
                </button>
            </div>
        `;

        row.querySelector(".transaction-info h3").textContent =
            item.description;

        row.querySelector(".transaction-info p").textContent =
            item.category + " • " + formatDisplayDate(item.date);

        transactionList.appendChild(row);

    });

}

// Refresh dashboard
function refreshApp() {

    updateSummary();

    renderTransactions();

}

// Add new transaction
form.addEventListener("submit", function(event) {

    event.preventDefault();

    errorMessage.textContent = "";

    const description = descriptionInput.value.trim();

    const amount = Number(amountInput.value);

    const date = dateInput.value;

    // Check empty fields
    if (!description || !amountInput.value || !date) {

        errorMessage.textContent =
            "Please fill in all the fields.";

        return;

    }

    // Check valid amount
    if (!Number.isFinite(amount) || amount <= 0) {

        errorMessage.textContent =
            "Please enter an amount greater than zero.";

        amountInput.focus();

        return;

    }

    // Create transaction object
    const newTransaction = {

        id: Date.now().toString() + Math.random(),

        description: description,

        amount: amount,

        type: typeInput.value,

        category: categoryInput.value,

        date: date,

        createdAt: Date.now()

    };

    // Add transaction
    transactions.push(newTransaction);

    // Save data
    saveTransactions();

    // Update dashboard
    refreshApp();

    // Clear form
    form.reset();

    dateInput.value = formatDateForInput(new Date());

    typeInput.value = "income";

    descriptionInput.focus();

});

// Delete transaction
transactionList.addEventListener("click", function(event) {

    const deleteButton = event.target.closest(".delete-button");

    if (!deleteButton) return;

    const transactionId = deleteButton.dataset.id;

    transactions = transactions.filter(
        item => item.id !== transactionId
    );

    saveTransactions();

    refreshApp();

});

// Filter transactions
filterType.addEventListener("change", renderTransactions);

// Dark and light mode
document.getElementById("themeToggle").addEventListener(
    "click",
    function() {

        document.body.classList.toggle("dark");

        const isDark =
            document.body.classList.contains("dark");

        this.textContent = isDark
            ? "☀ Light Mode"
            : "☾ Dark Mode";

        localStorage.setItem(
            "myMoneyTrackerTheme",
            isDark ? "dark" : "light"
        );

    }
);

// Restore saved theme
if (localStorage.getItem("myMoneyTrackerTheme") === "dark") {

    document.body.classList.add("dark");

    document.getElementById("themeToggle").textContent =
        "☀ Light Mode";

}

// Display saved transactions when page opens
refreshApp();
