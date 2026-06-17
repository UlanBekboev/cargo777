"use client";
import { useEffect, useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/lib/AuthContext";
import { api, AdminPackage, AdminUser, AdminStats } from "@/lib/api";
import {
  Package, Users, Search, ChevronDown,
  Loader2, LogOut, CheckCircle2, Clock, Plane,
  RefreshCw, Shield, Plus, UserCheck, X, Download,
} from "lucide-react";

// ─── Status config ────────────────────────────────────────────────
const STATUSES = [
  { key: "pending",    label: "Ожидает",          color: "bg-gray-100 text-gray-600",     dot: "bg-gray-400"   },
  { key: "in_china",   label: "Склад КНР",         color: "bg-blue-100 text-blue-700",     dot: "bg-blue-500"   },
  { key: "in_transit", label: "В пути",            color: "bg-amber-100 text-amber-700",   dot: "bg-amber-500"  },
  { key: "in_bishkek", label: "В Бишкеке",         color: "bg-purple-100 text-purple-700", dot: "bg-purple-500" },
  { key: "delivered",  label: "Выдан",             color: "bg-green-100 text-green-700",   dot: "bg-green-500"  },
];

const STATUS_MAP = Object.fromEntries(STATUSES.map(s => [s.key, s]));

// ─── Stat Card ────────────────────────────────────────────────────
function StatCard({ label, value, icon: Icon, color }: {
  label: string; value: number; icon: any; color: string;
}) {
  const [displayed, setDisplayed] = useState(0);

  useEffect(() => {
    // Quick count-up animation
    if (value === 0) { setDisplayed(0); return; }
    const start = performance.now();
    const duration = 600;
    const prev = displayed;
    const frame = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3); // ease-out cubic
      setDisplayed(Math.round(prev + (value - prev) * eased));
      if (t < 1) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-center gap-4"
    >
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
        <Icon size={22} className="text-white" />
      </div>
      <div>
        <p className="text-2xl font-black text-gray-900">{displayed}</p>
        <p className="text-sm text-gray-500">{label}</p>
      </div>
    </motion.div>
  );
}

// ─── Status Dropdown ─────────────────────────────────────────────
function StatusDropdown({ current, onSelect, loading }: {
  current: string; onSelect: (s: string) => void; loading: boolean;
}) {
  const [open, setOpen] = useState(false);
  const cur = STATUS_MAP[current] || STATUSES[0];

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(o => !o)}
        disabled={loading}
        className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold
          border transition-all ${cur.color} border-transparent hover:border-current/20`}
      >
        {loading
          ? <Loader2 size={11} className="animate-spin" />
          : <span className={`w-1.5 h-1.5 rounded-full ${cur.dot}`} />}
        {cur.label}
        <ChevronDown size={11} className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="absolute right-0 top-full mt-1 bg-white border border-gray-200 rounded-xl
              shadow-xl z-20 overflow-hidden min-w-[160px]"
          >
            {STATUSES.map(s => (
              <button
                key={s.key}
                onClick={() => { onSelect(s.key); setOpen(false); }}
                className={`w-full flex items-center gap-2 px-3 py-2.5 text-xs font-semibold
                  hover:bg-gray-50 transition-colors text-left
                  ${s.key === current ? "bg-blue-50 text-blue-700" : "text-gray-700"}`}
              >
                <span className={`w-2 h-2 rounded-full flex-shrink-0 ${s.dot}`} />
                {s.label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Add Package For User Form ────────────────────────────────────
function AddPackageForUserForm({ onAdded }: { onAdded: () => void }) {
  const [open, setOpen]       = useState(false);
  const [query, setQuery]     = useState("");
  const [foundUser, setFound] = useState<{ id: number; fullName: string; phone: string; uniqueCode: string } | null>(null);
  const [searching, setSearching] = useState(false);
  const [trackCode, setTrack] = useState("");
  const [itemName, setItem]   = useState("");
  const [status, setStatus]   = useState("pending");
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");
  const [success, setSuccess] = useState("");

  const searchUser = async () => {
    if (!query.trim()) return;
    setSearching(true); setFound(null); setError("");
    try {
      const u = await api.admin.findUser(query.trim());
      if (u) setFound(u);
      else setError("Клиент не найден. Попробуйте код (KG-ABC-12345) или номер телефона.");
    } catch { setError("Ошибка поиска"); }
    finally { setSearching(false); }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackCode.trim()) return;
    setLoading(true); setError(""); setSuccess("");
    try {
      await api.admin.addPackageForUser({
        userQuery: query.trim(),
        trackCode: trackCode.trim(),
        itemName:  itemName.trim() || undefined,
        status,
      });
      setTrack(""); setItem(""); setStatus("pending"); setFound(null); setQuery("");
      setSuccess("✅ Посылка добавлена!");
      onAdded();
      setTimeout(() => { setSuccess(""); setOpen(false); }, 2000);
    } catch (err: any) {
      setError(err.message);
    } finally { setLoading(false); }
  };

  return (
    <div className="mb-5">
      <button
        onClick={() => setOpen(o => !o)}
        className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all ${
          open
            ? "bg-green-600 text-white shadow-md shadow-green-500/25"
            : "bg-white border border-gray-200 text-gray-600 hover:border-green-300 hover:text-green-600"
        }`}
      >
        {open ? <X size={15} /> : <Plus size={15} />}
        Добавить посылку клиенту
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="mt-3 bg-white rounded-2xl border border-green-100 shadow-sm p-5">
              <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                <UserCheck size={16} className="text-green-600" />
                Добавить посылку клиенту
              </h3>

              {/* Step 1: Find user */}
              <div className="mb-4">
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                  Шаг 1 — Найти клиента (код KG-... или номер телефона)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="KG-ABC-12345 или 0505570405"
                    value={query}
                    onChange={e => { setQuery(e.target.value); setFound(null); }}
                    onKeyDown={e => e.key === "Enter" && (e.preventDefault(), searchUser())}
                    className="flex-1 px-3 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-900
                      bg-gray-50 focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-400"
                  />
                  <button
                    type="button"
                    onClick={searchUser}
                    disabled={searching || !query.trim()}
                    className="px-4 py-2.5 bg-gray-800 hover:bg-gray-900 text-white text-sm font-semibold
                      rounded-xl transition-all disabled:opacity-50 flex items-center gap-1.5"
                  >
                    {searching ? <Loader2 size={14} className="animate-spin" /> : <Search size={14} />}
                    Найти
                  </button>
                </div>

                {/* Found user card */}
                {foundUser && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-2 p-3 bg-green-50 border border-green-200 rounded-xl flex items-center gap-3"
                  >
                    <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center
                      text-white text-sm font-black flex-shrink-0">
                      {foundUser.fullName?.[0]?.toUpperCase() || "?"}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-green-900">{foundUser.fullName}</p>
                      <p className="text-xs text-green-700">
                        {foundUser.uniqueCode} · +{foundUser.phone}
                      </p>
                    </div>
                    <CheckCircle2 size={18} className="text-green-500 ml-auto flex-shrink-0" />
                  </motion.div>
                )}
              </div>

              {/* Step 2: Package details */}
              {foundUser && (
                <motion.form
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  onSubmit={submit}
                  className="space-y-3"
                >
                  <p className="text-xs font-semibold text-gray-600">Шаг 2 — Данные посылки</p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-1">
                      <label className="block text-xs text-gray-500 mb-1">
                        Трек-код <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="CN123456789"
                        value={trackCode}
                        onChange={e => setTrack(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-900
                          bg-gray-50 focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-400"
                      />
                    </div>
                    <div className="sm:col-span-1">
                      <label className="block text-xs text-gray-500 mb-1">Название товара</label>
                      <input
                        type="text"
                        placeholder="Кроссовки Nike"
                        value={itemName}
                        onChange={e => setItem(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-900
                          bg-gray-50 focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">Начальный статус</label>
                      <select
                        value={status}
                        onChange={e => setStatus(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-700
                          bg-gray-50 focus:outline-none focus:ring-2 focus:ring-green-500/30"
                      >
                        {STATUSES.map(s => (
                          <option key={s.key} value={s.key}>{s.label}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {error   && <p className="text-red-500 text-xs">{error}</p>}
                  {success && <p className="text-green-600 text-sm font-semibold">{success}</p>}

                  <button
                    type="submit"
                    disabled={loading}
                    className="px-5 py-2.5 bg-green-600 hover:bg-green-700 text-white font-bold
                      rounded-xl text-sm transition-all disabled:opacity-60 flex items-center gap-2"
                  >
                    {loading ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
                    Добавить посылку для {foundUser.fullName}
                  </button>
                </motion.form>
              )}

              {error && !foundUser && <p className="text-red-500 text-xs mt-2">{error}</p>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Packages Tab ────────────────────────────────────────────────
function PackagesTab({ onStatsRefresh }: { onStatsRefresh: () => void }) {
  const [packages, setPackages] = useState<AdminPackage[]>([]);
  const [loading, setLoading]   = useState(false);
  const [search, setSearch]     = useState("");
  const [filterStatus, setFilter] = useState("");
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.admin.packages({ search: search || undefined, status: filterStatus || undefined });
      setPackages(data);
    } finally { setLoading(false); }
  }, [search, filterStatus]);

  useEffect(() => { load(); }, [load]);

  const updateStatus = async (id: number, status: string) => {
    setUpdatingId(id);
    try {
      const updated = await api.admin.updateStatus(id, status);
      setPackages(ps => ps.map(p => p.id === id ? { ...p, status: updated.status } : p));
      onStatsRefresh(); // ← обновить статистику
    } catch {} finally { setUpdatingId(null); }
  };

  const handleAdded = () => {
    load();
    onStatsRefresh(); // ← обновить статистику после добавления
  };

  const [exporting, setExporting] = useState(false);
  const handleExport = async () => {
    setExporting(true);
    try { await api.admin.exportPackages(); } catch {} finally { setExporting(false); }
  };

  return (
    <div>
      {/* Add for user */}
      <AddPackageForUserForm onAdded={handleAdded} />

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Поиск: трек, имя, код клиента..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-900
              focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 bg-gray-50"
          />
        </div>
        <select
          value={filterStatus}
          onChange={e => setFilter(e.target.value)}
          className="px-3 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-700 bg-gray-50
            focus:outline-none focus:ring-2 focus:ring-blue-500/30"
        >
          <option value="">Все статусы</option>
          {STATUSES.map(s => <option key={s.key} value={s.key}>{s.label}</option>)}
        </select>
        <button onClick={handleExport} disabled={exporting}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-green-200
            bg-green-50 text-green-700 text-sm font-semibold hover:bg-green-100 transition-all
            disabled:opacity-60 flex-shrink-0">
          {exporting
            ? <Loader2 size={14} className="animate-spin" />
            : <Download size={14} />}
          Excel
        </button>
        <button
          onClick={load}
          className="px-3 py-2.5 rounded-xl border border-gray-200 text-gray-500 hover:text-blue-600
            hover:border-blue-300 transition-all bg-gray-50"
        >
          <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
        </button>
      </div>

      {/* Table */}
      {loading && !packages.length ? (
        <div className="text-center py-16"><Loader2 size={28} className="animate-spin text-blue-400 mx-auto" /></div>
      ) : packages.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <Package size={36} className="mx-auto mb-2 opacity-30" />
          <p className="text-sm">Посылок не найдено</p>
        </div>
      ) : (
        <div className="space-y-2">
          {packages.map((pkg, i) => (
            <motion.div
              key={pkg.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.03 }}
              className="bg-white rounded-xl border border-gray-100 p-4 flex flex-wrap items-center gap-3"
            >
              {/* Track */}
              <div className="flex-1 min-w-[160px]">
                <p className="font-mono text-sm font-bold text-gray-900">{pkg.trackCode}</p>
                {pkg.itemName && <p className="text-xs text-gray-500 truncate">{pkg.itemName}</p>}
              </div>

              {/* Client */}
              <div className="min-w-[140px]">
                <p className="text-sm font-semibold text-gray-800">{pkg.user.fullName}</p>
                <p className="text-xs text-gray-400 font-mono">{pkg.user.uniqueCode}</p>
              </div>

              {/* Phone */}
              <p className="text-xs text-gray-400 hidden lg:block">+{pkg.user.phone}</p>

              {/* Date */}
              <p className="text-xs text-gray-400 hidden md:block">
                {new Date(pkg.createdAt).toLocaleDateString("ru-RU")}
              </p>

              {/* Status dropdown */}
              <StatusDropdown
                current={pkg.status}
                onSelect={s => updateStatus(pkg.id, s)}
                loading={updatingId === pkg.id}
              />
            </motion.div>
          ))}
        </div>
      )}

      <p className="text-xs text-gray-400 mt-3 text-right">
        Найдено: {packages.length} посылок
      </p>
    </div>
  );
}

// ─── Users Tab ────────────────────────────────────────────────────
function UsersTab() {
  const [users, setUsers]     = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [promoting, setPromoting] = useState<number | null>(null);

  const load = async () => {
    setLoading(true);
    try { setUsers(await api.admin.users()); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const promote = async (id: number) => {
    setPromoting(id);
    try {
      await api.admin.makeAdmin(id);
      setUsers(us => us.map(u => u.id === id ? { ...u, role: "ADMIN" } : u));
    } catch {} finally { setPromoting(null); }
  };

  const [exporting, setExporting] = useState(false);
  const handleExport = async () => {
    setExporting(true);
    try { await api.admin.exportUsers(); } catch {} finally { setExporting(false); }
  };

  if (loading) return (
    <div className="text-center py-16"><Loader2 size={28} className="animate-spin text-blue-400 mx-auto" /></div>
  );

  return (
    <div>
      <div className="flex justify-end mb-4">
        <button onClick={handleExport} disabled={exporting}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-green-200
            bg-green-50 text-green-700 text-sm font-semibold hover:bg-green-100 transition-all
            disabled:opacity-60">
          {exporting
            ? <Loader2 size={14} className="animate-spin" />
            : <Download size={14} />}
          Экспорт в Excel
        </button>
      </div>
    <div className="space-y-2">
      {users.map((u, i) => (
        <motion.div
          key={u.id}
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.04 }}
          className="bg-white rounded-xl border border-gray-100 p-4 flex flex-wrap items-center gap-3"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-purple-500
            flex items-center justify-center text-white text-sm font-black flex-shrink-0">
            {u.fullName?.[0]?.toUpperCase() || "?"}
          </div>

          <div className="flex-1 min-w-[160px]">
            <div className="flex items-center gap-2">
              <p className="text-sm font-bold text-gray-900">{u.fullName}</p>
              {u.role === "ADMIN" && (
                <span className="px-1.5 py-0.5 bg-amber-100 text-amber-700 text-xs font-bold rounded-md">
                  ADMIN
                </span>
              )}
            </div>
            <p className="text-xs text-gray-400">+{u.phone}</p>
          </div>

          <p className="font-mono text-xs text-gray-500 hidden sm:block">{u.uniqueCode}</p>

          <div className="flex items-center gap-1.5">
            <Package size={12} className="text-gray-400" />
            <span className="text-xs text-gray-500">{u._count.packages}</span>
          </div>

          <p className="text-xs text-gray-400 hidden md:block">
            {new Date(u.createdAt).toLocaleDateString("ru-RU")}
          </p>

          {u.role !== "ADMIN" && (
            <button
              onClick={() => promote(u.id)}
              disabled={promoting === u.id}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-amber-200
                text-amber-600 hover:bg-amber-50 transition-all disabled:opacity-50"
            >
              {promoting === u.id
                ? <Loader2 size={11} className="animate-spin" />
                : "→ Admin"
              }
            </button>
          )}
        </motion.div>
      ))}
      <p className="text-xs text-gray-400 mt-3 text-right">
        Всего пользователей: {users.length}
      </p>
    </div>
    </div>
  );
}

// ─── MAIN ADMIN PAGE ──────────────────────────────────────────────
type AdminTab = "packages" | "users";

export default function AdminPage() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const [tab, setTab]     = useState<AdminTab>("packages");
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [statsKey, setStatsKey] = useState(0); // for animation trigger

  useEffect(() => {
    if (!loading) {
      if (!user) { router.push("/auth"); return; }
      if (user.role !== "ADMIN") { router.push("/dashboard"); return; }
    }
  }, [loading, user, router]);

  const refreshStats = useCallback(async () => {
    try {
      const fresh = await api.admin.stats();
      setStats(fresh);
      setStatsKey(k => k + 1); // trigger re-animation
    } catch {}
  }, []);

  useEffect(() => {
    if (user?.role === "ADMIN") refreshStats();
  }, [user, refreshStats]);

  if (loading || !user || user.role !== "ADMIN") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 size={32} className="animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top bar */}
      <div className="bg-white border-b border-gray-100 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-br from-amber-500 to-orange-600 rounded-lg
            flex items-center justify-center shadow-md">
            <Shield size={16} className="text-white" />
          </div>
          <div>
            <h1 className="font-black text-gray-900 text-sm">КАРГО 777 — Admin</h1>
            <p className="text-xs text-gray-400">Панель управления</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <a href="/dashboard" className="text-xs text-gray-400 hover:text-blue-500 transition-colors">
            Мой кабинет
          </a>
          <button
            onClick={logout}
            className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-red-500 transition-colors"
          >
            <LogOut size={15} />
          </button>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-6">

        {/* Stats */}
        {stats && (
          <div key={statsKey} className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-6">
            <StatCard label="Клиентов"  value={stats.users}    icon={Users}        color="bg-blue-500"   />
            <StatCard label="Посылок"   value={stats.packages} icon={Package}      color="bg-purple-500" />
            <StatCard label="Ожидают"   value={stats.byStatus.pending    ?? 0} icon={Clock}       color="bg-gray-400"   />
            <StatCard label="В пути"    value={(stats.byStatus.in_china ?? 0) + (stats.byStatus.in_transit ?? 0)} icon={Plane} color="bg-amber-500" />
            <StatCard label="Выданы"    value={stats.byStatus.delivered  ?? 0} icon={CheckCircle2} color="bg-green-500" />
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-2 mb-5">
          {([
            { id: "packages", label: "Посылки",      Icon: Package },
            { id: "users",    label: "Пользователи", Icon: Users   },
          ] as { id: AdminTab; label: string; Icon: any }[]).map(({ id, label, Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                tab === id
                  ? "bg-blue-600 text-white shadow-md shadow-blue-500/25"
                  : "bg-white text-gray-500 hover:bg-gray-100 border border-gray-200"
              }`}
            >
              <Icon size={15} />
              {label}
            </button>
          ))}
        </div>

        {/* Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
          >
            {tab === "packages" && <PackagesTab onStatsRefresh={refreshStats} />}
            {tab === "users"    && <UsersTab />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
