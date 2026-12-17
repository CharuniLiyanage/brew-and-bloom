import { useEffect, useRef, useState } from "react";
import { NavLink } from "react-router-dom";
import {
  Users, UserCheck, UserX, Search, RefreshCw, Plus, Eye, Pencil,
  ChevronLeft, ChevronRight, X, UserRound, BriefcaseBusiness,
} from "lucide-react";
import AdminPageHeader from "./AdminPageHeader";
import api from "../../services/api";

const panel = "rounded-2xl border border-coffee-light/20 bg-soft-white p-5 shadow-soft";
const field = "mt-1 w-full rounded-xl border border-coffee-light/35 bg-soft-white px-3 py-2.5 text-sm text-espresso focus:outline-none focus:ring-2 focus:ring-caramel/50";
const primary = "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-coffee px-4 py-2.5 text-sm font-semibold text-soft-white hover:bg-espresso disabled:opacity-50";
const secondary = "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-coffee-light/35 px-3 py-2 text-sm font-medium text-coffee hover:bg-cream disabled:opacity-50";
const roles = ["CASHIER", "BARISTA", "WAITER"];
const roleLabel = (role) => role ? role.charAt(0) + role.slice(1).toLowerCase() : "—";
const displayName = (a) => [a?.firstName, a?.lastName].filter(Boolean).join(" ") || "Unnamed account";
const formatDate = (value) => value ? new Date(value).toLocaleDateString("en-LK", {
  timeZone: "Asia/Colombo", day: "numeric", month: "short", year: "numeric",
}) : "—";
const count = (value) => value == null ? "—" : Number(value).toLocaleString("en-LK");
const PAGE_SIZE = 20;
const initialQuery = { search: "", active: "all", role: "all", page: 0 };
const newStaff = { firstName: "", lastName: "", email: "", phoneNumber: "", role: "CASHIER", password: "", confirmPassword: "" };

function accountError(error) {
  const body = error?.response?.data;
  if (body?.validationErrors) {
    const messages = Object.values(body.validationErrors).filter(Boolean);
    if (messages.length) return messages.join(" ");
  }
  return body?.message || (error?.response?.status === 403
    ? "You do not have permission to manage accounts."
    : error?.message || "The request failed. Please try again.");
}

function StatusBadge({ active }) {
  return <span className={"inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium " +
    (active ? "bg-emerald-50 text-emerald-800" : "bg-stone-100 text-stone-600")}>
    <span className={"h-1.5 w-1.5 rounded-full " + (active ? "bg-emerald-600" : "bg-stone-400")} />
    {active ? "Active" : "Inactive"}
  </span>;
}

function AccountAvatar({ account }) {
  const initials = [account.firstName?.[0], account.lastName?.[0]].filter(Boolean).join("").toUpperCase();
  return <div aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-cream text-sm font-semibold text-coffee">
    {initials || <UserRound size={20} />}
  </div>;
}

function Modal({ title, children, onClose, busy }) {
  const dialog = useRef(null);
  useEffect(() => {
    const element = dialog.current;
    if (element && !element.open) element.showModal();
    return () => { if (element?.open) element.close(); };
  }, []);
  return <dialog ref={dialog} aria-labelledby="account-dialog-title"
    className="fixed inset-0 m-auto max-h-[90dvh] w-[min(92vw,640px)] overflow-y-auto rounded-3xl border border-coffee-light/20 bg-soft-white p-0 text-espresso shadow-card backdrop:bg-espresso/45"
    onCancel={(event) => { event.preventDefault(); if (!busy) onClose(); }}>
    <div className="flex items-center justify-between gap-3 border-b border-coffee-light/20 px-5 py-4 sm:px-6">
      <h3 id="account-dialog-title" className="text-lg font-semibold">{title}</h3>
      <button type="button" aria-label="Close dialog" disabled={busy} onClick={onClose}
        className="rounded-lg p-2 text-coffee hover:bg-cream disabled:opacity-50"><X size={20} /></button>
    </div>
    <div className="p-5 sm:p-6">{children}</div>
  </dialog>;
}

function ErrorMessage({ children }) {
  if (!children) return null;
  return <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">{children}</p>;
}

