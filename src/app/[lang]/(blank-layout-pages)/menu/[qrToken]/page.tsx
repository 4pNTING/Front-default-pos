import { Locale } from "@/configs/i18n";
import QrOrderView from "@/views/qrOrder/QrOrderView";

const PublicQrMenuPage = async ({
  params,
}: {
  params: { lang: Locale; qrToken: string };
}) => {
  return <QrOrderView qrToken={params.qrToken} lang={params.lang} />;
};

export default PublicQrMenuPage;
