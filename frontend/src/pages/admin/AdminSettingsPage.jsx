import { useEffect, useRef, useState } from "react";
import { Settings, Coffee, CalendarDays, ReceiptText, UserRound, RefreshCw, Save } from "lucide-react";
import AdminPageHeader from "../../components/admin/AdminPageHeader";
import ReservationSettingsModal from "../../components/admin/reservations/ReservationSettingsModal";
import api from "../../services/api";
import useAuthStore from "../../store/authStore";

const panel = "rounded-2xl border border-coffee-light/20 bg-soft-white p-5 shadow-soft sm:p-6";
const input = "mt-1 w-full rounded-xl border border-coffee-light/35 bg-soft-white px-3 py-2.5 text-sm text-espresso focus:outline-none focus:ring-2 focus:ring-caramel/50";
const button = "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-coffee px-4 py-2.5 text-sm font-semibold text-soft-white hover:bg-espresso disabled:opacity-50";
const secondary = "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-coffee-light/35 px-3 py-2 text-sm font-medium text-coffee hover:bg-cream disabled:opacity-50";
const formatTime = (value) => typeof value === "string" ? value.slice(0, 5) : "—";
const money = (value) => Number(value).toLocaleString("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const date = (value) => value ? new Date(value).toLocaleString("en-GB", { timeZone: "Asia/Colombo" }) : "—";

function message(error) {
  const body = error?.response?.data;
  if (body?.validationErrors) return Object.values(body.validationErrors).filter(Boolean).join(" ");
  return body?.message || error?.message || "Unable to complete request.";
}

function useResource(path) {
  const [value, setValue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let live = true;
    setLoading(true);
    setError("");
    api.get(path, { signal: controller.signal })
      .then(({ data }) => { if (live) setValue(data); })
      .catch((err) => {
        if (live && err?.code !== "ERR_CANCELED") {
          setValue(null);
          setError(message(err));
        }
      })
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; controller.abort(); };
  }, [path, refresh]);

  return { value, setValue, loading, error, retry: () => setRefresh((n) => n + 1) };
}

function SectionHeader({ icon: Icon, title, description, action }) {
  return <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
    <div className="flex min-w-0 items-start gap-3">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cream text-coffee"><Icon size={22} /></div>
      <div><h3 className="text-lg font-semibold text-espresso">{title}</h3>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </div>
    </div>
    {action}
  </div>;
}

