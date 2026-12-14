"use client";

import { useActionState } from "react";
import { addImeiAction, type ImeiState } from "../actions";
import s from "../admin.module.css";

export function AddImei({ variants }: { variants: { value: string; label: string }[] }) {
  const [state, action, pending] = useActionState(addImeiAction, {} as ImeiState);
  return (
    <form action={action} className={s.panel} style={{ maxWidth: 720 }}>
      <strong>Add a phone</strong>
      <div className={s.row}>
        <input name="imei" required inputMode="numeric" pattern="\d{15}" placeholder="IMEI 1 (15 digits)" className={s.inlineInput} style={{ width: 200 }} aria-label="IMEI 1" />
        <input name="imei2" inputMode="numeric" pattern="\d{15}" placeholder="IMEI 2 (optional)" className={s.inlineInput} style={{ width: 200 }} aria-label="IMEI 2" />
        <select name="variant" className={s.inlineInput} style={{ width: 320 }} aria-label="Phone">
          {variants.map((v) => (
            <option key={v.value} value={v.value}>
              {v.label}
            </option>
          ))}
        </select>
        <button className={s.chip} disabled={pending}>
          Add
        </button>
      </div>
      {state.error ? <p className={s.error}>{state.error}</p> : null}
      {state.ok ? <p className={s.muted}>Added {state.ok}.</p> : null}
    </form>
  );
}
