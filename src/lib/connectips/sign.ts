import "server-only";
import { createPrivateKey, createSign, type KeyObject } from "node:crypto";
import { readFileSync } from "node:fs";
import forge from "node-forge";

/**
 * Signs connectIPS token messages with the merchant's private key (SHA256withRSA, base64).
 *
 * The key comes from, in order:
 *   CONNECTIPS_PRIVATE_KEY_PEM      the key itself, PEM (newlines may be written as \n)
 *   CONNECTIPS_PFX_BASE64           the .pfx from NCHL, base64-encoded
 *   CONNECTIPS_PFX_PATH             path to the .pfx on the server's disk
 * with CONNECTIPS_PFX_PASSWORD for the .pfx. The key is loaded once, on the server, and never
 * leaves it: only signatures are sent to the browser.
 */
let key: KeyObject | undefined;

function loadKey(): KeyObject {
  if (key) return key;
  const pem = process.env.CONNECTIPS_PRIVATE_KEY_PEM;
  if (pem) return (key = createPrivateKey(pem.replace(/\\n/g, "\n")));

  const b64 = process.env.CONNECTIPS_PFX_BASE64;
  const file = process.env.CONNECTIPS_PFX_PATH;
  if (!b64 && !file) throw new Error("connectIPS signing key is not configured");
  const der = b64 ? forge.util.decode64(b64) : readFileSync(/* turbopackIgnore: true */ file!).toString("binary");
  const p12 = forge.pkcs12.pkcs12FromAsn1(forge.asn1.fromDer(der), process.env.CONNECTIPS_PFX_PASSWORD ?? "");
  const bags = {
    ...p12.getBags({ bagType: forge.pki.oids.pkcs8ShroudedKeyBag }),
    ...p12.getBags({ bagType: forge.pki.oids.keyBag }),
  };
  const bag = [...(bags[forge.pki.oids.pkcs8ShroudedKeyBag] ?? []), ...(bags[forge.pki.oids.keyBag] ?? [])][0];
  if (!bag?.key) throw new Error("No private key found in the connectIPS .pfx");
  return (key = createPrivateKey(forge.pki.privateKeyToPem(bag.key as forge.pki.rsa.PrivateKey)));
}

export function signToken(message: string): string {
  return createSign("RSA-SHA256").update(message, "utf8").sign(loadKey(), "base64");
}
