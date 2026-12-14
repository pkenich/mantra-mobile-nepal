"use client";

import { useSearchParams } from "next/navigation";
import { useActionState } from "react";
import type { Locale } from "@/i18n/config";
import type { Dict } from "@/i18n/en";
import { Button, Field, Input } from "@/components/ds/primitives";
import s from "@/components/shop/page.module.css";
import { trackOrder } from "./actions";

export function MissingNotice({ text }: { text: string }) {
  return useSearchParams().get("missing") ? <p className={s.notice}>{text}</p> : null;
}

export function TrackForm({ lang, t }: { lang: Locale; t: Dict["track"] }) {
  const [state, action, pending] = useActionState(trackOrder, { notFound: false });
  return (
    <form action={action} className={s.form}>
      <input type="hidden" name="lang" value={lang} />
      <Field id="tr-code" label={t.code} hint={t.codeHint}>
        <Input id="tr-code" name="code" required autoCapitalize="characters" autoComplete="off" spellCheck={false} aria-describedby="tr-code-hint" />
      </Field>
      <Field id="tr-phone" label={t.phone}>
        <Input id="tr-phone" name="phone" type="tel" inputMode="tel" required autoComplete="tel" />
      </Field>
      {state.notFound ? (
        <p className={s.error} role="alert">
          {t.notFound}
        </p>
      ) : null}
      <Button type="submit" disabled={pending}>
        {t.submit}
      </Button>
    </form>
  );
}
