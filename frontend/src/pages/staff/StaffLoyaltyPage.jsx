import { useState } from "react";
import { Gift } from "lucide-react";
import api from "../../services/api";

export default function StaffLoyaltyPage() {
  const [code, setCode] = useState("");
  const [voucher, setVoucher] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const path = "/staff/loyalty/vouchers/";
  async function lookup(e) {
    e.preventDefault(); setBusy(true); setError(""); setNotice(""); setVoucher(null);
    try { setVoucher((await api.get(path + encodeURIComponent(code.trim()))).data); }
    catch (e) { setError(e.response?.data?.message || e.message); }
    finally { setBusy(false); }
  }
  async function redeem() {
    setBusy(true); setError(""); setNotice("");
    try { setVoucher((await api.post(path + voucher.code + "/redeem")).data); setNotice("Voucher redeemed. Provide the reward to the customer."); }
    catch (e) { setError(e.response?.data?.message || e.message); setVoucher(null); }
    finally { setBusy(false); }
  }
  return <section className="max-w-3xl mx-auto space-y-5">
    <div className="flex items-center gap-3"><Gift size={26}/><h1 className="text-2xl font-semibold">Reward redemption</h1></div>
    <p className="text-sm text-coffee">Verify a customer's voucher before providing the reward. Each voucher can only be redeemed once.</p>
    <form className="rounded-2xl bg-soft-white p-5 shadow-soft space-y-3" onSubmit={lookup}>
      <label className="block text-sm font-medium">Voucher code<input className="mt-2 w-full rounded-xl border border-coffee-light/40 px-3 py-3" required pattern="[0-9a-fA-F-]{36}" value={code} onChange={(e) => { setCode(e.target.value); setVoucher(null); setNotice(""); }}/></label>
      <button disabled={busy} className="rounded-xl bg-coffee px-5 py-3 text-sm text-white disabled:opacity-50">Verify voucher</button>
    </form>
    {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-800">{error}</p>}
    {notice && <p role="status" className="rounded-xl bg-green-50 p-4 text-sm text-green-800">{notice}</p>}
    {voucher && <div className="rounded-2xl bg-soft-white p-5 shadow-soft space-y-3"><h2 className="text-lg font-semibold">{voucher.reward}</h2><p className="text-sm">Status: {voucher.redeemedAt ? "Already redeemed" : "Valid — ready to redeem"}</p><button disabled={busy || Boolean(voucher.redeemedAt)} onClick={redeem} className="rounded-xl bg-coffee px-5 py-3 text-sm text-white disabled:opacity-50">Confirm redemption</button></div>}
  </section>;
}
