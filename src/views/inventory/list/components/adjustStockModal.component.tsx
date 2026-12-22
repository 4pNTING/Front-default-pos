"use client";

import React, { useState } from "react";

// MUI Imports
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import InputAdornment from "@mui/material/InputAdornment";
import CircularProgress from "@mui/material/CircularProgress";

// Vuexy Components
import CustomAvatar from "@core/components/mui/Avatar";
import CustomIconButton from "@core/components/mui/IconButton";
import CustomTextField from "@core/components/mui/TextField";

// Store, Types & Utils
import { useInventoryStore, useInventoryMutations } from "../../store/inventoryStore";
import { InventoryListProps } from "../../type/inventoryType";
import { ToastService } from "@/utils/toastService";

export const AdjustStockModalComponent: React.FC<{ props: InventoryListProps }> = ({ props }) => {
  const { lang } = props;
  const isLao = lang.startsWith("la");

  const {
    isAdjustModalOpen,
    setAdjustModalOpen,
    selectedItem,
    adjustStockAPI,
    actionLoading,
  } = useInventoryStore();

  const { adjustStockMutation } = useInventoryMutations();

  const [type, setType] = useState<"IN" | "WASTE" | "ADJUSTMENT">("IN");
  const [quantity, setQuantity] = useState<string>("");
  const [note, setNote] = useState<string>("");

  const isOpen = isAdjustModalOpen && Boolean(selectedItem);
  const currentStock = Number(selectedItem?.currentStock) || 0;
  const qtyNumber = Number(quantity) || 0;

  let projectedBalance = currentStock;
  if (type === "IN") {
    projectedBalance = currentStock + qtyNumber;
  } else if (type === "WASTE") {
    projectedBalance = Math.max(0, currentStock - qtyNumber);
  } else if (type === "ADJUSTMENT") {
    projectedBalance = qtyNumber;
  }

  const handleClose = () => {
    setAdjustModalOpen(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;

    if (qtyNumber <= 0 && type !== "ADJUSTMENT") {
      ToastService.warning(isLao ? "ກະລຸນາໃສ່ຈຳນວນທີ່ຖືກຕ້ອງ" : "กรุณาระบุจำนวนที่ถูกต้อง");
      return;
    }

    let payloadQty = qtyNumber;
    if (type === "ADJUSTMENT") {
      payloadQty = qtyNumber - currentStock;
    }

    const success = await adjustStockAPI({
      mutation: adjustStockMutation,
      input: {
        inventoryItemId: selectedItem._id,
        type,
        quantity: payloadQty,
        note: note.trim() || undefined,
      },
    });

    if (success) {
      setQuantity("");
      setNote("");
    }
  };

  const getQuantityLabel = (): string => {
    if (type === "ADJUSTMENT") {
      return isLao ? "ຈຳນວນທີ່ນັບໄດ້ຕົວຈິງ" : "จำนวนสต็อกที่ตรวจนับได้จริง";
    }
    return isLao ? "ຈຳນວນທີ່ປ່ຽນແປງ" : "จำนวนที่เพิ่ม/ลด";
  };

  const getSubmitLabel = (): string => {
    if (actionLoading) {
      return isLao ? "ກຳລັງບັນທຶກ..." : "กำลังบันทึก...";
    }
    return isLao ? "ຢືນຢັນການປັບຍອດ" : "ยืนยันการปรับสต็อก";
  };

  const getProjectedColor = (): "success.main" | "error.main" | "primary.main" => {
    if (projectedBalance > currentStock) return "success.main";
    if (projectedBalance < currentStock) return "error.main";
    return "primary.main";
  };

  return (
    <Dialog open={isOpen} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle className="flex items-center justify-between gap-3 py-4 px-6">
        <div className="flex items-center gap-3">
          <CustomAvatar skin="light" variant="rounded" color="primary" size={40}>
            <i className="tabler-arrows-up-down text-xl" />
          </CustomAvatar>
          <div>
            <Typography variant="h6" className="font-bold leading-tight">
              {isLao ? "ປັບຍອດສະຕັອກ (Adjust Stock)" : "ปรับยอดสต็อก / รับของเข้า"}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {selectedItem?.name} ({selectedItem?.unit})
            </Typography>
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

      <form onSubmit={handleSubmit}>
        <DialogContent dividers className="p-6 flex flex-col gap-5">
          {/* Current vs Projected Stock Summary */}
          <div className="p-4 rounded-xl border border-divider bg-actionHover flex items-center justify-between gap-3">
            <div>
              <Typography variant="caption" color="text.secondary" className="uppercase font-semibold block">
                {isLao ? "ຍອດຄົງເຫຼືອປະຈຸບັນ" : "ยอดคงเหลือปัจจุบัน"}
              </Typography>
              <Typography variant="h5" className="font-bold font-mono" color="text.primary">
                {currentStock.toLocaleString()} {selectedItem?.unit}
              </Typography>
            </div>

            <CustomAvatar skin="light" variant="rounded" color="secondary" size={34}>
              <i className="tabler-arrow-right text-lg" />
            </CustomAvatar>

            <div className="text-right">
              <Typography variant="caption" color="text.secondary" className="uppercase font-semibold block">
                {isLao ? "ຫຼັງການປັບຍອດ" : "ยอดหลังการปรับ"}
              </Typography>
              <Typography variant="h5" className="font-bold font-mono" color={getProjectedColor()}>
                {projectedBalance.toLocaleString()} {selectedItem?.unit}
              </Typography>
            </div>
          </div>

          {/* Adjustment Type Selector */}
          <div className="flex flex-col gap-2">
            <Typography variant="body2" className="font-semibold" color="text.primary">
              {isLao ? "ປະເພດການປັບຍອດ *" : "ประเภทรายการ *"}
            </Typography>
            <div className="grid grid-cols-3 gap-2.5">
              <Button
                type="button"
                variant={type === "IN" ? "contained" : "tonal"}
                color="success"
                onClick={() => setType("IN")}
                sx={{ py: 1.5, px: 1, flexDirection: "column", gap: 0.5 }}
              >
                <i className="tabler-arrow-down-left text-lg" />
                <span className="text-xs font-semibold">
                  {isLao ? "ຮັບເຂົ້າ (In)" : "รับเข้า"}
                </span>
              </Button>

              <Button
                type="button"
                variant={type === "WASTE" ? "contained" : "tonal"}
                color="error"
                onClick={() => setType("WASTE")}
                sx={{ py: 1.5, px: 1, flexDirection: "column", gap: 0.5 }}
              >
                <i className="tabler-trash text-lg" />
                <span className="text-xs font-semibold">
                  {isLao ? "ຂອງເສຍ (Waste)" : "ของเสีย"}
                </span>
              </Button>

              <Button
                type="button"
                variant={type === "ADJUSTMENT" ? "contained" : "tonal"}
                color="info"
                onClick={() => setType("ADJUSTMENT")}
                sx={{ py: 1.5, px: 1, flexDirection: "column", gap: 0.5 }}
              >
                <i className="tabler-clipboard-check text-lg" />
                <span className="text-xs font-semibold">
                  {isLao ? "ນັບຈິງ (Count)" : "ปรับยอดนับจริง"}
                </span>
              </Button>
            </div>
          </div>

          {/* Quantity Input */}
          <CustomTextField
            fullWidth
            required
            type="number"
            label={getQuantityLabel()}
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            placeholder="0"
            inputProps={{ step: "any", min: 0 }}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <Typography variant="caption" className="font-bold">
                    {selectedItem?.unit}
                  </Typography>
                </InputAdornment>
              ),
            }}
          />

          {/* Note Input */}
          <CustomTextField
            fullWidth
            label={isLao ? "ໝາຍເຫດ / ເຫດຜົນ" : "หมายเหตุ / เอกสารอ้างอิง"}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={
              isLao
                ? "ຕົວຢ່າງ: ຊື້ເພີ່ມຈາກຕະຫຼາດ, ໝົດອາຍຸ, ນັບປະຈຳເດືອນ"
                : "ตัวอย่าง: ซื้อเพิ่มจากตลาดสด, เสียหาย, ตรวจนับสต็อกประจำสัปดาห์"
            }
          />
        </DialogContent>

        <DialogActions className="p-4 px-6">
          <Button
            type="button"
            variant="tonal"
            color="secondary"
            onClick={handleClose}
            disabled={actionLoading}
          >
            {isLao ? "ຍົກເລີກ" : "ยกเลิก"}
          </Button>
          <Button
            type="submit"
            variant="contained"
            color="primary"
            disabled={actionLoading}
            startIcon={
              actionLoading ? (
                <CircularProgress size={16} color="inherit" />
              ) : (
                <i className="tabler-check" />
              )
            }
          >
            {getSubmitLabel()}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default AdjustStockModalComponent;
