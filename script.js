// === Мой Цифровой Помощник — Локтева Екатерина Юрьевна ===

// --- Переключение разделов ---
document.querySelectorAll("nav button").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("main section").forEach(sec => sec.classList.remove("active"));
    document.getElementById(btn.dataset.section).classList.add("active");
  });
});

// --- Заполнение списка классов ---
const classSelect = document.getElementById("classSelect");
for (let i = 1; i <= 9; i++) {
  const opt = document.createElement("option");
  opt.value = i;
  opt.textContent = `${i} класс`;
  classSelect.appendChild(opt);
}

// === СЦЕНАРИИ ===
const scenarioText = document.getElementById("scenarioText");
const scenarioList = document.getElementById("scenarioList");

function generateOfflineScenario() {
  const cls = classSelect.value;
  const topic = document.getElementById("lessonTopic").value.trim() || "Общая физическая подготовка";
  const warmups = ["бег на месте", "наклоны вперёд", "вращение рук", "прыжки", "растяжка"];
  const mainActs = [
    "игра «Эстафета»",
    "прыжки в длину с места",
    "броски мяча",
    "бег 30 метров",
    "упражнения на равновесие",
    "отжимания и пресс"
  ];
  const endings = ["спокойная ходьба", "растяжка", "дыхательные упражнения"];
  const rand = arr => arr[Math.floor(Math.random() * arr.length)];

  scenarioText.value = `
Сценарий урока физической культуры
Класс: ${cls}
Тема: ${topic}

1. Разминка (5–7 мин):
   - ${rand(warmups)}, ${rand(warmups)}, ${rand(warmups)}.

2. Основная часть (25 мин):
   - ${rand(mainActs)}, ${rand(mainActs)}, ${rand(mainActs)}.

3. Заключительная часть (5 мин):
   - ${rand(endings)}.

Оборудование: ${["мячи", "конусы", "скакалки", "обручи"].sort(() => 0.5 - Math.random()).slice(0, 3).join(", ")}.

Учитель: Локтева Екатерина Юрьевна
Дата: ${new Date().toLocaleDateString()}
`;
}

document.getElementById("generateScenario").addEventListener("click", generateOfflineScenario);

// --- Сохранение сценария ---
function saveScenario() {
  const cls = classSelect.value;
  const topic = document.getElementById("lessonTopic").value.trim();
  const text = scenarioText.value.trim();
  if (!text) return alert("Нет сценария для сохранения.");

  const saved = JSON.parse(localStorage.getItem("scenarios") || "[]");
  const entry = {
    id: Date.now(),
    class: cls,
    topic,
    text,
    date: new Date().toLocaleString()
  };
  saved.push(entry);
  localStorage.setItem("scenarios", JSON.stringify(saved));
  loadScenarios();
}

document.getElementById("saveScenario").addEventListener("click", saveScenario);

// --- Загрузка списка сценариев ---
function loadScenarios() {
  scenarioList.innerHTML = "";
  const saved = JSON.parse(localStorage.getItem("scenarios") || "[]");
  saved.forEach(s => {
    const li = document.createElement("li");
    li.innerHTML = `
      <div>
        <strong>${s.class} класс:</strong> ${s.topic || "Без темы"}<br>
        <small>${s.date}</small>
      </div>
      <div>
        <button class="view">Открыть</button>
        <button class="delete">Удалить</button>
      </div>
    `;
    li.querySelector(".view").addEventListener("click", () => {
      scenarioText.value = s.text;
      document.getElementById("lessonTopic").value = s.topic;
      classSelect.value = s.class;
    });
    li.querySelector(".delete").addEventListener("click", () => {
      const updated = saved.filter(x => x.id !== s.id);
      localStorage.setItem("scenarios", JSON.stringify(updated));
      loadScenarios();
    });
    scenarioList.appendChild(li);
  });
}
loadScenarios();

// --- Экспорт сценария в PDF ---
document.getElementById("exportScenarioPDF").addEventListener("click", async () => {
  if (!scenarioText.value.trim()) return alert("Нет данных для экспорта.");
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  doc.setFontSize(12);
  doc.text(scenarioText.value, 10, 10, { maxWidth: 190 });
  doc.save(`Сценарий_${classSelect.value}класс.pdf`);
});

// === СПИСОК УЧЕНИКОВ ===
const studentsTable = document.querySelector("#studentsTable tbody");
const uploadStudents = document.getElementById("uploadStudents");
const downloadStudents = document.getElementById("downloadStudents");

uploadStudents.addEventListener("change", e => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = evt => {
    const lines = evt.target.result.split("\n");
    const list = lines.map(l => ({ name: l.trim() })).filter(x => x.name);
    localStorage.setItem("students", JSON.stringify(list));
    loadStudents();
  };
  reader.readAsText(file);
});

