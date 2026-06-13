"use client";
import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Eye, EyeOff, Phone, Lock, User, PlaneTakeoff,
         MessageSquare, ArrowLeft, CheckCircle2, RefreshCw } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/AuthContext";

type Tab  = "login" | "register";
type Step = "phone" | "otp" | "details"; // register flow steps

// ─── OTP 4-box input ─────────────────────────────────────────────
function OtpInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  const handleKey = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !value[i] && i > 0) {
      inputs.current[i - 1]?.focus();
    }
  };

  const handleChange = (i: number, v: string) => {
    const digit = v.replace(/\D/g, "").slice(-1);
    const chars = value.split("").concat(["", "", "", ""]).slice(0, 4);
    chars[i] = digit;
    const next = chars.join("");
    onChange(next);
    if (digit && i < 3) setTimeout(() => inputs.current[i + 1]?.focus(), 10);
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const text = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 4);
    if (text.length === 4) {
      onChange(text);
      inputs.current[3]?.focus();
    }
    e.preventDefault();
  };

  return (
    <div className="flex gap-3 justify-center">
      {[0, 1, 2, 3].map(i => (
        <input
          key={i}
          ref={el => { inputs.current[i] = el; }}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={value[i] || ""}
          onChange={e => handleChange(i, e.target.value)}
          onKeyDown={e => handleKey(i, e)}
          onPaste={handlePaste}
          className={`w-14 h-14 text-center text-2xl font-black rounded-2xl border-2 transition-all
            focus:outline-none bg-gray-50 text-gray-900
            ${value[i]
              ? "border-blue-500 bg-blue-50 text-blue-700"
              : "border-gray-200 focus:border-blue-400"
            }`}
        />
      ))}
    </div>
  );
}

// ─── Countdown timer ─────────────────────────────────────────────
function Countdown({ seconds, onEnd }: { seconds: number; onEnd: () => void }) {
  const [left, setLeft] = useState(seconds);

  useEffect(() => {
    setLeft(seconds);
    const t = setInterval(() => setLeft(s => {
      if (s <= 1) { clearInterval(t); onEnd(); return 0; }
      return s - 1;
    }), 1000);
    return () => clearInterval(t);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seconds]);

  if (left === 0) return null;
  return (
    <span className="text-gray-400">
      повтор через <span className="font-bold text-blue-500">{left}с</span>
    </span>
  );
}

