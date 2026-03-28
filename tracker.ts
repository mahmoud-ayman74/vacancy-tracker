// ============================================================
//  Vacancy Tracker — TypeScript
// ============================================================

// ── Types ────────────────────────────────────────────────────
type LeaveType = "Annual" | "Sick" | "Emergency" | "Oracle-Days";
type CompAction = "Worked" | "TookOff";

type LeaveRecord = {
  id: string;
  date: string;
  type: LeaveType;
  days: number;
  notes: string;
};

type CompRecord = {
  id: string;
  date: string;
  action: CompAction;
  days: number;
  notes: string;
};

// ── LocalStorage ─────────────────────────────────────────────
const STORAGE_KEY      = "vacancy-tracker-data";
const COMP_STORAGE_KEY = "vacancy-tracker-comp";

function loadData(): LeaveRecord[] {
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? JSON.parse(raw) : [];
}

function saveData(records: LeaveRecord[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

function loadCompData(): CompRecord[] {
  const raw = localStorage.getItem(COMP_STORAGE_KEY);
  return raw ? JSON.parse(raw) : [];
}

function saveCompData(records: CompRecord[]): void {
  localStorage.setItem(COMP_STORAGE_KEY, JSON.stringify(records));
}

// ── State ────────────────────────────────────────────────────
const TOTAL_DAYS  = 21;
const ORACLE_DAYS = 12;
let records: LeaveRecord[]     = loadData();
let compRecords: CompRecord[]  = loadCompData();

// ── DOM Elements ─────────────────────────────────────────────
const inputDate  = document.getElementById("input-date")  as HTMLInputElement;
const inputType  = document.getElementById("input-type")  as HTMLSelectElement;
const inputDays  = document.getElementById("input-days")  as HTMLInputElement;
const inputNotes = document.getElementById("input-notes") as HTMLInputElement;
const addBtn     = document.getElementById("add-btn")     as HTMLButtonElement;
const formError  = document.getElementById("form-error")  as HTMLParagraphElement;
const tableBody  = document.getElementById("table-body")  as HTMLTableSectionElement;
const emptyMsg   = document.getElementById("empty-msg")   as HTMLParagraphElement;
const totalCount = document.getElementById("total-count") as HTMLSpanElement;

const totalAnnual    = document.getElementById("total-annual")    as HTMLParagraphElement;
const totalSick      = document.getElementById("total-sick")      as HTMLParagraphElement;
const totalEmergency = document.getElementById("total-emergency") as HTMLParagraphElement;
const totalOther     = document.getElementById("Oracle-Days")     as HTMLParagraphElement;

const balanceTaken     = document.getElementById("balance-taken")     as HTMLSpanElement;
const balanceRemaining = document.getElementById("balance-remaining") as HTMLSpanElement;
const progressBar      = document.getElementById("progress-bar")      as HTMLDivElement;

const compDate      = document.getElementById("comp-date")       as HTMLInputElement;
const compDays      = document.getElementById("comp-days")       as HTMLInputElement;
const compNotes     = document.getElementById("comp-notes")      as HTMLInputElement;
const compAddBtn    = document.getElementById("comp-add-btn")    as HTMLButtonElement;
const compUseBtn    = document.getElementById("comp-use-btn")    as HTMLButtonElement;
const compError     = document.getElementById("comp-error")      as HTMLParagraphElement;
const compBalance   = document.getElementById("comp-balance")    as HTMLSpanElement;
const compTableBody = document.getElementById("comp-table-body") as HTMLTableSectionElement;
const compEmptyMsg  = document.getElementById("comp-empty-msg")  as HTMLParagraphElement;

// ── Add Record ───────────────────────────────────────────────
function addRecord(): void {
  const date  = inputDate.value;
  const type  = inputType.value as LeaveType;
  const days  = Number(inputDays.value);
  const notes = inputNotes.value.trim();

  if (!date || !days || days < 1) {
    formError.textContent = "Please fill in the date and number of days!";
    formError.style.display = "block";
    return;
  }

  formError.style.display = "none";

  const newRecord: LeaveRecord = {
    id: Date.now().toString(),
    date,
    type,
    days,
    notes,
  };

  records.push(newRecord);
  saveData(records);

  // Clear form
  inputDate.value  = "";
  inputDays.value  = "";
  inputNotes.value = "";

  render();
}

// ── Delete Record ─────────────────────────────────────────────
// TODO(human): implement deleteRecord(id)

function deleteRecord(id: string): void {
if (confirm("Are you sure you want to delete this record?")) {
  records = records.filter(r => r.id !== id);
  saveData(records);
  render();
}
}

// ── Render Table ──────────────────────────────────────────────
function render(): void {
  tableBody.innerHTML = "";

  // Show/hide empty message
  emptyMsg.style.display = records.length === 0 ? "block" : "none";
  totalCount.textContent = `${records.length} record${records.length !== 1 ? "s" : ""}`;

  // Update summary cards
  const sum = (type: LeaveType) =>
    records.filter(r => r.type === type).reduce((acc, r) => acc + r.days, 0);

  totalAnnual.textContent    = `${sum("Annual")} days`;
  totalSick.textContent      = `${sum("Sick")} days`;
  totalEmergency.textContent = `${sum("Emergency")} days`;
  totalOther.textContent     = `${sum("Oracle-Days")} / ${ORACLE_DAYS} days`;

  // Balance bar — only Annual, Sick, Emergency count against 21 days
  const taken     = records.filter(r => r.type !== "Oracle-Days").reduce((acc, r) => acc + r.days, 0);
  const remaining = Math.max(TOTAL_DAYS - taken, 0);
  const percent   = Math.min((taken / TOTAL_DAYS) * 100, 100);

  balanceTaken.textContent     = `${taken} days`;
  balanceRemaining.textContent = `${remaining} days`;
  progressBar.style.width      = `${percent}%`;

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
      const id = (btn as HTMLButtonElement).dataset.id!;
      deleteRecord(id);
    });
  });
}

// ── Compensation: Add/Use ────────────────────────────────────
function addCompRecord(action: CompAction): void {
  const date  = compDate.value;
  const days  = Number(compDays.value);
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

  compDate.value  = "";
  compDays.value  = "";
  compNotes.value = "";

  renderComp();
}

// ── Compensation: Delete ─────────────────────────────────────
function deleteCompRecord(id: string): void {
  if (confirm("Are you sure you want to delete this record?")) {
    compRecords = compRecords.filter(r => r.id !== id);
    saveCompData(compRecords);
    renderComp();
  }
}

// ── Compensation: Render ─────────────────────────────────────
function renderComp(): void {
  compTableBody.innerHTML = "";
  compEmptyMsg.style.display = compRecords.length === 0 ? "block" : "none";

  const balance = compRecords.reduce((acc, r) => r.action === "Worked" ? acc + r.days : acc - r.days, 0);
  compBalance.textContent = `Balance: ${balance} days`;
  compBalance.style.background = balance > 0 ? "#dcfce7" : "#fee2e2";
  compBalance.style.color      = balance > 0 ? "#16a34a" : "#ef4444";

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
      deleteCompRecord((btn as HTMLButtonElement).dataset.id!);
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
