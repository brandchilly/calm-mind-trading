import { useCallback, useEffect, useState } from "react";
import { Download, ExternalLink, LogOut, Loader2, Lock, RefreshCw } from "lucide-react";
import { errorMessage } from "@/lib/api";
import { postSheet } from "@/lib/sheet";

const TOKEN_KEY = "ztc_admin_token";

const TABLES = {
  webinar_registrations: {
    label: "Webinar Registrations",
    cols: [["created_at", "Date"], ["full_name", "Name"], ["email", "Email"], ["phone", "Phone"], ["experience_years", "Experience (yrs)"], ["cta_source", "Source"],
      ["experience_level", "Experience Level"], ["market", "Market"], ["class_timing", "Class Timing"], ["trading_capital", "Trading Capital"]],
  },
};

const fmt = (k, v) => {
  if (k === "created_at") return new Date(v).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
  if (Array.isArray(v)) return v.join(", ");
  return v || "—";
};

const csvCell = (v) => {
  const s = String(v ?? "");
  // A leading = + - @ would run as a formula in Excel; +91 phone numbers are safe.
  const safe = /^[=+\-@]/.test(s) && !/^\+\d+$/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
};

const Login = ({ onLogin }) => {
  const [u, setU] = useState("");
  const [p, setP] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErr("");
    try {
      const data = await postSheet({ action: "login", username: u, password: p });
      if (data.token) onLogin(data.token);
      else setErr(data.error || errorMessage());
    } catch (e2) {
      setErr(errorMessage(e2));
    } finally {
      setLoading(false);
    }
  };
  const cls = "w-full rounded-xl border border-white/15 bg-[#0A0A0A] px-4 py-3 font-body text-white focus:border-[#FCD800] focus:outline-none focus:ring-2 focus:ring-[#FCD800]/30";
  return (
    <div className="grid min-h-screen place-items-center bg-[#0A0A0A] px-4">
      <form onSubmit={submit} className="w-full max-w-sm rounded-3xl border border-white/10 bg-[#141414] p-8" data-testid="admin-login-form">
        <Lock className="h-8 w-8 text-[#FCD800]" strokeWidth={1.5} aria-hidden="true" />
        <h1 className="mt-5 font-display text-2xl font-semibold text-white">Admin Login</h1>
        <p className="mt-1 font-body text-sm text-[#b5b5b5]">Zero to Discipline</p>
        <label htmlFor="a-user" className="mt-7 block font-body text-sm font-semibold text-[#e5e5e5]">Admin ID</label>
        <input id="a-user" autoComplete="username" className={`${cls} mt-2`} value={u} onChange={(e) => setU(e.target.value)} data-testid="admin-login-username" />
        <label htmlFor="a-pass" className="mt-5 block font-body text-sm font-semibold text-[#e5e5e5]">Password</label>
        <input id="a-pass" type="password" autoComplete="current-password" className={`${cls} mt-2`} value={p} onChange={(e) => setP(e.target.value)} data-testid="admin-login-password" />
        {err && <p className="mt-4 font-body text-sm text-[#F0B49A]" role="alert" data-testid="admin-login-error">{err}</p>}
        <button type="submit" disabled={loading} data-testid="admin-login-submit" className="mt-7 flex w-full items-center justify-center gap-2 rounded-full bg-[#FCD800] py-3.5 font-body text-sm font-extrabold uppercase tracking-[0.08em] text-[#0A0A0A] hover:bg-[#FFE433] disabled:opacity-70">
          {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />} Sign In
        </button>
      </form>
    </div>
  );
};

