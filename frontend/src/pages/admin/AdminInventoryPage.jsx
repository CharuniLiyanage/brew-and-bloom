import { useEffect, useState } from "react";
import { Package, RefreshCw, Plus, AlertTriangle, BookOpen, History } from "lucide-react";
import AdminPageHeader from "../../components/admin/AdminPageHeader";
import api from "../../services/api";

const root = "/admin/inventory";
const emptyItem = { name: "", description: "", unit: "GRAM", reorderLevel: "0" };
const units = { GRAM: "g", MILLILITER: "ml", PIECE: "pcs" };
const field = "mt-1 w-full rounded-xl border border-coffee-light/30 bg-soft-white px-3 py-2.5 text-sm text-espresso focus:outline-none focus:ring-2 focus:ring-caramel/50";
const button = "rounded-xl bg-coffee px-4 py-2.5 text-sm font-semibold text-soft-white hover:bg-espresso disabled:opacity-50";
const secondary = "rounded-xl border border-coffee-light/40 px-3 py-2 text-sm font-medium text-coffee hover:bg-cream disabled:opacity-50";
const panel = "rounded-2xl border border-coffee-light/20 bg-soft-white p-5 shadow-soft";
const errorText = (e) => e.response?.data?.message || e.message || "Request failed.";
const number = (n) => Number(n).toLocaleString("en-LK", { maximumFractionDigits: 3 });
const label = (s) => s.replaceAll("_", " ").toLowerCase().replace(/^./, (x) => x.toUpperCase());

