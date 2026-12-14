/** Public site settings. Values come from environment variables; see .env.example. */

export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

const waNumber = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").replace(/\D/g, "");

/** WhatsApp contact. Until a number is configured the button shows a visible placeholder. */
export const whatsapp = waNumber
  ? {
      display: `+${waNumber.slice(0, 3)} ${waNumber.slice(3, 5)}${waNumber.slice(5, 8)} ${waNumber.slice(8)}`.trim(),
      href: `https://wa.me/${waNumber}`,
    }
  : { display: "+977 [NUMBER]", href: "#" };
