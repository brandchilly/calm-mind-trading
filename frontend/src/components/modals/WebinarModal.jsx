import { useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { api, errorMessage } from "@/lib/api";
import { track } from "@/lib/analytics";
import { Field, inputCls, PhoneInput, validateContact } from "./fields";
import { modalCls } from "./DiagnosticModal";

const EMPTY = { full_name: "", email: "", phone: "" };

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
    setErrors(e);
    if (Object.keys(e).length) return;
    setStatus("loading");
    setServerError("");
    try {
      await api.post("/webinar-registrations", { full_name: f.full_name.trim(), email: f.email.trim(), phone: f.phone, cta_source: "webinar" });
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
              <p className="font-body text-xs font-extrabold tracking-[0.2em] text-[#FCD800]">WEBINAR</p>
              <DialogTitle className="mt-2 pr-8 font-poster text-4xl uppercase tracking-wide">Mind Over Market</DialogTitle>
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
            {serverError && <p className="rounded-xl border border-[#A87F66]/50 bg-[#A87F66]/10 p-3 font-body text-sm text-[#F0B49A]" role="alert" data-testid="webinar-server-error">{serverError}</p>}
            <button type="submit" disabled={status === "loading"} data-testid="webinar-submit-btn"
              className="btn-shine relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-[#FCD800] px-7 py-4 font-body text-sm font-extrabold uppercase tracking-[0.08em] text-[#0A0A0A] transition-[transform,background-color] hover:-translate-y-0.5 hover:bg-[#FFE433] disabled:opacity-70">
              {status === "loading" && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              Register for the Webinar
            </button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};
