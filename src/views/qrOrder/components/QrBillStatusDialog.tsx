"use client";

import React from "react";

// MUI Imports
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Divider from "@mui/material/Divider";
import Alert from "@mui/material/Alert";

// Vuexy Components
import CustomAvatar from "@core/components/mui/Avatar";
import CustomChip from "@core/components/mui/Chip";

// Types
import { PublicOrder, PublicTable } from "../type/qrOrderType";

interface QrBillStatusDialogProps {
  open: boolean;
  onClose: () => void;
  table: PublicTable | null;
  order: PublicOrder | null;
  lang: string;
}

export const QrBillStatusDialog: React.FC<QrBillStatusDialogProps> = ({
  open,
  onClose,
  table,
  order,
  lang,
}) => {
  const isLao = lang.startsWith("la");

  const getStatusColor = (
    status?: string
  ): "info" | "warning" | "success" | "error" | "secondary" => {
    if (status === "served" || status === "paid" || status === "completed") {
      return "success";
    }
    if (status === "preparing" || status === "cooking") {
      return "warning";
    }
    if (status === "confirmed" || status === "pending") {
      return "info";
    }
    if (status === "cancelled") {
      return "error";
    }
    return "secondary";
  };

  const getStatusIcon = (status?: string): string => {
    if (status === "served" || status === "paid" || status === "completed") {
      return "tabler-check text-xs";
    }
    if (status === "preparing" || status === "cooking") {
      return "tabler-flame text-xs";
    }
    if (status === "confirmed" || status === "pending") {
      return "tabler-clock text-xs";
    }
    if (status === "cancelled") {
      return "tabler-x text-xs";
    }
    return "tabler-point text-xs";
  };

  const getStatusLabel = (status?: string): string => {
    if (status === "paid" || status === "completed") {
      return isLao ? "ຊຳລະແລ້ວ" : "Paid";
    }
    if (status === "served") {
      return isLao ? "ເສີບແລ້ວ" : "Served";
    }
    if (status === "preparing" || status === "cooking") {
      return isLao ? "ກຳລັງປຸງ" : "Cooking";
    }
    if (status === "confirmed") {
      return isLao ? "ຮັບອໍເດີແລ້ວ" : "Confirmed";
    }
    if (status === "pending") {
      return isLao ? "ລໍຖ້າຄົວຮັບ" : "Pending";
    }
    if (status === "cancelled") {
      return isLao ? "ຍົກເລີກ" : "Cancelled";
    }
    return status || "-";
  };

  const getTableLabel = (): string => {
    if (!table) return "";
    if (isLao) return `ໂຕະ ${table.number}`;
    return `Table ${table.number}`;
  };
  const tableLabel = getTableLabel();

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle className="flex items-center justify-between gap-2 pb-3">
        <div className="flex items-center gap-3">
          <CustomAvatar skin="light" variant="rounded" color="success" size={40}>
            <i className="tabler-receipt text-xl" />
          </CustomAvatar>
          <div>
            <Typography variant="h6" className="font-bold leading-tight">
              {isLao ? "ລາຍການທີ່ສັ່ງ & ສະຖານະ" : "Ordered Items & Status"}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {tableLabel}
              {table?.zone?.name ? ` • ${table.zone.name}` : ""}
            </Typography>
          </div>
        </div>
        <IconButton onClick={onClose} size="small">
          <i className="tabler-x text-lg" />
        </IconButton>
      </DialogTitle>

      <Divider />

      <DialogContent className="flex flex-col gap-4 py-4">
        {!order || order.items.length === 0 ? (
          <div className="py-10 flex flex-col items-center justify-center gap-2 text-center">
            <CustomAvatar skin="light" variant="rounded" color="secondary" size={52}>
              <i className="tabler-receipt-off text-2xl" />
            </CustomAvatar>
            <Typography variant="subtitle1" className="font-semibold">
              {isLao ? "ຍັງບໍ່ມີລາຍການທີ່ສັ່ງ" : "No orders placed yet"}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {isLao
                ? "ເລືອກເມນູອາຫານແລ້ວກົດສັ່ງໄດ້ເລີຍ!"
                : "Browse the menu and place your first order!"}
            </Typography>
          </div>
        ) : (
          <>
            {/* Order Header Info */}
            <div className="p-3 rounded-xl bg-actionHover flex items-center justify-between gap-2">
              <div>
                <Typography variant="caption" color="text.secondary" className="block">
                  {isLao ? "ເລກບິນ" : "Order #"}
                </Typography>
                <Typography variant="subtitle2" className="font-bold font-mono">
                  {order.orderNumber}
                </Typography>
              </div>
              <CustomChip
                round="true"
                size="small"
                variant="tonal"
                color={getStatusColor(order.status)}
                icon={<i className={getStatusIcon(order.status)} />}
                label={getStatusLabel(order.status)}
              />
            </div>

            {order.note && (
              <Alert severity="info" sx={{ py: 0.5 }}>
                <Typography variant="caption">
                  {isLao ? "ໝາຍເຫດໂຕະ: " : "Order Note: "}
                  {order.note}
                </Typography>
              </Alert>
            )}

            {/* Items List with Per-Item Status */}
            <div className="divide-y divide-divider max-h-[320px] overflow-y-auto pr-1">
              {order.items.map((item) => {
                const itemStatus = item.status || order.status;

                return (
                  <div key={item._id} className="py-2.5 flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <Typography variant="body2" className="font-semibold" color="text.primary">
                          {item.menuItemName}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          ×{item.quantity}
                        </Typography>
                      </div>
                      {item.note && (
                        <Typography variant="caption" color="warning.main" className="italic block">
                          ↳ {item.note}
                        </Typography>
                      )}
                      <div className="mt-1">
                        <CustomChip
                          round="true"
                          size="small"
                          variant="tonal"
                          color={getStatusColor(itemStatus)}
                          icon={<i className={getStatusIcon(itemStatus)} />}
                          label={getStatusLabel(itemStatus)}
                          sx={{ height: 20, fontSize: "10px" }}
                        />
                      </div>
                    </div>
                    <Typography variant="body2" className="font-bold shrink-0" color="text.primary">
                      {Number(item.totalPrice || 0).toLocaleString()} ₭
                    </Typography>
                  </div>
                );
              })}
            </div>

            <Divider sx={{ borderStyle: "dashed" }} />

            {/* Totals */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between">
                <Typography variant="body2" color="text.secondary">
                  {isLao ? "ຍອດລວມ" : "Subtotal"}:
                </Typography>
                <Typography variant="body2" color="text.primary">
                  {Number(order.subTotal || 0).toLocaleString()} ₭
                </Typography>
              </div>
              {Number(order.discount || 0) > 0 && (
                <div className="flex justify-between">
                  <Typography variant="body2" color="error.main">
                    {isLao ? "ສ່ວນຫຼຸດ" : "Discount"}:
                  </Typography>
                  <Typography variant="body2" color="error.main" className="font-medium">
                    -{Number(order.discount).toLocaleString()} ₭
                  </Typography>
                </div>
              )}
              <div className="flex justify-between items-center pt-1.5 border-t border-divider">
                <Typography variant="subtitle1" className="font-bold" color="text.primary">
                  {isLao ? "ຍອດລວມທັງໝົດ" : "Grand Total"}:
                </Typography>
                <Typography variant="h6" color="primary" className="font-bold">
                  {Number(order.total || 0).toLocaleString()} ₭
                </Typography>
              </div>
            </div>

            <Typography variant="caption" color="text.disabled" className="text-center">
              {isLao
                ? "ສະຖານະອາຫານຈະອັບເດດອັດຕະໂນມັດ • ກະລຸນາແຈ້ງພະນັກງານເມື່ອຕ້ອງການຄິດເງິນ"
                : "Status updates automatically • Please call staff when ready to pay"}
            </Typography>
          </>
        )}
      </DialogContent>

      <Divider />

      <DialogActions className="p-3.5">
        <Button fullWidth variant="contained" color="primary" onClick={onClose}>
          {isLao ? "ກັບໄປສັ່ງອາຫານເພີ່ມ" : "Back to Menu"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default QrBillStatusDialog;
