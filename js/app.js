// Налаштування сторінки
const SPREADSHEET_ID = "1vMUQLpRbrGQRyAq9GdUsIX3iPBcTIPg8njcfauLNJRY";

// Якщо треба читати конкретний лист, впиши його назву, наприклад: "Оцінки".
// Якщо залишити порожнім, буде брати перший лист таблиці.
const SHEET_NAME = "";

const MAX_GRADE = 12;
const STUDENT_AVATAR = "images/avatar.png";

const STUDENT = {
  uk: {
    name: "Дмитро Павлов",
    initials: "ДП",
    meta: "45 років · 8 клас · New Generation"
  },
  en: {
    name: "Dmytro Pavlov",
    initials: "DP",
    meta: "45 years old · 8th grade · New Generation"
  }
};

const I18N = {
  uk: {
    htmlLang: "uk",
    pageTitle: "Профіль учня",
    brand: "Журнал оцінок",
    profileBadge: "Профіль учня",
    averageTitle: "Середня оцінка",
    averageMax: "з 12",
    averageText: percent => `${percent}% від максимальної оцінки`,
    tableTitle: "Предмети та річні оцінки",
    tableSubtitle: "Кожен прогресбар показує оцінку за 12-бальною шкалою.",
    subjectHeader: "Предмет",
    gradeHeader: "Оцінка",
    refresh: "Оновити дані",
    themeToDark: "Темна тема",
    themeToLight: "Світла тема",
    langButton: "EN",
    loading: "Завантажую дані...",
    demo: "Показані демо-дані. Перевір доступ до Google Таблиці або назви колонок.",
    errorPrefix: "Помилка:",
    noRows: "У таблиці не знайдено предметів та оцінок. Перевір, щоб були колонки: Предмет UA, Предмет EN, Оцінка.",
    googleError: "Google Таблиця недоступна. Перевір доступ або ID таблиці.",
    hint: "Google Таблиця має містити 3 колонки:"
  },
  en: {
    htmlLang: "en",
    pageTitle: "Student profile",
    brand: "Grade book",
    profileBadge: "Student profile",
    averageTitle: "Average grade",
    averageMax: "out of 12",
    averageText: percent => `${percent}% of the maximum grade`,
    tableTitle: "Subjects and annual grades",
    tableSubtitle: "Each progress bar shows the grade on a 12-point scale.",
    subjectHeader: "Subject",
    gradeHeader: "Grade",
    refresh: "Refresh data",
    themeToDark: "Dark theme",
    themeToLight: "Light theme",
    langButton: "UA",
    loading: "Loading data...",
    demo: "Demo data is shown. Check Google Sheet access or column names.",
    errorPrefix: "Error:",
    noRows: "No subjects and grades were found. Check that the columns are: Предмет UA, Предмет EN, Оцінка.",
    googleError: "Google Sheet is unavailable. Check access or the spreadsheet ID.",
    hint: "The Google Sheet must contain 3 columns:"
  }
};

const DEMO_DATA = [
  { "Предмет UA": "Українська мова", "Предмет EN": "Ukrainian Language", "Оцінка": "10" },
  { "Предмет UA": "Математика", "Предмет EN": "Mathematics", "Оцінка": "9" },
  { "Предмет UA": "Історія України", "Предмет EN": "History of Ukraine", "Оцінка": "10" },
  { "Предмет UA": "Англійська мова", "Предмет EN": "English Language", "Оцінка": "12" },
  { "Предмет UA": "Біологія", "Предмет EN": "Biology", "Оцінка": "7" },
  { "Предмет UA": "Програмування", "Предмет EN": "Programming", "Оцінка": "8" }
];

