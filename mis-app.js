import { patients, appointments, prescriptions } from "./mis-data.js";
import { make, badge, patientCard, appointmentCard, prescriptionCard, appointmentRow } from "./mis-render.js";

const byId = (id) => document.getElementById(id);
const patientById = (id) => patients.find((p) => p.id === id);
let sortKey = "date";
let sortUp = false;
let oldFocus = null;

byId("patientCount").textContent = patients.length;
byId("appointmentCount").textContent = appointments.length;
byId("prescriptionCount").textContent = prescriptions.length;
byId("activeCount").textContent = patients.filter((p) => p.status === "Активен").length;

function showModal(title, lines) {
  const bg = byId("modalBg");
  const box = byId("modalText");
  byId("modalTitle").textContent = title;
  box.replaceChildren();
  lines.forEach((line) => box.append(make("p", line)));
  oldFocus = document.activeElement;
  bg.classList.remove("hidden");
  bg.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  byId("closeModal").focus();
}
function closeModal() {
  byId("modalBg").classList.add("hidden");
  byId("modalBg").setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  if (oldFocus) oldFocus.focus();
}
byId("closeModal").addEventListener("click", closeModal);
byId("okModal").addEventListener("click", closeModal);
byId("modalBg").addEventListener("click", (event) => {
  if (event.target === byId("modalBg")) closeModal();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeModal();
    closeMenu();
  }
  if (event.key === "Tab" && !byId("modalBg").classList.contains("hidden")) {
    const items = byId("modal").querySelectorAll("button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])");
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }
});

function openItem(kind, id) {
  const num = Number(id);
  if (kind === "patient") {
    const p = patients.find((x) => x.id === num);
    if (!p) return;
    showModal(p.fullName, [`ID: ${p.id}`, `Дата рождения: ${p.birthDate}`, `Телефон: ${p.phone}`, `Статус: ${p.status}`, `Ответственный врач: ${p.doctor}`, `Метка: ${p.tags}`]);
  } else if (kind === "appointment") {
    const a = appointments.find((x) => x.id === num);
    if (!a) return;
    const p = patientById(a.patientId);
    showModal(`Приём №${a.id}`, [`Пациент: ${p ? p.fullName : "Не указан"}`, `Врач: ${a.doctor}`, `Жалоба: ${a.complaint}`, `Дата: ${a.date}`, `Статус: ${a.status}`, `Приоритет: ${a.priority}`]);
  } else {
    const r = prescriptions.find((x) => x.id === num);
    if (!r) return;
    showModal(r.name, [`Назначение №${r.id}`, `Инструкция: ${r.instruction}`]);
  }
}
function connectCards(root) {
  root.addEventListener("click", (event) => {
    const card = event.target.closest("[data-kind]");
    if (card) openItem(card.dataset.kind, card.dataset.id);
  });
}
["patientCards","appointmentCards","allAppointmentCards","prescriptionCards"].forEach((id) => connectCards(byId(id)));

function drawAppointments() {
  const search = byId("search").value.toLowerCase().trim();
  const status = byId("status").value;
  const priorities = [...document.querySelectorAll("input[name='priority']:checked")].map((x) => x.value);
  let list = appointments.filter((a) => {
    const p = patientById(a.patientId);
    const text = `${p?.fullName || ""} ${a.doctor} ${a.complaint}`.toLowerCase();
    return text.includes(search) && (!status || a.status === status) && (!priorities.length || priorities.includes(a.priority));
  });
  list.sort((a,b) => {
    let av = sortKey === "patient" ? (patientById(a.patientId)?.fullName || "") : a[sortKey];
    let bv = sortKey === "patient" ? (patientById(b.patientId)?.fullName || "") : b[sortKey];
    return String(av).localeCompare(String(bv), "ru") * (sortUp ? 1 : -1);
  });
  const rows = byId("appointmentRows");
  rows.replaceChildren();
  list.forEach((a) => rows.append(appointmentRow(a, patientById(a.patientId))));
  const cards = byId("appointmentCards");
  cards.replaceChildren();
  list.forEach((a) => cards.append(appointmentCard(a, patientById(a.patientId))));
}
function drawAll() {
  byId("patientCards").replaceChildren(...patients.map(patientCard));
  byId("allAppointmentCards").replaceChildren(...appointments.map((a) => appointmentCard(a, patientById(a.patientId))));
  byId("prescriptionCards").replaceChildren(...prescriptions.map(prescriptionCard));
  drawAppointments();

  const soon = byId("soon");
  soon.replaceChildren();
  appointments.filter((a) => a.status === "Запланирован").slice(0,4).forEach((a) => {
    const p = patientById(a.patientId);
    const item = make("article", "", "soon-item");
    const left = make("section");
    left.append(make("strong", a.date), make("p", a.doctor, "muted"));
    const right = make("section");
    right.append(make("strong", p ? p.fullName : "Пациент"), badge(a.status));
    item.append(left, right);
    item.addEventListener("click", () => openItem("appointment", a.id));
    soon.append(item);
  });
  const last = byId("lastRx");
  last.replaceChildren();
  prescriptions.slice(0,4).forEach((r) => {
    const item = make("article", "", "last-item");
    const left = make("section");
    left.append(make("strong", r.name), make("p", r.instruction, "muted"));
    item.append(left);
    if (r.status) item.append(badge(r.status));
    item.addEventListener("click", () => openItem("prescription", r.id));
    last.append(item);
  });
}

