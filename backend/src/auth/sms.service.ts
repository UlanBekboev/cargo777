import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class SmsService {
  private readonly logger = new Logger(SmsService.name);
  private readonly devMode = process.env.OTP_DEV_MODE === 'true';

  /** Send OTP — tries providers in order: Green API → SMSC.ru → dev fallback */
  async sendOtp(phone: string, code: string): Promise<{ devCode?: string }> {
    const message = `КАРГО 777: ваш код подтверждения *${code}*\nДействителен 5 минут.`;

    // ── Dev mode ─────────────────────────────────────────────────
    if (this.devMode) {
      this.logger.warn(`[DEV OTP] phone=+${phone} code=${code}`);
      return { devCode: code };
    }

    const greenId    = process.env.GREEN_API_ID;
    const greenToken = process.env.GREEN_API_TOKEN;
    const smscLogin  = process.env.SMSC_LOGIN;
    const smscPass   = process.env.SMSC_PASSWORD;

    // ── WhatsApp via Green API (priority) ────────────────────────
    if (greenId && greenToken) {
      await this.sendGreenApi(phone, message, greenId, greenToken);
      return {};
    }

    // ── SMS via SMSC.ru (fallback) ───────────────────────────────
    if (smscLogin && smscPass) {
      await this.sendSmsc(phone, `КАРГО 777: код ${code}. Действителен 5 минут.`, smscLogin, smscPass);
      return {};
    }

    // ── Nothing configured → dev fallback ───────────────────────
    this.logger.warn(`[OTP FALLBACK] No provider configured — code=${code}`);
    return { devCode: code };
  }

  /** Send any notification message (not OTP) — WhatsApp only */
  async sendNotification(phone: string, message: string): Promise<void> {
    const greenId    = process.env.GREEN_API_ID;
    const greenToken = process.env.GREEN_API_TOKEN;

    if (!greenId || !greenToken) {
      this.logger.warn(`[NOTIFY] Green API not configured — skipping notification to +${phone}`);
      return;
    }

    try {
      await this.sendGreenApi(phone, message, greenId, greenToken);
    } catch (err) {
      // Don't throw — notification failure must NOT break the main flow
      this.logger.error(`[NOTIFY] Failed to send WhatsApp to +${phone}: ${err}`);
    }
  }

  // ── Green API (WhatsApp) ──────────────────────────────────────
  private async sendGreenApi(
    phone: string,
    message: string,
    idInstance: string,
    apiToken: string,
  ) {
    // chatId format: 996XXXXXXXXX@c.us
    const chatId = `${phone}@c.us`;
    const url    = `https://api.green-api.com/waInstance${idInstance}/sendMessage/${apiToken}`;

    const res = await fetch(url, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ chatId, message }),
    });

    const json = await res.json().catch(() => ({}));

    if (!res.ok || json.error) {
      this.logger.error(`Green API error: ${JSON.stringify(json)}`);
      throw new Error('Ошибка отправки WhatsApp. Попробуйте позже.');
    }

    this.logger.log(`WhatsApp OTP sent via Green API to +${phone} (idMessage: ${json.idMessage})`);
  }

  // ── SMSC.ru (SMS) ─────────────────────────────────────────────
  private async sendSmsc(
    phone: string,
    message: string,
    login: string,
    password: string,
  ) {
    const url = new URL('https://smsc.ru/sys/send.php');
    url.searchParams.set('login',   login);
    url.searchParams.set('psw',     password);
    url.searchParams.set('phones',  `+${phone}`);
    url.searchParams.set('mes',     message);
    url.searchParams.set('charset', 'utf-8');
    url.searchParams.set('fmt',     '3');

    const res  = await fetch(url.toString());
    const json = await res.json().catch(() => ({}));

    if (json.error) {
      this.logger.error(`SMSC error ${json.error_code}: ${json.error}`);
      throw new Error('Ошибка отправки SMS. Попробуйте позже.');
    }
    this.logger.log(`SMS sent via SMSC.ru to +${phone}`);
  }
}
