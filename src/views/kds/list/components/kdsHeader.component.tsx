"use client";

import React from "react";
import Link from "next/link";

// MUI Imports
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Tooltip from "@mui/material/Tooltip";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import MenuItem from "@mui/material/MenuItem";
import Tab from "@mui/material/Tab";
import TabContext from "@mui/lab/TabContext";

// Vuexy Components
import CustomAvatar from "@core/components/mui/Avatar";
import CustomChip from "@core/components/mui/Chip";
import CustomIconButton from "@core/components/mui/IconButton";
import CustomTextField from "@core/components/mui/TextField";
import CustomTabList from "@core/components/mui/TabList";

// Store & Types
import { useKdsStore } from "../../store/kdsStore";
import { KdsProps, KdsStatusFilter } from "../../type/kdsType";

export interface KdsStatusCounts {
  allActive: number;
  confirmed: number;
  preparing: number;
  served: number;
  all: number;
}

interface KdsHeaderProps {
  props: KdsProps;
  totalTickets: number;
  counts: KdsStatusCounts;
}

export const KdsHeaderComponent: React.FC<KdsHeaderProps> = ({
  props,
  totalTickets,
  counts,
}) => {
  const { lang, dictionary: dic } = props;
  const isLao = lang.startsWith("la");

  const {
    statusFilter,
    setStatusFilter,
    stationTypeFilter,
    setStationTypeFilter,
    stationFilter,
    setStationFilter,
    categories,
    audioEnabled,
    setAudioEnabled,
    isFullscreen,
    setIsFullscreen,
    showDemo,
    setShowDemo,
    lastUpdated,
  } = useKdsStore();

  const visibleCategories = categories.filter((c) => {
    if (stationTypeFilter === "all") return true;
    let catType: "food" | "drink" | "other" = "food";
    if (c.type === "drink") {
      catType = "drink";
    } else if (c.type === "other") {
      catType = "other";
    }
    return catType === stationTypeFilter;
  });

  const toggleFullscreen = () => {
    if (typeof document === "undefined") {
      return;
    }
    if (!document.fullscreenElement) {
      document.documentElement
        .requestFullscreen()
        .then(() => setIsFullscreen(true))
        .catch(() => {});
    } else {
      document
        .exitFullscreen()
        .then(() => setIsFullscreen(false))
        .catch(() => {});
    }
  };

  const getBreadcrumbHome = (): string => {
    if (dic?.pageBreadcrumbs?.homePage) {
      return dic.pageBreadcrumbs.homePage;
    }
    if (isLao) {
      return "ໜ້າຫຼັກ";
    }
    return "หน้าหลัก";
  };

  const getKdsTitle = (): string => {
    if (stationTypeFilter === "drink") {
      if (isLao) return "ຈໍສະແດງຜົນບາເຄື່ອງດື່ມ (Bar KDS)";
      return "จอแสดงผลบาร์เครื่องดื่ม (Bar KDS)";
    }
    if (stationTypeFilter === "food") {
      if (isLao) return "ຈໍສະແດງຜົນຄົວອາຫານ (Kitchen KDS)";
      return "จอแสดงผลครัวอาหาร (Kitchen KDS)";
    }
    if (stationTypeFilter === "other") {
      if (isLao) return "ຈໍສະແດງຜົນລາຍການອື່ນໆ (Other KDS)";
      return "จอแสดงผลรายการอื่นๆ (Other KDS)";
    }
    if (isLao) {
      return "ລະບົບຈໍສະແດງຜົນໃນຄົວ (KDS)";
    }
    return "ระบบจอแสดงผลในครัว (KDS)";
  };

  const getHeaderAvatarColor = (): "warning" | "info" | "secondary" => {
    if (stationTypeFilter === "drink") return "info";
    if (stationTypeFilter === "other") return "secondary";
    return "warning";
  };

  const getHeaderAvatarIcon = (): string => {
    if (stationTypeFilter === "drink") return "tabler-glass-full text-[26px]";
    if (stationTypeFilter === "other") return "tabler-package text-[26px]";
    return "tabler-tools-kitchen-2 text-[26px]";
  };

  const getKdsSubtitle = (): string => {
    const timeStr = lastUpdated.toLocaleTimeString();
    if (isLao) {
      return `ອັບເດດອໍເດີຄົວອັດຕະໂນມັດ • ລ່າສຸດ: ${timeStr}`;
    }
    return `อัปเดตออเดอร์ครัวอัตโนมัติ • ล่าสุด: ${timeStr}`;
  };

  const getTicketCountLabel = (): string => {
    if (isLao) {
      return `${totalTickets} ອໍເດີ`;
    }
    return `${totalTickets} ออเดอร์`;
  };

  const getAllStationsText = (): string => {
    if (isLao) {
      return "ທຸກສເຕຊັ່ນຄົວ (All)";
    }
    return "ทุกสเตชั่นครัว (All)";
  };

  const getSoundTooltip = (): string => {
    if (audioEnabled) {
      if (isLao) return "ປິດສຽງເຕືອນອໍເດີໃໝ່";
      return "ปิดเสียงเตือนออเดอร์ใหม่";
    }
    if (isLao) return "ເປີດສຽງເຕືອນອໍເດີໃໝ່";
    return "เปิดเสียงเตือนออเดอร์ใหม่";
  };

  const getFullscreenTooltip = (): string => {
    if (isFullscreen) {
      if (isLao) return "ອອກຈາກໂໝດເຕັມຈໍ";
      return "ออกจากโหมดเต็มจอ";
    }
    if (isLao) return "ເປີດໂໝດເຕັມຈໍ (Fullscreen)";
    return "เปิดโหมดเต็มจอ (Fullscreen)";
  };

  const getPosButtonLabel = (): string => {
    if (isLao) return "ໜ້າ POS";
    return "หน้า POS";
  };

  const getDemoButtonText = (): string => {
    if (showDemo) {
      if (isLao) return "ປິດຕົວຢ່າງ";
      return "ปิดตัวอย่าง";
    }
    if (isLao) return "ອໍເດີຕົວຢ່າງ";
    return "ออเดอร์ตัวอย่าง";
  };

  const getDemoButtonIcon = (): string => {
    if (showDemo) return "tabler-eye-check";
    return "tabler-eye";
  };

  const getDemoButtonVariant = (): "contained" | "tonal" => {
    if (showDemo) return "contained";
    return "tonal";
  };

  const getSoundButtonColor = (): "success" | "secondary" => {
    if (audioEnabled) return "success";
    return "secondary";
  };

  const getSoundIcon = (): string => {
    if (audioEnabled) return "tabler-volume";
    return "tabler-volume-off";
  };

  const getFullscreenIcon = (): string => {
    if (isFullscreen) return "tabler-minimize";
    return "tabler-maximize";
  };

  const handleTabChange = (_: React.SyntheticEvent, newValue: string) => {
    setStatusFilter(newValue as KdsStatusFilter);
  };

  const renderTabLabel = (icon: string, label: string, count: number) => (
    <div className="flex items-center gap-2">
      <i className={`${icon} text-base`} />
      <span>{label}</span>
      <span className="text-xs font-bold opacity-80">({count})</span>
    </div>
  );

  return (
    <Card>
      <CardContent className="flex flex-col gap-4 p-5">
        {/* Top Row: Breadcrumbs, Title & Global Actions */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-col gap-2">
            <Breadcrumbs
              separator={<span style={{ margin: "0 8px" }}>›</span>}
              aria-label="breadcrumb"
            >
              <Link
                className="text-textSecondary hover:underline hover:underline-offset-1 text-sm"
                href={`/${lang}`}
              >
                {getBreadcrumbHome()}
              </Link>
              <Typography color="text.primary" className="font-semibold text-sm">
                {getKdsTitle()}
              </Typography>
            </Breadcrumbs>

            <div className="flex items-center gap-3">
              <CustomAvatar skin="light" variant="rounded" color={getHeaderAvatarColor()} size={46}>
                <i className={getHeaderAvatarIcon()} />
              </CustomAvatar>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <Typography variant="h4" className="font-bold">
                    {getKdsTitle()}
                  </Typography>
                  <CustomChip
                    round="true"
                    size="small"
                    variant="tonal"
                    color={getHeaderAvatarColor()}
                    icon={<i className="tabler-flame text-xs" />}
                    label={getTicketCountLabel()}
                  />
                </div>
                <Typography variant="body2" color="text.secondary">
                  {getKdsSubtitle()}
                </Typography>
              </div>
            </div>
          </div>

          {/* Quick Action Controls (Vuexy Components) */}
          <div className="flex items-center gap-2 flex-wrap">
            <CustomTextField
              select
              size="small"
              value={stationFilter}
              onChange={(e) => setStationFilter(e.target.value)}
              sx={{ minWidth: 190 }}
            >
              <MenuItem value="all">{getAllStationsText()}</MenuItem>
              {visibleCategories.map((c) => (
                <MenuItem key={c._id} value={c._id}>
                  {c.name}
                </MenuItem>
              ))}
            </CustomTextField>

            <Tooltip title={getSoundTooltip()}>
              <CustomIconButton
                variant="tonal"
                color={getSoundButtonColor()}
                onClick={() => setAudioEnabled(!audioEnabled)}
                aria-label={getSoundTooltip()}
              >
                <i className={getSoundIcon()} />
              </CustomIconButton>
            </Tooltip>

            <Tooltip title={getFullscreenTooltip()}>
              <CustomIconButton
                variant="tonal"
                color="secondary"
                onClick={toggleFullscreen}
                aria-label={getFullscreenTooltip()}
              >
                <i className={getFullscreenIcon()} />
              </CustomIconButton>
            </Tooltip>

            <Button
              variant={getDemoButtonVariant()}
              color="warning"
              onClick={() => setShowDemo(!showDemo)}
              startIcon={<i className={getDemoButtonIcon()} />}
            >
              {getDemoButtonText()}
            </Button>

            <Link href={`/${lang}/pos`} passHref>
              <Button
                variant="contained"
                color="primary"
                startIcon={<i className="tabler-cash-register" />}
              >
                {getPosButtonLabel()}
              </Button>
            </Link>
          </div>
        </div>

        {/* Bottom Row: Station Type Switcher (Kitchen vs Bar) + Vuexy Pill Status Tabs */}
        <div className="pt-3 border-t border-divider flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <TabContext value={statusFilter}>
            <CustomTabList
              pill="true"
              color="primary"
              variant="scrollable"
              scrollButtons="auto"
              onChange={handleTabChange}
              aria-label="KDS Status Filter Tabs"
            >
              <Tab
                value="all_active"
                label={renderTabLabel(
                  "tabler-flame",
                  isLao ? "ທັງໝົດທີ່ຕ້ອງປຸງ" : "ทั้งหมดที่ต้องปรุง",
                  counts.allActive
                )}
              />
              <Tab
                value="confirmed"
                label={renderTabLabel(
                  "tabler-clock",
                  isLao ? "ອໍເດີໃໝ່" : "ออเดอร์ใหม่",
                  counts.confirmed
                )}
              />
              <Tab
                value="preparing"
                label={renderTabLabel(
                  "tabler-tools-kitchen-2",
                  isLao ? "ກຳລັງປຸງ" : "กำลังปรุง",
                  counts.preparing
                )}
              />
              <Tab
                value="served"
                label={renderTabLabel(
                  "tabler-check",
                  isLao ? "ເສີບແລ້ວ" : "เสิร์ฟแล้ว",
                  counts.served
                )}
              />
              <Tab
                value="all"
                label={renderTabLabel(
                  "tabler-list-details",
                  isLao ? "ທັງໝົດ" : "ทั้งหมด",
                  counts.all
                )}
              />
            </CustomTabList>
          </TabContext>

          {/* Kitchen (Food) vs Bar (Drink) Station Switcher */}
          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            <Button
              size="small"
              variant={stationTypeFilter === "all" ? "contained" : "tonal"}
              color={stationTypeFilter === "all" ? "primary" : "secondary"}
              onClick={() => setStationTypeFilter("all")}
              startIcon={<i className="tabler-layout-grid text-base" />}
            >
              {isLao ? "ທຸກສເຕຊັ່ນ" : "ทุกสเตชั่น"}
            </Button>
            <Button
              size="small"
              variant={stationTypeFilter === "food" ? "contained" : "tonal"}
              color={stationTypeFilter === "food" ? "warning" : "secondary"}
              onClick={() => setStationTypeFilter("food")}
              startIcon={<i className="tabler-tools-kitchen-2 text-base" />}
            >
              {isLao ? "ຄົວອາຫານ (Food)" : "ครัวอาหาร (Food)"}
            </Button>
            <Button
              size="small"
              variant={stationTypeFilter === "drink" ? "contained" : "tonal"}
              color={stationTypeFilter === "drink" ? "info" : "secondary"}
              onClick={() => setStationTypeFilter("drink")}
              startIcon={<i className="tabler-glass-full text-base" />}
            >
              {isLao ? "ບາເຄື່ອງດື່ມ (Bar)" : "บาร์เครื่องดื่ม (Bar)"}
            </Button>
            <Button
              size="small"
              variant={stationTypeFilter === "other" ? "contained" : "tonal"}
              color="secondary"
              onClick={() => setStationTypeFilter("other")}
              startIcon={<i className="tabler-package text-base" />}
            >
              {isLao ? "ອື່ນໆ (Other)" : "อื่นๆ (Other)"}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default KdsHeaderComponent;
