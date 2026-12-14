import { InfoPage, infoMetadata } from "@/components/shop/InfoPage";

export const generateMetadata = ({ params }: PageProps<"/[lang]/returns">) => infoMetadata(params, "returns");

export default function Page({ params }: PageProps<"/[lang]/returns">) {
  return <InfoPage params={params} k="returns" />;
}
