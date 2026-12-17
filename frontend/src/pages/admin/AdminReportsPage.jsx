import { useEffect, useState } from "react";
import { BarChart3, Download, RefreshCw } from "lucide-react";
import { ResponsiveContainer, AreaChart, Area, CartesianGrid, XAxis, YAxis, Tooltip } from "recharts";
import AdminPageHeader from "../../components/admin/AdminPageHeader";
import api from "../../services/api";

const panel = "rounded-2xl border border-coffee-light/20 bg-soft-white p-5 shadow-soft";
const dateInColombo = (days = 0) => {
  const date = new Date(Date.now() + days * 86400000);
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Colombo", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(date);
  const get = (type) => parts.find((x) => x.type === type).value;
  return get("year") + "-" + get("month") + "-" + get("day");
};
const lkr = (value) => new Intl.NumberFormat("en-LK", { style: "currency", currency: "LKR", maximumFractionDigits: 2 }).format(value ?? 0);
const formatStatus = (s) => s.replaceAll("_", " ").toLowerCase().replace(/^./, (c) => c.toUpperCase());

export default function AdminReportsPage() {
  const [from, setFrom] = useState(() => dateInColombo(-6));
  const [to, setTo] = useState(() => dateInColombo());
  const [range, setRange] = useState({ from: dateInColombo(-6), to: dateInColombo() });
  const [report, setReport] = useState(null);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    let live = true;
    setBusy(true); setError("");
    api.get("/admin/reports", { params: range })
      .then((r) => { if (live) setReport(r.data); })
      .catch((e) => { if (live) { setReport(null); setError(e.response?.data?.message || e.message); } })
      .finally(() => { if (live) setBusy(false); });
    return () => { live = false; };
  }, [range]);
  function exportCsv() {
    if (!report) return;
    const lines = ["Date,Paid bills,Sales LKR", ...report.dailySales.map((d) => [d.date, d.paidBills, d.sales].join(","))];
    const url = URL.createObjectURL(new Blob([lines.join("\r\n")], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a"); a.href = url; a.download = "brew-and-bloom-sales-" + report.from + "-to-" + report.to + ".csv"; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return <div className="space-y-6">
    <AdminPageHeader title="Reports & Analytics" icon={BarChart3} description="Paid sales, order activity, popular products and reservations." actionLabel="Export sales CSV" actionIcon={Download} actionDisabled={!report || busy} onAction={exportCsv} />
    <form className={panel + " flex flex-wrap items-end gap-4"} onSubmit={(e) => { e.preventDefault(); setRange({ from, to }); }}>
      <label className="text-sm font-medium text-coffee">From<input required type="date" value={from} max={to} onChange={(e) => setFrom(e.target.value)} className="mt-1 block rounded-xl border border-coffee-light/30 p-2.5 bg-soft-white" /></label>
      <label className="text-sm font-medium text-coffee">To<input required type="date" value={to} min={from} onChange={(e) => setTo(e.target.value)} className="mt-1 block rounded-xl border border-coffee-light/30 p-2.5 bg-soft-white" /></label>
      <button disabled={busy} className="inline-flex gap-2 items-center rounded-xl bg-coffee px-4 py-3 text-sm font-semibold text-soft-white disabled:opacity-50"><RefreshCw size={16}/> Apply dates</button>
      <span className="text-xs text-coffee">Asia/Colombo · maximum 366 days</span>
    </form>
    {busy && <p role="status" className="text-sm text-coffee">Loading reports…</p>}
    {error && <div role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-800">{error}</div>}
    {report && !busy && <>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[["Paid revenue", lkr(report.revenue)], ["Paid bills", report.paidBills], ["Average paid bill", lkr(report.averageBill)], ["Current low-stock ingredients", report.lowStockItems]].map(([title, value]) => <div key={title} className={panel}><p className="text-sm text-coffee">{title}</p><p className="mt-2 text-2xl font-semibold text-espresso">{value}</p></div>)}
      </div>
      <div className={panel}>
        <h2 className="text-lg font-semibold text-espresso">Daily paid revenue</h2><p className="mb-5 text-sm text-coffee">{report.from} – {report.to} · includes service charges</p>
        <div className="h-[300px] w-full min-w-0"><ResponsiveContainer width="100%" height="100%"><AreaChart data={report.dailySales} margin={{ left: 12, right: 16, top: 8 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e8d9c8"/><XAxis dataKey="date" tick={{ fontSize: 11 }} minTickGap={28} tickFormatter={(d) => d.slice(5)}/><YAxis tick={{ fontSize: 11 }} width={75}/><Tooltip formatter={(x) => [lkr(x), "Paid revenue"]}/><Area type="monotone" dataKey="sales" stroke="#6F4E37" fill="#C68E58" fillOpacity={0.23} strokeWidth={2}/>
        </AreaChart></ResponsiveContainer></div>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {[[ "Orders by status", "Based on order creation date", report.orderStatuses ], ["Reservations by status", "Based on booking start date", report.reservationStatuses]].map(([title, description, values]) =>
          <div key={title} className={panel}><h2 className="font-semibold text-espresso">{title}</h2><p className="text-xs text-coffee mb-4">{description}</p>
            {!values.length && <p className="text-sm text-coffee">No records for this date range.</p>}
            {values.map((x) => <div key={x.status} className="py-2 border-b border-coffee-light/15 flex items-center justify-between gap-3 text-sm"><span>{formatStatus(x.status)}</span><strong>{x.count}</strong></div>)}
          </div>)}
      </div>
      <div className={panel}><h2 className="font-semibold text-espresso">Top products by paid item sales</h2><p className="text-xs text-coffee">Completed orders, excluding service charges</p>
        <div className="overflow-x-auto mt-3"><table className="w-full text-left text-sm"><thead className="text-coffee border-b border-coffee-light/30"><tr><th className="p-3">Product</th><th className="p-3">Units</th><th className="p-3">Sales</th></tr></thead><tbody>{report.products.map((p) => <tr key={p.id} className="border-b border-coffee-light/15"><td className="p-3">{p.name}</td><td className="p-3">{p.quantity}</td><td className="p-3">{lkr(p.sales)}</td></tr>)}</tbody></table>{!report.products.length && <p className="py-6 text-center text-sm text-coffee">No paid product sales in this range.</p>}</div>
      </div>
    </>}
  </div>;
}
