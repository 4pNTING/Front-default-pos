"use client";

import React from "react";
import Link from "next/link";

// MUI Imports
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Breadcrumbs from "@mui/material/Breadcrumbs";

// Vuexy Components
import CustomAvatar from "@core/components/mui/Avatar";
import CustomChip from "@core/components/mui/Chip";
import CustomTextField from "@core/components/mui/TextField";

// Types
import { DateRangePreset } from "../../type/reportType";

interface ReportHeaderProps {
  lang: string;
  dictionary: any;
  totalCount: number;
  datePreset: DateRangePreset;
  setDatePreset: (preset: DateRangePreset) => void;
  customStartDate: string;
  setCustomStartDate: (val: string) => void;
  customEndDate: string;
  setCustomEndDate: (val: string) => void;
  onExportCsv: () => void;
}

export const ReportHeaderComponent: React.FC<ReportHeaderProps> = ({
  lang,
  dictionary: dic,
  totalCount,
  datePreset,
  setDatePreset,
  customStartDate,
  setCustomStartDate,
  customEndDate,
  setCustomEndDate,
  onExportCsv,
}) => {
  const isLao = lang.startsWith("la");

  const getHomeLabel = (): string => {
    if (dic?.pageBreadcrumbs?.homePage) {
      return dic.pageBreadcrumbs.homePage;
    }
    if (isLao) {
      return "ໜ້າຫຼັກ";
    }
    return "หน้าหลัก";
  };

  const getTitle = (): string => {
    if (isLao) {
      return "ລາຍງານຍອດຂາຍ & ປະຫວັດບິນ";
    }
    return "Sales & Order Reports";
  };

  const getSubtitle = (): string => {
    if (isLao) {
      return "ສະຫຼຸບລວມຍອດຂາຍ, ວິເຄາະເມນູຂາຍດີ ແລະ ປະຫວັດບິນທັງໝົດ";
    }
    return "Comprehensive sales analytics, revenue metrics, and order history";
  };

  const getCountLabel = (): string => {
    if (isLao) {
      return `${totalCount} ບິນ`;
    }
    return `${totalCount} orders`;
  };

  const getExportLabel = (): string => {
    if (isLao) {
      return "ສົ່ງອອກ CSV (Excel)";
    }
    return "Export CSV";
  };

  const getPresetLabel = (preset: DateRangePreset): string => {
    if (preset === "today") {
      return isLao ? "ມື້ນີ້" : "Today";
    }
    if (preset === "yesterday") {
      return isLao ? "ມື້ວານ" : "Yesterday";
    }
    if (preset === "week") {
      return isLao ? "7 ມື້ຜ່ານມາ" : "Last 7 Days";
    }
    if (preset === "month") {
      return isLao ? "ເດືອນນີ້" : "This Month";
    }
    if (preset === "all") {
      return isLao ? "ທັງໝົດ" : "All Time";
    }
    return isLao ? "ກຳນົດເອງ" : "Custom Range";
  };

  const getPresetIcon = (preset: DateRangePreset): string => {
    if (preset === "today") return "tabler-calendar-event";
    if (preset === "yesterday") return "tabler-calendar-minus";
    if (preset === "week") return "tabler-calendar-week";
    if (preset === "month") return "tabler-calendar-month";
    if (preset === "all") return "tabler-infinity";
    return "tabler-calendar-stats";
  };

  const getPresetVariant = (preset: DateRangePreset): "contained" | "tonal" => {
    if (datePreset === preset) {
      return "contained";
    }
    return "tonal";
  };

  const getPresetColor = (preset: DateRangePreset): "primary" | "secondary" => {
    if (datePreset === preset) {
      return "primary";
    }
    return "secondary";
  };

  const presets: DateRangePreset[] = ["today", "yesterday", "week", "month", "all", "custom"];

  return (
    <Card>
      <CardContent className="flex flex-col gap-4 p-5">
        {/* Top Row: Breadcrumbs, Title, Export Action */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-col gap-2">
            <Breadcrumbs separator={<span style={{ margin: "0 8px" }}>›</span>} aria-label="breadcrumb">
              <Link className="text-textSecondary hover:underline hover:underline-offset-1 text-sm" href={`/${lang}`}>
                {getHomeLabel()}
              </Link>
              <Typography color="text.primary" className="font-semibold text-sm">
                {getTitle()}
              </Typography>
            </Breadcrumbs>

            <div className="flex items-center gap-3">
              <CustomAvatar skin="light" variant="rounded" color="primary" size={46}>
                <i className="tabler-chart-histogram text-[26px]" />
              </CustomAvatar>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <Typography variant="h4" className="font-bold">
                    {getTitle()}
                  </Typography>
                  <CustomChip
                    round="true"
                    size="small"
                    variant="tonal"
                    color="primary"
                    icon={<i className="tabler-receipt text-xs" />}
                    label={getCountLabel()}
                  />
                </div>
                <Typography variant="body2" color="text.secondary">
                  {getSubtitle()}
                </Typography>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start md:self-auto">
            <Button
              variant="contained"
              color="success"
              onClick={onExportCsv}
              startIcon={<i className="tabler-file-spreadsheet" />}
            >
              {getExportLabel()}
            </Button>
          </div>
        </div>

        {/* Bottom Row: Date Range Presets & Custom Range Pickers */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-3 border-t border-divider">
          <div className="flex items-center gap-2 flex-wrap">
            {presets.map((preset) => (
              <Button
                key={preset}
                size="small"
                variant={getPresetVariant(preset)}
                color={getPresetColor(preset)}
                onClick={() => setDatePreset(preset)}
                startIcon={<i className={getPresetIcon(preset)} />}
              >
                {getPresetLabel(preset)}
              </Button>
            ))}
          </div>

          {datePreset === "custom" && (
            <div className="flex items-center gap-3 flex-wrap">
              <CustomTextField
                type="date"
                size="small"
                label={isLao ? "ວັນທີເລີ່ມຕົ້ນ" : "From Date"}
                value={customStartDate}
                onChange={(e) => setCustomStartDate(e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
              <CustomTextField
                type="date"
                size="small"
                label={isLao ? "ຫາວັນທີ" : "To Date"}
                value={customEndDate}
                onChange={(e) => setCustomEndDate(e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default ReportHeaderComponent;
