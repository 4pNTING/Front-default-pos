"use client";

import React from "react";

// MUI Imports
import Card from "@mui/material/Card";
import CardHeader from "@mui/material/CardHeader";
import CardContent from "@mui/material/CardContent";
import CardActions from "@mui/material/CardActions";
import Divider from "@mui/material/Divider";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Tooltip from "@mui/material/Tooltip";
import Alert from "@mui/material/Alert";
import LinearProgress from "@mui/material/LinearProgress";

// Vuexy Components
import CustomChip from "@core/components/mui/Chip";
import CustomAvatar from "@core/components/mui/Avatar";
import CustomIconButton from "@core/components/mui/IconButton";

// Store, Types & Utils
import { useKdsStore } from "../../store/kdsStore";
import { usePrinterStore } from "@/views/pos/store/printerStore";
import { OrderItemType, OrderType, POSTableType, IPosOrderStatus } from "@/views/pos/type/posType";
import { KdsElapsedInfo, KdsStationTypeFilter } from "../../type/kdsType";
import { ToastService } from "@/utils/toastService";
import { getStatusChipColor, getStatusLabel } from "@/utils/orderStatusUtils";

interface KdsTicketCardProps {
  order: OrderType;
  table?: POSTableType;
  zoneName?: string;
  currentTime: number;
  lang: string;
  stationTypeFilter?: KdsStationTypeFilter;
  stationFilter?: string;
  categoryTypeMap?: Map<string, "food" | "drink" | "other">;
  onUpdateStatus: (order: OrderType, newStatus: string) => Promise<void>;
}