function gradesApp() {
  return {
    lang: localStorage.getItem("grades_lang") || "uk",
    theme: localStorage.getItem("grades_theme") || "light",
    rawRows: DEMO_DATA,
    isDemo: true,
    state: "loading",
    errorMessage: "",
    avatarError: false,
    maxGrade: MAX_GRADE,
    studentAvatar: STUDENT_AVATAR,

    get tr() {
      return I18N[this.lang] || I18N.uk;
    },

    get student() {
      return STUDENT[this.lang] || STUDENT.uk;
    },

    get themeButtonText() {
      return this.theme === "dark" ? this.tr.themeToLight : this.tr.themeToDark;
    },

    get normalizedRows() {
      return this.normalizeRows(this.rawRows);
    },

    get average() {
      if (!this.normalizedRows.length) return 0;
      return this.normalizedRows.reduce((sum, row) => sum + row.grade, 0) / this.normalizedRows.length;
    },

    get averagePercent() {
      return Math.round((this.average / this.maxGrade) * 100);
    },

    get averageAngle() {
      return Math.round((this.average / this.maxGrade) * 360);
    },

    get averageTextValue() {
      return this.average.toFixed(1);
    },

    get localizedRows() {
      return this.normalizedRows.map(row => {
        const subject = this.lang === "en"
          ? row.subjectEn || row.subjectUa
          : row.subjectUa || row.subjectEn;

        return {
          subject,
          grade: row.grade,
          percent: Math.round((row.grade / this.maxGrade) * 100)
        };
      });
    },

    get stateVisible() {
      return this.state !== "hidden";
    },

    get stateMessage() {
      if (this.state === "loading") return this.tr.loading;
      if (this.state === "demo") return this.tr.demo;
      if (this.state === "error") return `${this.tr.errorPrefix} ${this.errorMessage} ${this.tr.demo}`;
      return "";
    },

    init() {
      this.setTheme(this.theme);
      this.setLanguage(this.lang);
      this.loadData();
    },

    setTheme(theme) {
      this.theme = theme === "dark" ? "dark" : "light";
      localStorage.setItem("grades_theme", this.theme);
    },

    toggleTheme() {
      this.setTheme(this.theme === "dark" ? "light" : "dark");
    },

    setLanguage(lang) {
      this.lang = lang === "en" ? "en" : "uk";
      localStorage.setItem("grades_lang", this.lang);
      document.documentElement.lang = this.tr.htmlLang;
      document.title = this.tr.pageTitle;
    },

    toggleLanguage() {
      this.setLanguage(this.lang === "uk" ? "en" : "uk");
    },

    normalizeKey(row, keys) {
      for (const key of keys) {
        if (row[key] !== undefined && row[key] !== null) return row[key];
      }
      return "";
    },

    parseGrade(value) {
      const grade = Number(String(value).replace(",", ".").trim());
      if (Number.isNaN(grade)) return 0;
      return Math.max(0, Math.min(this.maxGrade, grade));
    },

    normalizeRows(rows) {
      return rows
        .map(row => {
          const subjectUa = this.normalizeKey(row, ["Предмет UA", "Предмет", "Subject UA", "Назва предмета UA"]);
          const subjectEn = this.normalizeKey(row, ["Предмет EN", "Subject EN", "Subject", "Назва предмета EN"]);
          const grade = this.parseGrade(this.normalizeKey(row, ["Оцінка", "Оцінка за рік", "Grade", "Annual grade", "Річна оцінка"]));

          return { subjectUa, subjectEn, grade };
        })
        .filter(row => (row.subjectUa || row.subjectEn) && row.grade > 0);
    },

    getProgressColor(grade) {
      if (grade >= 10) return "var(--good)";
      if (grade >= 7) return "var(--primary)";
      if (grade >= 4) return "var(--warn)";
      return "var(--bad)";
    },

    parseGoogleVisualizationResponse(text) {
      const jsonStart = text.indexOf("{");
      const jsonEnd = text.lastIndexOf("}") + 1;

      if (jsonStart === -1 || jsonEnd === 0) {
        throw new Error(this.tr.googleError);
      }

      const jsonText = text.substring(jsonStart, jsonEnd);
      const json = JSON.parse(jsonText);
      const headers = json.table.cols.map(col => col.label || col.id);

      return json.table.rows.map(row => {
        const obj = {};

        headers.forEach((header, index) => {
          obj[header] = row.c[index]?.v ?? "";
        });

        return obj;
      });
    },

    async loadFromGoogleSheet() {
      const sheetParam = SHEET_NAME ? `&sheet=${encodeURIComponent(SHEET_NAME)}` : "";
      const url = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/gviz/tq?tqx=out:json${sheetParam}`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(this.tr.googleError);
      }

      const text = await response.text();
      return this.parseGoogleVisualizationResponse(text);
    },

    async loadData() {
      this.state = "loading";
      this.errorMessage = "";

      try {
        const rows = await this.loadFromGoogleSheet();
        const normalized = this.normalizeRows(rows);

        if (!normalized.length) {
          throw new Error(this.tr.noRows);
        }

        this.rawRows = rows;
        this.isDemo = false;
        this.state = "hidden";
      } catch (error) {
        console.error(error);
        this.rawRows = DEMO_DATA;
        this.isDemo = true;
        this.errorMessage = error.message || this.tr.googleError;
        this.state = "error";
      }
    }
  };
}
