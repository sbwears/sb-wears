// Sends login codes on WhatsApp through Gupshup.
// https://docs.gupshup.io/reference/sending-authentication-template
const SEND_URL = "https://api.gupshup.io/wa/api/v1/template/msg";
const TIMEOUT_MS = 10 * 1000;

const SETTINGS = [
  "GUPSHUP_API_KEY",
  "GUPSHUP_APP_NAME",
  "GUPSHUP_SOURCE_NUMBER",
  "GUPSHUP_OTP_TEMPLATE_ID",
];

const setting = (name) => (process.env[name] || "").trim();
const digitsOnly = (value) => value.replace(/\D/g, "");

// Demo login (the code is shown on screen) only while no Gupshup setting exists.
// A half-finished setup must fail, never fall back to showing codes.
const isDemoLogin = () => SETTINGS.every((name) => !setting(name));

// `phoneNumber` is a 10-digit Indian number. Rejects unless Gupshup accepts the message.
const sendWhatsappOtp = async (phoneNumber, otp) => {
  const missing = SETTINGS.filter((name) => !setting(name));
  if (missing.length) throw new Error(`Missing settings: ${missing.join(", ")}`);

  const response = await fetch(SEND_URL, {
    method: "POST",
    headers: { apikey: setting("GUPSHUP_API_KEY") },
    body: new URLSearchParams({
      channel: "whatsapp",
      source: digitsOnly(setting("GUPSHUP_SOURCE_NUMBER")),
      destination: `91${phoneNumber}`,
      "src.name": setting("GUPSHUP_APP_NAME"),
      // The code is needed twice: for the message and for its "Copy code" button.
      template: JSON.stringify({
        id: setting("GUPSHUP_OTP_TEMPLATE_ID"),
        params: [otp, otp],
      }),
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });

  const result = await response.json().catch(() => ({}));
  if (!response.ok || result.status === "error" || !result.messageId) {
    throw new Error(
      `Gupshup answered ${response.status}: ${JSON.stringify(result.message ?? result)}`
    );
  }
};

module.exports = { isDemoLogin, sendWhatsappOtp };