// ─── Main Auth Page ───────────────────────────────────────────────
export default function AuthPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [tab,  setTab]  = useState<Tab>("login");
  const [step, setStep] = useState<Step>("phone");

  // Shared fields
  const [phone,    setPhone]    = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);

  // Register-only fields
  const [fullName, setFullName] = useState("");
  const [otp,      setOtp]      = useState("");
  const [devCode,  setDevCode]  = useState<string | null>(null); // shown in dev mode
  const [canResend, setCanResend] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState("");

  const switchTab = (t: Tab) => {
    setTab(t); setStep("phone"); setError("");
    setOtp(""); setDevCode(null); setCanResend(false);
  };

  // ── Step 1: send OTP ────────────────────────────────────────────
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      const res = await api.auth.sendOtp(phone);
      setDevCode(res.devCode ?? null);
      setCanResend(false);
      setStep("otp");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ── Step 2: verify OTP → move to details ────────────────────────
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length !== 4) { setError("Введите 4-значный код"); return; }
    // We don't verify OTP separately — it's verified on final submit
    // Just move to next step
    setError("");
    setStep("details");
  };

  // ── Step 3: complete registration ────────────────────────────────
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      const res = await api.auth.register({ fullName, phone, password, otpCode: otp });
      login(res.token, res.user);
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message);
      // If OTP error → go back to OTP step
      if (err.message?.includes("код") || err.message?.includes("Код")) {
        setStep("otp"); setOtp("");
      }
    } finally {
      setLoading(false);
    }
  };

  // ── Login ────────────────────────────────────────────────────────
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      const res = await api.auth.login({ phone, password });
      login(res.token, res.user);
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const inputCls = `w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200
    focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400
    text-gray-900 placeholder-gray-400 bg-white text-sm transition-all`;

  // Step label for register
  const stepLabels: Record<Step, string> = {
    phone:   "Введите номер телефона",
    otp:     "Введите код подтверждения",
    details: "Завершите регистрацию",
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-100 to-blue-50 px-4">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm bg-white rounded-2xl shadow-xl shadow-black/8 overflow-hidden"
      >
        {/* Header */}
        <div className="px-8 pt-8 pb-6 text-center">
          <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl
            flex items-center justify-center mx-auto mb-4 shadow-lg shadow-blue-500/30">
            <PlaneTakeoff size={26} className="text-white" strokeWidth={2} />
          </div>
          <h1 className="text-2xl font-black text-gray-900">КАРГО 777</h1>
          <p className="text-sm text-gray-500 mt-1">Личный кабинет</p>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-100 mx-8">
          {(["login", "register"] as Tab[]).map(t => (
            <button key={t} onClick={() => switchTab(t)}
              className={`flex-1 py-3 text-sm font-semibold transition-all border-b-2 -mb-px ${
                tab === t
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-400 hover:text-gray-600"
              }`}>
              {t === "login" ? "Вход" : "Регистрация"}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="px-8 py-6">
          <AnimatePresence mode="wait">

            {/* ── LOGIN ── */}
            {tab === "login" && (
              <motion.form key="login"
                initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}
                onSubmit={handleLogin} className="flex flex-col gap-4"
              >
                <div className="relative">
                  <Phone size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input type="tel" required placeholder="0505 57 04 05"
                    value={phone} onChange={e => setPhone(e.target.value)} className={inputCls} />
                </div>
                <div className="relative">
                  <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input type={showPass ? "text" : "password"} required minLength={6}
                    placeholder="••••••••" value={password}
                    onChange={e => setPassword(e.target.value)} className={`${inputCls} pr-10`} />
                  <button type="button" onClick={() => setShowPass(s => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {error && <p className="text-sm text-red-500 bg-red-50 border border-red-100 rounded-xl px-3 py-2">{error}</p>}
                <button type="submit" disabled={loading}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl
                    shadow-lg shadow-blue-500/25 transition-all disabled:opacity-60">
                  {loading ? <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Вход...
                  </span> : "Войти"}
                </button>
              </motion.form>
            )}

            {/* ── REGISTER: STEP 1 — phone ── */}
            {tab === "register" && step === "phone" && (
              <motion.form key="reg-phone"
                initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}
                onSubmit={handleSendOtp} className="flex flex-col gap-4"
              >
                <div className="text-center mb-1">
                  <p className="text-xs text-gray-500">Шаг 1 из 3 — {stepLabels.phone}</p>
                  <div className="flex gap-1 justify-center mt-2">
                    {["phone","otp","details"].map((s, i) => (
                      <div key={s} className={`h-1 rounded-full transition-all ${
                        i === 0 ? "w-8 bg-blue-500" : "w-4 bg-gray-200"
                      }`} />
                    ))}
                  </div>
                </div>
                <div className="relative">
                  <Phone size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input type="tel" required placeholder="0505 57 04 05"
                    value={phone} onChange={e => setPhone(e.target.value)} className={inputCls} />
                </div>
                <p className="text-xs text-gray-400 -mt-2">
                  Отправим 4-значный код по SMS на этот номер
                </p>
                {error && <p className="text-sm text-red-500 bg-red-50 border border-red-100 rounded-xl px-3 py-2">{error}</p>}
                <button type="submit" disabled={loading}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl
                    shadow-lg shadow-blue-500/25 transition-all disabled:opacity-60 flex items-center justify-center gap-2">
                  {loading
                    ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Отправка...</>
                    : <><MessageSquare size={16} /> Получить код</>
                  }
                </button>
              </motion.form>
            )}

            {/* ── REGISTER: STEP 2 — OTP ── */}
            {tab === "register" && step === "otp" && (
              <motion.form key="reg-otp"
                initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}
                onSubmit={handleVerifyOtp} className="flex flex-col gap-5"
              >
                <div className="text-center">
                  <p className="text-xs text-gray-500">Шаг 2 из 3 — {stepLabels.otp}</p>
                  <div className="flex gap-1 justify-center mt-2">
                    {["phone","otp","details"].map((s, i) => (
                      <div key={s} className={`h-1 rounded-full transition-all ${
                        i <= 1 ? "w-8 bg-blue-500" : "w-4 bg-gray-200"
                      }`} />
                    ))}
                  </div>
                </div>

                {/* Phone display */}
                <div className="flex items-center justify-between bg-blue-50 rounded-xl px-4 py-2.5">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 size={15} className="text-blue-500" />
                    <span className="text-sm font-semibold text-blue-800">{phone}</span>
                  </div>
                  <button type="button" onClick={() => { setStep("phone"); setOtp(""); setDevCode(null); }}
                    className="text-xs text-blue-500 hover:underline flex items-center gap-1">
                    <ArrowLeft size={11} /> Изменить
                  </button>
                </div>

                {/* Dev mode code hint */}
                {devCode && (
                  <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-center">
                    <p className="text-xs text-amber-700 font-semibold mb-1">🛠 Режим разработки</p>
                    <p className="text-xs text-amber-600">Ваш код (SMS не отправляется):</p>
                    <p className="text-2xl font-black text-amber-800 tracking-widest mt-1">{devCode}</p>
                  </div>
                )}

                <div>
                  <p className="text-xs text-gray-500 text-center mb-3">
                    Код отправлен на {phone}
                  </p>
                  <OtpInput value={otp} onChange={setOtp} />
                </div>

                {error && <p className="text-sm text-red-500 bg-red-50 border border-red-100 rounded-xl px-3 py-2 text-center">{error}</p>}

                <button type="submit" disabled={otp.length !== 4}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl
                    shadow-lg shadow-blue-500/25 transition-all disabled:opacity-40">
                  Подтвердить код →
                </button>

                {/* Resend */}
                <p className="text-xs text-center text-gray-400">
                  Не получили код?{" "}
                  {canResend
                    ? <button type="button" onClick={async () => {
                        setError(""); setLoading(true);
                        try {
                          const r = await api.auth.sendOtp(phone);
                          setDevCode(r.devCode ?? null);
                          setCanResend(false); setOtp("");
                        } catch (e: any) { setError(e.message); }
                        finally { setLoading(false); }
                      }} className="text-blue-500 font-semibold hover:underline flex items-center gap-1 inline-flex">
                        <RefreshCw size={11} /> Отправить снова
                      </button>
                    : <Countdown seconds={60} onEnd={() => setCanResend(true)} />
                  }
                </p>
              </motion.form>
            )}

            {/* ── REGISTER: STEP 3 — details ── */}
            {tab === "register" && step === "details" && (
              <motion.form key="reg-details"
                initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}
                onSubmit={handleRegister} className="flex flex-col gap-4"
              >
                <div className="text-center mb-1">
                  <p className="text-xs text-gray-500">Шаг 3 из 3 — {stepLabels.details}</p>
                  <div className="flex gap-1 justify-center mt-2">
                    {["phone","otp","details"].map((s, i) => (
                      <div key={s} className="h-1 w-8 rounded-full bg-blue-500" />
                    ))}
                  </div>
                </div>

                {/* Phone confirmed */}
                <div className="flex items-center gap-2 bg-green-50 border border-green-100 rounded-xl px-4 py-2.5">
                  <CheckCircle2 size={15} className="text-green-500 flex-shrink-0" />
                  <span className="text-sm text-green-800 font-semibold">{phone} — подтверждён ✓</span>
                </div>

                <div className="relative">
                  <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input type="text" required placeholder="Айбек Токтосунов"
                    value={fullName} onChange={e => setFullName(e.target.value)} className={inputCls} />
                </div>

                <div className="relative">
                  <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input type={showPass ? "text" : "password"} required minLength={6}
                    placeholder="Придумайте пароль" value={password}
                    onChange={e => setPassword(e.target.value)} className={`${inputCls} pr-10`} />
                  <button type="button" onClick={() => setShowPass(s => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>

                <p className="text-xs text-gray-400 -mt-2">Минимум 6 символов</p>

                {error && <p className="text-sm text-red-500 bg-red-50 border border-red-100 rounded-xl px-3 py-2">{error}</p>}

                <button type="submit" disabled={loading}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl
                    shadow-lg shadow-blue-500/25 transition-all disabled:opacity-60">
                  {loading
                    ? <span className="flex items-center justify-center gap-2">
                        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Создание аккаунта...
                      </span>
                    : "Зарегистрироваться"}
                </button>
              </motion.form>
            )}

          </AnimatePresence>
        </div>

        {/* Back link */}
        <div className="px-8 pb-6 text-center">
          <a href="/" className="text-xs text-gray-400 hover:text-blue-500 transition-colors">
            ← На главную
          </a>
        </div>
      </motion.div>
    </div>
  );
}
