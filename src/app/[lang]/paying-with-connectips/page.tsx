import { fill } from "@/i18n/config";
import { formatNPR } from "@/lib/format";
import { maxTxnPaisa } from "@/lib/connectips/config";
import s from "@/components/shop/page.module.css";
import { InfoPage, infoMetadata } from "@/components/shop/InfoPage";

export const generateMetadata = ({ params }: PageProps<"/[lang]/paying-with-connectips">) => infoMetadata(params, "payInfo");

export default function Page({ params }: PageProps<"/[lang]/paying-with-connectips">) {
  return <InfoPage params={params} k="payInfo" after={(t) => <p className={s.fine}>{fill(t.checkout.limitWarn, { limit: formatNPR(maxTxnPaisa()) })}</p>} />;
}