function Feedback({ error, success }) {
  return <>
    {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
    {success && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{success}</p>}
  </>;
}

function ResourceState({ resource }) {
  if (resource.loading) return <p role="status" className="flex items-center gap-2 py-4 text-sm text-muted"><RefreshCw size={17} className="animate-spin" /> Loading settings…</p>;
  if (resource.error) return <div className="space-y-3"><Feedback error={resource.error} /><button type="button" className={secondary} onClick={resource.retry}>Try again</button></div>;
  return null;
}

function Info({ label, children }) {
  return <div className="rounded-xl border border-coffee-light/15 bg-cream/25 p-3">
    <dt className="text-xs font-medium text-muted">{label}</dt>
    <dd className="mt-1 break-words text-sm font-semibold text-espresso">{children}</dd>
  </div>;
}

function BillingForm({ settings, onSaved }) {
  const [enabled, setEnabled] = useState(settings.serviceChargeEnabled);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const lock = useRef(false);

  async function save(event) {
    event.preventDefault();
    if (lock.current || enabled === settings.serviceChargeEnabled) return;
    lock.current = true;
    setBusy(true); setError(""); setSuccess("");
    try {
      const { data } = await api.put("/admin/settings/billing", { serviceChargeEnabled: enabled });
      setEnabled(data.serviceChargeEnabled);
      onSaved(data);
      setSuccess("Billing settings saved. The change applies only to new bills.");
    } catch (err) { setError(message(err)); }
    finally { lock.current = false; setBusy(false); }
  }

  return <form className="space-y-4" onSubmit={save}>
    <dl className="grid gap-3 sm:grid-cols-3">
      <Info label="Current effective rate">{settings.effectiveRate}%</Info>
      <Info label="Rate when enabled">{settings.rateWhenEnabled}%</Info>
      <Info label="Maximum service charge">Rs. {money(settings.maximumCharge)}</Info>
    </dl>
    <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-coffee-light/25 bg-cream/30 p-4">
      <div><span className="font-semibold text-espresso">Enable service charge</span>
        <p className="mt-1 text-sm text-muted">Apply the existing rate and cap to newly created bills.</p></div>
      <input type="checkbox" className="h-5 w-5 shrink-0 accent-coffee" checked={enabled} disabled={busy}
        onChange={(event) => { setEnabled(event.target.checked); setSuccess(""); setError(""); }} />
    </label>
    <p className="text-xs leading-relaxed text-muted">Paid and unpaid bills already created keep their original stored service charge. Changing this switch does not modify historical amounts.</p>
    <Feedback error={error} success={success} />
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-coffee-light/20 pt-4">
      <span className="text-xs text-muted">Last updated: {date(settings.updatedAt)}</span>
      <button type="submit" className={button} disabled={busy || enabled === settings.serviceChargeEnabled}>
        <Save size={16} /> {busy ? "Saving…" : "Save billing settings"}
      </button>
    </div>
  </form>;
}

function ProfileForm({ profile, onSaved }) {
  const [form, setForm] = useState(() => ({
    firstName: profile.firstName || "",
    lastName: profile.lastName || "",
    phoneNumber: profile.phoneNumber || "",
  }));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const lock = useRef(false);
  const changed = form.firstName.trim() !== (profile.firstName || "")
    || form.lastName.trim() !== (profile.lastName || "")
    || form.phoneNumber.trim() !== (profile.phoneNumber || "");

  function edit(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
    setSuccess(""); setError("");
  }

  async function save(event) {
    event.preventDefault();
    if (lock.current || !changed) return;
    if (!form.firstName.trim() || !form.lastName.trim()) {
      setError("First and last name are required.");
      return;
    }

    const token = useAuthStore.getState().accessToken;
    lock.current = true;
    setBusy(true); setError(""); setSuccess("");
    try {
      const { data } = await api.put("/admin/settings/profile", {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        phoneNumber: form.phoneNumber.trim() || null,
      });
      const current = useAuthStore.getState();
      if (current.accessToken !== token || current.user?.id !== data.id || data.id !== profile.id) return;
      useAuthStore.setState({ user: { ...current.user, ...data } });
      onSaved(data);
      setForm({ firstName: data.firstName || "", lastName: data.lastName || "", phoneNumber: data.phoneNumber || "" });
      setSuccess("Administrator profile updated.");
    } catch (err) { setError(message(err)); }
    finally { lock.current = false; setBusy(false); }
  }

  return <form onSubmit={save} className="space-y-4">
    <fieldset disabled={busy} className="grid gap-4 sm:grid-cols-2">
      <label className="text-sm font-medium text-coffee">First name<input required maxLength={100} className={input} value={form.firstName}
        onChange={(e) => edit("firstName", e.target.value)} autoComplete="given-name" /></label>
      <label className="text-sm font-medium text-coffee">Last name<input required maxLength={100} className={input} value={form.lastName}
        onChange={(e) => edit("lastName", e.target.value)} autoComplete="family-name" /></label>
      <label className="text-sm font-medium text-coffee">Email address<input type="email" className={input + " opacity-70"} readOnly value={profile.email || ""} /></label>
      <label className="text-sm font-medium text-coffee">Phone number<input type="tel" maxLength={20} className={input} value={form.phoneNumber}
        onChange={(e) => edit("phoneNumber", e.target.value)} autoComplete="tel" /></label>
    </fieldset>
    <div className="flex flex-wrap items-center gap-3 text-xs text-muted">
      <span className="rounded-full bg-cream px-3 py-1 font-semibold text-coffee">ADMIN</span>
      <span>Sign-in email, role and password cannot be changed on this page.</span>
    </div>
    <Feedback error={error} success={success} />
    <div className="flex justify-end border-t border-coffee-light/20 pt-4">
      <button type="submit" className={button} disabled={busy || !changed}><Save size={16} /> {busy ? "Saving…" : "Save profile"}</button>
    </div>
  </form>;
}

export default function AdminSettingsPage() {
  const reservations = useResource("/admin/reservations/settings");
  const billing = useResource("/admin/settings/billing");
  const profile = useResource("/admin/settings/profile");
  const [reservationModal, setReservationModal] = useState(false);
  const [reservationNotice, setReservationNotice] = useState("");
  const r = reservations.value;

  function reservationSaved(updated) {
    setReservationModal(false);
    if (updated) reservations.setValue(updated);
    reservations.retry();
    setReservationNotice("Reservation settings updated successfully.");
  }

  return <div className="min-w-0 space-y-6">
    <AdminPageHeader title="Settings" icon={Settings} description="Manage café operations, billing preferences and your administrator profile." />
    <section className={panel}>
      <SectionHeader icon={Coffee} title="Business information" description="Current café identity and operational configuration." />
      <dl className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Info label="Business name">Brew &amp; Bloom</Info>
        <Info label="Currency">LKR · Sri Lankan Rupee</Info>
        <Info label="Reservation time zone">Asia/Colombo</Info>
        <Info label="Reservation opening hours">{r ? formatTime(r.openingTime) + " – " + formatTime(r.closingTime) : "—"}</Info>
      </dl>
    </section>
    <section className={panel}>
      <SectionHeader icon={CalendarDays} title="Reservation settings" description="Control online booking availability and booking rules."
        action={<button type="button" className={secondary} onClick={() => { setReservationNotice(""); setReservationModal(true); }}>Edit reservation settings</button>} />
      <Feedback success={reservationNotice} />
      <ResourceState resource={reservations} />
      {r && !reservations.loading && <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Info label="Online reservations">{r.reservationEnabled ? "Enabled" : "Disabled"}</Info>
        <Info label="Booking confirmation">{r.autoConfirm ? "Automatic" : "Manual approval"}</Info>
        <Info label="Opening hours">{formatTime(r.openingTime)} – {formatTime(r.closingTime)}</Info>
        <Info label="Booking duration">{r.reservationDurationMinutes} min</Info>
        <Info label="Slot interval">{r.slotIntervalMinutes} min</Info>
        <Info label="Advance booking">{r.advanceBookingDays} days</Info>
        <Info label="Maximum guests">{r.maximumGuests}</Info>
        <Info label="Late arrival allowance">{r.lateArrivalMinutes} min</Info>
      </dl>}
    </section>
    <section className={panel}>
      <SectionHeader icon={ReceiptText} title="Billing settings" description="Manage service charge for future bills." />
      <ResourceState resource={billing} />
      {billing.value && !billing.loading && <BillingForm settings={billing.value} onSaved={billing.setValue} />}
    </section>
    <section className={panel}>
      <SectionHeader icon={UserRound} title="Administrator profile" description="Manage the name and contact number displayed for your account." />
      <ResourceState resource={profile} />
      {profile.value && !profile.loading && <ProfileForm profile={profile.value} onSaved={profile.setValue} />}
    </section>
    {reservationModal && <ReservationSettingsModal onClose={() => setReservationModal(false)} onSaved={reservationSaved} />}
  </div>;
}