export default function AdminInventoryPage() {
  const [tab, setTab] = useState("stock");
  const [items, setItems] = useState([]);
  const [catalog, setCatalog] = useState({ products: [], options: [] });
  const [history, setHistory] = useState({ content: [], totalPages: 0, totalElements: 0 });
  const [page, setPage] = useState(0);
  const [historyItem, setHistoryItem] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [revision, setRevision] = useState(0);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(null);
  const [stock, setStock] = useState(null);
  const [target, setTarget] = useState("PRODUCT");
  const [targetId, setTargetId] = useState("");
  const [scope, setScope] = useState("");
  const [recipe, setRecipe] = useState([]);
  const [recipeLoaded, setRecipeLoaded] = useState(false);

  useEffect(() => {
    let live = true;
    setLoading(true); setError("");
    Promise.all([api.get(root + "/items"), api.get(root + "/catalog")])
      .then(([a, b]) => { if (live) { setItems(a.data); setCatalog(b.data); } })
      .catch((e) => { if (live) setError(errorText(e)); })
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, [revision]);

  useEffect(() => {
    if (tab !== "history") return;
    let live = true;
    api.get(root + "/movements", { params: { page, size: 25, ...(historyItem ? { itemId: historyItem } : {}) } })
      .then((r) => { if (live) setHistory(r.data); })
      .catch((e) => { if (live) setError(errorText(e)); });
    return () => { live = false; };
  }, [tab, page, historyItem, revision]);

  const params = scope.startsWith("P:") ? { productId: scope.slice(2) }
    : scope.startsWith("S:") ? { sizeId: scope.slice(2) } : {};
  const recipeUrl = root + "/recipes/" + target + "/" + targetId;
  useEffect(() => {
    let live = true;
    setRecipeLoaded(false);
    setRecipe([]);
    if (tab !== "recipes" || !targetId) return;
    const requestParams = scope.startsWith("P:") ? { productId: scope.slice(2) }
      : scope.startsWith("S:") ? { sizeId: scope.slice(2) } : {};
    api.get(root + "/recipes/" + target + "/" + targetId, { params: requestParams })
      .then((r) => { if (live) { setRecipe(r.data.map((x) => ({ itemId: x.itemId, quantity: String(x.quantity) }))); setRecipeLoaded(true); } })
      .catch((e) => { if (live) setError(errorText(e)); });
    return () => { live = false; };
  }, [tab, target, targetId, scope, revision]);

  async function mutate(action, message, onSuccess) {
    setBusy(true); setError(""); setNotice("");
    try { await action(); onSuccess?.(); setNotice(message); setRevision((v) => v + 1); }
    catch (e) { setError(errorText(e)); }
    finally { setBusy(false); }
  }

  const active = items.filter((i) => i.active);
  const low = active.filter((i) => i.lowStock);
  const availableProducts = catalog.products;
  const allSizes = availableProducts.flatMap((p) => p.sizes.map((s) => ({ ...s, productName: p.name })));
  const targets = target === "PRODUCT" ? availableProducts : target === "SIZE" ? allSizes : catalog.options;
  const selectedTarget = targets.find((x) => x.id === targetId);
  const filtered = items.filter((i) => (i.name + " " + (i.description || "")).toLowerCase().includes(search.toLowerCase()));
  const targetLabel = (x) => target === "SIZE" ? x.productName + " · " + x.name : target === "OPTION" ? x.groupName + " · " + x.name : x.name;
  return (
    <div className="space-y-6">
      <AdminPageHeader title="Inventory" description="Manage ingredients, stock movements and menu recipes." icon={Package}
        actionLabel="Add ingredient" actionIcon={Plus} onAction={() => { setTab("stock"); setForm({ ...emptyItem }); setStock(null); }} />
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          ["Active ingredients", active.length, Package],
          ["Low stock", low.length, AlertTriangle],
          ["Tracked products", availableProducts.filter((p) => p.tracking).length, BookOpen],
        ].map(([title, count, Icon]) => <div key={title} className={panel}>
          <div className="flex items-center justify-between text-sm text-coffee">{title}<Icon size={20} /></div>
          <p className="mt-2 text-3xl font-semibold text-espresso">{count}</p>
        </div>)}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {[["stock", "Ingredients"], ["recipes", "Recipes"], ["history", "Movement history"]].map(([key, title]) =>
          <button key={key} onClick={() => { setTab(key); setError(""); setNotice(""); }} disabled={busy} className={tab === key ? button : secondary}>{title}</button>)}
        <button className={secondary + " ml-auto inline-flex items-center gap-2"} disabled={busy || loading} onClick={() => setRevision((v) => v + 1)}><RefreshCw size={16} /> Refresh</button>
      </div>
      {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">{error}</div>}
      {notice && <div role="status" className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">{notice}</div>}
      {loading && <p role="status" className="text-sm text-coffee">Loading inventory…</p>}
      {tab === "stock" && <>
        {form && <form className={panel + " space-y-4"} onSubmit={(e) => {
          e.preventDefault(); mutate(() => form.id ? api.put(root + "/items/" + form.id, form) : api.post(root + "/items", form), "Ingredient saved.", () => setForm(null));
        }}>
          <h2 className="text-lg font-semibold text-espresso">{form.id ? "Edit ingredient" : "Add ingredient"}</h2>
          <div className="grid gap-4 md:grid-cols-3">
            <label className="text-sm text-coffee">Name<input className={field} required maxLength={150} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
            <label className="text-sm text-coffee">Unit<select className={field} disabled={Boolean(form.id)} value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })}>
              <option value="GRAM">Grams</option><option value="MILLILITER">Milliliters</option><option value="PIECE">Pieces</option>
            </select></label>
            <label className="text-sm text-coffee">Reorder level<input className={field} type="number" required min="0" max="99999999999.999" step={form.unit === "PIECE" ? "1" : "0.001"} value={form.reorderLevel} onChange={(e) => setForm({ ...form, reorderLevel: e.target.value })} /></label>
          </div>
          <label className="block text-sm text-coffee">Description<textarea className={field} maxLength={500} value={form.description || ""} onChange={(e) => setForm({ ...form, description: e.target.value })}/></label>
          <div className="flex gap-2"><button className={button} disabled={busy}>Save ingredient</button><button type="button" className={secondary} onClick={() => setForm(null)}>Cancel</button></div>
        </form>}
        {stock && <form className={panel + " space-y-4"} onSubmit={(e) => {
          e.preventDefault(); mutate(() => api.post(root + "/items/" + stock.id + "/movements", { type: stock.type, quantity: stock.quantity, reason: stock.reason }), "Stock updated.", () => setStock(null));
        }}>
          <h2 className="text-lg font-semibold text-espresso">Update stock · {stock.name}</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="text-sm text-coffee">Movement<select className={field} value={stock.type} onChange={(e) => setStock({ ...stock, type: e.target.value })}>
              <option value="STOCK_IN">Stock in</option><option value="STOCK_OUT">Stock out</option><option value="WASTE">Waste</option><option value="ADJUSTMENT">Signed adjustment (+ / −)</option>
            </select></label>
            <label className="text-sm text-coffee">Quantity ({units[stock.unit]})<input className={field} required type="number" min={stock.type === "ADJUSTMENT" ? "-99999999999.999" : stock.unit === "PIECE" ? "1" : "0.001"} max="99999999999.999" step={stock.unit === "PIECE" ? "1" : "0.001"} value={stock.quantity} onChange={(e) => setStock({ ...stock, quantity: e.target.value })} /></label>
          </div>
          <label className="block text-sm text-coffee">Reason<textarea className={field} required maxLength={500} value={stock.reason} onChange={(e) => setStock({ ...stock, reason: e.target.value })}/></label>
          <div className="flex gap-2"><button className={button} disabled={busy}>Record movement</button><button type="button" className={secondary} onClick={() => setStock(null)}>Cancel</button></div>
        </form>}
        <div className={panel}>
          <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-semibold text-espresso">Ingredients</h2><input aria-label="Search ingredients" className={field + " sm:max-w-xs"} value={search} placeholder="Search ingredients" onChange={(e) => setSearch(e.target.value)} /></div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full whitespace-nowrap text-left text-sm"><thead className="border-b border-coffee-light/30 text-coffee"><tr>{["Ingredient", "Stock", "Reorder", "Status", "Actions"].map((x) => <th key={x} className="p-3">{x}</th>)}</tr></thead>
              <tbody>{filtered.map((i) => <tr key={i.id} className="border-b border-coffee-light/15">
                <td className="p-3 font-medium text-espresso">{i.name}</td><td className="p-3">{number(i.currentStock)} {units[i.unit]}</td><td className="p-3">{number(i.reorderLevel)} {units[i.unit]}</td>
                <td className="p-3"><span className={"rounded-full px-2.5 py-1 text-xs " + (!i.active ? "bg-gray-100 text-gray-600" : i.lowStock ? "bg-amber-100 text-amber-800" : "bg-green-100 text-green-800")}>{!i.active ? "Inactive" : i.lowStock ? "Low stock" : "In stock"}</span></td>
                <td className="p-3"><div className="flex gap-2">
                  <button disabled={busy} className={secondary} onClick={() => {setForm({ ...i }); setStock(null);}}>Edit</button>
                  <button disabled={busy || !i.active} className={secondary} onClick={() => {setStock({ ...i, type: "STOCK_IN", quantity: "", reason: "" }); setForm(null);}}>Stock</button>
                  <button disabled={busy} className={secondary} onClick={() => mutate(() => api.patch(root + "/items/" + i.id + "/active", null, { params: { active: !i.active } }), "Status updated.")}>{i.active ? "Deactivate" : "Activate"}</button>
                </div></td>
              </tr>)}</tbody>
            </table>
            {!loading && filtered.length === 0 && <p className="py-8 text-center text-sm text-coffee">No ingredients found.</p>}
          </div>
        </div>
      </>}
      {tab === "recipes" && <div className={panel + " space-y-4"}>
        <h2 className="text-lg font-semibold text-espresso">Menu recipes</h2>
        <p className="text-sm text-coffee">Define quantities per serving. Sized products need a complete recipe for each available size; options add ingredients. A scoped option recipe replaces its global recipe.</p>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="text-sm text-coffee">Recipe type<select disabled={busy} className={field} value={target} onChange={(e) => { setTarget(e.target.value); setTargetId(""); setScope(""); }}>
            <option value="PRODUCT">Product (no size)</option><option value="SIZE">Product size</option><option value="OPTION">Customization option</option>
          </select></label>
          <label className="text-sm text-coffee">Menu item<select disabled={busy} className={field} value={targetId} onChange={(e) => { setTargetId(e.target.value); setScope(""); }}>
            <option value="">Select menu item</option>{targets.map((x) => <option key={x.id} value={x.id}>{targetLabel(x)}</option>)}
          </select></label>
        </div>
        {target === "OPTION" && targetId && <label className="block text-sm text-coffee">Recipe scope<select disabled={busy} className={field} value={scope} onChange={(e) => setScope(e.target.value)}>
          <option value="">Global (default)</option>{availableProducts.map((p) => <option key={p.id} value={"P:" + p.id}>{p.name}</option>)}
          {allSizes.map((s) => <option key={s.id} value={"S:" + s.id}>{s.productName} · {s.name}</option>)}
        </select></label>}
        {selectedTarget && target !== "SIZE" && <div className="flex items-center justify-between rounded-xl bg-cream p-3 text-sm">
          <span>Automatic inventory tracking: <strong>{selectedTarget.tracking ? "On" : "Off"}</strong></span>
          <button className={secondary} disabled={busy || !recipeLoaded} onClick={() => mutate(() => api.patch(root + "/tracking/" + target + "/" + targetId, null, { params: { enabled: !selectedTarget.tracking } }), "Tracking preference saved.")}>{selectedTarget.tracking ? "Disable" : "Enable"}</button>
        </div>}
        {targetId && recipeLoaded && <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); mutate(() => api.put(recipeUrl, { ingredients: recipe }, { params }), "Recipe saved."); }}>
          {recipe.map((r, i) => <div key={i} className="grid items-end gap-2 sm:grid-cols-[1fr_150px_auto]">
            <label className="text-sm text-coffee">Ingredient<select className={field} required value={r.itemId} onChange={(e) => setRecipe(recipe.map((x, n) => n === i ? { ...x, itemId: e.target.value } : x))}>
              <option value="">Select ingredient</option>{active.map((item) => <option key={item.id} value={item.id} disabled={recipe.some((x, n) => n !== i && x.itemId === item.id)}>{item.name} ({units[item.unit]})</option>)}
            </select></label>
            <label className="text-sm text-coffee">Quantity<input required className={field} type="number" min={items.find((x) => x.id === r.itemId)?.unit === "PIECE" ? "1" : "0.001"} step={items.find((x) => x.id === r.itemId)?.unit === "PIECE" ? "1" : "0.001"} max="99999999999.999" value={r.quantity} onChange={(e) => setRecipe(recipe.map((x, n) => n === i ? { ...x, quantity: e.target.value } : x))}/></label>
            <button type="button" className={secondary} onClick={() => setRecipe(recipe.filter((_, n) => n !== i))}>Remove</button>
          </div>)}
          {recipe.length === 0 && <p className="text-sm text-coffee">No ingredients configured.</p>}
          <div className="flex gap-2 flex-wrap"><button type="button" className={secondary} disabled={busy || recipe.length >= Math.min(active.length, 100)} onClick={() => setRecipe([...recipe, { itemId: "", quantity: "" }])}>Add ingredient</button><button className={button} disabled={busy}>Save recipe</button></div>
        </form>}
      </div>}
      {tab === "history" && <div className={panel}>
        <div className="flex items-center justify-between flex-wrap gap-3"><h2 className="flex items-center gap-2 text-lg font-semibold text-espresso"><History size={20}/> Stock movement history</h2>
          <select aria-label="Filter movement history by ingredient" className={field + " sm:max-w-xs"} value={historyItem} onChange={(e) => { setHistoryItem(e.target.value); setPage(0); }}><option value="">All ingredients</option>{items.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}</select></div>
        <div className="mt-4 overflow-x-auto"><table className="w-full text-left text-sm"><thead className="border-b border-coffee-light/30 text-coffee"><tr>{["Time", "Ingredient", "Movement", "Change", "Balance", "Reason", "Recorded by"].map((x) => <th key={x} className="p-3">{x}</th>)}</tr></thead>
          <tbody>{history.content.map((m) => <tr key={m.id} className="border-b border-coffee-light/15"><td className="whitespace-nowrap p-3">{new Date(m.createdAt).toLocaleString("en-LK", { timeZone: "Asia/Colombo" })}</td><td className="p-3">{m.itemName}</td><td className="whitespace-nowrap p-3">{label(m.type)}</td><td className="p-3">{m.change > 0 ? "+" : ""}{number(m.change)} {units[m.unit]}</td><td className="p-3">{number(m.after)}</td><td className="min-w-44 p-3">{m.reason}</td><td className="p-3">{m.actor || "Automatic"}</td></tr>)}</tbody></table>
          {history.content.length === 0 && <p className="py-8 text-center text-coffee text-sm">No stock movements recorded.</p>}
        </div>
        <div className="mt-4 flex items-center justify-between gap-3 text-sm"><span>{history.totalElements} movements</span><div className="flex items-center gap-2"><button className={secondary} disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</button><span>{page + 1} / {Math.max(history.totalPages, 1)}</span><button className={secondary} disabled={page + 1 >= history.totalPages} onClick={() => setPage(page + 1)}>Next</button></div></div>
      </div>}
    </div>
  );
}
