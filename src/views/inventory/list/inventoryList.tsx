"use client";

import React, { useEffect, useCallback, useRef } from "react";
import { useLazyQuery } from "@apollo/client";

// MUI Imports
import Grid from "@mui/material/Grid";

// Vuexy Components
import HorizontalWithSubtitle from "@/components/card-statistics/HorizontalWithSubtitle";

// Store, Queries & Types
import { useInventoryStore } from "../store/inventoryStore";
import { InventoryListProps } from "../type/inventoryType";
import { LOAD_INVENTORY, LOAD_LOW_STOCK_ALERT } from "@/gql/queries/inventory";

// Sub-components
import HeaderComponent from "./components/header.component";
import TableComponent from "./components/table.component";
import InventoryModalComponent from "./components/inventoryModal.component";
import AdjustStockModalComponent from "./components/adjustStockModal.component";
import StockHistoryModalComponent from "./components/stockHistoryModal.component";
import LowStockBannerComponent from "./components/lowStockBanner.component";

export const InventoryList: React.FC<{ props: InventoryListProps }> = ({ props }) => {
  const { lang } = props;
  const isLao = lang.startsWith("la");

  const {
    inventoryList,
    lowStockItems,
    total,
    loadInventoryAPI,
    loadLowStockAlertAPI,
    selectedCategory,
    searchKeyword,
  } = useInventoryStore();

  const [loadInventoryCall] = useLazyQuery(LOAD_INVENTORY, {
    fetchPolicy: "network-only",
  });
  const [loadLowStockCall] = useLazyQuery(LOAD_LOW_STOCK_ALERT, {
    fetchPolicy: "network-only",
  });

  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  const loadAllData = useCallback(() => {
    loadInventoryAPI({ query: loadInventoryCall });
    loadLowStockAlertAPI({ query: loadLowStockCall });
  }, [loadInventoryAPI, loadLowStockAlertAPI, loadInventoryCall, loadLowStockCall]);

  useEffect(() => {
    loadAllData();
  }, [loadAllData, selectedCategory]);

  useEffect(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    debounceTimerRef.current = setTimeout(() => {
      loadInventoryAPI({ query: loadInventoryCall });
    }, 350);

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [searchKeyword, loadInventoryAPI, loadInventoryCall]);

  const totalStockValue = inventoryList.reduce((sum, item) => {
    const qty = Number(item.currentStock) || 0;
    const cost = Number(item.costPerUnit) || 0;
    return sum + qty * cost;
  }, 0);

  const outOfStockCount = inventoryList.filter(
    (item) => Number(item.currentStock || 0) <= 0
  ).length;

  const getLowStockTrend = (): string => {
    if (lowStockItems.length > 0) return "negative";
    return "positive";
  };

  const getOutOfStockTrend = (): string => {
    if (outOfStockCount > 0) return "negative";
    return "positive";
  };

  const getLowStockBadge = (): string => {
    if (lowStockItems.length > 0) {
      return isLao ? "ຕ້ອງເຕີມ" : "ต้องเติม";
    }
    return isLao ? "ປົກກະຕິ" : "ปกติ";
  };

  const getOutOfStockBadge = (): string => {
    if (outOfStockCount > 0) {
      return isLao ? "ໝົດສາງ" : "หมดคลัง";
    }
    return isLao ? "ຄົບຖ້ວນ" : "ครบถ้วน";
  };

  return (
    <Grid container spacing={6}>
      {/* 1. Vuexy Header Card with Breadcrumbs, Search & Category Pill Tabs */}
      <Grid item xs={12}>
        <HeaderComponent props={props} totalCount={total} />
      </Grid>

      {/* 2. Vuexy KPI Summary Row */}
      <Grid item xs={12}>
        <Grid container spacing={6}>
          <Grid item xs={12} sm={6} lg={3}>
            <HorizontalWithSubtitle
              title={isLao ? "ລາຍການວັດຖຸດິບທັງໝົດ" : "รายการสินค้าในคลัง"}
              stats={`${total.toLocaleString()}`}
              avatarIcon="tabler-packages"
              avatarColor="primary"
              trend="positive"
              trendNumber={isLao ? "ລາຍການ" : "รายการ"}
              subtitle={isLao ? "ວັດຖຸດິບທີ່ເປີດໃຊ້ງານໃນສາງ" : "วัตถุดิบที่เปิดใช้งานทั้งหมด"}
            />
          </Grid>

          <Grid item xs={12} sm={6} lg={3}>
            <HorizontalWithSubtitle
              title={isLao ? "ມູນຄ່າສາງລວມ" : "มูลค่าสต็อกรวม"}
              stats={`${totalStockValue.toLocaleString()} ₭`}
              avatarIcon="tabler-coins"
              avatarColor="success"
              trend="positive"
              trendNumber="LAK"
              subtitle={isLao ? "ຄຳນວນຈາກຍອດຄົງເຫຼືອ × ຕົ້ນທຶນ" : "คำนวณจากยอดคงเหลือ × ต้นทุน"}
            />
          </Grid>

          <Grid item xs={12} sm={6} lg={3}>
            <HorizontalWithSubtitle
              title={isLao ? "ສະຕັອກໃກ້ໝົດ" : "สต็อกใกล้หมด"}
              stats={`${lowStockItems.length}`}
              avatarIcon="tabler-alert-triangle"
              avatarColor="warning"
              trend={getLowStockTrend()}
              trendNumber={getLowStockBadge()}
              subtitle={isLao ? "ລາຍການທີ່ຕ່ຳກວ່າຈຸດແຈ້ງເຕືອນ" : "รายการที่ต่ำกว่าจุดแจ้งเตือน"}
            />
          </Grid>

          <Grid item xs={12} sm={6} lg={3}>
            <HorizontalWithSubtitle
              title={isLao ? "ສິນຄ້າໝົດແລ້ວ" : "สินค้าหมดสต็อก"}
              stats={`${outOfStockCount}`}
              avatarIcon="tabler-circle-x"
              avatarColor="error"
              trend={getOutOfStockTrend()}
              trendNumber={getOutOfStockBadge()}
              subtitle={isLao ? "ລາຍການທີ່ຍອດຄົງເຫຼືອເປັນ 0" : "รายการที่ยอดคงเหลือเป็น 0"}
            />
          </Grid>
        </Grid>
      </Grid>

      {/* 3. Low Stock Warning Banner */}
      {lowStockItems.length > 0 && (
        <Grid item xs={12}>
          <LowStockBannerComponent props={props} />
        </Grid>
      )}

      {/* 4. Main Inventory Table Card */}
      <Grid item xs={12}>
        <TableComponent props={props} />
      </Grid>

      {/* Vuexy Dialog Modals */}
      <InventoryModalComponent props={props} />
      <AdjustStockModalComponent props={props} />
      <StockHistoryModalComponent props={props} />
    </Grid>
  );
};

export default InventoryList;
