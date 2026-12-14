import "server-only";

/**
 * connectIPS (NCHL) settings, from environment variables only. Nothing here is NEXT_PUBLIC_,
 * so none of it can reach the browser.
 *
 * VERIFY BEFORE GO-LIVE against doc.connectips.com and the merchant pack from NCHL:
 * endpoint paths, field lengths, TXNDATE format and the token message formats in client.ts.
 */
export type ConnectIpsConfig = {
  merchantId: string;
  appId: string;
  appName: string;
  /** Password for the validation API (HTTP Basic, user = appId). */
  appPassword: string;
  /** e.g. https://uat.connectips.com/connectipswebgw/loginpage */
  gatewayUrl: string;
  /** e.g. https://uat.connectips.com/connectipswebws/api/creditor/validatetxn */
  validationUrl: string;
  /** e.g. https://uat.connectips.com/connectipswebws/api/creditor/gettxndetail */
  detailUrl: string;
  /** Largest amount we offer to send through connectIPS in one transaction, paisa. */
  maxTxnPaisa: number;
};

const need = (k: string) => {
  const v = process.env[k];
  if (!v) throw new Error(`connectIPS is not configured: ${k} is missing (see .env.example)`);
  return v;
};

export function isConfigured(): boolean {
  return ["CONNECTIPS_MERCHANT_ID", "CONNECTIPS_APP_ID", "CONNECTIPS_APP_NAME", "CONNECTIPS_APP_PASSWORD", "CONNECTIPS_GATEWAY_URL", "CONNECTIPS_VALIDATION_URL"].every(
    (k) => !!process.env[k],
  ) && !!(process.env.CONNECTIPS_PRIVATE_KEY_PEM || process.env.CONNECTIPS_PFX_PATH || process.env.CONNECTIPS_PFX_BASE64);
}

export function getConfig(): ConnectIpsConfig {
  const validationUrl = need("CONNECTIPS_VALIDATION_URL");
  return {
    merchantId: need("CONNECTIPS_MERCHANT_ID"),
    appId: need("CONNECTIPS_APP_ID"),
    appName: need("CONNECTIPS_APP_NAME"),
    appPassword: need("CONNECTIPS_APP_PASSWORD"),
    gatewayUrl: need("CONNECTIPS_GATEWAY_URL"),
    validationUrl,
    detailUrl: process.env.CONNECTIPS_DETAIL_URL || validationUrl.replace(/validatetxn$/, "gettxndetail"),
    maxTxnPaisa: maxTxnPaisa(),
  };
}

/** Per-transaction ceiling we warn about. Banks set their own; confirm with NCHL and your bank. */
export function maxTxnPaisa(): number {
  const rupees = Number(process.env.CONNECTIPS_MAX_TXN_NPR || 200000);
  return Math.round(rupees * 100);
}
