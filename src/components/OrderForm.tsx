"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { useLang } from "@/lib/LangContext";
import { Send, CheckCircle2, User, Phone, Link, Weight, Truck, MessageSquare } from "lucide-react";

// ← Замените на свой номер WhatsApp (без + и пробелов)
const WA_NUMBER = "996505570405";

function buildWaMessage(form: {
  name: string; phone: string; link: string;
  weight: string; delivery: string; message: string;
}, locale: string) {
  const lines = [
    locale === "ky"
      ? "📦 *Жаңы буйрутма — КАРГО777*"
      : "📦 *Новая заявка — КАРГО777*",
    "",
    `👤 ${locale === "ky" ? "Аты" : "Имя"}: ${form.name}`,
    `📞 ${locale === "ky" ? "Телефон" : "Телефон"}: ${form.phone}`,
    form.link   ? `🔗 ${locale === "ky" ? "Шилтеме" : "Ссылка"}: ${form.link}` : null,
    form.weight ? `⚖️ ${locale === "ky" ? "Салмак" : "Вес"}: ${form.weight} кг` : null,
    form.delivery ? `🚚 ${locale === "ky" ? "Жеткирүү" : "Доставка"}: ${form.delivery}` : null,
    form.message  ? `💬 ${locale === "ky" ? "Кошумча" : "Примечание"}: ${form.message}` : null,
  ]
    .filter(Boolean)
    .join("\n");
  return encodeURIComponent(lines);
}