function AccountDetails({ account, onClose }) {
  const details = [
    ["Full name", displayName(account)], ["Email", account.email],
    ["Phone", account.phoneNumber || "Not provided"], ["Role", roleLabel(account.role)],
    ["Sign-in method", account.authProvider === "GOOGLE" ? "Google" : "Email and password"],
    ["Email verification", account.emailVerified ? "Verified" : "Not verified"],
    ["Created", formatDate(account.createdAt)], ["Last updated", formatDate(account.updatedAt)],
  ];
  return <div className="space-y-5">
    <div className="flex items-center gap-3 rounded-xl bg-cream p-3">
      <AccountAvatar account={account} />
      <div className="min-w-0 flex-1">
        <div className="break-words font-semibold">{displayName(account)}</div>
        <div className="break-all text-xs text-coffee">{account.email}</div>
      </div>
      <StatusBadge active={account.active} />
    </div>
    <dl className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2">
      {details.map(([label, value]) => <div key={label} className="min-w-0 rounded-lg border border-coffee-light/15 p-3">
        <dt className="text-xs font-medium text-muted">{label}</dt>
        <dd className="mt-1 break-words text-sm font-medium">{value}</dd>
      </div>)}
    </dl>
    <button type="button" className={secondary + " w-full sm:w-auto"} onClick={onClose}>Close</button>
  </div>;
}

function StaffForm({ account, busy, error, onSave, onClose }) {
  const editing = Boolean(account);
  const [form, setForm] = useState(() => account ? {
    firstName: account.firstName || "", lastName: account.lastName || "",
    email: account.email || "", phoneNumber: account.phoneNumber || "", role: account.role,
  } : { ...newStaff });
  const [validation, setValidation] = useState("");
  const setValue = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
    setValidation("");
  };

  function submit(event) {
    event.preventDefault();
    setValidation("");
    if (!form.firstName.trim() || !form.lastName.trim()) {
      setValidation("Enter a first and last name.");
      return;
    }
    if (!editing && (form.password.length < 12 || !form.password.trim() || new TextEncoder().encode(form.password).length > 72)) {
      setValidation("Password must have at least 12 characters and no more than 72 UTF-8 bytes.");
      return;
    }
    if (!editing && form.password !== form.confirmPassword) {
      setValidation("The passwords do not match.");
      return;
    }
    const payload = {
      firstName: form.firstName.trim(), lastName: form.lastName.trim(),
      phoneNumber: form.phoneNumber.trim() || null, role: form.role,
    };
    if (!editing) Object.assign(payload, { email: form.email.trim(), password: form.password });
    onSave(payload);
  }

  return <form className="space-y-4" onSubmit={submit}>
    <ErrorMessage>{validation || error}</ErrorMessage>
    <fieldset disabled={busy} className="grid gap-4 sm:grid-cols-2">
      <label className="text-sm font-medium text-coffee">First name<input required maxLength={100} className={field}
        value={form.firstName} onChange={(e) => setValue("firstName", e.target.value)} autoComplete="off" /></label>
      <label className="text-sm font-medium text-coffee">Last name<input required maxLength={100} className={field}
        value={form.lastName} onChange={(e) => setValue("lastName", e.target.value)} autoComplete="off" /></label>
      <label className="text-sm font-medium text-coffee sm:col-span-2">Email<input required type="email" maxLength={255}
        className={field + (editing ? " opacity-70" : "")} readOnly={editing}
        value={form.email} onChange={(e) => setValue("email", e.target.value)} autoComplete="off" />
        {editing && <span className="mt-1 block text-xs text-muted">Sign-in email cannot be changed here.</span>}</label>
      <label className="text-sm font-medium text-coffee">Phone number<input type="tel" maxLength={20} className={field}
        value={form.phoneNumber} onChange={(e) => setValue("phoneNumber", e.target.value)} /></label>
      <label className="text-sm font-medium text-coffee">Role<select required className={field} value={form.role}
        onChange={(e) => setValue("role", e.target.value)}>{roles.map((role) => <option key={role} value={role}>{roleLabel(role)}</option>)}</select></label>
      {!editing && <>
        <label className="text-sm font-medium text-coffee">Password<input required type="password" minLength={12}
          maxLength={72} autoComplete="new-password" className={field} value={form.password}
          onChange={(e) => setValue("password", e.target.value)} /></label>
        <label className="text-sm font-medium text-coffee">Confirm password<input required type="password" minLength={12}
          maxLength={72} autoComplete="new-password" className={field} value={form.confirmPassword}
          onChange={(e) => setValue("confirmPassword", e.target.value)} /></label>
        <p className="text-xs text-muted sm:col-span-2">Use a unique password of at least 12 characters. Share it with the staff member privately.</p>
      </>}
    </fieldset>
    <div className="flex flex-wrap justify-end gap-2 border-t border-coffee-light/15 pt-4">
      <button type="button" className={secondary} disabled={busy} onClick={onClose}>Cancel</button>
      <button type="submit" className={primary} disabled={busy}>{busy ? "Saving…" : editing ? "Save changes" : "Create staff account"}</button>
    </div>
  </form>;
}

