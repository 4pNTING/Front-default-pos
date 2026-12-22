"use client";

import React from "react";

// MUI Imports
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";

// Vuexy Components
import CustomAvatar from "@core/components/mui/Avatar";
import CustomChip from "@core/components/mui/Chip";

// Store & Types
import { useInventoryStore } from "../../store/inventoryStore";
import { InventoryListProps } from "../../type/inventoryType";

export const LowStockBannerComponent: React.FC<{ props: InventoryListProps }> = ({ props }) => {
  const { lang } = props;
  const isLao = lang.startsWith("la");

  const { lowStockItems, setAdjustModalOpen } = useInventoryStore();

  if (!lowStockItems || lowStockItems.length === 0) return null;

  return (
    <Card
      sx={{
        borderLeft: "4px solid var(--mui-palette-warning-main)",
      }}
    >
      <CardContent className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <CustomAvatar skin="light" variant="rounded" color="warning" size={42}>
            <i className="tabler-alert-triangle text-[22px]" />
          </CustomAvatar>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <Typography variant="subtitle1" className="font-bold" color="text.primary">
                {isLao
                  ? `ແຈ້ງເຕືອນສະຕັອກໃກ້ໝົດ`
                  : `แจ้งเตือนสต็อกใกล้หมด`}
              </Typography>
              <CustomChip
                round="true"
                size="small"
                variant="tonal"
                color="warning"
                label={
                  isLao
                    ? `${lowStockItems.length} ລາຍການ`
                    : `${lowStockItems.length} รายการ`
                }
              />
            </div>
            <Typography variant="body2" color="text.secondary">
              {isLao
                ? "ກົດທີ່ລາຍການດ້ານຂວາເພື່ອຮັບສິນຄ້າເຂົ້າສາງທັນທີ ປ້ອງກັນເມນູໃນ POS ຂາດຕອນ"
                : "คลิกที่รายการด้านขวาเพื่อรับสินค้าเข้าคลังทันที ป้องกันเมนูใน POS ขาดตอน"}
            </Typography>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {lowStockItems.slice(0, 4).map((item) => (
            <Button
              key={item._id}
              size="small"
              variant="tonal"
              color="warning"
              onClick={() => setAdjustModalOpen(true, item)}
              endIcon={<i className="tabler-plus text-sm" />}
            >
              <span>
                {item.name} ({item.currentStock} {item.unit})
              </span>
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default LowStockBannerComponent;