export default function OrderForm() {
  const { t, locale } = useLang();
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    name: "", phone: "", link: "", weight: "", delivery: "", message: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const text = buildWaMessage(form, locale);
    const url  = `https://wa.me/${WA_NUMBER}?text=${text}`;

    // Открываем WhatsApp в новой вкладке
    window.open(url, "_blank", "noopener,noreferrer");

    setSubmitted(true);
  };

  const inputClass =
    "w-full py-3 border rounded-xl text-sm focus:outline-none focus:border-gold-500/40 transition-all";

  return (
    <section id="contact" className="relative py-24 overflow-hidden" style={{ background: "var(--bg)" }}>
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gold-500/25 to-transparent" />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <span className="inline-block px-4 py-1.5 bg-gold-500/10 light:bg-gold-100 border border-gold-500/20
            light:border-gold-300 rounded-full text-gold-500 text-xs font-semibold tracking-widest uppercase mb-4">
            Order
          </span>
          <h2 className="text-4xl lg:text-5xl font-black mb-4" style={{ color: "var(--fg)" }}>
            {t.form.title}
          </h2>
          <p className="text-lg" style={{ color: "var(--fg-2)" }}>{t.form.subtitle}</p>

          {/* WhatsApp badge */}
          <div className="inline-flex items-center gap-2 mt-4 px-4 py-2 rounded-full
            bg-green-500/10 light:bg-green-50 border border-green-500/25 light:border-green-200
            text-green-500 text-sm font-medium">
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
            </svg>
            {locale === "ky"
              ? "Буйрутма WhatsApp аркылуу жөнөтүлөт"
              : "Заявка отправляется через WhatsApp"}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="relative p-8 rounded-3xl border backdrop-blur-xl overflow-hidden light:shadow-xl"
          style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}
        >
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-green-500/6 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-gold-500/6 rounded-full blur-3xl pointer-events-none" />

          {submitted ? (
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-center py-14 relative z-10"
            >
              <div className="w-20 h-20 bg-green-500/15 light:bg-green-100 rounded-full flex items-center justify-center mx-auto mb-5 border border-green-500/25">
                <svg viewBox="0 0 24 24" fill="currentColor" className="w-10 h-10 text-green-500">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                </svg>
              </div>
              <p className="text-xl font-bold text-green-500 mb-2">{t.form.success}</p>
              <p className="text-sm" style={{ color: "var(--fg-2)" }}>
                {locale === "ky"
                  ? "WhatsApp ачылды — «Жөнөтүү» баскычын басыңыз"
                  : "WhatsApp открылся — нажмите «Отправить»"}
              </p>
              <button
                onClick={() => { setSubmitted(false); setForm({ name:"",phone:"",link:"",weight:"",delivery:"",message:"" }); }}
                className="mt-6 px-5 py-2 rounded-xl border text-sm font-medium hover:bg-gold-500/10 transition-all"
                style={{ borderColor: "var(--border)", color: "var(--fg-2)" }}
              >
                {locale === "ky" ? "Жаңы буйрутма" : "Новая заявка"}
              </button>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-5">

              {(["name", "phone"] as const).map(field => {
                const Icon = field === "name" ? User : Phone;
                return (
                  <div key={field}>
                    <label className="block text-xs mb-1.5 font-medium" style={{ color: "var(--fg-2)" }}>
                      {t.form[field]}
                    </label>
                    <div className="relative">
                      <Icon size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 z-10" style={{ color: "var(--fg-3)" }} />
                      <input
                        type={field === "phone" ? "tel" : "text"}
                        required
                        placeholder={field === "phone" ? "+996 700 000 000" : ""}
                        value={form[field]}
                        onChange={e => setForm({ ...form, [field]: e.target.value })}
                        className={`${inputClass} pl-10 pr-4`}
                        style={{ background: "var(--input-bg)", borderColor: "var(--border)", color: "var(--fg)" }}
                      />
                    </div>
                  </div>
                );
              })}

              <div className="sm:col-span-2">
                <label className="block text-xs mb-1.5 font-medium" style={{ color: "var(--fg-2)" }}>{t.form.link}</label>
                <div className="relative">
                  <Link size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: "var(--fg-3)" }} />
                  <input type="text" placeholder="https://taobao.com/item/..." value={form.link}
                    onChange={e => setForm({ ...form, link: e.target.value })}
                    className={`${inputClass} pl-10 pr-4`}
                    style={{ background: "var(--input-bg)", borderColor: "var(--border)", color: "var(--fg)" }} />
                </div>
              </div>

              <div>
                <label className="block text-xs mb-1.5 font-medium" style={{ color: "var(--fg-2)" }}>{t.form.weight}</label>
                <div className="relative">
                  <Weight size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: "var(--fg-3)" }} />
                  <input type="number" min="0" placeholder="5" value={form.weight}
                    onChange={e => setForm({ ...form, weight: e.target.value })}
                    className={`${inputClass} pl-10 pr-4`}
                    style={{ background: "var(--input-bg)", borderColor: "var(--border)", color: "var(--fg)" }} />
                </div>
              </div>

              <div>
                <label className="block text-xs mb-1.5 font-medium" style={{ color: "var(--fg-2)" }}>{t.form.delivery}</label>
                <div className="relative">
                  <Truck size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 z-10" style={{ color: "var(--fg-3)" }} />
                  <select value={form.delivery} onChange={e => setForm({ ...form, delivery: e.target.value })}
                    className={`${inputClass} pl-10 pr-4 appearance-none`}
                    style={{ background: "var(--select-bg)", borderColor: "var(--border)", color: "var(--fg)" }}>
                    <option value="">—</option>
                    {t.form.deliveryTypes.map((d, i) => <option key={i} value={d}>{d}</option>)}
                  </select>
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs mb-1.5 font-medium" style={{ color: "var(--fg-2)" }}>{t.form.message}</label>
                <div className="relative">
                  <MessageSquare size={15} className="absolute left-3.5 top-3.5" style={{ color: "var(--fg-3)" }} />
                  <textarea rows={3} placeholder="..." value={form.message}
                    onChange={e => setForm({ ...form, message: e.target.value })}
                    className={`${inputClass} pl-10 pr-4 resize-none`}
                    style={{ background: "var(--input-bg)", borderColor: "var(--border)", color: "var(--fg)" }} />
                </div>
              </div>

              <div className="sm:col-span-2">
                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.02, boxShadow: "0 0 40px rgba(34,197,94,0.35)" }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full py-4 font-black text-base rounded-2xl shadow-lg flex items-center justify-center gap-2
                    bg-gradient-to-r from-green-600 to-green-500 text-white
                    shadow-green-500/25 hover:shadow-green-500/45 transition-all"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                  </svg>
                  {t.form.submit}
                </motion.button>

                <p className="text-center text-xs mt-3" style={{ color: "var(--fg-3)" }}>
                  {locale === "ky"
                    ? "Форма толтурулганда WhatsApp ачылат — «Жөнөтүү» дегенди бассаңыз болот"
                    : "После заполнения откроется WhatsApp с готовым сообщением — просто нажмите «Отправить»"}
                </p>
              </div>
            </form>
          )}
        </motion.div>
      </div>
    </section>
  );
}
