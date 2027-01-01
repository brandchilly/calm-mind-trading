import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Ban, Check, Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { INQUIRY, WEBINAR } from "@/data/content";
import { errorMessage } from "@/lib/api";
import { postSheet } from "@/lib/sheet";
import { track } from "@/lib/analytics";
import { Field, inputCls, PhoneInput, validateContact, modalCls } from "./fields";

const isIneligible = (v) => v !== "" && Number(v) < 2;

const EMPTY = { experience: "", full_name: "", email: "", phone: "" };
const STEPS = INQUIRY.length + 1;
const eyebrowCls = "pr-10 font-body text-xs font-extrabold tracking-[0.2em] text-[#FCD800]";

// On small phones the card scrolls; every step starts at its top.
const scrollCardToTop = (el) => el?.parentElement.scrollTo(0, 0);

const Question = ({ q, n, value, onPick }) => (
  <div data-testid={`webinar-question-${q.key}`}>
    <p className={eyebrowCls} data-testid="webinar-step">INQUIRY · {n}/{STEPS}</p>
    <DialogTitle className="mt-2 pr-8 font-poster text-3xl uppercase leading-tight tracking-wide sm:text-4xl sm:leading-tight">{q.title}</DialogTitle>
    <DialogDescription className="mt-2 font-body text-sm text-[#b5b5b5]">{q.sub}</DialogDescription>
    <div role="radiogroup" aria-label={q.title} className="mt-6 space-y-3">
      {q.options.map((o, i) => {
        const on = value === o;
        return (
          // Not a <button>: the Meta Pixel reports the text of clicked buttons, which would send people's trading capital to Meta.
          <div key={o} role="radio" aria-checked={on} tabIndex={0} data-testid={`webinar-option-${i}`}
            onClick={() => onPick(o)}
            onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onPick(o); } }}
            className={`flex cursor-pointer select-none items-center justify-between gap-3 rounded-2xl border px-5 py-4 font-body text-base font-semibold transition-colors ${on ? "border-[#FCD800] bg-[#FCD800] text-[#0A0A0A]" : "border-white/15 bg-white/[0.02] text-white hover:border-[#FCD800]/60 hover:bg-white/[0.05]"}`}>
            {o}
            <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border ${on ? "border-[#0A0A0A] bg-[#0A0A0A]" : "border-white/30"}`} aria-hidden="true">
              {on && <Check className="h-3.5 w-3.5 text-[#FCD800]" strokeWidth={3} />}
            </span>
          </div>
        );
      })}
    </div>
  </div>
);

export const WebinarModal = ({ open, onOpenChange }) => {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const question = INQUIRY[step];
  const [f, setF] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle");
  const [serverError, setServerError] = useState("");
  const set = (k) => (v) => setF((p) => ({ ...p, [k]: v }));

  const pick = (o) => {
    setAnswers((a) => ({ ...a, [question.key]: o }));
    setTimeout(() => setStep(step + 1), 250); // long enough to see the choice light up
  };

  const submit = async (ev) => {
    ev.preventDefault();
    const e = validateContact(f);
    if (f.experience === "" || Number.isNaN(Number(f.experience)) || Number(f.experience) > 60) e.experience = "Please enter your years of trading experience.";
    setErrors(e);
    if (isIneligible(f.experience)) return;
    if (Object.keys(e).length) return;
    setStatus("loading");
    setServerError("");
    try {
      const data = await postSheet({ ...answers, full_name: f.full_name.trim(), email: f.email.trim(), phone: f.phone, experience_years: f.experience, cta_source: "webinar" });
      if (!data.ok) { setServerError(data.error || errorMessage()); setStatus("idle"); return; }
      track("webinar_registered", { cta: "webinar" });
      window.fbq?.("track", "Lead"); // Meta standard event, selectable as an ad goal
      navigate("/thank-you");
    } catch (err) {
      setServerError(errorMessage(err));
      setStatus("idle");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={modalCls} data-testid="webinar-modal">
        <div className="absolute inset-x-0 top-0 h-1.5 bg-white/10" aria-hidden="true">
          <div className="h-full bg-[#FCD800] transition-[width] duration-500" style={{ width: `${(step / STEPS) * 100}%` }} data-testid="webinar-progress" />
        </div>
        <div key={step} ref={scrollCardToTop} className="animate-in fade-in slide-in-from-right-4 duration-300">
          {question ? (
            <Question q={question} n={step + 1} value={answers[question.key]} onPick={pick} />
          ) : (
            <form onSubmit={submit} noValidate className="space-y-5">
              <div>
                <p className={eyebrowCls} data-testid="webinar-step">{WEBINAR.eyebrow} · {STEPS}/{STEPS}</p>
                <DialogTitle className="mt-2 pr-8 font-poster text-4xl uppercase tracking-wide">Mind Over Market Masterclass</DialogTitle>
                <DialogDescription className="mt-2 font-body text-sm text-[#b5b5b5]">Fields marked * are required.</DialogDescription>
              </div>
              <Field label="Full Name" htmlFor="w-name" required error={errors.full_name}>
                <input id="w-name" autoComplete="name" className={inputCls} value={f.full_name} onChange={(e) => set("full_name")(e.target.value)} data-testid="webinar-input-name" />
              </Field>
              <Field label="Email" htmlFor="w-email" required error={errors.email}>
                <input id="w-email" type="email" autoComplete="email" className={inputCls} value={f.email} onChange={(e) => set("email")(e.target.value)} data-testid="webinar-input-email" />
              </Field>
              <Field label="Phone / WhatsApp Number" htmlFor="w-phone" required error={errors.phone}>
                <PhoneInput id="w-phone" value={f.phone} onChange={set("phone")} testId="webinar-input-phone" />
              </Field>
              <Field label="Years of Trading Experience" htmlFor="w-exp" required error={errors.experience}>
                <input id="w-exp" type="number" inputMode="decimal" min="0" max="60" step="0.5" placeholder="e.g. 3" className={inputCls} value={f.experience}
                  onChange={(e) => set("experience")(e.target.value.replace(/[^\d.]/g, ""))} data-testid="webinar-input-experience" />
              </Field>
              {isIneligible(f.experience) && (
                <div role="alert" data-testid="webinar-not-eligible" className="flex items-start gap-3 rounded-xl border border-[#A87F66]/60 bg-[#A87F66]/15 p-4 font-body text-sm leading-relaxed text-[#F5D3C2]">
                  <Ban className="mt-0.5 h-5 w-5 shrink-0 text-[#E0A98F]" aria-hidden="true" />
                  <span>Sorry, you are not eligible for this masterclass. It is designed for traders with at least 2 years of trading experience.</span>
                </div>
              )}
              {serverError && <p className="rounded-xl border border-[#A87F66]/50 bg-[#A87F66]/10 p-3 font-body text-sm text-[#F0B49A]" role="alert" data-testid="webinar-server-error">{serverError}</p>}
              <button type="submit" disabled={status === "loading" || isIneligible(f.experience)} data-testid="webinar-submit-btn"
                className="btn-shine relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-[#FCD800] px-7 py-4 font-body text-sm font-extrabold uppercase tracking-[0.08em] text-[#0A0A0A] transition-[transform,background-color] hover:-translate-y-0.5 hover:bg-[#FFE433] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0">
                {status === "loading" && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                Register for Free
              </button>
            </form>
          )}
          {step > 0 && (
            <button type="button" onClick={() => setStep(step - 1)} disabled={status === "loading"} data-testid="webinar-back-btn"
              className="mt-4 inline-flex items-center gap-2 rounded-full py-2 pr-4 font-body text-sm font-bold text-[#d4d4d4] transition-colors hover:text-white disabled:opacity-40">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back
            </button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
