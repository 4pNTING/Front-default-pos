"use client";

import React from "react";
import Grid from "@mui/material/Grid";
import HorizontalWithSubtitle from "@/components/card-statistics/HorizontalWithSubtitle";
import { ReportSummaryType } from "../../type/reportType";

interface ReportSummaryCardsProps {
  summary: ReportSummaryType;
  lang: string;
}

export const ReportSummaryCardsComponent: React.FC<ReportSummaryCardsProps> = ({ summary, lang }) => {
  const isLao = lang.startsWith("la");

  const formatPrice = (val: number): string => {
    if (!val || isNaN(val)) {
      return "0 ₭";
    }
    return `${val.toLocaleString()} ₭`;
  };

  const totalOrders = summary.totalOrdersCount;
  let completionRate = 0;
  if (totalOrders > 0) {
    completionRate = Math.round((summary.paidOrdersCount / totalOrders) * 100);
  }

  let discountTrend = "positive";
  if (summary.totalDiscount > 0) {
    discountTrend = "negative";
  }

  const getRevenueTitle = (): string => {
    if (isLao) return "ຍອດຂາຍລວມ (Revenue)";
    return "Total Revenue";
  };

  const getRevenueSubtitle = (): string => {
    if (isLao) return "ຍອດຂາຍຈາກບິນທີ່ຊຳລະແລ້ວ";
    return "From paid orders";
  };

  const getCompletedTitle = (): string => {
    if (isLao) return "ບິນທີ່ຊຳລະສຳເລັດ";
    return "Completed Orders";
  };

  const getCompletedSubtitle = (): string => {
    if (isLao) return `ຈາກທັງໝົດ ${totalOrders} ບິນ`;
    return `Out of ${totalOrders} total orders`;
  };

  const getAvgTitle = (): string => {
    if (isLao) return "ຍອດຂາຍສະເລ່ຍ / ບິນ";
    return "Avg Order Value";
  };

  const getAvgSubtitle = (): string => {
    if (isLao) return "ສະເລ່ຍຕໍ່ໂຕະ / ບິນ";
    return "Average ticket size";
  };

  const getDiscountTitle = (): string => {
    if (isLao) return "ສ່ວນຫຼຸດລວມ (Discount)";
    return "Total Discount";
  };

  const getDiscountSubtitle = (): string => {
    if (isLao) return "ສ່ວນຫຼຸດທີ່ມອບໃຫ້ລູກຄ້າ";
    return "Total reductions granted";
  };

  const getBillTrendText = (): string => {
    if (isLao) return `${summary.paidOrdersCount} ບິນ`;
    return `${summary.paidOrdersCount} bills`;
  };

  return (
    <Grid container spacing={6}>
      <Grid item xs={12} sm={6} lg={3}>
        <HorizontalWithSubtitle
          title={getRevenueTitle()}
          stats={formatPrice(summary.totalRevenue)}
          avatarIcon="tabler-wallet"
          avatarColor="success"
          trend="positive"
          trendNumber={getBillTrendText()}
          subtitle={getRevenueSubtitle()}
        />
      </Grid>

      <Grid item xs={12} sm={6} lg={3}>
        <HorizontalWithSubtitle
          title={getCompletedTitle()}
          stats={`${summary.paidOrdersCount}`}
          avatarIcon="tabler-receipt-2"
          avatarColor="primary"
          trend="positive"
          trendNumber={`${completionRate}%`}
          subtitle={getCompletedSubtitle()}
        />
      </Grid>

      <Grid item xs={12} sm={6} lg={3}>
        <HorizontalWithSubtitle
          title={getAvgTitle()}
          stats={formatPrice(summary.avgOrderValue)}
          avatarIcon="tabler-calculator"
          avatarColor="info"
          trend="positive"
          trendNumber="AOV"
          subtitle={getAvgSubtitle()}
        />
      </Grid>

      <Grid item xs={12} sm={6} lg={3}>
        <HorizontalWithSubtitle
          title={getDiscountTitle()}
          stats={formatPrice(summary.totalDiscount)}
          avatarIcon="tabler-discount-2"
          avatarColor="error"
          trend={discountTrend}
          trendNumber={isLao ? "ຫຼຸດ" : "Disc"}
          subtitle={getDiscountSubtitle()}
        />
      </Grid>
    </Grid>
  );
};

export default ReportSummaryCardsComponent;
