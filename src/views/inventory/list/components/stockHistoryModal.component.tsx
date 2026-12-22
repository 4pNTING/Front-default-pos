"use client";

import React, { useEffect } from "react";
import { useLazyQuery } from "@apollo/client";

// MUI Imports
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";

// Vuexy Components & Styles
import CustomAvatar from "@core/components/mui/Avatar";
import CustomChip from "@core/components/mui/Chip";
import CustomIconButton from "@core/components/mui/IconButton";
import tableStyles from "@core/styles/table.module.css";

// Store, Queries & Types
import { useInventoryStore } from "../../store/inventoryStore";
import { InventoryListProps } from "../../type/inventoryType";
import { LOAD_STOCK_HISTORY } from "@/gql/queries/inventory";

export const StockHistoryModalComponent: React.FC<{ props: InventoryListProps }> = ({ props }) => {
  const { lang } = props;
  const isLao = lang.startsWith("la");

  const {
    isHistoryModalOpen,
    setHistoryModalOpen,
    selectedItem,
    stockHistory,
    historyLoading,
    loadStockHistoryAPI,
  } = useInventoryStore();

  const [loadHistoryCall] = useLazyQuery(LOAD_STOCK_HISTORY, {
    fetchPolicy: "network-only",
  });

  useEffect(() => {
    if (isHistoryModalOpen && selectedItem) {
      loadStockHistoryAPI({
        query: loadHistoryCall,
        input: {
          inventoryItemId: selectedItem._id,
          limit: 50,
        },
      });
    }
  }, [isHistoryModalOpen, selectedItem, loadHistoryCall, loadStockHistoryAPI]);

  const isOpen = isHistoryModalOpen && Boolean(selectedItem);

  const handleClose = () => {
    setHistoryModalOpen(false);
  };

  const getTransactionMeta = (
    txType: string
  ): { color: "success" | "primary" | "error" | "info" | "secondary"; label: string } => {
    if (txType === "IN") {
      return {
        color: "success",
        label: isLao ? "ຮັບເຂົ້າ (Stock In)" : "รับเข้า",
      };
    }
    if (txType === "OUT_SALE") {
      return {
        color: "primary",
        label: isLao ? "ຕັດຂາຍ POS (Sale)" : "ตัดขาย POS",
      };
    }
    if (txType === "WASTE") {
      return {
        color: "error",
        label: isLao ? "ຂອງເສຍ (Waste)" : "ของเสีย/ทิ้ง",
      };
    }
    if (txType === "ADJUSTMENT") {
      return {
        color: "info",
        label: isLao ? "ປັບຍອດນັບຈິງ" : "ปรับยอดตรวจนับ",
      };
    }
    return { color: "secondary", label: txType };
  };

  const getQtyTextColor = (qtyNum: number): "success.main" | "error.main" | "text.secondary" => {
    if (qtyNum > 0) return "success.main";
    if (qtyNum < 0) return "error.main";
    return "text.secondary";
  };

  return (
    <Dialog open={isOpen} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle className="flex items-center justify-between gap-3 py-4 px-6">
        <div className="flex items-center gap-3">
          <CustomAvatar skin="light" variant="rounded" color="info" size={40}>
            <i className="tabler-history text-xl" />
          </CustomAvatar>
          <div>
            <Typography variant="h6" className="font-bold leading-tight">
              {isLao ? "ປະຫວັດການເຄື່ອນໄຫວສະຕັອກ" : "ประวัติการเคลื่อนไหวสต็อก"}
            </Typography>
            <div className="flex items-center gap-2 mt-0.5 flex-wrap">
              <Typography variant="caption" color="text.secondary">
                {selectedItem?.name}
              </Typography>
              {selectedItem?.sku && (
                <CustomChip
                  round="true"
                  size="small"
                  variant="tonal"
                  color="secondary"
                  label={`SKU: ${selectedItem.sku}`}
                  sx={{ height: 18, fontSize: "10px" }}
                />
              )}
            </div>
          </div>
        </div>

        <CustomIconButton
          size="small"
          variant="tonal"
          color="secondary"
          onClick={handleClose}
          aria-label="Close dialog"
        >
          <i className="tabler-x text-base" />
        </CustomIconButton>
      </DialogTitle>

      <DialogContent dividers className="p-0">
        {historyLoading ? (
          <div className="py-14 flex flex-col items-center justify-center gap-3">
            <CircularProgress size={36} color="primary" />
            <Typography variant="body2" color="text.secondary">
              {isLao ? "ກຳລັງໂຫຼດປະຫວັດ..." : "กำลังโหลดประวัติ..."}
            </Typography>
          </div>
        ) : stockHistory.length === 0 ? (
          <div className="py-14 flex flex-col items-center justify-center gap-3 text-center px-6">
            <CustomAvatar skin="light" variant="rounded" color="secondary" size={52}>
              <i className="tabler-clock-off text-2xl" />
            </CustomAvatar>
            <Typography variant="body2" color="text.secondary">
              {isLao
                ? "ຍັງບໍ່ມີປະຫວັດການເຄື່ອນໄຫວສຳລັບລາຍການນີ້"
                : "ยังไม่มีประวัติการเคลื่อนไหวสต็อกสำหรับรายการนี้"}
            </Typography>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className={tableStyles.table}>
              <thead>
                <tr>
                  <th>{isLao ? "ວັນທີ & ເວລາ" : "วันเวลา"}</th>
                  <th>{isLao ? "ປະເພດ" : "ประเภท"}</th>
                  <th className="text-right">{isLao ? "ຈຳນວນ" : "จำนวน"}</th>
                  <th className="text-right">{isLao ? "ຍອດຄົງເຫຼືອ" : "คงเหลือ"}</th>
                  <th>{isLao ? "ໝາຍເຫດ / ອ້າງອີງ" : "หมายเหตุ / อ้างอิง"}</th>
                </tr>
              </thead>
              <tbody>
                {stockHistory.map((tx) => {
                  const meta = getTransactionMeta(tx.type);
                  const qtyNum = Number(tx.quantity) || 0;
                  const qtyPrefix = qtyNum > 0 ? "+" : "";
                  const refText = tx.note || tx.orderId;

                  return (
                    <tr key={tx._id}>
                      <td className="whitespace-nowrap">
                        <Typography variant="body2" color="text.secondary">
                          {tx.createdAt ? new Date(tx.createdAt).toLocaleString() : "-"}
                        </Typography>
                      </td>
                      <td>
                        <CustomChip
                          round="true"
                          size="small"
                          variant="tonal"
                          color={meta.color}
                          label={meta.label}
                        />
                      </td>
                      <td className="text-right whitespace-nowrap">
                        <Typography
                          variant="body2"
                          className="font-bold font-mono"
                          color={getQtyTextColor(qtyNum)}
                        >
                          {qtyPrefix}
                          {qtyNum.toLocaleString()} {selectedItem?.unit}
                        </Typography>
                      </td>
                      <td className="text-right whitespace-nowrap">
                        <Typography variant="body2" className="font-bold font-mono" color="text.primary">
                          {Number(tx.balanceAfter || 0).toLocaleString()} {selectedItem?.unit}
                        </Typography>
                      </td>
                      <td>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          className="max-w-xs truncate"
                        >
                          {refText ? `Ref: ${refText}` : "-"}
                        </Typography>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </DialogContent>

      <DialogActions className="p-4 px-6">
        <Button type="button" variant="tonal" color="secondary" onClick={handleClose}>
          {isLao ? "ປິດ (Close)" : "ปิด"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default StockHistoryModalComponent;
