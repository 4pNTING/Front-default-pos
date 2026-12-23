"use client";

import React, { useState, useEffect } from "react";

// MUI Imports
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import MenuItem from "@mui/material/MenuItem";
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

export const InventoryModalComponent: React.FC<{ props: InventoryListProps }> = ({ props }) => {
  const { lang } = props;
  const isLao = lang.startsWith("la");

  const {
    isCreateModalOpen,
    setCreateModalOpen,
    isEditModalOpen,
    setEditModalOpen,
    selectedItem,
    createInventoryItemAPI,
    updateInventoryItemAPI,
    actionLoading,
  } = useInventoryStore();

  const { createInventoryItemMutation, updateInventoryItemMutation } = useInventoryMutations();

  const isEdit = isEditModalOpen && Boolean(selectedItem);
  const isOpen = isCreateModalOpen || isEditModalOpen;

  // Form State
  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [category, setCategory] = useState("meat");
  const [unit, setUnit] = useState("kg");
  const [currentStock, setCurrentStock] = useState<string>("0");
  const [minStockAlert, setMinStockAlert] = useState<string>("5");
  const [costPerUnit, setCostPerUnit] = useState<string>("0");
  const [isActive, setIsActive] = useState("1");

  useEffect(() => {
    if (isEdit && selectedItem) {
      setName(selectedItem.name || "");
      setSku(selectedItem.sku || "");
      setCategory(selectedItem.category || "meat");
      setUnit(selectedItem.unit || "kg");
      setCurrentStock(selectedItem.currentStock?.toString() || "0");
      setMinStockAlert(selectedItem.minStockAlert?.toString() || "5");
      setCostPerUnit(selectedItem.costPerUnit?.toString() || "0");
      setIsActive(selectedItem.isActive || "1");
    } else {
      setName("");
      setSku("");
      setCategory("meat");
      setUnit("kg");
      setCurrentStock("0");
      setMinStockAlert("5");
      setCostPerUnit("0");
      setIsActive("1");
    }
  }, [isEdit, selectedItem, isOpen]);

  const handleClose = () => {
    setCreateModalOpen(false);
    setEditModalOpen(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      ToastService.warning(isLao ? "ກະລຸນາໃສ່ຊື່ວັດຖຸດິບ" : "กรุณาระบุชื่อวัตถุดิบ");
      return;
    }

    if (isEdit && selectedItem) {
      await updateInventoryItemAPI({
        mutation: updateInventoryItemMutation,
        input: {
          _id: selectedItem._id,
          name: name.trim(),
          sku: sku.trim(),
          category,
          unit,
          minStockAlert: Number(minStockAlert) || 0,
          costPerUnit: Number(costPerUnit) || 0,
          isActive,
        },
      });
    } else {
      await createInventoryItemAPI({
        mutation: createInventoryItemMutation,
        input: {
          name: name.trim(),
          sku: sku.trim(),
          category,
          unit,
          currentStock: Number(currentStock) || 0,
          minStockAlert: Number(minStockAlert) || 0,
          costPerUnit: Number(costPerUnit) || 0,
          isActive,
        },
      });
    }
  };

  const categories = [
    { id: "meat", name: isLao ? "ຊີ້ນ / ຊີ້ນສັດ (Meat)" : "เนื้อสัตว์ (Meat)" },
    { id: "seafood", name: isLao ? "ອາຫານທະເລ (Seafood)" : "อาหารทะเล (Seafood)" },
    { id: "vegetable", name: isLao ? "ຜັກ & ໝາກໄມ້ (Vegetables)" : "ผัก & ผลไม้ (Vegetables)" },
    { id: "seasoning", name: isLao ? "ເຄື່ອງປຸງ & ຊອດ (Seasoning)" : "เครื่องปรุง & ซอส (Seasoning)" },
    { id: "beverage", name: isLao ? "ເຄື່ອງດື່ມ (Beverage)" : "เครื่องดื่ม (Beverage)" },
    { id: "dry_food", name: isLao ? "ອາຫານແຫ້ງ (Dry Food)" : "อาหารแห้ง (Dry Food)" },
    { id: "packaging", name: isLao ? "ກ່ອງ & ຖົງ (Packaging)" : "บรรจุภัณฑ์ (Packaging)" },
    { id: "other", name: isLao ? "ອື່ນໆ & ຂອງໃຊ້ (Other)" : "อื่นๆ & ของใช้ (Other)" },
  ];

  const commonUnits = ["kg", "g", "l", "ml", "pcs", "bottle", "can", "pack", "box"];

  const getModalTitle = (): string => {
    if (isEdit) {
      return isLao ? "ແກ້ໄຂຂໍ້ມູນວັດຖຸດິບ" : "แก้ไขข้อมูลสินค้า/วัตถุดิบ";
    }
    return isLao ? "ເພີ່ມວັດຖຸດິບໃໝ່ເຂົ້າສາງ" : "เพิ่มสินค้า/วัตถุดิบใหม่เข้าคลัง";
  };

  const getSubmitLabel = (): string => {
    if (actionLoading) {
      return isLao ? "ກຳລັງບັນທຶກ..." : "กำลังบันทึก...";
    }
    return isLao ? "ບັນທຶກຂໍ້ມູນ" : "บันทึกข้อมูล";
  };

  return (
    <Dialog open={isOpen} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle className="flex items-center justify-between gap-3 py-4 px-6">
        <div className="flex items-center gap-3">
          <CustomAvatar
            skin="light"
            variant="rounded"
            color={isEdit ? "warning" : "primary"}
            size={40}
          >
            <i className={isEdit ? "tabler-edit text-xl" : "tabler-plus text-xl"} />
          </CustomAvatar>
          <div>
            <Typography variant="h6" className="font-bold leading-tight">
              {getModalTitle()}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {isLao
                ? "ກຳນົດຊື່, ໝວດໝູ່, ໜ່ວຍນັບ, ຈຸດເຕືອນສະຕັອກ ແລະ ຕົ້ນທຶນ"
                : "ระบุชื่อ, หมวดหมู่, หน่วยนับ, จุดเตือนสต็อก และต้นทุน"}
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
        <DialogContent dividers className="p-6">
          <Grid container spacing={4}>
            <Grid item xs={12}>
              <CustomTextField
                fullWidth
                required
                label={isLao ? "ຊື່ວັດຖຸດິບ / ສິນຄ້າ" : "ชื่อสินค้า / วัตถุดิบ"}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={
                  isLao
                    ? "ຕົວຢ່າງ: ຊີ້ນໝູສັນຄໍ, ນົມສົດ, ເບຍລາວ"
                    : "ตัวอย่าง: เนื้อหมูสันคอ, นมสด, เบียร์ลาว"
                }
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <CustomTextField
                fullWidth
                label="SKU / Barcode"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                placeholder="SKU-1001"
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <CustomTextField
                select
                fullWidth
                required
                label={isLao ? "ໝວດໝູ່" : "หมวดหมู่วัตถุดิบ"}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {categories.map((c) => (
                  <MenuItem key={c.id} value={c.id}>
                    {c.name}
                  </MenuItem>
                ))}
              </CustomTextField>
            </Grid>

            <Grid item xs={12} sm={6}>
              <CustomTextField
                fullWidth
                required
                label={isLao ? "ໜ່ວຍນັບ" : "หน่วยนับ"}
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="kg, g, pcs, bottle..."
                inputProps={{ list: "inventory-unit-suggestions" }}
              />
              <datalist id="inventory-unit-suggestions">
                {commonUnits.map((u) => (
                  <option key={u} value={u} />
                ))}
              </datalist>
            </Grid>

            <Grid item xs={12} sm={6}>
              {isEdit ? (
                <CustomTextField
                  fullWidth
                  disabled
                  label={isLao ? "ຍອດສະຕັອກປະຈຸບັນ" : "ยอดสต็อกปัจจุบัน"}
                  value={`${selectedItem?.currentStock ?? 0} ${selectedItem?.unit ?? ""}`}
                />
              ) : (
                <CustomTextField
                  fullWidth
                  type="number"
                  label={isLao ? "ຍອດສະຕັອກເລີ່ມຕົ້ນ" : "สต็อกเริ่มต้น"}
                  value={currentStock}
                  onChange={(e) => setCurrentStock(e.target.value)}
                  inputProps={{ step: "any", min: 0 }}
                />
              )}
            </Grid>

            <Grid item xs={12} sm={6}>
              <CustomTextField
                fullWidth
                type="number"
                label={isLao ? "ຈຸດເຕືອນສະຕັອກໃກ້ໝົດ (Min Alert)" : "จุดเตือนสต็อกขั้นต่ำ"}
                value={minStockAlert}
                onChange={(e) => setMinStockAlert(e.target.value)}
                inputProps={{ step: "any", min: 0 }}
                helperText={
                  isLao ? "ລະບົບຈະແຈ້ງເຕືອນເມື່ອຕ່ຳກວ່ານີ້" : "แจ้งเตือนเมื่อสต็อกเหลือน้อยกว่านี้"
                }
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <CustomTextField
                fullWidth
                type="number"
                label={isLao ? "ຕົ້ນທຶນຕໍ່ໜ່ວຍ" : "ต้นทุนเฉลี่ยต่อหน่วย"}
                value={costPerUnit}
                onChange={(e) => setCostPerUnit(e.target.value)}
                inputProps={{ step: "any", min: 0 }}
                InputProps={{
                  endAdornment: <InputAdornment position="end">₭</InputAdornment>,
                }}
                helperText={
                  isLao ? "ໃຊ້ຄຳນວນມູນຄ່າສາງ & Food Cost" : "ใช้คำนวณมูลค่าสต็อกและ Food Cost"
                }
              />
            </Grid>
          </Grid>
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
            color={isEdit ? "warning" : "primary"}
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

export default InventoryModalComponent;