function loadStudents() {
  studentsTable.innerHTML = "";
  const list = JSON.parse(localStorage.getItem("students") || "[]");
  list.forEach((st, i) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${i + 1}</td><td>${st.name}</td><td contenteditable>${st.note || ""}</td>`;
    tr.querySelector("td[contenteditable]").addEventListener("input", e => {
      list[i].note = e.target.textContent;
      localStorage.setItem("students", JSON.stringify(list));
    });
    studentsTable.appendChild(tr);
  });
}
loadStudents();

downloadStudents.addEventListener("click", () => {
  const list = JSON.parse(localStorage.getItem("students") || "[]");
  if (!list.length) return alert("Список пуст.");
  const csv = list.map(x => `${x.name},${x.note || ""}`).join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "students.csv";
  a.click();
});

// === ИНВЕНТАРЬ ===
const invTable = document.querySelector("#inventoryTable tbody");
const addItem = document.getElementById("addItem");
function loadInventory() {
  invTable.innerHTML = "";
  const list = JSON.parse(localStorage.getItem("inventory") || "[]");
  list.forEach((item, i) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td contenteditable>${item.name}</td>
      <td contenteditable>${item.count}</td>
      <td contenteditable>${item.location}</td>
    `;
    tr.querySelectorAll("td").forEach((cell, idx) => {
      cell.addEventListener("input", () => {
        const keys = ["name", "count", "location"];
        list[i][keys[idx]] = cell.textContent;
        localStorage.setItem("inventory", JSON.stringify(list));
      });
    });
    invTable.appendChild(tr);
  });
}
loadInventory();

addItem.addEventListener("click", () => {
  const name = document.getElementById("itemName").value.trim();
  const count = document.getElementById("itemCount").value.trim();
  const location = document.getElementById("itemLocation").value.trim();
  if (!name) return alert("Введите название предмета.");
  const list = JSON.parse(localStorage.getItem("inventory") || "[]");
  list.push({ name, count, location });
  localStorage.setItem("inventory", JSON.stringify(list));
  loadInventory();
});

// === ОТЧЁТЫ ===
const reportList = document.getElementById("reportList");
function saveReport() {
  const title = document.getElementById("reportTitle").value.trim();
  const date = document.getElementById("reportDate").value;
  const notes = document.getElementById("reportNotes").value.trim();
  if (!title || !date) return alert("Заполните дату и тему урока.");
  const reports = JSON.parse(localStorage.getItem("reports") || "[]");
  const entry = { id: Date.now(), title, date, notes };
  reports.push(entry);
  localStorage.setItem("reports", JSON.stringify(reports));
  loadReports();
}
document.getElementById("saveReport").addEventListener("click", saveReport);

function loadReports() {
  reportList.innerHTML = "";
  const reports = JSON.parse(localStorage.getItem("reports") || "[]");
  reports.forEach(r => {
    const li = document.createElement("li");
    li.innerHTML = `
      <div><strong>${r.title}</strong><br><small>${r.date}</small></div>
      <div><button class="view">Открыть</button><button class="delete">Удалить</button></div>
    `;
    li.querySelector(".view").addEventListener("click", () => {
      document.getElementById("reportTitle").value = r.title;
      document.getElementById("reportDate").value = r.date;
      document.getElementById("reportNotes").value = r.notes;
    });
    li.querySelector(".delete").addEventListener("click", () => {
      const filtered = reports.filter(x => x.id !== r.id);
      localStorage.setItem("reports", JSON.stringify(filtered));
      loadReports();
    });
    reportList.appendChild(li);
  });
}
loadReports();

// --- Экспорт отчёта в PDF ---
document.getElementById("exportReportPDF").addEventListener("click", async () => {
  const title = document.getElementById("reportTitle").value;
  const date = document.getElementById("reportDate").value;
  const notes = document.getElementById("reportNotes").value;
  if (!title || !date) return alert("Нет данных для экспорта.");
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  doc.setFontSize(14);
  doc.text(`Отчёт о занятии`, 10, 10);
  doc.setFontSize(12);
  doc.text(`Тема: ${title}`, 10, 20);
  doc.text(`Дата: ${date}`, 10, 30);
  doc.text(`Учитель: Локтева Екатерина Юрьевна`, 10, 40);
  doc.text(`Описание занятия:`, 10, 55);
  doc.setFontSize(11);
  doc.text(notes, 10, 65, { maxWidth: 180 });
  doc.save(`Отчёт_${title}_${date}.pdf`);
});

// === СТАТИСТИКА ===
function updateStats() {
  const scen = JSON.parse(localStorage.getItem("scenarios") || "[]");
  const reps = JSON.parse(localStorage.getItem("reports") || "[]");
  const students = JSON.parse(localStorage.getItem("students") || "[]");
  document.getElementById("statsContent").innerHTML = `
    <p>Всего сценариев: <strong>${scen.length}</strong></p>
    <p>Всего отчётов: <strong>${reps.length}</strong></p>
    <p>Ученики в базе: <strong>${students.length}</strong></p>
  `;
}
updateStats();