const DataTable = ({ name, rows }) => {
  const { cols } = TABLES[name];
  return (
    <div className="overflow-x-auto rounded-2xl border border-white/10">
      <table className="w-full min-w-[1350px] text-left font-body text-sm" data-testid={`admin-table-${name}`}>
        <thead className="bg-[#1A1A1A] text-xs uppercase tracking-[0.1em] text-[#FCD800]">
          <tr>{cols.map(([k, l]) => <th key={k} className="px-4 py-3 font-bold">{l}</th>)}</tr>
        </thead>
        <tbody>
          {rows.length === 0 && <tr><td colSpan={cols.length} className="px-4 py-10 text-center text-[#969696]" data-testid={`admin-empty-${name}`}>No entries yet.</td></tr>}
          {rows.map((r) => (
            <tr key={r.id} className="border-t border-white/5 text-[#e5e5e5] hover:bg-white/[0.03]" data-testid={`admin-row-${r.id}`}>
              {cols.map(([k]) => <td key={k} className="max-w-[260px] px-4 py-3 align-top">{fmt(k, r[k])}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default function Admin() {
  const [token, setToken] = useState(() => sessionStorage.getItem(TOKEN_KEY));
  const [tab, setTab] = useState("webinar_registrations");
  const [data, setData] = useState({ webinar_registrations: [] });
  const [sheetUrl, setSheetUrl] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const endSession = useCallback(() => {
    sessionStorage.removeItem(TOKEN_KEY);
    setToken(null);
  }, []);

  const logout = () => {
    postSheet({ action: "logout", token }).catch(() => {});
    endSession();
  };

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const res = await postSheet({ action: "list", token });
      if (res.expired) { endSession(); return; }
      if (!res.ok) { setError(res.error || errorMessage()); return; }
      setData({ webinar_registrations: res.rows });
      setSheetUrl(res.sheet_url);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [token, endSession]);

  useEffect(() => { load(); }, [load]);

  const exportCsv = () => {
    const { cols } = TABLES[tab];
    const lines = [cols.map(([, l]) => csvCell(l)), ...data[tab].map((r) => cols.map(([k]) => csvCell(r[k])))];
    const url = URL.createObjectURL(new Blob(["\ufeff" + lines.map((l) => l.join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${tab}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!token) return <Login onLogin={(t) => { sessionStorage.setItem(TOKEN_KEY, t); setToken(t); }} />;

  return (
    <div className="min-h-screen bg-[#0A0A0A] px-4 py-10 sm:px-8" data-testid="admin-dashboard">
      <div className="mx-auto max-w-[1400px]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-body text-xs font-bold uppercase tracking-[0.18em] text-[#FCD800]">Admin</p>
            <h1 className="mt-1 font-display text-3xl font-semibold text-white">Leads Dashboard</h1>
          </div>
          <button onClick={logout} data-testid="admin-logout-btn" className="inline-flex items-center gap-2 rounded-full border border-white/15 px-5 py-2.5 font-body text-sm font-semibold text-white hover:border-white/40">
            <LogOut className="h-4 w-4" aria-hidden="true" /> Log out
          </button>
        </div>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex gap-2" role="tablist">
            {Object.entries(TABLES).map(([n, t]) => (
              <button key={n} role="tab" aria-selected={tab === n} onClick={() => setTab(n)} data-testid={`admin-tab-${n}`}
                className={`rounded-full px-5 py-2.5 font-body text-sm font-bold ${tab === n ? "bg-[#FCD800] text-[#0A0A0A]" : "border border-white/15 text-[#d4d4d4] hover:border-white/40"}`}>
                {t.label} <span className="ml-1 opacity-70" data-testid={`admin-count-${n}`}>({data[n].length})</span>
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
          <button onClick={load} disabled={loading} data-testid="admin-refresh-btn" className="inline-flex items-center gap-2 rounded-full border border-white/15 px-5 py-2.5 font-body text-sm font-semibold text-white hover:border-white/40 disabled:opacity-60">
            <RefreshCw className="h-4 w-4" aria-hidden="true" /> Refresh
          </button>
          {sheetUrl && (
            <a href={sheetUrl} target="_blank" rel="noopener noreferrer" data-testid="admin-open-sheet-link" className="inline-flex items-center gap-2 rounded-full border border-white/15 px-5 py-2.5 font-body text-sm font-semibold text-white hover:border-white/40">
              <ExternalLink className="h-4 w-4" aria-hidden="true" /> Open Google Sheet
            </a>
          )}
          <button onClick={exportCsv} disabled={loading || !!error} data-testid="admin-export-csv-btn" className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 font-body text-sm font-bold text-[#0A0A0A] hover:bg-[#FFFDE8] disabled:opacity-60">
            <Download className="h-4 w-4" aria-hidden="true" /> Export CSV
          </button>
          </div>
        </div>
        {error && <p className="mt-6 font-body text-sm text-[#F0B49A]" role="alert" data-testid="admin-load-error">{error}</p>}
        <div className="mt-6">
          {loading ? <div className="grid place-items-center py-20"><Loader2 className="h-6 w-6 animate-spin text-[#FCD800]" /></div> : <DataTable name={tab} rows={data[tab]} />}
        </div>
      </div>
    </div>
  );
}
