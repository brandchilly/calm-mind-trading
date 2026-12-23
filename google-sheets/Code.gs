// Receives webinar registrations from the landing page and appends them to this Google Sheet.
// Setup: paste into Extensions → Apps Script of the Sheet, then
// Deploy → New deployment → Web app → Execute as: Me, Who has access: Anyone.
const HEADERS = ["Date", "Name", "Email", "Phone", "Experience (yrs)", "Source"];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^[6-9]\d{9}$/;

function doPost(e) {
  const v = validate((e && e.parameter) || {});
  if (v.error) return reply({ ok: false, error: v.error });
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (sheet.getLastRow() === 0) sheet.appendRow(HEADERS);
    sheet.appendRow([new Date()].concat(v.row));
  } finally {
    lock.releaseLock();
  }
  return reply({ ok: true });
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
  return { row: [asText(name), asText(email), "'+91" + phone, exp, asText(source)] };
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
  return "selfTest ok";
}
