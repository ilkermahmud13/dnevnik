const express = require("express");
const bodyParser = require("body-parser");
const fs = require("fs");
const path = require("path");
const app = express();

app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, "public")));

const DATA_FILE = path.join(__dirname, "data.json");

// Учители
const TEACHERS = {
  ilker: { username: "ilker", password: "1234", name: "Илкер Махмуд" },
  krum: { username: "krum", password: "5678", name: "Крум Славов" },
};

function readData() {
  if (!fs.existsSync(DATA_FILE)) {
    return {
      student: "Боян Георгиев",
      entries: [] // всеки entry: { id, teacher, type: "+"/"-", note, reply, createdAt }
    };
  }
  return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
}
function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// Вход
app.post("/login", (req, res) => {
  const { username, password } = req.body;
  const teacher = TEACHERS[username];
  if (teacher && teacher.password === password) {
    res.json({ success: true, teacher });
  } else {
    res.json({ success: false, message: "Грешно потребителско име или парола" });
  }
});

// Вземане на всички записи
app.get("/entries", (req, res) => {
  const data = readData();
  res.json(data);
});

// Добавяне на нов запис (оценка +/-, с опционална бележка)
app.post("/entries", (req, res) => {
  const { teacher, type, note } = req.body;
  if (!teacher || !["+", "-"].includes(type)) {
    return res.status(400).json({ success: false, message: "Невалидни данни" });
  }
  const data = readData();
  const id = Date.now().toString(); // просто id
  const entry = {
    id,
    teacher,
    type,
    note: note || null,
    reply: null,
    createdAt: new Date().toISOString()
  };
  data.entries.unshift(entry); // newest first
  writeData(data);
  res.json({ success: true, entry });
});

// Добавяне на отговор от учител към конкретна бележка
app.post("/reply", (req, res) => {
  const { teacher, entryId, reply } = req.body;
  if (!teacher || !entryId || reply === undefined) {
    return res.status(400).json({ success: false, message: "Невалидни данни" });
  }
  const data = readData();
  const entry = data.entries.find(e => e.id === entryId);
  if (!entry) return res.status(404).json({ success: false, message: "Записът липсва" });

  // Позволяваме всеки учител да пише отговор (може да се ограничи)
  entry.reply = { teacher, text: reply, at: new Date().toISOString() };
  writeData(data);
  res.json({ success: true, entry });
});

app.listen(3000, () => console.log("✅ Сървърът работи на http://localhost:3000"));
