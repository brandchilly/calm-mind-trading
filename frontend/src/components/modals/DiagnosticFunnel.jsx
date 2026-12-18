import { useEffect, useState } from "react";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, Loader2, CalendarClock, ArrowLeft, ArrowRight, Check } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { FORM_OPTIONS } from "@/data/content";
import { api, errorMessage } from "@/lib/api";
import { track } from "@/lib/analytics";
import { Field, inputCls, PhoneInput, validateContact, modalCls } from "./fields";
import { SlotPicker, timeLabel } from "./SlotPicker";

const STEPS = [
  { key: "slot", title: "Pick a date and time for your call" },
  { key: "experience", title: "Years of Trading Experience", options: FORM_OPTIONS.experience },
  { key: "capital", title: "Approximate Trading Capital", options: FORM_OPTIONS.capital },
  { key: "trading_style", title: "Trading Style", hint: "Select all that apply", options: FORM_OPTIONS.style, multi: true },
  { key: "challenge", title: "Biggest Trading Challenge", options: FORM_OPTIONS.challenge },
  { key: "contact", title: "Your details" },
];

const EMPTY = { date: null, time: "", experience: "", capital: "", trading_style: [], challenge: "", full_name: "", email: "", phone: "", consent: false };

const OptionList = ({ step, value, onPick }) => (
  <div className="grid gap-2.5 sm:grid-cols-2">
    {step.options.map((o, i) => {
      const on = step.multi ? value.includes(o) : value === o;
      return (
        <motion.button
          key={o}
          type="button"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 + i * 0.05 }}
          whileTap={{ scale: 0.97 }}
          aria-pressed={on}
          data-testid={`funnel-option-${step.key}-${i}`}
          onClick={() => onPick(o)}
          className={`flex items-center justify-between gap-3 rounded-2xl border px-5 py-4 text-left font-body text-base font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FCD800] ${on ? "border-[#FCD800] bg-[#FCD800] text-[#0A0A0A]" : "border-white/15 bg-white/[0.02] text-white hover:border-[#FCD800]/60 hover:bg-white/[0.05]"}`}
        >
          {o}
          <span className={`grid h-6 w-6 shrink-0 place-items-center border ${step.multi ? "rounded-md" : "rounded-full"} ${on ? "border-[#0A0A0A] bg-[#0A0A0A]" : "border-white/30"}`}>
            {on && <Check className="h-3.5 w-3.5 text-[#FCD800]" strokeWidth={3} aria-hidden="true" />}
          </span>
        </motion.button>
      );
    })}
  </div>
);

const Success = ({ f, calendlyUrl }) => (
  <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="py-6 text-center" data-testid="diagnostic-success">
    <motion.div initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 260, damping: 14, delay: 0.1 }}>
      <CheckCircle2 className="mx-auto h-16 w-16 text-[#FCD800]" strokeWidth={1.5} aria-hidden="true" />
    </motion.div>
    <DialogTitle className="mt-6 font-display text-2xl font-semibold leading-snug">Thank you! We'll reach out shortly to schedule your diagnostic call.</DialogTitle>
    <DialogDescription className="mt-4 font-body text-sm text-[#b5b5b5]" data-testid="diagnostic-success-slot">
      Requested slot: {format(f.date, "EEE, d MMM yyyy")} · {timeLabel(f.time)} IST
    </DialogDescription>
    {calendlyUrl && (
      <a href={calendlyUrl} target="_blank" rel="noopener noreferrer" data-testid="diagnostic-calendly-btn" data-cta="calendly"
        className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#FCD800] px-7 py-4 font-body text-sm font-extrabold uppercase tracking-[0.08em] text-[#0A0A0A] transition-transform hover:-translate-y-0.5">
        <CalendarClock className="h-4 w-4" aria-hidden="true" /> Pick a time now
      </a>
    )}
  </motion.div>
);

const ContactStep = ({ f, set, errors }) => (
  <div className="space-y-5">
    <Field label="Full Name" htmlFor="d-name" required error={errors.full_name}>
      <input id="d-name" autoComplete="name" className={inputCls} value={f.full_name} onChange={(e) => set("full_name")(e.target.value)} data-testid="diagnostic-input-name" />
    </Field>
    <Field label="Phone / WhatsApp Number" htmlFor="d-phone" required error={errors.phone}>
      <PhoneInput id="d-phone" value={f.phone} onChange={set("phone")} testId="diagnostic-input-phone" />
    </Field>
    <Field label="Email" htmlFor="d-email" required error={errors.email}>
      <input id="d-email" type="email" autoComplete="email" className={inputCls} value={f.email} onChange={(e) => set("email")(e.target.value)} data-testid="diagnostic-input-email" />
    </Field>
    <div>
      <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-4">
        <input type="checkbox" checked={f.consent} onChange={(e) => set("consent")(e.target.checked)} data-testid="diagnostic-checkbox-consent" className="mt-1 h-5 w-5 shrink-0 accent-[#FCD800]" />
        <span className="font-body text-sm leading-relaxed text-[#e5e5e5]">{FORM_OPTIONS.consent}</span>
      </label>
      {errors.consent && <p className="mt-2 font-body text-sm text-[#F0B49A]" role="alert">{errors.consent}</p>}
    </div>
  </div>
);

