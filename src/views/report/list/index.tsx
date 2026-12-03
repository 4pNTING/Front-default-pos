"use client";

import { ReportListProps } from "../type/reportType";
import { ReportList } from "./reportList";

const PageRender = ({ props }: { props: ReportListProps }) => {
  return <ReportList props={props} />;
};

export default PageRender;
