// Функции создания элементов. Данные вставляются только через textContent.
export function make(tag, text = "", className = "") {
  const el = document.createElement(tag);
  if (text !== "") el.textContent = text;
  if (className) el.className = className;
  return el;
}

export function badge(status) {
  let cls = "badge info";
  if (status === "Завершён" || status === "Активен" || status === "Выполнено") cls = "badge ok";
  if (status === "Отменён" || status === "Неактивен") cls = "badge bad";
  if (status === "Запланирован") cls = "badge info";
  return make("span", status, cls);
}

export function patientCard(patient) {
  const card = make("article", "", "item");
  const top = make("section", "", "item-top");
  top.append(make("span", `ID: ${patient.id}`, "muted"), badge(patient.status));
  card.append(top);
  card.append(make("h3", patient.fullName));
  card.append(make("p", `Телефон: ${patient.phone}`));
  card.append(make("p", `Врач: ${patient.doctor}`));
  card.append(make("p", `Метка: ${patient.tags}`));
  const date = make("time", `Дата рождения: ${patient.birthDate}`);
  date.dateTime = patient.birthDate;
  card.append(date);
  card.dataset.kind = "patient";
  card.dataset.id = patient.id;
  return card;
}

export function appointmentCard(appointment, patient) {
  const card = make("article", "", "item");
  const top = make("section", "", "item-top");
  top.append(make("span", `Приём №${appointment.id}`, "muted"), badge(appointment.status));
  card.append(top);
  card.append(make("h3", patient ? patient.fullName : `Пациент №${appointment.patientId}`));
  card.append(make("p", `Жалоба: ${appointment.complaint}`));
  card.append(make("p", `Врач: ${appointment.doctor}`));
  const priority = make("p", `Приоритет: ${appointment.priority}`, appointment.priority === "Высокий" ? "priority high" : "priority normal");
  card.append(priority);
  const date = make("time", appointment.date);
  date.dateTime = appointment.date;
  card.append(date);
  card.dataset.kind = "appointment";
  card.dataset.id = appointment.id;
  return card;
}

export function prescriptionCard(rx) {
  const card = make("article", "", "item");
  const top = make("section", "", "item-top");
  top.append(make("span", `Назначение №${rx.id}`, "muted"), badge(rx.status));
  card.append(top);
  card.append(make("h3", rx.name));
  card.append(make("p", rx.instruction));
  if (rx.doctor) card.append(make("p", `Врач: ${rx.doctor}`));
  if (rx.date) {
    const date = make("time", rx.date);
    date.dateTime = rx.date;
    card.append(date);
  }
  card.dataset.kind = "prescription";
  card.dataset.id = rx.id;
  return card;
}

export function appointmentRow(appointment, patient) {
  const row = make("tr");
  row.dataset.kind = "appointment";
  row.dataset.id = appointment.id;
  const values = [
    patient ? patient.fullName : `Пациент №${appointment.patientId}`,
    appointment.doctor,
    appointment.complaint,
    appointment.date,
    appointment.status
  ];
  const labels = ["Пациент", "Врач", "Жалоба", "Дата", "Статус"];
  values.forEach((value, i) => {
    const cell = make("td");
    cell.dataset.label = labels[i];
    if (i === 4) cell.append(badge(value));
    else if (i === 3) {
      const time = make("time", value);
      time.dateTime = value;
      cell.append(time);
    } else cell.textContent = value;
    row.append(cell);
  });
  return row;
}
