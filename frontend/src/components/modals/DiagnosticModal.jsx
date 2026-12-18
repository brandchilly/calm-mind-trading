import { useState } from "react";
import { CheckCircle2, Loader2, CalendarClock } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { FORM_OPTIONS } from "@/data/content";
import { api, errorMessage } from "@/lib/api";
import { track } from "@/lib/analytics";
import { Field, inputCls, PhoneInput, NativeSelect, validateContact } from "./fields";

const EMPTY = { full_name: "", email: "", phone: "", experience: "", trading_style: [], capital: "", challenge: "", message: "", consent: false };

export const modalCls = "max-h-[92vh] w-[calc(100%-1.5rem)] max-w-xl overflow-y-auto rounded-3xl border border-white/10 bg-[#141414] p-6 text-white sm:p-9 [&>button]:text-white [&>button]:opacity-80";

const StylePills = ({ value, onChange }) => (
  <div className="flex flex-wrap gap-2" role="group" aria-label="Trading Style">
    {FORM_OPTIONS.style.map((s) => {
      const on = value.includes(s);
      return (
        <button
          key={s}
          type="button"
          aria-pressed={on}
          data-testid={`diagnostic-style-${s.replace(/[^a-z]/gi, "").toLowerCase()}`}
          onClick={() => onChange(on ? value.filter((x) => x !== s) : [...value, s])}
          className={`rounded-full border px-4 py-2 font-body text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FCD800] ${on ? "border-[#FCD800] bg-[#FCD800] text-[#0A0A0A]" : "border-white/15 text-[#d4d4d4] hover:border-white/40"}`}
        >
          {s}
        </button>
      );
    })}
  </div>
);

const Success = ({ calendlyUrl }) => (
  <div className="py-6 text-center" data-testid="diagnostic-success">
    <CheckCircle2 className="mx-auto h-14 w-14 text-[#FCD800]" strokeWidth={1.5} aria-hidden="true" />
    <DialogTitle className="mt-6 font-display text-2xl font-semibold leading-snug">Thank you! We'll reach out shortly to schedule your diagnostic call.</DialogTitle>
    <DialogDescription className="sr-only">Your request has been received.</DialogDescription>
    {calendlyUrl && (
      <a href={calendlyUrl} target="_blank" rel="noopener noreferrer" data-testid="diagnostic-calendly-btn" data-cta="calendly"
        className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#FCD800] px-7 py-4 font-body text-sm font-extrabold uppercase tracking-[0.08em] text-[#0A0A0A] transition-transform hover:-translate-y-0.5">
        <CalendarClock className="h-4 w-4" aria-hidden="true" /> Pick a time now
      </a>
    )}
  </div>
);

export const DiagnosticModal = ({ open, onOpenChange, source, calendlyUrl }) => {
  const [f, setF] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle");
  const [serverError, setServerError] = useState("");
  const set = (k) => (v) => setF((p) => ({ ...p, [k]: v }));

  const handleOpen = (o) => {
    onOpenChange(o);
    if (!o && status === "done") { setF(EMPTY); setStatus("idle"); }
  };

  const submit = async (ev) => {
    ev.preventDefault();
    const e = validateContact(f);
    if (!f.experience) e.experience = "Please select your experience.";
    if (!f.trading_style.length) e.trading_style = "Please select at least one trading style.";
    if (!f.capital) e.capital = "Please select your approximate capital.";
    if (!f.challenge) e.challenge = "Please select your biggest challenge.";
    if (!f.consent) e.consent = "Please confirm to continue.";
    setErrors(e);
    if (Object.keys(e).length) return;
    setStatus("loading");
    setServerError("");
    try {
      await api.post("/diagnostic-leads", { ...f, full_name: f.full_name.trim(), email: f.email.trim(), cta_source: source });
      track("diagnostic_lead_submitted", { cta: source });
      setStatus("done");
    } catch (err) {
      setServerError(errorMessage(err));
      setStatus("idle");
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpen}>
      <DialogContent className={modalCls} data-testid="diagnostic-modal">
        {status === "done" ? <Success calendlyUrl={calendlyUrl} /> : (
          <form onSubmit={submit} noValidate className="space-y-5">
            <div>
              <DialogTitle className="pr-8 font-display text-2xl font-semibold sm:text-3xl">Book Your Diagnostic Call</DialogTitle>
              <DialogDescription className="mt-2 font-body text-sm text-[#b5b5b5]">Fields marked * are required.</DialogDescription>
            </div>
            <Field label="Full Name" htmlFor="d-name" required error={errors.full_name}>
              <input id="d-name" autoComplete="name" className={inputCls} value={f.full_name} onChange={(e) => set("full_name")(e.target.value)} data-testid="diagnostic-input-name" />
            </Field>
            <Field label="Email" htmlFor="d-email" required error={errors.email}>
              <input id="d-email" type="email" autoComplete="email" className={inputCls} value={f.email} onChange={(e) => set("email")(e.target.value)} data-testid="diagnostic-input-email" />
            </Field>
            <Field label="Phone / WhatsApp Number" htmlFor="d-phone" required error={errors.phone}>
              <PhoneInput id="d-phone" value={f.phone} onChange={set("phone")} testId="diagnostic-input-phone" />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Years of Trading Experience" htmlFor="d-exp" required error={errors.experience}>
                <NativeSelect id="d-exp" value={f.experience} onChange={set("experience")} options={FORM_OPTIONS.experience} testId="diagnostic-select-experience" />
              </Field>
              <Field label="Approximate Trading Capital" htmlFor="d-cap" required error={errors.capital}>
                <NativeSelect id="d-cap" value={f.capital} onChange={set("capital")} options={FORM_OPTIONS.capital} testId="diagnostic-select-capital" />
              </Field>
            </div>
            <Field label="Trading Style" required error={errors.trading_style}>
              <StylePills value={f.trading_style} onChange={set("trading_style")} />
            </Field>
            <Field label="Biggest Trading Challenge" htmlFor="d-ch" required error={errors.challenge}>
              <NativeSelect id="d-ch" value={f.challenge} onChange={set("challenge")} options={FORM_OPTIONS.challenge} testId="diagnostic-select-challenge" />
            </Field>
            <Field label="Message (optional)" htmlFor="d-msg">
              <textarea id="d-msg" rows={3} className={inputCls} value={f.message} onChange={(e) => set("message")(e.target.value)} data-testid="diagnostic-input-message" />
            </Field>
            <div>
              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-4">
                <input type="checkbox" checked={f.consent} onChange={(e) => set("consent")(e.target.checked)} data-testid="diagnostic-checkbox-consent" className="mt-1 h-5 w-5 shrink-0 accent-[#FCD800]" />
                <span className="font-body text-sm leading-relaxed text-[#e5e5e5]">{FORM_OPTIONS.consent}</span>
              </label>
              {errors.consent && <p className="mt-2 font-body text-sm text-[#F0B49A]" role="alert">{errors.consent}</p>}
            </div>
            {serverError && <p className="rounded-xl border border-[#A87F66]/50 bg-[#A87F66]/10 p-3 font-body text-sm text-[#F0B49A]" role="alert" data-testid="diagnostic-server-error">{serverError}</p>}
            <button type="submit" disabled={status === "loading"} data-testid="diagnostic-submit-btn"
              className="btn-shine relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-[#FCD800] px-7 py-4 font-body text-sm font-extrabold uppercase tracking-[0.08em] text-[#0A0A0A] transition-[transform,background-color] hover:-translate-y-0.5 hover:bg-[#FFE433] disabled:opacity-70">
              {status === "loading" && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              Book Your Diagnostic Call
            </button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};