export const KdsTicketCardComponent: React.FC<KdsTicketCardProps> = ({
  order,
  table,
  zoneName,
  currentTime,
  lang,
  stationTypeFilter = "all",
  stationFilter = "all",
  categoryTypeMap,
  onUpdateStatus,
}) => {
  const isLao = lang.startsWith("la");
  const { checkedItems, toggleItemCheck } = useKdsStore();
  const { printKitchenTicketDirect } = usePrinterStore();

  const isCompletedState =
    order.status === IPosOrderStatus.served ||
    order.status === IPosOrderStatus.paid ||
    order.status === IPosOrderStatus.completed ||
    order.status === IPosOrderStatus.cancelled;

  const getElapsedTime = (): KdsElapsedInfo => {
    if (!order.createdAt) {
      return { text: "00:00", minutes: 0, level: "fresh" };
    }
    const createdTime = new Date(order.createdAt).getTime();
    const diffSec = Math.max(0, Math.floor((currentTime - createdTime) / 1000));
    const mins = Math.floor(diffSec / 60);
    const secs = diffSec % 60;
    const padMins = String(mins).padStart(2, "0");
    const padSecs = String(secs).padStart(2, "0");

    let level: "fresh" | "warning" | "urgent" = "fresh";
    if (!isCompletedState) {
      if (mins >= 20) {
        level = "urgent";
      } else if (mins >= 10) {
        level = "warning";
      }
    }

    return {
      text: `${padMins}:${padSecs}`,
      minutes: mins,
      level,
    };
  };

  const elapsed = getElapsedTime();

  const resolvedZoneName = zoneName || table?.zoneName || "";

  const resolveItemKind = (item: OrderItemType): "food" | "drink" | "other" => {
    if (item.itemType === "drink") return "drink";
    if (item.itemType === "other") return "other";
    if (item.itemType === "food") return "food";
    if (item.categoryId && categoryTypeMap?.has(item.categoryId)) {
      return categoryTypeMap.get(item.categoryId) || "food";
    }
    return "food";
  };

  const items = (order.items || []).filter((item) => {
    if (stationTypeFilter !== "all" && resolveItemKind(item) !== stationTypeFilter) {
      return false;
    }
    if (stationFilter !== "all" && item.categoryId !== stationFilter) {
      return false;
    }
    return true;
  });

  const handlePrintTicket = async () => {
    let formattedDate = "";
    if (order.createdAt) {
      formattedDate = new Date(order.createdAt).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
    } else {
      formattedDate = new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
    }

    const res = await printKitchenTicketDirect({
      orderNumber: order.orderNumber,
      tableNumber: table?.number || "-",
      zoneName: resolvedZoneName,
      date: formattedDate,
      note: order.note,
      items: items.map((i) => ({
        name: i.menuItemName,
        quantity: i.quantity,
        note: i.note,
      })),
    });

    if (res.success) {
      ToastService.success(isLao ? "ພິມໃບສັ່ງຄົວສຳເລັດ!" : "พิมพ์ใบสั่งครัวสำเร็จ!");
    } else {
      ToastService.error(res.error || (isLao ? "ການພິມລົ້ມເຫຼວ" : "การพิมพ์ล้มเหลว"));
    }
  };

  const getTimerChipColor = (): "success" | "warning" | "error" | "secondary" => {
    if (isCompletedState) {
      return "secondary";
    }
    if (elapsed.level === "urgent") {
      return "error";
    }
    if (elapsed.level === "warning") {
      return "warning";
    }
    return "success";
  };

  const getTimerIcon = (): string => {
    if (elapsed.level === "urgent") {
      return "tabler-alert-triangle text-xs";
    }
    return "tabler-clock text-xs";
  };

  const getAccentThemeColor = (): "info" | "warning" | "success" | "error" | "secondary" => {
    if (order.status === IPosOrderStatus.cancelled) {
      return "error";
    }
    if (
      order.status === IPosOrderStatus.served ||
      order.status === IPosOrderStatus.paid ||
      order.status === IPosOrderStatus.completed
    ) {
      return "success";
    }
    if (elapsed.level === "urgent") {
      return "error";
    }
    if (order.status === IPosOrderStatus.preparing || order.status === "cooking") {
      return "warning";
    }
    return "info";
  };

  const getBorderColorVar = (): string => {
    const color = getAccentThemeColor();
    return `var(--mui-palette-${color}-main)`;
  };

  const checkedCount = items.reduce((acc, item, idx) => {
    const itemKey = `${order._id}_${item._id || idx}`;
    if (checkedItems[itemKey]) {
      return acc + 1;
    }
    return acc;
  }, 0);

  let progressPercent = 0;
  if (items.length > 0) {
    progressPercent = Math.round((checkedCount / items.length) * 100);
  }

  const getProgressColor = (): "success" | "warning" | "primary" => {
    if (progressPercent === 100) return "success";
    if (progressPercent > 0) return "warning";
    return "primary";
  };

  const tableNumberText = table?.number ? `${table.number}` : "-";
  const tableTitle = isLao ? `ໂຕະ ${tableNumberText}` : `โต๊ะ ${tableNumberText}`;
  const accentColor = getAccentThemeColor();
  const isNewOrder =
    order.status === IPosOrderStatus.pending || order.status === IPosOrderStatus.confirmed;
  const isPreparingOrder =
    order.status === IPosOrderStatus.preparing || order.status === "cooking";

  const getItemRowClass = (isChecked: boolean): string => {
    if (isChecked) {
      return "p-2.5 rounded-lg border border-divider bg-actionHover opacity-60 flex items-center justify-between gap-2.5 cursor-pointer transition-all";
    }
    return "p-2.5 rounded-lg border border-divider hover:border-primary bg-backgroundPaper flex items-center justify-between gap-2.5 cursor-pointer transition-all";
  };

  const getItemTitleClass = (isChecked: boolean): string => {
    if (isChecked) {
      return "font-semibold line-through text-textSecondary";
    }
    return "font-semibold text-textPrimary";
  };

  const getItemAvatarColor = (
    isChecked: boolean,
    kind: "food" | "drink" | "other"
  ): "success" | "info" | "warning" | "secondary" => {
    if (isChecked) return "success";
    if (kind === "drink") return "info";
    if (kind === "other") return "secondary";
    return "warning";
  };

  const getItemAvatarIcon = (isChecked: boolean, kind: "food" | "drink" | "other"): string => {
    if (isChecked) return "tabler-check text-sm";
    if (kind === "drink") return "tabler-glass-full text-sm";
    if (kind === "other") return "tabler-package text-sm";
    return "tabler-soup text-sm";
  };

  const getItemKindChipColor = (kind: "food" | "drink" | "other"): "warning" | "info" | "secondary" => {
    if (kind === "drink") return "info";
    if (kind === "other") return "secondary";
    return "warning";
  };

  const getItemKindChipLabel = (kind: "food" | "drink" | "other"): string => {
    if (kind === "drink") {
      return isLao ? "ເຄື່ອງດື່ມ" : "เครื่องดื่ม";
    }
    if (kind === "other") {
      return isLao ? "ອື່ນໆ" : "อื่นๆ";
    }
    return isLao ? "ອາຫານ" : "อาหาร";
  };

  const getItemQtyChipColor = (isChecked: boolean): "secondary" | "warning" => {
    if (isChecked) return "secondary";
    return "warning";
  };

  const getItemTooltip = (isChecked: boolean): string => {
    if (isChecked) {
      if (isLao) return "ປຸງແລ້ວ (ກົດເພື່ອຍົກເລີກໝາຍ)";
      return "ปรุงแล้ว (กดเพื่อยกเลิก)";
    }
    if (isLao) return "ກົດເພື່ອໝາຍວ່າປຸງຈານນີ້ແລ້ວ";
    return "กดเพื่อทำเครื่องหมายว่าปรุงจานนี้แล้ว";
  };

  return (
    <Card
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        borderTop: "4px solid",
        borderTopColor: getBorderColorVar(),
        transition: "box-shadow 0.25s ease, transform 0.25s ease",
        "&:hover": {
          boxShadow: "var(--mui-customShadows-md)",
        },
      }}
    >
      {/* 1. Vuexy CardHeader */}
      <CardHeader
        sx={{ pb: 3 }}
        avatar={
          <CustomAvatar skin="light" variant="rounded" color={accentColor} size={40}>
            <i className="tabler-armchair text-[20px]" />
          </CustomAvatar>
        }
        title={
          <div className="flex items-center gap-1.5 flex-wrap">
            <Typography variant="h6" className="font-bold leading-tight">
              {tableTitle}
            </Typography>
            {resolvedZoneName && (
              <CustomChip
                size="small"
                variant="tonal"
                color="secondary"
                label={resolvedZoneName}
              />
            )}
          </div>
        }
        subheader={
          <div className="flex items-center gap-1.5 mt-1 flex-wrap">
            <Typography variant="caption" color="text.secondary" className="font-mono">
              #{order.orderNumber}
            </Typography>
            <CustomChip
              round="true"
              size="small"
              variant="tonal"
              color={getStatusChipColor(order.status)}
              label={getStatusLabel(order.status, lang, { variant: "kds" })}
              sx={{ height: 20, fontSize: "11px" }}
            />
            {order.source === "QR" && (
              <CustomChip
                round="true"
                size="small"
                variant="tonal"
                color="primary"
                icon={<i className="tabler-qrcode text-xs" />}
                label="QR"
                sx={{ height: 20, fontSize: "11px", fontWeight: 700 }}
              />
            )}
          </div>
        }
        action={
          <div className="flex items-center gap-1.5">
            <Tooltip title={isLao ? "ພິມໃບສັ່ງຄົວ" : "พิมพ์ใบสั่งครัว"}>
              <CustomIconButton
                size="small"
                variant="tonal"
                color="secondary"
                onClick={handlePrintTicket}
                aria-label="Print kitchen ticket"
              >
                <i className="tabler-printer text-base" />
              </CustomIconButton>
            </Tooltip>

            <CustomChip
              round="true"
              size="small"
              variant="tonal"
              color={getTimerChipColor()}
              icon={<i className={getTimerIcon()} />}
              label={elapsed.text}
            />
          </div>
        }
      />

      <Divider />

      {/* 2. Special Chef / Allergy Note */}
      {order.note && (
        <Alert
          severity="warning"
          icon={<i className="tabler-alert-triangle text-base" />}
          sx={{
            borderRadius: 0,
            py: 1,
            px: 3,
            "& .MuiAlert-message": { py: 0, fontSize: "0.8rem", fontWeight: 600 },
          }}
        >
          {order.note}
        </Alert>
      )}

      {/* 3. Preparation Progress Bar (Active Tickets) */}
      {!isCompletedState && items.length > 0 && (
        <div className="px-4 pt-3 flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-xs">
            <Typography variant="caption" color="text.secondary" className="font-medium">
              {isLao ? "ຄວາມຄືບໜ້າການປຸງ" : "ความคืบหน้าการปรุง"}
            </Typography>
            <Typography variant="caption" color="text.primary" className="font-bold">
              {checkedCount}/{items.length} {isLao ? "ລາຍການ" : "รายการ"}
            </Typography>
          </div>
          <LinearProgress
            variant="determinate"
            color={getProgressColor()}
            value={progressPercent}
            sx={{ height: 6, borderRadius: 3 }}
          />
        </div>
      )}

      {/* 4. Ticket Items List */}
      <CardContent className="flex-1 flex flex-col gap-2.5 overflow-y-auto max-h-[320px] p-4">
        {items.map((item, idx) => {
          const itemKey = `${order._id}_${item._id || idx}`;
          const isChecked = !!checkedItems[itemKey];
          const itemKind = resolveItemKind(item);

          return (
            <Tooltip
              key={itemKey}
              title={getItemTooltip(isChecked)}
              placement="top"
              arrow
            >
              <div
                onClick={() => toggleItemCheck(order._id, item._id || String(idx))}
                className={getItemRowClass(isChecked)}
              >
                <div className="flex items-start gap-2.5 flex-1 min-w-0">
                  <CustomAvatar
                    skin="light"
                    variant="rounded"
                    color={getItemAvatarColor(isChecked, itemKind)}
                    size={28}
                  >
                    <i className={getItemAvatarIcon(isChecked, itemKind)} />
                  </CustomAvatar>

                  <div className="min-w-0 flex-1">
                    <Typography variant="body2" className={getItemTitleClass(isChecked)}>
                      {item.menuItemName}
                    </Typography>
                    {item.note && (
                      <Typography
                        variant="caption"
                        color="warning.main"
                        className="font-medium block mt-0.5"
                      >
                        ↳ {item.note}
                      </Typography>
                    )}
                    <div className="mt-1 flex items-center gap-1 flex-wrap">
                      {stationTypeFilter === "all" && (
                        <CustomChip
                          round="true"
                          size="small"
                          variant="tonal"
                          color={getItemKindChipColor(itemKind)}
                          label={getItemKindChipLabel(itemKind)}
                          sx={{ height: 18, fontSize: "10px" }}
                        />
                      )}
                      {item.status && (
                        <CustomChip
                          round="true"
                          size="small"
                          variant="tonal"
                          color={getStatusChipColor(item.status)}
                          label={getStatusLabel(item.status, lang, { variant: "kds" })}
                          sx={{ height: 18, fontSize: "10px" }}
                        />
                      )}
                    </div>
                  </div>
                </div>

                <CustomChip
                  round="true"
                  size="small"
                  variant="tonal"
                  color={getItemQtyChipColor(isChecked)}
                  label={`×${item.quantity}`}
                />
              </div>
            </Tooltip>
          );
        })}
      </CardContent>

      <Divider />

      {/* 5. Vuexy CardActions */}
      <CardActions className="p-3.5">
        {isNewOrder && (
          <Button
            fullWidth
            variant="contained"
            color="warning"
            onClick={() => onUpdateStatus(order, IPosOrderStatus.preparing)}
            startIcon={<i className="tabler-flame" />}
          >
            {isLao ? "ເລີ່ມປຸງແຕ່ງ" : "เริ่มปรุงอาหาร"}
          </Button>
        )}

        {isPreparingOrder && (
          <Button
            fullWidth
            variant="contained"
            color="success"
            onClick={() => onUpdateStatus(order, IPosOrderStatus.served)}
            startIcon={<i className="tabler-check" />}
          >
            {isLao ? "ເສີບອາຫານແລ້ວ" : "เสิร์ฟอาหารแล้ว"}
          </Button>
        )}

        {isCompletedState && (
          <div className="w-full flex justify-center py-0.5">
            <CustomChip
              round="true"
              size="small"
              variant="tonal"
              color={getStatusChipColor(order.status)}
              icon={
                <i
                  className={
                    order.status === IPosOrderStatus.cancelled
                      ? "tabler-x text-xs"
                      : "tabler-circle-check text-xs"
                  }
                />
              }
              label={getStatusLabel(order.status, lang, { variant: "kds" })}
            />
          </div>
        )}
      </CardActions>
    </Card>
  );
};

export default KdsTicketCardComponent;
