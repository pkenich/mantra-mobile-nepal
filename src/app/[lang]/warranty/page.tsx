import { InfoPage, infoMetadata } from "@/components/shop/InfoPage";

export const generateMetadata = ({ params }: PageProps<"/[lang]/warranty">) => infoMetadata(params, "warrantyPage");

export default function Page({ params }: PageProps<"/[lang]/warranty">) {
  return <InfoPage params={params} k="warrantyPage" />;
}
