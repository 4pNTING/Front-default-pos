"use client";

import { KdsProps } from "../type/kdsType";
import KdsList from "./kdsList";

const PageRender = ({ props }: { props: KdsProps }) => {
  return <KdsList props={props} />;
};

export default PageRender;
