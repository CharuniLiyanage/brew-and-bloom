import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Gift, Coffee, ArrowLeft } from "lucide-react";
import api from "../../services/api";

const panel = "rounded-2xl bg-soft-white border border-coffee-light/20 p-6 shadow-soft";
const date = (v) => v ? new Date(v).toLocaleString("en-LK", { timeZone: "Asia/Colombo" }) : "";
export default function LoyaltyPage() {
  const [wallet, setWallet] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const pendingRequest = useRef(null);
  useEffect(() => {
    let active = true;
    api.get("/customer/loyalty").then((r) => { if (active) setWallet(r.data); })
      .catch((e) => { if (active) setError(e.response?.data?.message || e.message); });
    return () => { active = false; };
  }, []);
  async function issue() {
    setBusy(true); setError(""); setNotice("");
    try {
      pendingRequest.current ??= crypto.randomUUID();
      await api.post("/customer/loyalty/vouchers", { requestId: pendingRequest.current });
      const r = await api.get("/customer/loyalty");
      pendingRequest.current = null;
      setWallet(r.data); setNotice("Reward issued. Show your voucher code to the cashier.");
    } catch (e) { setError(e.response?.data?.message || e.message); }
    finally { setBusy(false); }
  }
  return <section className="bg-cream min-h-[70vh] px-4 py-10 sm:py-16">
    <div className="max-w-4xl mx-auto space-y-6">
      <Link to="/profile" className="inline-flex items-center gap-2 text-sm font-medium text-coffee"><ArrowLeft size={17}/> My profile</Link>
      <div className="flex items-center gap-3 text-coffee"><Gift size={27}/><h1 className="text-3xl font-semibold text-espresso">Loyalty Rewards</h1></div>
      {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-800">{error}</p>}
      {notice && <p role="status" className="rounded-xl bg-green-50 p-4 text-sm text-green-800">{notice}</p>}
      {!wallet && !error && <p role="status">Loading rewards…</p>}
      {wallet && !wallet.enabled && <p className={panel}>Our loyalty programme is not available yet.</p>}
      {wallet?.enabled && <>
        <div className="rounded-3xl bg-espresso text-soft-white p-7 sm:p-10">
          <p className="text-caramel text-sm">Your points balance</p><p className="mt-2 text-5xl font-bold">{wallet.points}</p>
          <p className="mt-4 text-sm text-cream/80">Earn 1 point for every LKR {wallet.lkrPerPoint} spent on menu items when a paid table session is linked to your customer account.</p>
          <div className="mt-6 h-2 rounded-full bg-white/20 overflow-hidden"><div className="h-full bg-caramel" style={{ width: Math.min(100, wallet.points / wallet.pointsCost * 100) + "%" }}/></div>
          <p className="mt-2 text-xs text-cream/80">{Math.max(0, wallet.pointsCost - wallet.points)} points to your next reward</p>
        </div>
        <div className={panel + " flex flex-wrap items-center gap-4"}><div className="rounded-2xl bg-cream p-4 text-coffee"><Coffee size={30}/></div><div className="flex-1"><h2 className="text-lg font-semibold text-espresso">{wallet.reward}</h2><p className="text-sm text-coffee">{wallet.pointsCost} points · redeem in store</p></div><button disabled={busy || wallet.points < wallet.pointsCost} onClick={issue} className="rounded-xl bg-coffee text-white font-semibold px-5 py-3 disabled:opacity-50">{busy ? "Processing…" : "Get reward"}</button></div>
        <div className={panel}><h2 className="text-lg font-semibold text-espresso">Your vouchers</h2><p className="text-sm text-coffee mt-1">Keep your codes private until you show them to the cashier.</p>
          {!wallet.vouchers.length && <p className="mt-4 text-sm text-coffee">No vouchers yet.</p>}
          {wallet.vouchers.map((v) => <div key={v.code} className="mt-4 rounded-xl border border-coffee-light/30 p-4"><div className="flex justify-between flex-wrap gap-2"><strong>{v.reward}</strong><span className="text-sm text-coffee">{v.redeemedAt ? "Used" : "Ready to use"}</span></div><p className="break-all font-mono text-sm mt-2">{v.code}</p><p className="mt-2 text-xs text-muted">{v.redeemedAt ? "Redeemed " + date(v.redeemedAt) : "Issued " + date(v.issuedAt)}</p></div>)}
        </div>
        <div className={panel}><h2 className="text-lg font-semibold text-espresso">Recent points activity</h2>{!wallet.history.length && <p className="mt-4 text-sm text-coffee">No activity yet.</p>}{wallet.history.map((x) => <div key={x.id} className="flex justify-between gap-4 py-3 border-b border-coffee-light/20"><div><p className="text-sm font-medium">{x.type === "EARNED" ? "Paid bill" : "Reward voucher"}</p><p className="text-xs text-coffee">{date(x.createdAt)}</p></div><strong className={x.points > 0 ? "text-green-700" : "text-coffee"}>{x.points > 0 ? "+" : ""}{x.points}</strong></div>)}</div>
      </>}
    </div>
  </section>;
}
