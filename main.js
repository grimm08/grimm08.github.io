"use strict";

// =====================================================================
//  برنامج حساب الجفر — logic and screens
//  Sections:  1. Helpers   2. Abjad   3. Rules and texts
//             4. Dates     5. Tools   6. Screens
// =====================================================================


// ---------- 1. Helpers ----------

const $ = (selector) => document.querySelector(selector);

function escapeHtml(text) {
  const map = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
  return String(text).replace(/[&<>"]/g, (c) => map[c]);
}

// kind: "ok" | "bad" | "mid"  (sets the colour of the box)
function resultBox(kind, html) {
  return `<div class="res ${kind}">${html}</div>`;
}


// ---------- 2. Abjad (names to numbers) ----------

const ALPHABET = "ابجدهوزحطيكلمنسعفصقرشتثخذضظغ".split("");

// ا=1 ... ي=10, ك=20 ... ص=90, ق=100 ... ظ=900, غ=1000
const ABJAD = {};
ALPHABET.forEach((letter, i) => {
  if (i < 10) {
    ABJAD[letter] = i + 1;
  } else {
    const k = i - 10;
    const group = Math.floor(k / 9);
    const position = (k % 9) + 2;
    ABJAD[letter] = position * 10 ** (group + 1);
  }
});

// Other forms of a letter are counted as the base letter
const LETTER_VARIANTS = {
  "ى": "ا", "أ": "ا", "إ": "ا", "آ": "ا", "ء": "ا",
  "ة": "ه", "ئ": "ي", "ؤ": "و",
  "پ": "ب", "چ": "ج", "گ": "ك", "ی": "ي", "ژ": "ز",
};

// Removes spaces, diacritics and tatweel, then maps letter variants
function normalizeName(name) {
  const cleaned = name.replace(/[\s\u064B-\u0652\u0640]/g, "");
  return [...cleaned].map((c) => LETTER_VARIANTS[c] || c).join("");
}

function isValidName(name) {
  const normalized = normalizeName(name);
  return normalized.length > 0 && [...normalized].every((c) => c in ABJAD);
}

function nameValue(name) {
  return [...normalizeName(name)].reduce((sum, c) => sum + ABJAD[c], 0);
}

// Throws an Arabic error message if the name is empty or invalid
function requireName(name, label = "الاسم") {
  if (!name.replace(/\s/g, "")) throw new Error("أدخل " + label);
  if (!isValidName(name)) throw new Error(label + " غير صحيح: اكتب بحروف عربية فقط");
}


// ---------- 3. Rules and texts ----------

const PARTNERSHIP_TEXT = {
  1: "فهو وطئ ولا خير فيه",
  2: "فهو طيب",
  3: "أوله وطئ وأخره رديء ويأتي بعد الضيق الفرج",
  4: "فيه قوة و توفيق",
  5: "فهو بيت الجمع والبنين",
  6: "اوله طيب وأخره هم وغم وان بقي",
  7: "هو بيت الفراس والسعد",
  8: "فهو بيت اللهو والمتعة",
  9: "فهو بيت الرحيل والنزاع والفرار",
};

// Used for the name horoscope: remainder 1 is the first sign, remainder 0 counts as 12
const SIGNS = [
  "الحمل", "الثور", "الجوزاء", "السرطان", "الأسد", "العذراء",
  "الميزان", "العقرب", "القوس", "جدي", "دلو", "حوت",
];

// Western zodiac: [month, day it starts, sign]. Before 20 January is جدي.
const SIGN_STARTS = [
  [1, 20, "دلو"], [2, 19, "حوت"], [3, 21, "الحمل"], [4, 20, "الثور"],
  [5, 21, "الجوزاء"], [6, 21, "السرطان"], [7, 23, "الأسد"], [8, 23, "العذراء"],
  [9, 23, "الميزان"], [10, 23, "العقرب"], [11, 22, "القوس"], [12, 22, "جدي"],
];

const YEAR_ANIMALS = [
  "القرد", "الديك", "الكلب", "الخنزير", "الفأر", "البقرة",
  "النمر", "الارنب", "الحوت", "الافعى", "الحصان", "الخروف",
];

// The week starts on Saturday
const WEEKDAYS = ["السبت", "الاحد", "الاثنين", "الثلاثاء", "الاربعاء", "الخميس", "الجمعه"];

const GOOD_DAYS = [1, 4, 7, 10, 12, 14];
const BAD_DAYS = [3, 5, 13, 16, 21, 24, 25];
const DISLIKED_DAYS = [29, 30];

function zodiacSign(day, month) {
  let sign = "جدي";
  for (const [startMonth, startDay, name] of SIGN_STARTS) {
    if (month > startMonth || (month === startMonth && day >= startDay)) sign = name;
  }
  return sign;
}

// The year changes on 21 March, so earlier dates use the previous year
function yearAnimal(day, month, year) {
  const beforeNewYear = month < 3 || (month === 3 && day < 21);
  return YEAR_ANIMALS[(beforeNewYear ? year - 1 : year) % 12];
}

// Returns [text, kind] for a name, the mother's name and a weekday
function dayOmen(name, motherName, weekday) {
  const remainder = (nameValue(name) + nameValue(motherName) + nameValue(weekday)) % 3;
  if (remainder === 1) return ["يوم جيد وفيه خير.", "ok"];
  if (remainder === 0) return ["يوم لا خير فيه.", "bad"];
  return ["الأمر متوقف أو يحتاج لصبر ومراجعة.", "mid"];
}

// Returns [text, kind] for a Hijri day number, or null for a normal day
function dayRating(hijriDay) {
  if (BAD_DAYS.includes(hijriDay)) return ["يوم غير جيد", "bad"];
  if (DISLIKED_DAYS.includes(hijriDay)) return ["يوم غير محبب", "mid"];
  if (GOOD_DAYS.includes(hijriDay)) return ["يوم مبارك", "ok"];
  return null;
}


// ---------- 4. Dates ----------
// Calendar keys: "g" Gregorian, "j" Jalali (Persian), "h" Hijri (Umm al-Qura)

const MS_PER_DAY = 864e5;
const CALENDAR_ID = { g: "gregory", j: "persian", h: "islamic-umalqura" };
const CALENDAR_NAME = { g: "ميلادي", j: "شمسي", h: "هجري" };

// Days subtracted from Umm al-Qura so Hijri dates match moon sighting.
// Saved in the browser (changed from the settings at the bottom of the menu).
let hijriOffset = 1;
try {
  const saved = localStorage.getItem("hoff");
  if (saved !== null && [0, 1, 2].includes(Number(saved))) hijriOffset = Number(saved);
} catch (e) { /* storage not available */ }

// Returns [day, month, year] of a moment in the given calendar
const formatters = {};
function calendarParts(time, calendar) {
  const id = CALENDAR_ID[calendar];
  if (!formatters[id]) {
    formatters[id] = new Intl.DateTimeFormat(`en-u-ca-${id}-nu-latn`, {
      timeZone: "UTC", year: "numeric", month: "numeric", day: "numeric",
    });
  }
  const out = {};
  for (const part of formatters[id].formatToParts(time)) {
    if (part.type !== "literal") out[part.type] = Number(part.value);
  }
  return [out.day, out.month, out.year ?? out.relatedYear];
}

// Gregorian date to a timestamp, or null if the date does not exist
function gregorianToTime(day, month, year) {
  if (!(year >= 100)) return null;
  const time = Date.UTC(year, month - 1, day);
  const check = new Date(time);
  const exists = check.getUTCDate() === day
    && check.getUTCMonth() === month - 1
    && check.getUTCFullYear() === year;
  return exists ? time : null;
}

// Jalali or Hijri date to a timestamp: scans the days around the estimated
// Gregorian year until the calendar shows the same date.
function findTimeFromCalendar(day, month, year, calendar) {
  const startYear = calendar === "j"
    ? year + 621
    : Math.floor(621.57 + year * 0.970229) - 1;
  const start = Date.UTC(startYear, 0, 1);
  if (!isFinite(start)) return null;

  for (let i = 0; i < 1100; i++) {
    const time = start + i * MS_PER_DAY;
    const [d, m, y] = calendarParts(time, calendar);
    if (d === day && m === month && y === year) {
      return calendar === "h" ? time + hijriOffset * MS_PER_DAY : time;
    }
  }
  return null;
}

function toTime(day, month, year, calendar) {
  return calendar === "g"
    ? gregorianToTime(day, month, year)
    : findTimeFromCalendar(day, month, year, calendar);
}

function fromTime(time, calendar) {
  const shift = calendar === "h" ? hijriOffset * MS_PER_DAY : 0;
  return calendarParts(time - shift, calendar);
}

function weekdayOf(time) {
  return WEEKDAYS[(new Date(time).getUTCDay() + 1) % 7];
}

function formatDate([day, month, year]) {
  return String(day).padStart(2, "0") + "." + String(month).padStart(2, "0") + "." + year;
}

// Accepts 8.12.1977, 08/12/1977 or 08121977, with Latin, Arabic-Indic or Persian digits
function parseDate(text) {
  const latin = text.replace(/[٠-٩۰-۹]/g, (c) => c.charCodeAt(0) & 15).trim();
  const groups = latin.split(/\D+/).filter(Boolean);
  if (groups.length === 3) return groups.map(Number);

  const digits = latin.replace(/\D/g, "");
  if (groups.length === 1 && digits.length >= 5) {
    return [Number(digits.slice(0, 2)), Number(digits.slice(2, 4)), Number(digits.slice(4))];
  }
  return null;
}

// Used while typing a date: adds the dots automatically.
// A day starting with 4-9 or a month starting with 2-9 can only have one digit, so its
// dot comes at once. Otherwise (for example 1 or 3) type any separator to end a 1-digit part.
function formatDateInput(raw) {
  const text = raw.replace(/[٠-٩۰-۹]/g, (c) => c.charCodeAt(0) & 15);
  const maxLength = [2, 2, 4];       // day, month, year
  const maxFirstDigit = [3, 1];      // a larger first digit means the part is complete
  const parts = [""];

  for (const ch of text) {
    const i = parts.length - 1;
    if (/\d/.test(ch)) {
      if (parts[i].length >= maxLength[i]) continue;
      parts[i] += ch;
      const complete = i < 2 && (parts[i].length === 2 || Number(parts[i]) > maxFirstDigit[i]);
      if (complete) parts.push("");
    } else if (i < 2 && parts[i] !== "") {
      parts.push("");                // any non-digit character works as a separator
    }
  }
  return parts.join(".");
}

// Reads a Gregorian date from a text field, or throws an Arabic error
function readGregorianDate(text) {
  const parsed = parseDate(text);
  if (!parsed) throw new Error("اكتب التاريخ مثل 8.12.1977");
  const [day, month, year] = parsed;
  const time = gregorianToTime(day, month, year);
  if (time === null) throw new Error("تاريخ غير صحيح");
  return { day, month, year, time };
}


// ---------- 5. Tools (one object per menu item) ----------
// badge: abjad letter shown in the menu | fields: input fields | run: returns HTML

const dateField = (key, label) => ({ key, label, type: "date", placeholder: "مثال: 8.12.1977" });
const nameField = (key, label) => ({ key, label });
const calendarOptions = Object.keys(CALENDAR_NAME).map((k) => [k, CALENDAR_NAME[k]]);

const TOOLS = [
  {
    id: "t1", badge: "ا", title: "حساب الشراكة",
    hint: "اكتب كل اسم في سطر، اسمين على الأقل.",
    fields: [{ key: "names", label: "الأسماء", type: "area" }],
    run(v) {
      const names = v.names.split(/[\n,،]+/).map((s) => s.replace(/\s/g, "")).filter(Boolean);
      if (names.length < 2) throw new Error("أدخل اسمين على الأقل، اسم في كل سطر");
      names.forEach((n) => requireName(n));

      const total = names.reduce((sum, n) => sum + nameValue(n), 0);
      const result = (total + 7) % 9 || 9;
      return resultBox("ok",
        names.map(escapeHtml).join(" + ") + `<br><b>${result}</b>: ${PARTNERSHIP_TEXT[result]}`);
    },
  },
  {
    id: "t2", badge: "ب", title: "الأبراج حسب الاسم",
    fields: [nameField("name", "اسمك"), nameField("mother", "اسم أمك")],
    run(v) {
      requireName(v.name);
      requireName(v.mother, "اسم الأم");
      const total = nameValue(v.name) + nameValue(v.mother);
      const sign = SIGNS[(total % 12 || 12) - 1];   // remainder 1 = الحمل ... 12 (or 0) = حوت
      return resultBox("ok", `البرج: <b>${sign}</b>`);
    },
  },
  {
    id: "t3", badge: "ج", title: "الأبراج حسب تاريخ الميلاد",
    fields: [dateField("date", "تاريخ الميلاد (ميلادي)")],
    run(v) {
      const g = readGregorianDate(v.date);
      return resultBox("ok", `البرج: <b>${zodiacSign(g.day, g.month)}</b>`);
    },
  },
  {
    id: "t4", badge: "د", title: "برج السنة الشمسية",
    fields: [dateField("date", "تاريخ الميلاد (ميلادي)")],
    run(v) {
      const g = readGregorianDate(v.date);
      return resultBox("ok", `برج السنة: <b>${yearAnimal(g.day, g.month, g.year)}</b>`);
    },
  },
  {
    id: "t6", badge: "ه", title: "تحويل بين التقاويم",
    hint: "يستخدم التقويم الهجري أم القرى مع التعديل في أسفل القائمة.",
    fields: [
      { key: "from", label: "من", type: "select", options: calendarOptions, value: "g" },
      { key: "to", label: "إلى", type: "select", options: calendarOptions, value: "h" },
      dateField("date", "التاريخ"),
    ],
    run(v) {
      const parsed = parseDate(v.date);
      if (!parsed) throw new Error("اكتب التاريخ مثل 8.12.1977");
      const time = toTime(parsed[0], parsed[1], parsed[2], v.from);
      if (time === null) throw new Error("تاريخ غير صحيح");

      return resultBox("ok",
        `${formatDate(parsed)} ${CALENDAR_NAME[v.from]}<br>`
        + `= <b>${formatDate(fromTime(time, v.to))}</b> ${CALENDAR_NAME[v.to]}<br>`
        + `<small>${weekdayOf(time)}</small>`);
    },
  },
  {
    id: "t7", badge: "و", title: "تحويل الاسم إلى رقم",
    fields: [nameField("name", "الاسم")],
    run(v) {
      requireName(v.name);
      return resultBox("ok", `قيمة الاسم: <b>${nameValue(v.name)}</b>`);
    },
  },
  {
    id: "t8", badge: "ز", title: "حساب الأيام",
    fields: [
      { key: "weekday", label: "يوم الأسبوع", type: "select", options: WEEKDAYS.map((w) => [w, w]) },
      nameField("name", "الاسم"),
      nameField("mother", "اسم الأم"),
    ],
    run(v) {
      requireName(v.name);
      requireName(v.mother, "اسم الأم");
      const [text, kind] = dayOmen(v.name, v.mother, v.weekday);
      return resultBox(kind, text);
    },
  },
  {
    id: "t9", badge: "ح", title: "أيام ملفتة للنظر",
    hint: "يحدد اليوم الهجري ويوم الأسبوع من التاريخ الميلادي. للأيام العادية أضف الاسمين لحساب اليوم.",
    fields: [
      dateField("date", "التاريخ (ميلادي)"),
      nameField("name", "الاسم (اختياري)"),
      nameField("mother", "اسم الأم (اختياري)"),
    ],
    run(v) {
      const g = readGregorianDate(v.date);
      const hijri = fromTime(g.time, "h");
      const weekday = weekdayOf(g.time);
      let html = `${formatDate([g.day, g.month, g.year])} ميلادي = <b>${formatDate(hijri)}</b> هجري<br>${weekday}<br>`;

      const rating = dayRating(hijri[0]);
      if (rating) return resultBox(rating[1], `${html}${rating[0]} (${hijri[0]})`);

      html += "يوم عادي، يمكنك التأكد بطريقة أيام الأسبوع.";
      const name = v.name.replace(/\s/g, "");
      const mother = v.mother.replace(/\s/g, "");
      if (!name || !mother) {
        return resultBox("mid", html + "<br><small>أضف الاسم واسم الأم لحساب اليوم.</small>");
      }
      requireName(name);
      requireName(mother, "اسم الأم");
      const [text, kind] = dayOmen(name, mother, weekday);
      return resultBox(kind, `${html}<br><b>${text}</b>`);
    },
  },
];


// ---------- 6. Screens ----------

const app = $("#app");

function fieldHtml(f) {
  let control;
  if (f.type === "area") {
    control = `<textarea id="${f.key}" rows="4"></textarea>`;
  } else if (f.type === "select") {
    const options = f.options
      .map(([value, text]) => `<option value="${value}"${value === f.value ? " selected" : ""}>${text}</option>`)
      .join("");
    control = `<select id="${f.key}">${options}</select>`;
  } else {
    const mode = f.type === "date" ? ' inputmode="decimal" maxlength="10"' : "";
    control = `<input id="${f.key}" autocomplete="off"${mode} placeholder="${f.placeholder || ""}">`;
  }
  return `<label>${f.label}${control}</label>`;
}

function showHome() {
  const menu = TOOLS
    .map((t) => `<a href="#${t.id}"><span class="badge">${t.badge}</span>${t.title}</a>`)
    .join("");

  app.innerHTML = `
    <h1>برنامج حساب الجفر</h1>
    <p class="sub">اختر الحساب الذي تريده</p>
    <nav class="menu">${menu}</nav>
    <div class="set">
      <label>فرق التقويم الهجري عن أم القرى (بالأيام)
        <select id="off">
          <option value="0">بدون تعديل</option>
          <option value="1">يوم واحد أقل</option>
          <option value="2">يومان أقل</option>
        </select>
      </label>
      <p class="hint">يطرح هذا العدد من الأيام ليوافق رؤية الهلال في بلدك.</p>
    </div>`;

  const select = $("#off");
  select.value = hijriOffset;
  select.onchange = () => {
    hijriOffset = Number(select.value);
    try { localStorage.setItem("hoff", hijriOffset); } catch (e) { /* storage not available */ }
  };
}

function showTool(tool) {
  app.innerHTML = `
    <a class="bk" href="#">→ القائمة</a>
    <h2>${tool.title}</h2>
    ${tool.hint ? `<p class="hint">${tool.hint}</p>` : ""}
    ${tool.fields.map(fieldHtml).join("")}
    <button id="go">احسب</button>
    <div id="out"></div>`;

  tool.fields.filter((f) => f.type === "date").forEach((f) => {
    $("#" + f.key).addEventListener("input", (e) => {
      if (e.inputType && e.inputType.startsWith("delete")) return;   // let the user erase dots
      e.target.value = formatDateInput(e.target.value);
    });
  });

  $("#go").onclick = () => {
    const values = {};
    tool.fields.forEach((f) => { values[f.key] = $("#" + f.key).value; });
    try {
      $("#out").innerHTML = tool.run(values);
    } catch (e) {
      $("#out").innerHTML = resultBox("bad", escapeHtml(e.message));
    }
  };
}

// The address (#t1, #t2 ...) decides which screen is shown, so the phone's back button works
function route() {
  const tool = TOOLS.find((t) => t.id === location.hash.slice(1));
  if (tool) showTool(tool); else showHome();
  scrollTo(0, 0);
}

addEventListener("hashchange", route);
route();
