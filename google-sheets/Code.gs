// Saves webinar registrations from the landing page to this Google Sheet and serves them to the /admin dashboard.
// Setup: paste into Extensions → Apps Script of the Sheet.
// Project Settings → Script properties: add ADMIN_USERNAME and ADMIN_PASSWORD (12+ characters). Never write them in this file, the repo is public.
// Deploy → New deployment → Web app → Execute as: Me, Who has access: Anyone.
const TAB = "Registrations";
const HEADERS = ["Date", "Name", "Email", "Phone", "Experience (yrs)", "Source", "Experience Level", "Market", "Class Timing", "Trading Capital"];
const ANSWERS = ["experience_level", "market", "class_timing", "trading_capital"]; // the last columns of HEADERS, in order
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^[6-9]\d{9}$/;
const SESSION_SECONDS = 21600; // 6 hours, the longest CacheService allows
const MAX_FAILED_LOGINS = 20;

function doPost(e) {
  const p = (e && e.parameter) || {};
  if (p.action === "login") return reply(login(p));
  if (p.action === "list") return reply(list(p));
  if (p.action === "logout") return reply(logout(p));
  return reply(register(p));
}

function register(p) {
  const v = validate(p);
  if (v.error) return { ok: false, error: v.error };
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const book = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = book.getSheetByName(TAB) || book.insertSheet(TAB, 0);
    const first = HEADERS.length - ANSWERS.length + 1;
    if (sheet.getLastRow() === 0) sheet.appendRow(HEADERS);
    // A Sheet made before the questions existed: title the new columns, unless something is already written there.
    else if (sheet.getRange(1, 1).getValue() === HEADERS[0] && sheet.getRange(1, first).getValue() === "") sheet.getRange(1, first, 1, ANSWERS.length).setValues([HEADERS.slice(first - 1)]);
    sheet.appendRow([new Date()].concat(v.row));
  } finally {
    lock.releaseLock();
  }
  return { ok: true };
}

function login(p) {
  const props = PropertiesService.getScriptProperties();
  const user = props.getProperty("ADMIN_USERNAME");
  const pass = props.getProperty("ADMIN_PASSWORD");
  if (!user || !pass || pass.length < 12) return { ok: false, error: "Admin login is not set up yet. Add ADMIN_USERNAME and ADMIN_PASSWORD (12+ characters) in Script properties." };
  const cache = CacheService.getScriptCache();
  // shortcut: one shared counter because Apps Script hides the caller's IP, so an attacker can lock the login for 10 minutes; the Sheet itself stays open
  const failed = Number(cache.get("failed_logins") || 0);
  if (failed >= MAX_FAILED_LOGINS) return { ok: false, error: "Too many failed attempts. Try again in 10 minutes." };
  if (p.username !== user || p.password !== pass) {
    cache.put("failed_logins", String(failed + 1), 600);
    return { ok: false, error: "Invalid ID or password" };
  }
  const token = Utilities.getUuid() + Utilities.getUuid();
  cache.put("session_" + token, "1", SESSION_SECONDS);
  return { ok: true, token: token };
}

function hasSession(p) {
  return /^[\w-]{72}$/.test(p.token || "") && CacheService.getScriptCache().get("session_" + p.token) === "1";
}

function logout(p) {
  if (hasSession(p)) CacheService.getScriptCache().remove("session_" + p.token);
  return { ok: true };
}

function list(p) {
  if (!hasSession(p)) return { ok: false, expired: true, error: "Session expired" };
  const book = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = book.getSheetByName(TAB);
  const values = sheet && sheet.getLastRow() > 0 ? sheet.getDataRange().getValues() : [];
  const rows = values
    .filter((r) => r[0] !== "" && r[0] !== HEADERS[0])
    .map((r, i) => ({ id: i, created_at: r[0], full_name: r[1], email: r[2], phone: r[3], experience_years: r[4], cta_source: r[5], experience_level: r[6], market: r[7], class_timing: r[8], trading_capital: r[9] }))
    .reverse();
  return { ok: true, rows: rows, sheet_url: book.getUrl() };
}

// Same rules the old backend enforced; the browser checks are not trusted.
function validate(p) {
  const name = String(p.full_name || "").trim();
  const email = String(p.email || "").trim();
  let phone = String(p.phone || "").replace(/\D/g, "");
  if (phone.length === 12 && phone.startsWith("91")) phone = phone.slice(2);
  const exp = Number(p.experience_years);
  const source = String(p.cta_source || "").slice(0, 40);
  if (name.length < 2 || name.length > 120) return { error: "Please enter your full name." };
  if (email.length > 254 || !EMAIL_RE.test(email)) return { error: "Please enter a valid email address." };
  if (!PHONE_RE.test(phone)) return { error: "Please enter a valid 10-digit Indian mobile number." };
  if (String(p.experience_years || "").trim() === "" || !isFinite(exp) || exp > 60) return { error: "Please enter your years of trading experience." };
  if (exp < 2) return { error: "This masterclass is for traders with at least 2 years of trading experience." };
  // Answers may be missing: a visitor can still have the older page open.
  const answers = ANSWERS.map((k) => asText(String(p[k] || "").trim().slice(0, 60)));
  return { row: [asText(name), asText(email), "'+91" + phone, exp, asText(source)].concat(answers) };
}

// A leading = + - @ would make the Sheet run the value as a formula.
function asText(s) {
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function reply(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
}

// Run from the Apps Script editor to check the rules; writes nothing to the Sheet.
function selfTest() {
  const ok = { full_name: "Asha Rao", email: "asha@example.com", phone: "9876543210", experience_years: "3", cta_source: "webinar" };
  const check = (cond, msg) => { if (!cond) throw new Error("selfTest failed: " + msg); };
  check(validate(ok).row[2] === "'+919876543210", "phone stored as text with +91");
  check(validate(Object.assign({}, ok, { phone: "+91 98765 43210" })).row, "accepts +91 prefix");
  check(validate(Object.assign({}, ok, { phone: "12345" })).error, "rejects short phone");
  check(validate(Object.assign({}, ok, { email: "nope" })).error, "rejects bad email");
  check(validate(Object.assign({}, ok, { experience_years: "1" })).error, "rejects < 2 years");
  check(validate(Object.assign({}, ok, { experience_years: "" })).error, "rejects missing experience");
  check(validate(Object.assign({}, ok, { full_name: "=HYPERLINK(\"x\")" })).row[0].charAt(0) === "'", "neutralises formulas");
  check(validate(Object.assign({}, ok, { market: "Equity", trading_capital: "=1+1" })).row.slice(5).join("|") === "|Equity||'=1+1", "stores answers in column order, missing ones blank");
  return "selfTest ok";
}
