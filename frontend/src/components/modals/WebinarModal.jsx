import { useState } from "react";
import { CheckCircle2, Loader2, Ban } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { errorMessage } from "@/lib/api";
import { track } from "@/lib/analytics";
import { Field, inputCls, PhoneInput, validateContact, modalCls } from "./fields";

// Google Apps Script web app (google-sheets/Code.gs) that appends each registration to the Sheet.
const SHEET_URL = process.env.REACT_APP_SHEET_URL;

const isIneligible = (v) => v !== "" && Number(v) < 2;

const EMPTY = { experience: "", full_name: "", email: "", phone: "" };

export const WebinarModal = ({ open, onOpenChange }) => {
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
    if (f.experience === "" || Number.isNaN(Number(f.experience)) || Number(f.experience) > 60) e.experience = "Please enter your years of trading experience.";
    setErrors(e);
    if (isIneligible(f.experience)) return;
    if (Object.keys(e).length) return;
    setStatus("loading");
    setServerError("");
    try {
      // Form-encoded body keeps this a "simple" request, so Apps Script needs no CORS preflight.
      const res = await fetch(SHEET_URL, { method: "POST", body: new URLSearchParams({ full_name: f.full_name.trim(), email: f.email.trim(), phone: f.phone, experience_years: f.experience, cta_source: "webinar" }) });
      const data = await res.json();
      if (!data.ok) { setServerError(data.error || errorMessage()); setStatus("idle"); return; }
      track("webinar_registered", { cta: "webinar" });
      setStatus("done");
    } catch (err) {
      setServerError(errorMessage(err));
      setStatus("idle");
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpen}>
      <DialogContent className={modalCls} data-testid="webinar-modal">
        {status === "done" ? (
          <div className="py-6 text-center" data-testid="webinar-success">
            <CheckCircle2 className="mx-auto h-14 w-14 text-[#FCD800]" strokeWidth={1.5} aria-hidden="true" />
            <DialogTitle className="mt-6 font-display text-2xl font-semibold leading-snug">You're registered for Mind Over Market! Details will be shared with you soon.</DialogTitle>
            <DialogDescription className="sr-only">Registration complete.</DialogDescription>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="space-y-5">
            <div>
              <p className="font-body text-xs font-extrabold tracking-[0.2em] text-[#FCD800]">FREE MASTERCLASS</p>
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
      </DialogContent>
    </Dialog>
  );
};
