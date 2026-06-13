"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/lib/AuthContext";
import { api, Package } from "@/lib/api";
import {
  Copy, Check, Plus, Trash2, LogOut, Package as PackageIcon,
  User, Lock, QrCode, Home, Loader2
} from "lucide-react";
import { TrackingTimeline } from "@/components/TrackingTimeline";

// ── Warehouse address block ───────────────────────────────────────
function WarehouseAddress({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  const address = [
    `工-${code}`,
    "19884502636",
    "浙江省金华市义乌市学院路宗塘1区78幢二单元 一楼仓库",
    `货号-${code}`,
  ].join("\n");

  const copy = () => {
    navigator.clipboard.writeText(address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
      <h3 className="font-bold text-gray-900 mb-3">Адрес склада</h3>
      <div className="space-y-1 text-sm mb-4">
        <p className="font-mono text-gray-800">工-{code}</p>
        <p className="text-orange-500 font-mono">19884502636</p>
        <p className="text-gray-600">浙江省金华市义乌市学院路宗塘1区78幢二单元 一楼仓库</p>
        <p className="font-mono text-gray-800">货号-{code}</p>
      </div>
      <button
        onClick={copy}
        className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700
          text-white text-sm font-semibold rounded-xl transition-all"
      >
        {copied ? <><Check size={14} /> Скопировано</> : <><Copy size={14} /> Скопировать</>}
      </button>

      <div className="mt-5 p-4 bg-blue-50 rounded-xl border border-blue-100 text-sm text-gray-700 leading-relaxed">
        <p>Саламатсызбы КАРГО 777 каргого кош келдиңиз.</p>
        <p>Ар дайым сиз менен байланышта болобуз.</p>
        <p className="mt-1"><span className="font-bold">Каргонун дареги:</span> г.Бишкек, Токолдош 3а</p>
        <p>
          <span className="font-bold">Каргонун вотсап номери: </span>
          <a href="tel:+996505570405" className="text-blue-600 font-medium">996505570405</a>
        </p>
      </div>

      <div className="mt-4 p-4 bg-purple-50 rounded-xl border border-purple-100 text-sm">
        <p className="font-semibold text-purple-900 mb-1">
          Для уведомлений о статусе заказов
        </p>
        <p className="text-purple-700">
          Перейдите по ссылке:{" "}
          <a href="https://t.me/kgz_logistics_bot" target="_blank" rel="noopener noreferrer"
            className="underline font-medium">@kgz_logistics_bot</a>
          {" "}и нажмите <span className="font-mono bg-purple-100 px-1 rounded">/start</span>
        </p>
      </div>
    </div>
  );
}

// ── Add package form ──────────────────────────────────────────────
function AddPackageForm({ onAdded }: { onAdded: () => void }) {
  const [track, setTrack]   = useState("");
  const [name, setName]     = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError]   = useState("");
  const [showHint, setShowHint] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!track.trim()) return;
    setLoading(true); setError("");
    try {
      await api.packages.add({ trackCode: track.trim(), itemName: name.trim() || undefined });
      setTrack(""); setName("");
      onAdded();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-blue-100 shadow-sm p-5 mb-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <Plus size={16} className="text-white" />
          </div>
          <h3 className="font-bold text-gray-900">Добавить посылку</h3>
        </div>
        <button
          type="button"
          onClick={() => setShowHint(h => !h)}
          className="text-xs text-blue-500 hover:underline"
        >
          Что такое трек-код?
        </button>
      </div>

      {/* Hint box */}
      {showHint && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          className="mb-4 p-4 bg-blue-50 rounded-xl border border-blue-100 text-sm text-gray-700 leading-relaxed"
        >
          <p className="font-semibold text-blue-800 mb-1">📦 Трек-код — это номер отслеживания посылки</p>
          <p className="text-gray-600 mb-2">
            Когда вы покупаете товар на <strong>Taobao, 1688, AliExpress</strong> — продавец
            отправляет его на наш склад в Китае и присылает вам номер отслеживания (трек-код).
          </p>
          <p className="text-gray-600 mb-1">Примеры трек-кодов:</p>
          <div className="flex flex-wrap gap-2">
            {["CN123456789", "JT1234567890", "YT2345678901", "SF1234567890"].map(ex => (
              <span key={ex} className="font-mono text-xs bg-white border border-blue-200 px-2 py-1 rounded-lg text-blue-700">
                {ex}
              </span>
            ))}
          </div>
          <p className="text-gray-500 text-xs mt-2">
            💡 Если продавец не дал трек-код — напишите нам в WhatsApp, мы найдём посылку по вашему коду <strong>{""}</strong>
          </p>
        </motion.div>
      )}

      <form onSubmit={submit} className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <label className="block text-xs text-gray-500 mb-1">
            Трек-код (номер отслеживания) <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            required
            placeholder="CN123456789"
            value={track}
            onChange={e => setTrack(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-900
              focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 bg-gray-50"
          />
        </div>
        <div className="flex-1">
          <label className="block text-xs text-gray-500 mb-1">Название товара (необязательно)</label>
          <input
            type="text"
            placeholder="Кроссовки Nike"
            value={name}
            onChange={e => setName(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-900
              focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 bg-gray-50"
          />
        </div>
        <div className="flex items-end">
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold
              rounded-xl text-sm transition-all disabled:opacity-60 flex items-center gap-1.5 whitespace-nowrap"
          >
            {loading ? <Loader2 size={14} className="animate-spin" /> : null}
            Добавить
          </button>
        </div>
      </form>
      {error && <p className="text-red-500 text-xs mt-2">{error}</p>}
    </div>
  );
}

// ── Package list with timeline ────────────────────────────────────
function PackageList({ packages, onDelete }: { packages: Package[]; onDelete: (id: number) => void }) {
  if (!packages.length) {
    return (
      <div className="text-center py-12 text-gray-400">
        <PackageIcon size={40} className="mx-auto mb-3 opacity-30" />
        <p className="text-sm">Посылок пока нет</p>
        <p className="text-xs mt-1">Добавьте трек-код выше</p>
      </div>
    );
  }
  return (
    <div className="space-y-4">
      {packages.map((pkg, i) => (
        <motion.div
          key={pkg.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.06 }}
          className="relative"
        >
          <TrackingTimeline pkg={pkg} />
          <button
            onClick={() => onDelete(pkg.id)}
            className="absolute top-4 right-4 text-gray-200 hover:text-red-400 transition-colors"
            title="Удалить"
          >
            <Trash2 size={14} />
          </button>
        </motion.div>
      ))}
    </div>
  );
}

// ── Change password tab ───────────────────────────────────────────
function ChangePasswordTab() {
  const [form, setForm] = useState({ oldPassword: "", newPassword: "", confirm: "" });
  const [loading, setLoading] = useState(false);
  const [msg, setMsg]   = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.newPassword !== form.confirm) {
      return setMsg({ type: "err", text: "Пароли не совпадают" });
    }
    setLoading(true); setMsg(null);
    try {
      await api.auth.changePassword({ oldPassword: form.oldPassword, newPassword: form.newPassword });
      setMsg({ type: "ok", text: "Пароль успешно изменён" });
      setForm({ oldPassword: "", newPassword: "", confirm: "" });
    } catch (err: any) {
      setMsg({ type: "err", text: err.message });
    } finally {
      setLoading(false);
    }
  };

  const inputCls = "w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-900 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400";

  return (
    <form onSubmit={submit} className="max-w-sm flex flex-col gap-4">
      {(["oldPassword", "newPassword", "confirm"] as const).map(k => (
        <div key={k}>
          <label className="block text-xs font-semibold text-gray-600 mb-1.5">
            {{ oldPassword: "Текущий пароль", newPassword: "Новый пароль", confirm: "Повторите пароль" }[k]}
          </label>
          <input type="password" required minLength={6} value={form[k]}
            onChange={e => setForm(f => ({ ...f, [k]: e.target.value }))}
            className={inputCls} />
        </div>
      ))}
      {msg && (
        <p className={`text-sm ${msg.type === "ok" ? "text-green-600" : "text-red-500"}`}>{msg.text}</p>
      )}
      <button type="submit" disabled={loading}
        className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-sm transition-all disabled:opacity-60">
        {loading ? "Сохранение..." : "Сохранить"}
      </button>
    </form>
  );
}