export default function AdminAccountManagement({ staff = false }) {
  const root = staff ? "/admin/staff" : "/admin/users";
  const [query, setQuery] = useState(initialQuery);
  const [search, setSearch] = useState("");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [revision, setRevision] = useState(0);
  const [notice, setNotice] = useState("");
  const [modal, setModal] = useState(null);
  const [busy, setBusy] = useState(false);
  const [mutationError, setMutationError] = useState("");
  const mounted = useRef(false);
  const mutationLock = useRef(false);

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  useEffect(() => {
    let live = true;
    const controller = new AbortController();
    setLoading(true);
    setLoadError("");
    const params = { search: query.search, page: query.page, size: PAGE_SIZE };
    if (query.active !== "all") params.active = query.active === "active";
    if (staff && query.role !== "all") params.role = query.role;

    api.get(root, { params, signal: controller.signal })
      .then(({ data: next }) => {
        if (!live) return;
        if (query.page > 0 && query.page >= next.totalPages) {
          setQuery((current) => ({ ...current, page: Math.max(0, next.totalPages - 1) }));
          return;
        }
        setData(next);
      })
      .catch((error) => {
        if (live && error?.code !== "ERR_CANCELED") {
          setData(null);
          setLoadError(accountError(error));
        }
      })
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; controller.abort(); };
  }, [root, staff, query, revision]);

  function openModal(next) {
    if (mutationLock.current) return;
    setNotice("");
    setMutationError("");
    setModal(next);
  }

  function closeModal() {
    if (mutationLock.current) return;
    setModal(null);
    setMutationError("");
  }

  async function mutate(action, success) {
    if (mutationLock.current) return;
    mutationLock.current = true;
    setBusy(true);
    setMutationError("");
    try {
      await action();
      if (!mounted.current) return;
      setModal(null);
      setNotice(success);
      setRevision((n) => n + 1);
    } catch (error) {
      if (mounted.current) setMutationError(accountError(error));
    } finally {
      mutationLock.current = false;
      if (mounted.current) setBusy(false);
    }
  }

  function saveStaff(payload) {
    const editing = modal?.kind === "edit";
    const id = modal?.account?.id;
    return mutate(() => editing ? api.put(root + "/" + id, payload) : api.post(root, payload),
      editing ? "Staff details updated." : "Staff account created.");
  }

  function changeStatus() {
    const account = modal.account;
    const next = !account.active;
    return mutate(() => api.patch(root + "/" + account.id + "/active", { active: next }),
      next ? "Account activated." : "Account deactivated.");
  }

  function applySearch(event) {
    event.preventDefault();
    setQuery((current) => ({ ...current, search: search.trim(), page: 0 }));
  }

  const items = data?.items || [];
  const title = staff ? "Staff management" : "Customer management";
  const noun = staff ? "staff accounts" : "customers";
  const tabClass = ({ isActive }) => "inline-flex min-h-10 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition " +
    (isActive ? "bg-coffee text-white shadow-soft" : "text-coffee hover:bg-cream");
  const summary = [
    [staff ? "Total staff" : "Total customers", data?.totalAccounts, Users, "bg-cream text-coffee"],
    ["Active accounts", data?.activeAccounts, UserCheck, "bg-emerald-50 text-emerald-700"],
    ["Inactive accounts", data?.inactiveAccounts, UserX, "bg-stone-100 text-stone-600"],
  ];

  return <div className="min-w-0 space-y-6">
    <AdminPageHeader title={title} icon={staff ? BriefcaseBusiness : Users}
      description={staff ? "Manage cashier, barista and waiter accounts and access." : "View registered customers and manage their account access."}
      actionLabel={staff ? "Add staff" : undefined}
      actionIcon={Plus} actionDisabled={busy}
      onAction={staff ? () => openModal({ kind: "create" }) : undefined} />

    <nav aria-label="Account management" className="flex flex-wrap gap-2 rounded-2xl border border-coffee-light/20 bg-soft-white p-2">
      <NavLink end to="/admin/users" className={tabClass}><Users size={17} /> Customers</NavLink>
      <NavLink to="/admin/users/staff" className={tabClass}><BriefcaseBusiness size={17} /> Staff</NavLink>
    </nav>

    <div className="grid gap-3 sm:grid-cols-3">
      {summary.map(([label, value, Icon, tint]) => <div key={label} className={panel + " flex items-center justify-between gap-3"}>
        <div><p className="text-sm text-muted">{label}</p><p className="mt-1 text-3xl font-semibold text-espresso">{count(value)}</p></div>
        <div className={"flex h-11 w-11 items-center justify-center rounded-xl " + tint}><Icon size={21} /></div>
      </div>)}
    </div>

    {notice && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{notice}</p>}
    <ErrorMessage>{loadError}</ErrorMessage>

    <section className={panel + " space-y-4"}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-semibold text-espresso">{staff ? "Staff accounts" : "Registered customers"}</h3>
        <button type="button" className={secondary} disabled={loading || busy} onClick={() => setRevision((n) => n + 1)}>
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} /> Refresh
        </button>
      </div>
      <form className="flex flex-wrap items-end gap-3" onSubmit={applySearch}>
        <label className="min-w-[180px] flex-1 text-xs font-medium text-coffee">
          Search
          <input className={field} type="search" maxLength={100} placeholder="Name, email or phone" value={search}
            onChange={(event) => setSearch(event.target.value)} />
        </label>
        <label className="min-w-[135px] text-xs font-medium text-coffee">
          Status
          <select className={field} value={query.active} onChange={(event) => setQuery((current) => ({
            ...current, active: event.target.value, page: 0,
          }))}>
            <option value="all">All statuses</option><option value="active">Active</option><option value="inactive">Inactive</option>
          </select>
        </label>
        {staff && <label className="min-w-[135px] text-xs font-medium text-coffee">
          Role
          <select className={field} value={query.role} onChange={(event) => setQuery((current) => ({
            ...current, role: event.target.value, page: 0,
          }))}>
            <option value="all">All staff roles</option>{roles.map((role) => <option key={role} value={role}>{roleLabel(role)}</option>)}
          </select>
        </label>}
        <div className="flex items-center gap-2">
          <button type="submit" className={primary}><Search size={16} /> Search</button>
          <button type="button" className={secondary} onClick={() => { setSearch(""); setQuery({ ...initialQuery }); }}>Clear</button>
        </div>
      </form>

      {loading ? <div className="flex min-h-[180px] items-center justify-center gap-2 text-sm text-coffee" role="status">
        <RefreshCw size={18} className="animate-spin" /> Loading {noun}…
      </div> : loadError ? <div className="py-8 text-center">
        <button type="button" className={secondary} onClick={() => setRevision((n) => n + 1)}>Try again</button>
      </div> : !items.length ? <div className="py-12 text-center">
        <Users className="mx-auto mb-3 text-coffee-light" size={32} />
        <p className="font-medium">No {noun} found</p>
        <p className="mt-1 text-sm text-muted">{staff && !query.search && query.active === "all" && query.role === "all"
          ? "Create a staff account to get started." : "Try another search or clear the filters."}</p>
      </div> : <>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-coffee-light/20 text-xs font-semibold uppercase tracking-wide text-muted">
              <tr><th className="p-3" scope="col">{staff ? "Staff member" : "Customer"}</th><th className="p-3" scope="col">Phone</th>
                <th className="p-3" scope="col">{staff ? "Role" : "Sign-in method"}</th><th className="p-3" scope="col">Status</th>
                <th className="p-3" scope="col">Joined</th><th className="p-3 text-right" scope="col">Actions</th></tr>
            </thead>
            <tbody>{items.map((account) => <tr key={account.id} className="border-b border-coffee-light/15 last:border-0 hover:bg-cream/35">
              <td className="p-3"><div className="flex min-w-[180px] items-center gap-3"><AccountAvatar account={account} />
                <div className="min-w-0"><p className="font-semibold text-espresso">{displayName(account)}</p>
                  <p className="mt-0.5 max-w-[240px] break-all text-xs text-muted">{account.email}</p></div></div></td>
              <td className="p-3 text-coffee">{account.phoneNumber || "—"}</td>
              <td className="p-3 text-coffee">{staff ? roleLabel(account.role) : account.authProvider === "GOOGLE" ? "Google" : "Email"}</td>
              <td className="p-3"><StatusBadge active={account.active} /></td>
              <td className="whitespace-nowrap p-3 text-muted">{formatDate(account.createdAt)}</td>
              <td className="p-3"><div className="flex flex-wrap justify-end gap-1.5">
                <button type="button" aria-label={"View " + displayName(account)} title="View details" className={secondary}
                  onClick={() => openModal({ kind: "details", account })}><Eye size={16} /></button>
                {staff && <button type="button" aria-label={"Edit " + displayName(account)} title="Edit staff" className={secondary}
                  onClick={() => openModal({ kind: "edit", account })}><Pencil size={16} /></button>}
                <button type="button" className={secondary + (account.active ? " text-red-700" : " text-emerald-700")}
                  onClick={() => openModal({ kind: "status", account })}>{account.active ? "Deactivate" : "Activate"}</button>
              </div></td>
            </tr>)}</tbody>
          </table>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-coffee-light/20 pt-4 text-xs text-muted">
          <span>Showing {query.page * PAGE_SIZE + 1}–{query.page * PAGE_SIZE + items.length} of {count(data.totalElements)} {noun}</span>
          <div className="flex items-center gap-2"><button type="button" className={secondary} aria-label="Previous page" disabled={query.page === 0}
            onClick={() => setQuery((current) => ({ ...current, page: current.page - 1 }))}><ChevronLeft size={16} /></button>
            <span>Page {query.page + 1} of {Math.max(1, data.totalPages)}</span>
            <button type="button" className={secondary} aria-label="Next page" disabled={query.page + 1 >= data.totalPages}
              onClick={() => setQuery((current) => ({ ...current, page: current.page + 1 }))}><ChevronRight size={16} /></button>
          </div>
        </div>
      </>}
    </section>

    {modal && <Modal key={modal.kind + (modal.account?.id || "")}
      title={modal.kind === "details" ? "Account details" : modal.kind === "create" ? "Create staff account" :
        modal.kind === "edit" ? "Edit staff account" : modal.account.active ? "Deactivate account?" : "Activate account?"}
      busy={busy} onClose={closeModal}>
      {modal.kind === "details" && <AccountDetails account={modal.account} onClose={closeModal} />}
      {(modal.kind === "create" || modal.kind === "edit") && <StaffForm account={modal.account} busy={busy} error={mutationError}
        onSave={saveStaff} onClose={closeModal} />}
      {modal.kind === "status" && <div className="space-y-4">
        <ErrorMessage>{mutationError}</ErrorMessage>
        <p className="text-sm leading-relaxed text-coffee">
          {modal.account.active
            ? <><strong>{displayName(modal.account)}</strong> will lose access to their account. Existing order and reservation records will be preserved.</>
            : <>Restore account access for <strong>{displayName(modal.account)}</strong>?</>}
        </p>
        <div className="flex flex-wrap justify-end gap-2">
          <button type="button" className={secondary} disabled={busy} onClick={closeModal}>Cancel</button>
          <button type="button" className={modal.account.active ? primary + " !bg-red-700 hover:!bg-red-800" : primary} disabled={busy}
            onClick={changeStatus}>{busy ? "Saving…" : modal.account.active ? "Deactivate account" : "Activate account"}</button>
        </div>
      </div>}
    </Modal>}
  </div>;
}
