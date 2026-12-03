"use client";

import React from "react";

// MUI Imports
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import IconButton from "@mui/material/IconButton";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import Divider from "@mui/material/Divider";

// Vuexy Components
import CustomAvatar from "@core/components/mui/Avatar";
import CustomChip from "@core/components/mui/Chip";

// Types
import { OrderType, IPosOrderStatus } from "@/views/pos/type/posType";

interface ReportOrderDetailsModalProps {
  order: OrderType | null;
  onClose: () => void;
  onPrint: (order: OrderType) => void;
  lang: string;
  getTableInfo: (tableId?: string) => { number: string; zoneName: string };
}

export const ReportOrderDetailsModal: React.FC<ReportOrderDetailsModalProps> = ({
  order,
  onClose,
  onPrint,
  lang,
  getTableInfo,
}) => {
  if (!order) return null;

  const isLao = lang.startsWith("la");
  const tableInfo = getTableInfo(order.tableId);
  const items = order.items || [];

  const getStatusColor = (
    status: string
  ): "success" | "warning" | "info" | "error" | "secondary" | "primary" => {
    if (status === IPosOrderStatus.paid || status === IPosOrderStatus.completed) {
      return "success";
    }
    if (status === IPosOrderStatus.served) {
      return "info";
    }
    if (
      status === IPosOrderStatus.preparing ||
      status === IPosOrderStatus.cooking ||
      status === IPosOrderStatus.confirmed
    ) {
      return "warning";
    }
    if (status === IPosOrderStatus.cancelled) {
      return "error";
    }
    return "secondary";
  };

  const getStatusLabel = (status: string): string => {
    if (status === IPosOrderStatus.paid || status === IPosOrderStatus.completed) {
      return isLao ? "ຊຳລະແລ້ວ" : "PAID";
    }
    if (status === IPosOrderStatus.served) {
      return isLao ? "ເສີບແລ້ວ" : "SERVED";
    }
    if (status === IPosOrderStatus.preparing || status === IPosOrderStatus.cooking) {
      return isLao ? "ກຳລັງປຸງ" : "COOKING";
    }
    if (status === IPosOrderStatus.confirmed) {
      return isLao ? "ຢືນຢັນແລ້ວ" : "CONFIRMED";
    }
    if (status === IPosOrderStatus.pending) {
      return isLao ? "ລໍຖ້າ" : "PENDING";
    }
    if (status === IPosOrderStatus.cancelled) {
      return isLao ? "ຍົກເລີກ" : "CANCELLED";
    }
    return status.toUpperCase();
  };

  return (
    <Dialog open={Boolean(order)} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle className="flex items-center justify-between gap-2 pb-3">
        <div className="flex items-center gap-3">
          <CustomAvatar skin="light" variant="rounded" color="primary" size={40}>
            <i className="tabler-receipt text-xl" />
          </CustomAvatar>
          <div>
            <Typography variant="h6" className="font-bold leading-tight font-mono">
              {order.orderNumber}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {isLao ? "ໂຕະ" : "Table"} {tableInfo.number}{" "}
              {tableInfo.zoneName ? `(${tableInfo.zoneName})` : ""}
            </Typography>
          </div>
        </div>
        <IconButton onClick={onClose} size="small">
          <i className="tabler-x text-lg" />
        </IconButton>
      </DialogTitle>

      <Divider />

      <DialogContent className="flex flex-col gap-4 py-4">
        {/* Order Meta Info */}
        <div className="p-3 rounded-lg bg-actionHover flex flex-col gap-2 text-sm">
          <div className="flex justify-between items-center">
            <Typography variant="body2" color="text.secondary">
              {isLao ? "ວັນທີ & ເວລາ:" : "Date & Time:"}
            </Typography>
            <Typography variant="body2" color="text.primary" className="font-medium">
              {order.createdAt ? new Date(order.createdAt).toLocaleString() : "-"}
            </Typography>
          </div>
          <div className="flex justify-between items-center">
            <Typography variant="body2" color="text.secondary">
              {isLao ? "ສະຖານະ:" : "Status:"}
            </Typography>
            <CustomChip
              round="true"
              label={getStatusLabel(order.status)}
              color={getStatusColor(order.status)}
              size="small"
              variant="tonal"
            />
          </div>
          {order.note && (
            <div className="flex justify-between items-start gap-2">
              <Typography variant="body2" color="text.secondary">
                {isLao ? "ໝາຍເຫດ:" : "Note:"}
              </Typography>
              <Typography variant="body2" color="warning.main" className="italic text-right">
                {order.note}
              </Typography>
            </div>
          )}
        </div>

        {/* Items Breakdown */}
        <div className="flex flex-col gap-2">
          <Typography variant="overline" color="text.secondary" className="font-bold">
            {isLao ? "ລາຍການອາຫານ" : "Ordered Items"} ({items.length})
          </Typography>
          <div className="divide-y divide-divider max-h-56 overflow-y-auto pr-1">
            {items.map((item, idx) => (
              <div key={idx} className="py-2 flex items-start justify-between gap-2">
                <div>
                  <Typography variant="body2" color="text.primary" className="font-medium">
                    {item.menuItemName}
                  </Typography>
                  {item.note && (
                    <Typography variant="caption" color="info.main" className="italic block">
                      * {item.note}
                    </Typography>
                  )}
                  <Typography variant="caption" color="text.secondary">
                    {Number(item.unitPrice).toLocaleString()} ₭ × {item.quantity}
                  </Typography>
                </div>
                <Typography variant="body2" color="text.primary" className="font-semibold shrink-0">
                  {Number(item.totalPrice).toLocaleString()} ₭
                </Typography>
              </div>
            ))}
          </div>
        </div>

        <Divider sx={{ borderStyle: "dashed" }} />

        {/* Totals Section */}
        <div className="flex flex-col gap-1.5">
          <div className="flex justify-between">
            <Typography variant="body2" color="text.secondary">
              {isLao ? "ຍອດລວມກ່ອນຫຼຸດ:" : "Subtotal:"}
            </Typography>
            <Typography variant="body2" color="text.primary">
              {Number(order.subTotal || 0).toLocaleString()} ₭
            </Typography>
          </div>
          {Number(order.discount || 0) > 0 && (
            <div className="flex justify-between">
              <Typography variant="body2" color="error.main">
                {isLao ? "ສ່ວນຫຼຸດ:" : "Discount:"}
              </Typography>
              <Typography variant="body2" color="error.main" className="font-medium">
                -{Number(order.discount).toLocaleString()} ₭
              </Typography>
            </div>
          )}
          <Divider className="my-1" />
          <div className="flex justify-between items-center">
            <Typography variant="subtitle1" color="text.primary" className="font-bold">
              {isLao ? "ຍອດຊຳລະສຸດທິ:" : "Grand Total:"}
            </Typography>
            <Typography variant="h6" color="primary" className="font-bold">
              {Number(order.total || 0).toLocaleString()} ₭
            </Typography>
          </div>
        </div>
      </DialogContent>

      <Divider />

      <DialogActions className="p-4 flex gap-2">
        <Button variant="tonal" color="secondary" onClick={onClose} fullWidth>
          {isLao ? "ປິດ" : "Close"}
        </Button>
        <Button
          variant="contained"
          color="primary"
          fullWidth
          onClick={() => {
            onPrint(order);
            onClose();
          }}
          startIcon={<i className="tabler-printer" />}
        >
          {isLao ? "ພິມໃບບິນ" : "Re-print Receipt"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ReportOrderDetailsModal;