// ── MAIN DASHBOARD ────────────────────────────────────────────────
type DashTab = "home" | "account" | "password";

export default function DashboardPage() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState<DashTab>("home");
  const [packages, setPackages] = useState<Package[]>([]);
  const [pkgLoading, setPkgLoading] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.push("/auth");
  }, [loading, user, router]);

  const loadPackages = async () => {
    setPkgLoading(true);
    try { setPackages(await api.packages.list()); }
    catch {}
    finally { setPkgLoading(false); }
  };

  useEffect(() => { if (user) loadPackages(); }, [user]);

  const deletePackage = async (id: number) => {
    try {
      await api.packages.delete(id);
      setPackages(ps => ps.filter(p => p.id !== id));
    } catch {}
  };

  if (loading || !user) {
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
        <a href="/" className="flex items-center gap-2">
          <div className="w-7 h-7 bg-blue-600 rounded-lg flex items-center justify-center">
            <span className="text-white text-xs font-black">K7</span>
          </div>
          <span className="font-bold text-gray-900 text-sm hidden sm:block">КАРГО 777</span>
        </a>
        <div className="flex items-center gap-3">
          {user.role === "ADMIN" && (
            <a href="/admin"
              className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg
                bg-amber-100 text-amber-700 hover:bg-amber-200 transition-colors">
              <span>⚡</span> Admin
            </a>
          )}
          <button onClick={logout}
            className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-red-500 transition-colors">
            <LogOut size={15} /> <span className="hidden sm:inline">Выйти</span>
          </button>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-6">

        {/* User code card */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-5 p-4 rounded-2xl flex items-center gap-3"
          style={{ background: "linear-gradient(135deg, #5B21B6, #7C3AED, #3B82F6)" }}
        >
          <div className="w-10 h-10 bg-white/15 rounded-xl flex items-center justify-center flex-shrink-0">
            <QrCode size={20} className="text-white" />
          </div>
          <div>
            <p className="text-white/70 text-xs">Ваш код</p>
            <p className="text-white font-black text-xl tracking-widest">{user.uniqueCode}</p>
          </div>
        </motion.div>

        {/* Tabs */}
        <div className="flex gap-2 mb-5 overflow-x-auto">
          {([
            { id: "home",    label: "Главная",        Icon: Home    },
            { id: "account", label: "Учётная запись", Icon: User    },
            { id: "password",label: "Поменять пароль",Icon: Lock    },
          ] as { id: DashTab; label: string; Icon: any }[]).map(({ id, label, Icon }) => (
            <button key={id} onClick={() => setTab(id)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold
                whitespace-nowrap transition-all ${
                tab === id
                  ? "bg-blue-600 text-white shadow-md shadow-blue-500/25"
                  : "bg-white text-gray-500 hover:bg-gray-100 border border-gray-200"
              }`}>
              <Icon size={14} />
              {label}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <AnimatePresence mode="wait">
          <motion.div key={tab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
          >
            {tab === "home" && (
              <div>
                <AddPackageForm onAdded={loadPackages} />
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-gray-900">Мои посылки</h3>
                    <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                      {packages.length}
                    </span>
                  </div>
                  {pkgLoading
                    ? <div className="text-center py-8"><Loader2 size={24} className="animate-spin text-blue-400 mx-auto" /></div>
                    : <PackageList packages={packages} onDelete={deletePackage} />
                  }
                </div>
                <div className="mt-4">
                  <WarehouseAddress code={user.uniqueCode} />
                </div>
              </div>
            )}

            {tab === "account" && (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h3 className="font-bold text-gray-900 mb-5">Учётная запись</h3>
                <div className="space-y-4">
                  {[
                    { label: "ФИО",             value: user.fullName },
                    { label: "Телефон",          value: "+" + user.phone },
                    { label: "Уникальный код",   value: user.uniqueCode },
                    { label: "Дата регистрации", value: new Date(user.createdAt).toLocaleDateString("ru-RU") },
                  ].map(({ label, value }) => (
                    <div key={label} className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0">
                      <span className="text-sm text-gray-500">{label}</span>
                      <span className="text-sm font-semibold text-gray-900">{value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === "password" && (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h3 className="font-bold text-gray-900 mb-5">Поменять пароль</h3>
                <ChangePasswordTab />
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
