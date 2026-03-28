"use strict";
// ============================================================
//  Vacancy Tracker — TypeScript
// ============================================================
// ── LocalStorage ─────────────────────────────────────────────
const STORAGE_KEY = "vacancy-tracker-data";
const COMP_STORAGE_KEY = "vacancy-tracker-comp";
function loadData() {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
}
function saveData(records) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}
function loadCompData() {
    const raw = localStorage.getItem(COMP_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
}
function saveCompData(records) {
    localStorage.setItem(COMP_STORAGE_KEY, JSON.stringify(records));
}
// ── State ────────────────────────────────────────────────────
const TOTAL_DAYS = 21;
const ORACLE_DAYS = 12;
let records = loadData();
let compRecords = loadCompData();
// ── DOM Elements ─────────────────────────────────────────────
const inputDate = document.getElementById("input-date");
const inputType = document.getElementById("input-type");
const inputDays = document.getElementById("input-days");
const inputNotes = document.getElementById("input-notes");
const addBtn = document.getElementById("add-btn");
const formError = document.getElementById("form-error");
const tableBody = document.getElementById("table-body");
const emptyMsg = document.getElementById("empty-msg");
const totalCount = document.getElementById("total-count");
const totalAnnual = document.getElementById("total-annual");
const totalSick = document.getElementById("total-sick");
const totalEmergency = document.getElementById("total-emergency");
const totalOther = document.getElementById("Oracle-Days");
const balanceTaken = document.getElementById("balance-taken");
const balanceRemaining = document.getElementById("balance-remaining");
const progressBar = document.getElementById("progress-bar");
const compDate = document.getElementById("comp-date");
const compDays = document.getElementById("comp-days");
const compNotes = document.getElementById("comp-notes");
const compAddBtn = document.getElementById("comp-add-btn");
const compUseBtn = document.getElementById("comp-use-btn");
const compError = document.getElementById("comp-error");
const compBalance = document.getElementById("comp-balance");
const compTableBody = document.getElementById("comp-table-body");
const compEmptyMsg = document.getElementById("comp-empty-msg");
// ── Add Record ───────────────────────────────────────────────
function addRecord() {
    const date = inputDate.value;
    const type = inputType.value;
    const days = Number(inputDays.value);
    const notes = inputNotes.value.trim();
    if (!date || !days || days < 1) {
        formError.textContent = "Please fill in the date and number of days!";
        formError.style.display = "block";
        return;
    }
    formError.style.display = "none";
    const newRecord = {
        id: Date.now().toString(),
        date,
        type,
        days,
        notes,
    };
    records.push(newRecord);
    saveData(records);
    // Clear form
    inputDate.value = "";
    inputDays.value = "";
    inputNotes.value = "";
    render();
}
// ── Delete Record ─────────────────────────────────────────────
// TODO(human): implement deleteRecord(id)
function deleteRecord(id) {
    if (confirm("Are you sure you want to delete this record?")) {
        records = records.filter(r => r.id !== id);
        saveData(records);
        render();
    }
}
// ── Render Table ──────────────────────────────────────────────
function render() {
    tableBody.innerHTML = "";
    // Show/hide empty message
    emptyMsg.style.display = records.length === 0 ? "block" : "none";
    totalCount.textContent = `${records.length} record${records.length !== 1 ? "s" : ""}`;
    // Update summary cards
    const sum = (type) => records.filter(r => r.type === type).reduce((acc, r) => acc + r.days, 0);
    totalAnnual.textContent = `${sum("Annual")} days`;
    totalSick.textContent = `${sum("Sick")} days`;
    totalEmergency.textContent = `${sum("Emergency")} days`;
    totalOther.textContent = `${sum("Oracle-Days")} / ${ORACLE_DAYS} days`;
    // Balance bar — only Annual, Sick, Emergency count against 21 days
    const taken = records.filter(r => r.type !== "Oracle-Days").reduce((acc, r) => acc + r.days, 0);
    const remaining = Math.max(TOTAL_DAYS - taken, 0);
    const percent = Math.min((taken / TOTAL_DAYS) * 100, 100);
    balanceTaken.textContent = `${taken} days`;
    balanceRemaining.textContent = `${remaining} days`;
    progressBar.style.width = `${percent}%`;
    // Build table rows
    records.forEach((record) => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
      <td>${record.date}</td>
      <td><span class="badge badge-${record.type}">${record.type}</span></td>
      <td>${record.days} day${record.days > 1 ? "s" : ""}</td>
      <td>${record.notes || "—"}</td>
      <td><button class="delete-btn" data-id="${record.id}">🗑 Delete</button></td>
    `;
        tableBody.appendChild(tr);
    });
    // Attach delete listeners
    document.querySelectorAll(".delete-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            const id = btn.dataset.id;
            deleteRecord(id);
        });
    });
}
// ── Compensation: Add/Use ────────────────────────────────────
function addCompRecord(action) {
    const date = compDate.value;
    const days = Number(compDays.value);
    const notes = compNotes.value.trim();
    if (!date || !days || days < 1) {
        compError.textContent = "Please fill in the date and number of days!";
        compError.style.display = "block";
        return;
    }
    // Check if user has enough balance when taking off
    if (action === "TookOff") {
        const balance = compRecords.reduce((acc, r) => r.action === "Worked" ? acc + r.days : acc - r.days, 0);
        if (days > balance) {
            compError.textContent = `Not enough compensation days! Balance: ${balance} days`;
            compError.style.display = "block";
            return;
        }
    }
    compError.style.display = "none";
    compRecords.push({ id: Date.now().toString(), date, action, days, notes });
    saveCompData(compRecords);
    compDate.value = "";
    compDays.value = "";
    compNotes.value = "";
    renderComp();
}
// ── Compensation: Delete ─────────────────────────────────────
function deleteCompRecord(id) {
    if (confirm("Are you sure you want to delete this record?")) {
        compRecords = compRecords.filter(r => r.id !== id);
        saveCompData(compRecords);
        renderComp();
    }
}
// ── Compensation: Render ─────────────────────────────────────
function renderComp() {
    compTableBody.innerHTML = "";
    compEmptyMsg.style.display = compRecords.length === 0 ? "block" : "none";
    const balance = compRecords.reduce((acc, r) => r.action === "Worked" ? acc + r.days : acc - r.days, 0);
    compBalance.textContent = `Balance: ${balance} days`;
    compBalance.style.background = balance > 0 ? "#dcfce7" : "#fee2e2";
    compBalance.style.color = balance > 0 ? "#16a34a" : "#ef4444";
    compRecords.forEach((r) => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
      <td>${r.date}</td>
      <td><span class="badge badge-${r.action}">${r.action === "Worked" ? "➕ Worked" : "➖ Took Off"}</span></td>
      <td>${r.days} day${r.days > 1 ? "s" : ""}</td>
      <td>${r.notes || "—"}</td>
      <td><button class="delete-btn" data-id="${r.id}">🗑 Delete</button></td>
    `;
        compTableBody.appendChild(tr);
    });
    compTableBody.querySelectorAll(".delete-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            deleteCompRecord(btn.dataset.id);
        });
    });
}
// ── Event Listeners ──────────────────────────────────────────
addBtn.addEventListener("click", addRecord);
compAddBtn.addEventListener("click", () => addCompRecord("Worked"));
compUseBtn.addEventListener("click", () => addCompRecord("TookOff"));
// ── Init ─────────────────────────────────────────────────────
render();
renderComp();