byId("search").addEventListener("input", drawAppointments);
byId("status").addEventListener("change", drawAppointments);
document.querySelectorAll("input[name='priority']").forEach((x) => x.addEventListener("change", drawAppointments));
byId("filters").addEventListener("reset", () => setTimeout(drawAppointments, 0));
document.querySelectorAll(".sort").forEach((button) => {
  button.addEventListener("click", () => {
    const next = button.dataset.sort;
    if (sortKey === next) sortUp = !sortUp;
    else { sortKey = next; sortUp = true; }
    document.querySelectorAll(".sort").forEach((b) => b.textContent = b.textContent.replace(/[↑↓↕]/g, "").trim() + (b === button ? (sortUp ? " ↑" : " ↓") : " ↕"));
    drawAppointments();
  });
});
document.querySelectorAll("input[name='view']").forEach((radio) => {
  radio.addEventListener("change", () => {
    const cards = radio.value === "cards";
    byId("tableWrap").classList.toggle("hidden", cards);
    byId("appointmentCards").classList.toggle("hidden", !cards);
  });
});

function showPage(page) {
  ["home","patients","appointments","prescriptions"].forEach((name) => {
    byId(name + "Page").classList.toggle("hidden", name !== page);
  });
  document.querySelectorAll(".nav-btn").forEach((b) => b.classList.toggle("active", b.dataset.page === page));
  closeMenu();
}
document.querySelectorAll("[data-page]").forEach((link) => link.addEventListener("click", (event) => {
  event.preventDefault();
  showPage(link.dataset.page);
  history.replaceState(null, "", link.getAttribute("href"));
}));

function openMenu() {
  byId("side").classList.add("open");
  byId("shade").classList.add("show");
  byId("hamb").classList.add("open");
  byId("hamb").setAttribute("aria-expanded", "true");
}
function closeMenu() {
  byId("side").classList.remove("open");
  byId("shade").classList.remove("show");
  byId("hamb").classList.remove("open");
  byId("hamb").setAttribute("aria-expanded", "false");
}
byId("hamb").addEventListener("click", () => {
  if (byId("side").classList.contains("open")) closeMenu(); else openMenu();
});
byId("shade").addEventListener("click", closeMenu);

drawAll();


/* Настройки темы и акцентного цвета */
const themeSelect = byId("themeSelect");
const colorPicker = byId("colorPicker");
const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeSelect.value = theme;
  localStorage.setItem("theme", theme);
}

function hexToRgb(hex) {
  const value = hex.replace("#", "");
  const r = parseInt(value.substring(0, 2), 16);
  const g = parseInt(value.substring(2, 4), 16);
  const b = parseInt(value.substring(4, 6), 16);
  return `${r}, ${g}, ${b}`;
}

function setAccent(color) {
  document.documentElement.style.setProperty("--main", color);
  document.documentElement.style.setProperty("--accent-rgb", hexToRgb(color));
  colorPicker.value = color;
  localStorage.setItem("accent", color);
}

themeSelect.addEventListener("change", () => {
  localStorage.setItem("themeMode", "manual");
  setTheme(themeSelect.value);
});

colorPicker.addEventListener("input", () => setAccent(colorPicker.value));

const savedMode = localStorage.getItem("themeMode") || "auto";
const savedTheme = localStorage.getItem("theme");
if (savedMode === "manual" && savedTheme) {
  setTheme(savedTheme);
} else {
  setTheme(systemTheme.matches ? "dark" : "light");
  localStorage.setItem("themeMode", "auto");
}

const savedAccent = localStorage.getItem("accent");
if (savedAccent && /^#[0-9a-fA-F]{6}$/.test(savedAccent)) {
  setAccent(savedAccent);
}

systemTheme.addEventListener("change", (event) => {
  if ((localStorage.getItem("themeMode") || "auto") === "auto") {
    setTheme(event.matches ? "dark" : "light");
  }
});
