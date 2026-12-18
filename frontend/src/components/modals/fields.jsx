export const Field = ({ label, htmlFor, required, error, children }) => (
  <div className="space-y-2">
    <label htmlFor={htmlFor} className="block font-body text-sm font-semibold text-[#e5e5e5]">
      {label} {required && <span className="text-[#FCD800]" aria-hidden="true">*</span>}
    </label>
    {children}
    {error && <p className="font-body text-sm text-[#F0B49A]" role="alert">{error}</p>}
  </div>
);

export const inputCls =
  "w-full rounded-xl border border-white/15 bg-[#0A0A0A] px-4 py-3 font-body text-base text-white placeholder:text-[#7a7a7a] transition-[border-color,box-shadow] focus:border-[#FCD800] focus:outline-none focus:ring-2 focus:ring-[#FCD800]/30";

export const PhoneInput = ({ id, value, onChange, testId }) => (
  <div className="flex">
    <span className="inline-flex items-center rounded-l-xl border border-r-0 border-white/15 bg-[#1f1f1f] px-3.5 font-body text-base font-semibold text-[#d4d4d4]">+91</span>
    <input
      id={id}
      type="tel"
      inputMode="numeric"
      autoComplete="tel-national"
      placeholder="10-digit mobile number"
      value={value}
      onChange={(e) => {
        let d = e.target.value.replace(/\D/g, "");
        if (d.length > 10 && d.startsWith("91")) d = d.slice(2);
        else if (d.length > 10 && d.startsWith("0")) d = d.slice(1);
        onChange(d.slice(0, 10));
      }}
      data-testid={testId}
      className={`${inputCls} rounded-l-none`}
    />
  </div>
);

export const NativeSelect = ({ id, value, onChange, options, testId }) => (
  <select id={id} value={value} onChange={(e) => onChange(e.target.value)} data-testid={testId} className={`${inputCls} appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2212%22 height=%2212%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%23FCD800%22 stroke-width=%222.5%22><path d=%22m6 9 6 6 6-6%22/></svg>')] bg-[length:14px] bg-[right_1rem_center] bg-no-repeat pr-10`}>
    <option value="" disabled>Select an option</option>
    {options.map((o) => <option key={o} value={o}>{o}</option>)}
  </select>
);

export const modalCls = "max-h-[92vh] w-[calc(100%-1.5rem)] max-w-xl overflow-y-auto overflow-x-hidden rounded-3xl border border-white/10 bg-[#141414] p-5 text-white sm:p-9 [&>*]:min-w-0 grid-cols-1 [&>button]:text-white [&>button]:opacity-80";

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const PHONE_RE = /^[6-9]\d{9}$/;

export const validateContact = (f) => {
  const e = {};
  if (f.full_name.trim().length < 2) e.full_name = "Please enter your full name.";
  if (!EMAIL_RE.test(f.email.trim())) e.email = "Please enter a valid email address.";
  if (!PHONE_RE.test(f.phone)) e.phone = "Please enter a valid 10-digit Indian mobile number.";
  return e;
};
