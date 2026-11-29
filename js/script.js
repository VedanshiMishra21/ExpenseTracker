(() => {
	"use strict";

	const STORAGE_KEY = "expenseTracker.expenses.v1";
	const app = document.getElementById("app");
	const loadingState = document.getElementById("loading-state");
	const storageBlocked = document.getElementById("storage-blocked");
	const storageError = document.getElementById("storage-error");
	const expenseForm = document.getElementById("expense-form");
	const titleInput = document.getElementById("expense-title");
	const amountInput = document.getElementById("expense-amount");
	const categoryInput = document.getElementById("expense-category");
	const dateInput = document.getElementById("expense-date");
	const formHeading = document.getElementById("form-heading");
	const formKicker = document.getElementById("form-kicker");
	const formFeedback = document.getElementById("form-feedback");
	const submitButton = document.getElementById("submit-button");
	const cancelEditButton = document.getElementById("cancel-edit");
	const categoryFilter = document.getElementById("category-filter");
	const expenseTotal = document.getElementById("expense-total");
	const expenseList = document.getElementById("expense-list");
	const listFeedback = document.getElementById("list-feedback");

	let expenses = [];
	let editingId = null;

	function localDateString(date = new Date()) {
		const year = date.getFullYear();
		const month = String(date.getMonth() + 1).padStart(2, "0");
		const day = String(date.getDate()).padStart(2, "0");
		return `${year}-${month}-${day}`;
	}

	function isValidDate(value) {
		if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
			return false;
		}

		const [year, month, day] = value.split("-").map(Number);
		if (year < 1 || month < 1 || month > 12) {
			return false;
		}

		const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
		const daysInMonth = [31, leapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
		return day >= 1 && day <= daysInMonth[month - 1];
	}

	function parseAmountToPaise(value) {
		const normalized = value.trim();
		if (!/^\d+(?:\.\d{1,2})?$/.test(normalized)) {
			return null;
		}

		const [wholePart, fractionalPart = ""] = normalized.split(".");
		const paise = BigInt(wholePart) * 100n + BigInt(fractionalPart.padEnd(2, "0") || "0");
		if (paise <= 0n || paise > BigInt(Number.MAX_SAFE_INTEGER)) {
			return null;
		}
		return Number(paise);
	}

	function formatAmount(amountPaise) {
		const value = BigInt(amountPaise);
		const rupees = value / 100n;
		const paise = String(value % 100n).padStart(2, "0");
		const groupedRupees = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(rupees);
		return `INR ₹${groupedRupees}.${paise}`;
	}

	function validateStoredExpenses(value) {
		if (!Array.isArray(value)) {
			return false;
		}

		const knownIds = new Set();
		return value.every((expense) => {
			if (!expense || typeof expense !== "object" || Array.isArray(expense)) {
				return false;
			}

			const valid = typeof expense.id === "string" && expense.id.trim() !== ""
				&& typeof expense.title === "string" && expense.title.trim() !== ""
				&& typeof expense.category === "string" && expense.category.trim() !== ""
				&& Number.isSafeInteger(expense.amountPaise) && expense.amountPaise > 0
				&& isValidDate(expense.date) && !knownIds.has(expense.id);
			if (valid) {
				knownIds.add(expense.id);
			}
			return valid;
		});
	}

	function loadExpenses() {
		let storedValue;
		try {
			storedValue = window.localStorage.getItem(STORAGE_KEY);
		} catch {
			return { ok: false, message: "Browser storage is unavailable. Saved expense data was left unchanged." };
		}

		if (storedValue === null) {
			return { ok: true, expenses: [] };
		}

		let parsed;
		try {
			parsed = JSON.parse(storedValue);
		} catch {
			return { ok: false, message: "Saved expense data is malformed. No stored data was changed." };
		}

		if (!validateStoredExpenses(parsed)) {
			return { ok: false, message: "Saved expense data is invalid. No stored data was changed." };
		}

		return { ok: true, expenses: parsed };
	}

	function persistExpenses(nextExpenses) {
		try {
			const serialized = JSON.stringify(nextExpenses);
			window.localStorage.setItem(STORAGE_KEY, serialized);
			hideStorageError();
			return true;
		} catch {
			showStorageError("Changes could not be saved. Your previously saved expenses are still shown.");
			return false;
		}
	}

	function showStorageError(message) {
		storageError.textContent = message;
		storageError.hidden = false;
	}

	function hideStorageError() {
		storageError.textContent = "";
		storageError.hidden = true;
	}

	function showFormError(message, field) {
		formFeedback.textContent = message;
		formFeedback.hidden = false;
		if (field) {
			field.setAttribute("aria-invalid", "true");
			field.focus();
		}
	}

	function clearFormError() {
		formFeedback.textContent = "";
		formFeedback.hidden = true;
		[titleInput, amountInput, categoryInput, dateInput].forEach((field) => {
			field.removeAttribute("aria-invalid");
		});
	}

	function createExpenseId() {
		const cryptoApi = window.crypto;
		if (cryptoApi && typeof cryptoApi.randomUUID === "function") {
			return cryptoApi.randomUUID();
		}

		let id;
		do {
			id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
		} while (expenses.some((expense) => expense.id === id));
		return id;
	}

	function readFormExpense() {
		const title = titleInput.value.trim();
		const category = categoryInput.value.trim();
		const date = dateInput.value;
		const amountPaise = parseAmountToPaise(amountInput.value);

		if (!title) {
			return { error: "Enter a title for this expense.", field: titleInput };
		}
		if (amountPaise === null) {
			return { error: "Enter an amount greater than zero with no more than 2 decimal places.", field: amountInput };
		}
		if (!category) {
			return { error: "Enter a category for this expense.", field: categoryInput };
		}
		if (!isValidDate(date)) {
			return { error: "Enter a valid expense date.", field: dateInput };
		}

		return { expense: { title, amountPaise, category, date } };
	}

	function resetForm() {
		editingId = null;
		expenseForm.reset();
		dateInput.value = localDateString();
		formHeading.textContent = "Add an expense";
		formKicker.textContent = "NEW RECORD";
		submitButton.textContent = "Add expense";
		cancelEditButton.hidden = true;
		clearFormError();
	}

	function startEditing(expense) {
		editingId = expense.id;
		titleInput.value = expense.title;
		amountInput.value = `${Math.floor(expense.amountPaise / 100)}.${String(expense.amountPaise % 100).padStart(2, "0")}`;
		categoryInput.value = expense.category;
		dateInput.value = expense.date;
		formHeading.textContent = "Edit expense";
		formKicker.textContent = "UPDATE RECORD";
		submitButton.textContent = "Save changes";
		cancelEditButton.hidden = false;
		clearFormError();
		titleInput.focus();
	}

	function renderFilterOptions() {
		const selectedCategory = categoryFilter.value;
		const categories = [...new Set(expenses.map((expense) => expense.category))]
			.sort((left, right) => left.localeCompare(right));
		categoryFilter.replaceChildren();

		const allOption = document.createElement("option");
		allOption.value = "";
		allOption.textContent = "All categories";
		categoryFilter.append(allOption);

		categories.forEach((category) => {
			const option = document.createElement("option");
			option.value = category;
			option.textContent = category;
			categoryFilter.append(option);
		});

		if (categories.includes(selectedCategory)) {
			categoryFilter.value = selectedCategory;
		} else {
			categoryFilter.value = "";
		}
	}

	function renderExpenses() {
		renderFilterOptions();
		const totalPaise = expenses.reduce((total, expense) => total + BigInt(expense.amountPaise), 0n);
		expenseTotal.textContent = formatAmount(totalPaise);

		const selectedCategory = categoryFilter.value;
		const visibleExpenses = selectedCategory
			? expenses.filter((expense) => expense.category === selectedCategory)
			: expenses;

		expenseList.replaceChildren();
		listFeedback.textContent = selectedCategory ? `Filtered by ${selectedCategory}` : "";

		if (visibleExpenses.length === 0) {
			const emptyItem = document.createElement("li");
			emptyItem.className = "empty-state";
			emptyItem.textContent = expenses.length === 0
				? "No expenses yet. Add one using the form."
				: "No expenses match this category.";
			expenseList.append(emptyItem);
			return;
		}

		visibleExpenses.forEach((expense) => {
			const item = document.createElement("li");
			item.className = "expense-row";

			const description = document.createElement("div");
			description.className = "expense-description";
			const title = document.createElement("p");
			title.className = "expense-title";
			title.textContent = expense.title;
			const meta = document.createElement("div");
			meta.className = "expense-meta";
			const category = document.createElement("span");
			category.className = "category-tag";
			category.textContent = expense.category;
			const date = document.createElement("time");
			date.dateTime = expense.date;
			date.textContent = expense.date;
			meta.append(category, date);
			description.append(title, meta);

			const controls = document.createElement("div");
			controls.className = "expense-controls";
			const amount = document.createElement("span");
			amount.className = "expense-amount";
			amount.textContent = formatAmount(expense.amountPaise);
			const actions = document.createElement("div");
			actions.className = "row-actions";

			const editButton = document.createElement("button");
			editButton.className = "row-action";
			editButton.type = "button";
			editButton.dataset.action = "edit";
			editButton.dataset.expenseId = expense.id;
			editButton.textContent = "Edit";
			const deleteButton = document.createElement("button");
			deleteButton.className = "row-action delete-action";
			deleteButton.type = "button";
			deleteButton.dataset.action = "delete";
			deleteButton.dataset.expenseId = expense.id;
			deleteButton.textContent = "Delete";
			actions.append(editButton, deleteButton);
			controls.append(amount, actions);
			item.append(description, controls);
			expenseList.append(item);
		});
	}

	function handleFormSubmit(event) {
		event.preventDefault();
		clearFormError();

		const result = readFormExpense();
		if (result.error) {
			showFormError(result.error, result.field);
			return;
		}

		let nextExpenses;
		let successMessage;
		if (editingId) {
			nextExpenses = expenses.map((expense) => expense.id === editingId
				? { ...expense, ...result.expense }
				: expense);
			if (nextExpenses.every((expense, index) => expense === expenses[index])) {
				showFormError("This expense is no longer available to edit.");
				resetForm();
				return;
			}
			successMessage = "Expense updated.";
		} else {
			nextExpenses = [...expenses, { id: createExpenseId(), ...result.expense }];
			successMessage = "Expense added.";
		}

		if (!persistExpenses(nextExpenses)) {
			return;
		}

		expenses = nextExpenses;
		resetForm();
		renderExpenses();
		listFeedback.textContent = successMessage;
	}

	function handleListClick(event) {
		const button = event.target.closest("button[data-action]");
		if (!button) {
			return;
		}

		const expense = expenses.find((entry) => entry.id === button.dataset.expenseId);
		if (!expense) {
			return;
		}

		if (button.dataset.action === "edit") {
			startEditing(expense);
			return;
		}

		if (button.dataset.action === "delete" && window.confirm("Delete this expense?")) {
			const nextExpenses = expenses.filter((entry) => entry.id !== expense.id);
			if (!persistExpenses(nextExpenses)) {
				return;
			}
			expenses = nextExpenses;
			if (editingId === expense.id) {
				resetForm();
			}
			renderExpenses();
			listFeedback.textContent = "Expense deleted.";
		}
	}

	function initialize() {
		const result = loadExpenses();
		loadingState.hidden = true;
		if (!result.ok) {
			storageBlocked.textContent = result.message;
			storageBlocked.hidden = false;
			return;
		}

		expenses = result.expenses;
		app.hidden = false;
		dateInput.value = localDateString();
		renderExpenses();

		expenseForm.addEventListener("submit", handleFormSubmit);
		expenseForm.addEventListener("input", clearFormError);
		expenseList.addEventListener("click", handleListClick);
		categoryFilter.addEventListener("change", renderExpenses);
		cancelEditButton.addEventListener("click", resetForm);
	}

	if (!app || !loadingState || !storageBlocked) {
		return;
	}

	initialize();
})();
