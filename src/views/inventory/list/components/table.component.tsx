"use client";

import React from "react";
import Swal from "sweetalert2";

// MUI Imports
import Card from "@mui/material/Card";
import CardHeader from "@mui/material/CardHeader";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Tooltip from "@mui/material/Tooltip";
import CircularProgress from "@mui/material/CircularProgress";
import LinearProgress from "@mui/material/LinearProgress";

// Vuexy Components & Styles
import CustomAvatar from "@core/components/mui/Avatar";
import CustomChip from "@core/components/mui/Chip";
import CustomIconButton from "@core/components/mui/IconButton";
import tableStyles from "@core/styles/table.module.css";

// Store & Types
import { useInventoryStore, useInventoryMutations } from "../../store/inventoryStore";
import { InventoryListProps, InventoryItemType } from "../../type/inventoryType";

export const TableComponent: React.FC<{ props: InventoryListProps }> = ({ props }) => {
  const { lang } = props;
  const isLao = lang.startsWith("la");

  const {
    inventoryList,
    loading,
    setCreateModalOpen,
    setEditModalOpen,
    setAdjustModalOpen,
    setHistoryModalOpen,
    deleteInventoryItemAPI,
  } = useInventoryStore();

  const { deleteInventoryItemMutation } = useInventoryMutations();

  const getCategoryLabel = (category?: string): string => {
    const map: Record<string, { la: string; th: string }> = {
      meat: { la: "ຊີ້ນສັດ", th: "เนื้อสัตว์" },
      seafood: { la: "ອາຫານທະເລ", th: "อาหารทะเล" },
      vegetable: { la: "ຜັກ & ໝາກໄມ້", th: "ผัก & ผลไม้" },
      seasoning: { la: "ເຄື່ອງປຸງ & ຊອດ", th: "เครื่องปรุง & ซอส" },
      beverage: { la: "ເຄື່ອງດື່ມ", th: "เครื่องดื่ม" },
      dry_food: { la: "ອາຫານແຫ້ງ", th: "อาหารแห้ง" },
      packaging: { la: "ກ່ອງ & ຖົງ", th: "บรรจุภัณฑ์" },
      other: { la: "ອື່ນໆ & ຂອງໃຊ້", th: "อื่นๆ & ของใช้" },
    };
    if (category && map[category]) {
      return isLao ? map[category].la : map[category].th;
    }
    return category || (isLao ? "ທົ່ວໄປ" : "ทั่วไป");
  };

  const getStockStatusInfo = (
    currentStock: number,
    minAlert: number
  ): {
    color: "success" | "warning" | "error";
    label: string;
    progressValue: number;
  } => {
    if (currentStock <= 0) {
      return {
        color: "error",
        label: isLao ? "ໝົດແລ້ວ" : "สินค้าหมด",
        progressValue: 0,
      };
    }
    if (currentStock <= minAlert) {
      const ratio = minAlert > 0 ? Math.min(100, Math.round((currentStock / (minAlert * 2)) * 100)) : 25;
      return {
        color: "warning",
        label: isLao ? "ໃກ້ໝົດ" : "ใกล้หมด",
        progressValue: Math.max(10, ratio),
      };
    }
    const targetMax = Math.max(minAlert * 3, currentStock, 1);
    const ratio = Math.min(100, Math.round((currentStock / targetMax) * 100));
    return {
      color: "success",
      label: isLao ? "ພຽງພໍ" : "ปกติ",
      progressValue: Math.max(35, ratio),
    };
  };

  const handleDelete = async (item: InventoryItemType) => {
    let confirmTitle = "ยืนยันการลบ?";
    let confirmText = `คุณต้องการลบ "${item.name}" ออกจากคลังใช่หรือไม่?`;
    let btnText = "ลบรายการ";
    let cancelText = "ยกเลิก";

    if (isLao) {
      confirmTitle = "ຢືນຢັນການລົບ?";
      confirmText = `ທ່ານຕ້ອງການລົບ "${item.name}" ອອກຈາກສາງແທ້ຫຼືບໍ່?`;
      btnText = "ລົບ";
      cancelText = "ຍົກເລີກ";
    }

    const result = await Swal.fire({
      title: confirmTitle,
      text: confirmText,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#6b7280",
      confirmButtonText: btnText,
      cancelButtonText: cancelText,
    });

    if (result.isConfirmed) {
      await deleteInventoryItemAPI({
        mutation: deleteInventoryItemMutation,
        _id: item._id,
      });
    }
  };

  if (loading && inventoryList.length === 0) {
    return (
      <Card>
        <CardContent className="py-16 flex flex-col items-center justify-center gap-3">
          <CircularProgress size={40} color="primary" />
          <Typography variant="body2" color="text.secondary">
            {isLao ? "ກຳລັງໂຫຼດຂໍ້ມູນສາງ..." : "กำลังโหลดข้อมูลคลังสินค้า..."}
          </Typography>
        </CardContent>
      </Card>
    );
  }

  if (inventoryList.length === 0) {
    return (
      <Card>
        <CardContent className="py-16 flex flex-col items-center justify-center text-center gap-3">
          <CustomAvatar skin="light" variant="rounded" color="secondary" size={60}>
            <i className="tabler-box-off text-[30px]" />
          </CustomAvatar>
          <Typography variant="h6" className="font-bold">
            {isLao ? "ບໍ່ພົບຂໍ້ມູນວັດຖຸດິບໃນສາງ" : "ไม่พบรายการสินค้า/วัตถุดิบในคลัง"}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 420 }}>
            {isLao
              ? "ກົດປຸ່ມ 'ເພີ່ມວັດຖຸດິບໃໝ່' ເພື່ອເລີ່ມຕົ້ນບັນທຶກສະຕັອກສິນຄ້າ ຫຼື ປ່ຽນຄຳຄົ້ນຫາ"
              : "กดปุ่ม 'เพิ่มวัตถุดิบใหม่' เพื่อเริ่มบันทึกสต็อก หรือลองเปลี่ยนคำค้นหา"}
          </Typography>
          <Button
            variant="contained"
            color="primary"
            size="small"
            startIcon={<i className="tabler-plus" />}
            onClick={() => setCreateModalOpen(true)}
            sx={{ mt: 1 }}
          >
            {isLao ? "ເພີ່ມວັດຖຸດິບໃໝ່" : "เพิ่มวัตถุดิบใหม่"}
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader
        avatar={
          <CustomAvatar skin="light" variant="rounded" color="primary" size={36}>
            <i className="tabler-packages text-[20px]" />
          </CustomAvatar>
        }
        title={isLao ? "ລາຍການວັດຖຸດິບໃນສາງ (Stock List)" : "รายการวัตถุดิบในคลัง (Stock List)"}
        subheader={
          isLao
            ? `ສະແດງທັງໝົດ ${inventoryList.length.toLocaleString()} ລາຍການ`
            : `แสดงทั้งหมด ${inventoryList.length.toLocaleString()} รายการ`
        }
      />

      <div className="overflow-x-auto">
        <table className={tableStyles.table}>
          <thead>
            <tr>
              <th>{isLao ? "ລາຍການວັດຖຸດິບ" : "รายการสินค้า/วัตถุดิบ"}</th>
              <th>SKU</th>
              <th>{isLao ? "ໝວດໝູ່" : "หมวดหมู่"}</th>
              <th>{isLao ? "ຍອດຄົງເຫຼືອ" : "จำนวนคงเหลือ"}</th>
              <th>{isLao ? "ໜ່ວຍນັບ" : "หน่วยนับ"}</th>
              <th className="text-right">{isLao ? "ຕົ້ນທຶນ/ໜ່ວຍ" : "ต้นทุน/หน่วย"}</th>
              <th className="text-right">{isLao ? "ມູນຄ່າລວມ" : "มูลค่ารวม"}</th>
              <th className="text-center">{isLao ? "ຈັດການ" : "การจัดการ"}</th>
            </tr>
          </thead>
          <tbody>
            {inventoryList.map((item) => {
              const currentStock = Number(item.currentStock) || 0;
              const minAlert = Number(item.minStockAlert) || 0;
              const cost = Number(item.costPerUnit) || 0;
              const totalValue = currentStock * cost;
              const statusInfo = getStockStatusInfo(currentStock, minAlert);

              return (
                <tr key={item._id}>
                  {/* Item Name & Min Alert */}
                  <td>
                    <div className="flex flex-col">
                      <Typography variant="body2" className="font-semibold" color="text.primary">
                        {item.name}
                      </Typography>
                      {minAlert > 0 && (
                        <Typography variant="caption" color="text.secondary">
                          Min: {minAlert.toLocaleString()} {item.unit}
                        </Typography>
                      )}
                    </div>
                  </td>

                  {/* SKU */}
                  <td>
                    <Typography variant="body2" color="text.secondary" className="font-mono">
                      {item.sku || "-"}
                    </Typography>
                  </td>

                  {/* Category */}
                  <td>
                    <CustomChip
                      size="small"
                      round="true"
                      variant="tonal"
                      color="secondary"
                      label={getCategoryLabel(item.category)}
                    />
                  </td>

                  {/* Stock Level, Status Chip & Health Progress */}
                  <td style={{ minWidth: 180 }}>
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center gap-2">
                        <Typography variant="body2" className="font-bold font-mono" color="text.primary">
                          {currentStock.toLocaleString()}
                        </Typography>
                        <CustomChip
                          round="true"
                          size="small"
                          variant="tonal"
                          color={statusInfo.color}
                          label={statusInfo.label}
                          sx={{ height: 20, fontSize: "11px" }}
                        />
                      </div>
                      <LinearProgress
                        variant="determinate"
                        color={statusInfo.color}
                        value={statusInfo.progressValue}
                        sx={{ height: 5, borderRadius: 3, maxWidth: 140 }}
                      />
                    </div>
                  </td>

                  {/* Unit */}
                  <td>
                    <Typography variant="body2" color="text.secondary" className="font-medium">
                      {item.unit}
                    </Typography>
                  </td>

                  {/* Cost Per Unit */}
                  <td className="text-right">
                    <Typography variant="body2" color="text.secondary" className="font-mono">
                      {cost.toLocaleString()} ₭
                    </Typography>
                  </td>

                  {/* Total Value */}
                  <td className="text-right">
                    <Typography variant="body2" className="font-bold font-mono" color="text.primary">
                      {totalValue.toLocaleString()} ₭
                    </Typography>
                  </td>

                  {/* Actions */}
                  <td className="text-center">
                    <div className="inline-flex items-center gap-1.5">
                      <Tooltip title={isLao ? "ປັບຍອດສະຕັອກ (Adjust Stock)" : "ปรับยอดสต็อก"}>
                        <CustomIconButton
                          size="small"
                          variant="tonal"
                          color="primary"
                          onClick={() => setAdjustModalOpen(true, item)}
                          aria-label="Adjust stock"
                        >
                          <i className="tabler-arrows-up-down text-base" />
                        </CustomIconButton>
                      </Tooltip>

                      <Tooltip title={isLao ? "ເບິ່ງປະຫວັດເຂົ້າ-ອອກ (History)" : "ดูประวัติเคลื่อนไหว"}>
                        <CustomIconButton
                          size="small"
                          variant="tonal"
                          color="info"
                          onClick={() => setHistoryModalOpen(true, item)}
                          aria-label="Stock history"
                        >
                          <i className="tabler-history text-base" />
                        </CustomIconButton>
                      </Tooltip>

                      <Tooltip title={isLao ? "ແກ້ໄຂ (Edit)" : "แก้ไข"}>
                        <CustomIconButton
                          size="small"
                          variant="tonal"
                          color="warning"
                          onClick={() => setEditModalOpen(true, item)}
                          aria-label="Edit item"
                        >
                          <i className="tabler-edit text-base" />
                        </CustomIconButton>
                      </Tooltip>

                      <Tooltip title={isLao ? "ລົບ (Delete)" : "ลบ"}>
                        <CustomIconButton
                          size="small"
                          variant="tonal"
                          color="error"
                          onClick={() => handleDelete(item)}
                          aria-label="Delete item"
                        >
                          <i className="tabler-trash text-base" />
                        </CustomIconButton>
                      </Tooltip>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
};

export default TableComponent;
