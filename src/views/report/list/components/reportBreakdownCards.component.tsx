"use client";

import React from "react";
import dynamic from "next/dynamic";

// MUI Imports
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import CardHeader from "@mui/material/CardHeader";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import LinearProgress from "@mui/material/LinearProgress";
import { useTheme } from "@mui/material/styles";

// Vuexy Components
import CustomAvatar from "@core/components/mui/Avatar";
import CustomChip from "@core/components/mui/Chip";

// Types
import type { ApexOptions } from "apexcharts";
import {
  TopSellingItemType,
  ReportSummaryType,
  FoodDrinkBreakdownType,
} from "../../type/reportType";

const AppReactApexCharts = dynamic(() => import("@/libs/styles/AppReactApexCharts"), {
  ssr: false,
});

interface ReportBreakdownCardsProps {
  topItems: TopSellingItemType[];
  summary: ReportSummaryType;
  foodDrinkBreakdown: FoodDrinkBreakdownType;
  lang: string;
}

export const ReportBreakdownCardsComponent: React.FC<ReportBreakdownCardsProps> = ({
  topItems,
  summary,
  foodDrinkBreakdown,
  lang,
}) => {
  const theme = useTheme();
  const isLao = lang.startsWith("la");

  const renderRankBadge = (rank: number) => {
    if (rank === 1) {
      return (
        <CustomAvatar size={34} variant="rounded" skin="light" color="warning">
          <i className="tabler-trophy text-[18px]" />
        </CustomAvatar>
      );
    }
    if (rank === 2) {
      return (
        <CustomAvatar size={34} variant="rounded" skin="light" color="info">
          <i className="tabler-medal text-[18px]" />
        </CustomAvatar>
      );
    }
    if (rank === 3) {
      return (
        <CustomAvatar size={34} variant="rounded" skin="light" color="secondary">
          <i className="tabler-award text-[18px]" />
        </CustomAvatar>
      );
    }
    return (
      <CustomAvatar size={34} variant="rounded" skin="light" color="primary">
        <Typography variant="body2" className="font-bold">
          #{rank}
        </Typography>
      </CustomAvatar>
    );
  };

  const getTopDishesBarColor = (rank: number): string => {
    if (rank === 1) return "var(--mui-palette-warning-main)";
    if (rank === 2) return "var(--mui-palette-info-main)";
    return "var(--mui-palette-primary-main)";
  };

  const getTopDishesChipColor = (rank: number): "warning" | "info" | "primary" => {
    if (rank === 1) return "warning";
    if (rank === 2) return "info";
    return "primary";
  };

  const totalOrders = summary.totalOrdersCount;
  const paidCount = summary.paidOrdersCount;
  const activeCount = summary.activeOrdersCount;
  const cancelledCount = summary.cancelledOrdersCount;

  const getPercentage = (count: number): number => {
    if (totalOrders <= 0) return 0;
    return Math.round((count / totalOrders) * 100);
  };

  const paidPercent = getPercentage(paidCount);
  const activePercent = getPercentage(activeCount);
  const cancelledPercent = getPercentage(cancelledCount);

  const donutTotalLabel = isLao ? "ບິນທັງໝົດ" : "Total Orders";

  const donutOptions: ApexOptions = {
    chart: {
      type: "donut",
      parentHeightOffset: 0,
    },
    labels: [
      isLao ? "ຊຳລະແລ້ວ (Paid)" : "Paid",
      isLao ? "ກຳລັງບໍລິການ (Active)" : "In Progress",
      isLao ? "ຍົກເລີກ (Cancelled)" : "Cancelled",
    ],
    colors: [
      "var(--mui-palette-success-main)",
      "var(--mui-palette-warning-main)",
      "var(--mui-palette-error-main)",
    ],
    dataLabels: { enabled: false },
    legend: {
      position: "bottom",
      labels: { colors: "var(--mui-palette-text-primary)" },
      fontFamily: theme.typography.fontFamily,
    },
    stroke: { width: 0 },
    plotOptions: {
      pie: {
        donut: {
          size: "70%",
          labels: {
            show: true,
            total: {
              show: true,
              label: donutTotalLabel,
              formatter: () => `${totalOrders}`,
              color: "var(--mui-palette-text-primary)",
            },
          },
        },
      },
    },
  };

  const donutSeries = [paidCount, activeCount, cancelledCount];

  const getDishUnitLabel = (): string => {
    if (isLao) return "ຈານ";
    return "qty";
  };

  const getTopDishesContentClass = (): string => {
    if (topItems.length === 0) {
      return "flex flex-col gap-4 flex-1 justify-center";
    }
    return "flex flex-col gap-4 flex-1";
  };

  const totalCategoryRevenue =
    foodDrinkBreakdown.foodRevenue +
    foodDrinkBreakdown.drinkRevenue +
    foodDrinkBreakdown.otherRevenue;
  const totalCategoryQty =
    foodDrinkBreakdown.foodQuantity +
    foodDrinkBreakdown.drinkQuantity +
    foodDrinkBreakdown.otherQuantity;

  const foodRevenuePercent =
    totalCategoryRevenue > 0
      ? Math.round((foodDrinkBreakdown.foodRevenue / totalCategoryRevenue) * 100)
      : 0;
  const drinkRevenuePercent =
    totalCategoryRevenue > 0
      ? Math.round((foodDrinkBreakdown.drinkRevenue / totalCategoryRevenue) * 100)
      : 0;
  const otherRevenuePercent =
    totalCategoryRevenue > 0
      ? Math.max(0, 100 - foodRevenuePercent - drinkRevenuePercent)
      : 0;

  const getItemTypeChipColor = (
    itemType?: "food" | "drink" | "other"
  ): "warning" | "info" | "secondary" => {
    if (itemType === "drink") return "info";
    if (itemType === "other") return "secondary";
    return "warning";
  };

  const getItemTypeChipLabel = (itemType?: "food" | "drink" | "other"): string => {
    if (itemType === "drink") {
      return isLao ? "ເຄື່ອງດື່ມ" : "Drink";
    }
    if (itemType === "other") {
      return isLao ? "ອື່ນໆ" : "Other";
    }
    return isLao ? "ອາຫານ" : "Food";
  };

  return (
    <Grid container spacing={6}>
      {/* Full-Width: Food vs Drink vs Other Sales Revenue Breakdown */}
      <Grid item xs={12}>
        <Card>
          <CardHeader
            avatar={
              <CustomAvatar skin="light" variant="rounded" color="primary" size={38}>
                <i className="tabler-tools-kitchen-2 text-[20px]" />
              </CustomAvatar>
            }
            title={
              isLao
                ? "ສະຫຼຸບຍອດຂາຍແຍກຕາມປະເພດ (ອາຫານ / ເຄື່ອງດື່ມ / ອື່ນໆ)"
                : "Sales Breakdown: Food / Drinks / Other"
            }
            subheader={
              isLao
                ? `ລວມລາຍການທີ່ຊຳລະແລ້ວ ${totalCategoryQty.toLocaleString()} ລາຍການ • ${totalCategoryRevenue.toLocaleString()} ₭`
                : `Total paid items: ${totalCategoryQty.toLocaleString()} • ${totalCategoryRevenue.toLocaleString()} ₭`
            }
            action={
              <div className="flex items-center gap-2 flex-wrap">
                <CustomChip
                  round="true"
                  size="small"
                  variant="tonal"
                  color="warning"
                  icon={<i className="tabler-tools-kitchen-2 text-xs" />}
                  label={`${isLao ? "ອາຫານ" : "Food"} ${foodRevenuePercent}%`}
                />
                <CustomChip
                  round="true"
                  size="small"
                  variant="tonal"
                  color="info"
                  icon={<i className="tabler-glass-full text-xs" />}
                  label={`${isLao ? "ເຄື່ອງດື່ມ" : "Drinks"} ${drinkRevenuePercent}%`}
                />
                <CustomChip
                  round="true"
                  size="small"
                  variant="tonal"
                  color="secondary"
                  icon={<i className="tabler-package text-xs" />}
                  label={`${isLao ? "ອື່ນໆ" : "Other"} ${otherRevenuePercent}%`}
                />
              </div>
            }
          />
          <CardContent className="flex flex-col gap-5 pt-0">
            <Grid container spacing={4}>
              {/* Food Box */}
              <Grid item xs={12} md={4}>
                <div className="p-4 rounded-xl border border-divider bg-backgroundDefault/50 flex flex-col gap-3 h-full">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <CustomAvatar skin="light" variant="rounded" color="warning" size={44}>
                        <i className="tabler-tools-kitchen-2 text-[22px]" />
                      </CustomAvatar>
                      <div>
                        <Typography variant="subtitle1" className="font-bold">
                          {isLao ? "ອາຫານ (Food)" : "Food Sales"}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {foodDrinkBreakdown.foodQuantity.toLocaleString()}{" "}
                          {isLao ? "ລາຍການທີ່ຂາຍແລ້ວ" : "items sold"}
                        </Typography>
                      </div>
                    </div>
                    <div className="text-right">
                      <Typography variant="h6" className="font-extrabold" color="warning.main">
                        {foodDrinkBreakdown.foodRevenue.toLocaleString()} ₭
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {foodRevenuePercent}% {isLao ? "ຂອງຍອດລວມ" : "of total"}
                      </Typography>
                    </div>
                  </div>
                  <LinearProgress
                    variant="determinate"
                    color="warning"
                    value={foodRevenuePercent}
                    sx={{ height: 8, borderRadius: 4 }}
                  />
                </div>
              </Grid>

              {/* Drink Box */}
              <Grid item xs={12} md={4}>
                <div className="p-4 rounded-xl border border-divider bg-backgroundDefault/50 flex flex-col gap-3 h-full">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <CustomAvatar skin="light" variant="rounded" color="info" size={44}>
                        <i className="tabler-glass-full text-[22px]" />
                      </CustomAvatar>
                      <div>
                        <Typography variant="subtitle1" className="font-bold">
                          {isLao ? "ເຄື່ອງດື່ມ (Drinks)" : "Drink Sales"}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {foodDrinkBreakdown.drinkQuantity.toLocaleString()}{" "}
                          {isLao ? "ລາຍການທີ່ຂາຍແລ້ວ" : "items sold"}
                        </Typography>
                      </div>
                    </div>
                    <div className="text-right">
                      <Typography variant="h6" className="font-extrabold" color="info.main">
                        {foodDrinkBreakdown.drinkRevenue.toLocaleString()} ₭
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {drinkRevenuePercent}% {isLao ? "ຂອງຍອດລວມ" : "of total"}
                      </Typography>
                    </div>
                  </div>
                  <LinearProgress
                    variant="determinate"
                    color="info"
                    value={drinkRevenuePercent}
                    sx={{ height: 8, borderRadius: 4 }}
                  />
                </div>
              </Grid>

              {/* Other Box */}
              <Grid item xs={12} md={4}>
                <div className="p-4 rounded-xl border border-divider bg-backgroundDefault/50 flex flex-col gap-3 h-full">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <CustomAvatar skin="light" variant="rounded" color="secondary" size={44}>
                        <i className="tabler-package text-[22px]" />
                      </CustomAvatar>
                      <div>
                        <Typography variant="subtitle1" className="font-bold">
                          {isLao ? "ອື່ນໆ (Other)" : "Other Items"}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {foodDrinkBreakdown.otherQuantity.toLocaleString()}{" "}
                          {isLao ? "ລາຍການທີ່ຂາຍແລ້ວ" : "items sold"}
                        </Typography>
                      </div>
                    </div>
                    <div className="text-right">
                      <Typography variant="h6" className="font-extrabold" color="text.primary">
                        {foodDrinkBreakdown.otherRevenue.toLocaleString()} ₭
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {otherRevenuePercent}% {isLao ? "ຂອງຍອດລວມ" : "of total"}
                      </Typography>
                    </div>
                  </div>
                  <LinearProgress
                    variant="determinate"
                    color="secondary"
                    value={otherRevenuePercent}
                    sx={{ height: 8, borderRadius: 4 }}
                  />
                </div>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>

      {/* Left: Top 5 Best-Selling Dishes */}
      <Grid item xs={12} md={7}>
        <Card sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
          <CardHeader
            avatar={
              <CustomAvatar skin="light" variant="rounded" color="error" size={36}>
                <i className="tabler-flame text-[20px]" />
              </CustomAvatar>
            }
            title={isLao ? "5 ອັນດັບອາຫານຂາຍດີທີ່ສຸດ" : "Top 5 Best-Selling Dishes"}
            subheader={isLao ? "ຈັດອັນດັບຕາມຈຳນວນຈານທີ່ຂາຍແລ້ວ" : "Ranked by paid sales volume"}
            action={
              <CustomChip
                round="true"
                size="small"
                variant="tonal"
                color="warning"
                label="Top 5"
              />
            }
          />
          <CardContent className={getTopDishesContentClass()}>
            {topItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 gap-3 text-textSecondary w-full">
                <CustomAvatar skin="light" color="secondary" variant="rounded" size={48}>
                  <i className="tabler-tools-kitchen-2 text-2xl" />
                </CustomAvatar>
                <Typography variant="body2" color="text.secondary" className="text-center">
                  {isLao ? "ບໍ່ມີຂໍ້ມູນການຂາຍອາຫານໃນຊ່ວງເວລານີ້" : "No paid item sales in this period"}
                </Typography>
              </div>
            ) : (
              topItems.map((item, index) => {
                const rank = index + 1;
                const barColor = getTopDishesBarColor(rank);
                const chipColor = getTopDishesChipColor(rank);

                return (
                  <div key={item.menuItemId || index} className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <div className="flex items-center gap-2.5 min-w-0">
                        {renderRankBadge(rank)}
                        <Typography className="font-medium truncate" color="text.primary">
                          {item.menuItemName}
                        </Typography>
                        {item.itemType && (
                          <CustomChip
                            round="true"
                            size="small"
                            variant="tonal"
                            color={getItemTypeChipColor(item.itemType)}
                            label={getItemTypeChipLabel(item.itemType)}
                            sx={{ height: 18, fontSize: "10px" }}
                          />
                        )}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Typography variant="body2" color="text.secondary">
                          {item.quantity} {getDishUnitLabel()}
                        </Typography>
                        <CustomChip
                          round="true"
                          size="small"
                          variant="tonal"
                          color={chipColor}
                          label={`${item.totalRevenue.toLocaleString()} ₭`}
                        />
                      </div>
                    </div>
                    <LinearProgress
                      variant="determinate"
                      value={item.percentage}
                      sx={{
                        height: 6,
                        borderRadius: 3,
                        bgcolor: "var(--mui-palette-action-hover)",
                        "& .MuiLinearProgress-bar": {
                          borderRadius: 3,
                          bgcolor: barColor,
                        },
                      }}
                    />
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      </Grid>

      {/* Right: Order Status Distribution Donut + Breakdown */}
      <Grid item xs={12} md={5}>
        <Card sx={{ height: "100%" }}>
          <CardHeader
            avatar={
              <CustomAvatar skin="light" variant="rounded" color="warning" size={36}>
                <i className="tabler-chart-pie-2 text-[20px]" />
              </CustomAvatar>
            }
            title={isLao ? "ສະຖານະບິນ (Order Status)" : "Order Status Distribution"}
            subheader={isLao ? `ລວມທັງໝົດ ${totalOrders} ບິນ` : `Across ${totalOrders} total orders`}
          />
          <CardContent className="flex flex-col gap-4 pt-0">
            <AppReactApexCharts
              type="donut"
              height={220}
              options={donutOptions}
              series={donutSeries}
            />

            <div className="flex flex-col gap-2.5 pt-2 border-t border-divider">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <CustomAvatar size={26} variant="rounded" skin="light" color="success">
                    <i className="tabler-check text-sm" />
                  </CustomAvatar>
                  <Typography variant="body2" color="text.primary">
                    {isLao ? "ຊຳລະເງິນສຳເລັດ (Paid)" : "Paid & Finalized"}
                  </Typography>
                </div>
                <CustomChip
                  round="true"
                  size="small"
                  variant="tonal"
                  color="success"
                  label={`${paidCount} (${paidPercent}%)`}
                />
              </div>

              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <CustomAvatar size={26} variant="rounded" skin="light" color="warning">
                    <i className="tabler-tools-kitchen-2 text-sm" />
                  </CustomAvatar>
                  <Typography variant="body2" color="text.primary">
                    {isLao ? "ກຳລັງດຳເນີນການ / ເສີບແລ້ວ" : "In Progress / Served"}
                  </Typography>
                </div>
                <CustomChip
                  round="true"
                  size="small"
                  variant="tonal"
                  color="warning"
                  label={`${activeCount} (${activePercent}%)`}
                />
              </div>

              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <CustomAvatar size={26} variant="rounded" skin="light" color="error">
                    <i className="tabler-x text-sm" />
                  </CustomAvatar>
                  <Typography variant="body2" color="text.primary">
                    {isLao ? "ຍົກເລີກບິນ (Cancelled)" : "Cancelled"}
                  </Typography>
                </div>
                <CustomChip
                  round="true"
                  size="small"
                  variant="tonal"
                  color="error"
                  label={`${cancelledCount} (${cancelledPercent}%)`}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );
};

export default ReportBreakdownCardsComponent;
