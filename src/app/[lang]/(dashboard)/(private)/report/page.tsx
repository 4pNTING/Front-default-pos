import PageRender from "@/views/report/list/index";
import { Locale } from "@/configs/i18n";
import { getDictionary } from "@/utils/getDictionary";

const ReportPage = async ({ params }: { params: { lang: Locale } }) => {
  const dictionary = await getDictionary(params.lang);

  return <PageRender props={{ dictionary, lang: params.lang }} />;
};

export default ReportPage;