export const DiagnosticFunnel = ({ open, onOpenChange, source, calendlyUrl }) => {
  const [f, setF] = useState(EMPTY);
  const [stepIdx, setStepIdx] = useState(0);
  const [dir, setDir] = useState(1);
  const [slots, setSlots] = useState(null);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle");
  const [serverError, setServerError] = useState("");
  const set = (k) => (v) => setF((p) => ({ ...p, [k]: v }));
  const step = STEPS[stepIdx];

  const loadSlots = () => api.get("/booking-slots").then((r) => setSlots(r.data)).catch(() => setSlots({ times: [], booked: [], days_ahead: 0 }));

  useEffect(() => { if (open) loadSlots(); }, [open]);

  const go = (to) => { setDir(to > stepIdx ? 1 : -1); setStepIdx(to); setServerError(""); };

  const canNext = {
    slot: f.date && f.time,
    experience: f.experience,
    capital: f.capital,
    trading_style: f.trading_style.length > 0,
    challenge: f.challenge,
    contact: true,
  }[step.key];

  const pick = (o) => {
    if (step.multi) {
      set(step.key)(f.trading_style.includes(o) ? f.trading_style.filter((x) => x !== o) : [...f.trading_style, o]);
      return;
    }
    set(step.key)(o);
    setTimeout(() => go(stepIdx + 1), 280);
  };

  const handleOpen = (o) => {
    onOpenChange(o);
    if (!o && status === "done") { setF(EMPTY); setStatus("idle"); setStepIdx(0); }
  };

  const submit = async () => {
    const e = validateContact(f);
    if (!f.consent) e.consent = "Please confirm to continue.";
    setErrors(e);
    if (Object.keys(e).length) return;
    setStatus("loading");
    setServerError("");
    try {
      const { date, ...rest } = f;
      await api.post("/diagnostic-leads", {
        ...rest, full_name: f.full_name.trim(), email: f.email.trim(),
        preferred_date: format(date, "yyyy-MM-dd"), preferred_time: f.time, cta_source: source,
      });
      track("diagnostic_lead_submitted", { cta: source });
      setStatus("done");
    } catch (err) {
      setServerError(errorMessage(err));
      setStatus("idle");
      if (err?.response?.status === 409) { set("time")(""); loadSlots(); }
    }
  };

  const onPrimary = () => (step.key === "contact" ? submit() : go(stepIdx + 1));

  return (
    <Dialog open={open} onOpenChange={handleOpen}>
      <DialogContent className={`${modalCls} max-w-2xl`} data-testid="diagnostic-modal">
        {status === "done" ? <Success f={f} calendlyUrl={calendlyUrl} /> : (
          <div className="flex min-h-[520px] flex-col sm:min-h-[580px]">
            <div className="pr-8">
              <p className="font-body text-xs font-bold uppercase tracking-[0.18em] text-[#FCD800]" data-testid="funnel-step-indicator">Step {stepIdx + 1} of {STEPS.length}</p>
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <motion.div className="h-full rounded-full bg-[#FCD800]" animate={{ width: `${((stepIdx + 1) / STEPS.length) * 100}%` }} transition={{ type: "spring", stiffness: 120, damping: 20 }} />
              </div>
            </div>
            <div className="relative mt-7 flex-1 overflow-hidden">
              <AnimatePresence mode="wait" custom={dir}>
                <motion.div
                  key={step.key}
                  custom={dir}
                  initial={{ opacity: 0, x: dir * 50 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: dir * -50 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  data-testid={`funnel-step-${step.key}`}
                >
                  <DialogTitle className="font-display text-2xl font-semibold leading-tight sm:text-3xl">{step.title}</DialogTitle>
                  <DialogDescription className="mt-2 font-body text-sm text-[#b5b5b5]">
                    {step.hint || (step.key === "contact" ? "All fields are required." : step.key === "slot" ? "Choose a day, then a time that suits you." : "Choose one option.")}
                  </DialogDescription>
                  <div className="mt-6">
                    {step.key === "slot" && (slots ? (
                      <SlotPicker slots={slots} date={f.date} time={f.time} onDate={set("date")} onTime={set("time")} />
                    ) : <div className="grid place-items-center py-16"><Loader2 className="h-6 w-6 animate-spin text-[#FCD800]" /></div>)}
                    {step.options && <OptionList step={step} value={f[step.key]} onPick={pick} />}
                    {step.key === "contact" && <ContactStep f={f} set={set} errors={errors} />}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
            {serverError && (
              <div className="mt-5 rounded-xl border border-[#A87F66]/50 bg-[#A87F66]/10 p-3 font-body text-sm text-[#F0B49A]" role="alert" data-testid="diagnostic-server-error">
                {serverError}
                {/slot|time/i.test(serverError) && (
                  <button type="button" onClick={() => go(0)} className="ml-2 font-bold text-[#FCD800] underline" data-testid="funnel-change-slot-btn">Choose another time</button>
                )}
              </div>
            )}
            <div className="mt-7 flex items-center justify-between gap-3 border-t border-white/10 pt-5">
              <button type="button" onClick={() => go(stepIdx - 1)} disabled={stepIdx === 0} data-testid="funnel-back-btn"
                className="inline-flex items-center gap-2 rounded-full px-4 py-3 font-body text-sm font-bold text-[#d4d4d4] transition-colors hover:text-white disabled:invisible">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back
              </button>
              <button type="button" onClick={onPrimary} disabled={!canNext || status === "loading"} data-testid={step.key === "contact" ? "diagnostic-submit-btn" : "funnel-next-btn"}
                className="btn-shine relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-[#FCD800] px-7 py-3.5 font-body text-sm font-extrabold uppercase tracking-[0.08em] text-[#0A0A0A] transition-[transform,background-color,opacity] hover:-translate-y-0.5 hover:bg-[#FFE433] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0">
                {status === "loading" && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                {step.key === "contact" ? <><span className="sm:hidden">Submit</span><span className="hidden sm:inline">Book Your Diagnostic Call</span></> : "Next"}
                {step.key !== "contact" && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
              </button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
