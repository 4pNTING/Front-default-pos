"use client";

import React from "react";
import Link from "next/link";

// MUI Imports
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import InputAdornment from "@mui/material/InputAdornment";
import IconButton from "@mui/material/IconButton";
import Tab from "@mui/material/Tab";
import TabContext from "@mui/lab/TabContext";

// Vuexy Components
import CustomAvatar from "@core/components/mui/Avatar";
import CustomChip from "@core/components/mui/Chip";
import CustomTextField from "@core/components/mui/TextField";
import CustomTabList from "@core/components/mui/TabList";

// Store & Types
import { useInventoryStore } from "../../store/inventoryStore";
import { InventoryListProps } from "../../type/inventoryType";

interface HeaderComponentProps {
  props: InventoryListProps;
  totalCount: number;
}

export const HeaderComponent: React.FC<HeaderComponentProps> = ({ props, totalCount }) => {
  const { lang, dictionary: dic } = props;
  const isLao = lang.startsWith("la");

  const {
    selectedCategory,
    setSelectedCategory,
    searchKeyword,
    setSearchKeyword,
    setCreateModalOpen,
  } = useInventoryStore();

  const categories = [
    { id: "all", name: isLao ? "ທັງໝົດ (All)" : "ทั้งหมด" },
    { id: "meat", name: isLao ? "ຊີ້ນສັດ (Meat)" : "เนื้อสัตว์" },
    { id: "seafood", name: isLao ? "ອາຫານທະເລ (Seafood)" : "อาหารทะเล" },
    { id: "vegetable", name: isLao ? "ຜັກ & ໝາກໄມ້" : "ผัก & ผลไม้" },
    { id: "seasoning", name: isLao ? "ເຄື່ອງປຸງ & ຊອດ" : "เครื่องปรุง & ซอส" },
    { id: "beverage", name: isLao ? "ເຄື່ອງດື່ມ" : "เครื่องดื่ม" },
    { id: "dry_food", name: isLao ? "ອາຫານແຫ້ງ" : "อาหารแห้ง" },
    { id: "packaging", name: isLao ? "ກ່ອງ & ຖົງ" : "บรรจุภัณฑ์" },
    { id: "other", name: isLao ? "ອື່ນໆ & ຂອງໃຊ້" : "อื่นๆ & ของใช้" },
  ];

  const getBreadcrumbHome = (): string => {
    if (dic?.pageBreadcrumbs?.homePage) {
      return dic.pageBreadcrumbs.homePage;
    }
    if (isLao) return "ໜ້າຫຼັກ";
    return "หน้าหลัก";
  };

  const getPageTitle = (): string => {
    if (isLao) return "ຈັດການສາງ & ວັດຖຸດິບ (Inventory)";
    return "จัดการคลังสินค้า & วัตถุดิบ (Inventory)";
  };

  const getPageSubtitle = (): string => {
    if (isLao) {
      return "ກວດສອບສະຕັອກຄົງເຫຼືອ, ຮັບເຄື່ອງເຂົ້າສາງ ແລະ ຕັດສະຕັອກອັດຕະໂນມັດຈາກການຂາຍ";
    }
    return "ตรวจสอบสต็อกคงเหลือ, รับสินค้าเข้าคลัง และตัดสต็อกอัตโนมัติตามสูตรอาหาร";
  };

  const handleCategoryTabChange = (_: React.SyntheticEvent, newValue: string) => {
    setSelectedCategory(newValue);
  };

  return (
    <Card>
      <CardContent className="flex flex-col gap-4 p-5">
        {/* Top Row: Breadcrumbs, Title & Primary Action */}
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
                {getPageTitle()}
              </Typography>
            </Breadcrumbs>

            <div className="flex items-center gap-3">
              <CustomAvatar skin="light" variant="rounded" color="primary" size={46}>
                <i className="tabler-packages text-[26px]" />
              </CustomAvatar>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <Typography variant="h4" className="font-bold">
                    {getPageTitle()}
                  </Typography>
                  <CustomChip
                    round="true"
                    size="small"
                    variant="tonal"
                    color="primary"
                    label={
                      isLao
                        ? `${totalCount.toLocaleString()} ລາຍການ`
                        : `${totalCount.toLocaleString()} รายการ`
                    }
                  />
                </div>
                <Typography variant="body2" color="text.secondary">
                  {getPageSubtitle()}
                </Typography>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant="contained"
              color="primary"
              onClick={() => setCreateModalOpen(true)}
              startIcon={<i className="tabler-plus" />}
            >
              {isLao ? "ເພີ່ມວັດຖຸດິບໃໝ່" : "เพิ่มวัตถุดิบใหม่"}
            </Button>
          </div>
        </div>

        {/* Bottom Row: Search Input & Vuexy Pill Category Tabs */}
        <div className="pt-3 border-t border-divider flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <CustomTextField
            size="small"
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            placeholder={
              isLao ? "ຄົ້ນຫາຊື່ວັດຖຸດິບ ຫຼື SKU..." : "ค้นหาชื่อวัตถุดิบ หรือ SKU..."
            }
            sx={{ minWidth: { xs: "100%", lg: 280 } }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <i className="tabler-search text-base text-textSecondary" />
                </InputAdornment>
              ),
              endAdornment: searchKeyword ? (
                <InputAdornment position="end">
                  <IconButton
                    size="small"
                    onClick={() => setSearchKeyword("")}
                    aria-label="Clear search"
                  >
                    <i className="tabler-x text-sm" />
                  </IconButton>
                </InputAdornment>
              ) : undefined,
            }}
          />

          <div className="min-w-0 flex-1 flex lg:justify-end">
            <TabContext value={selectedCategory}>
              <CustomTabList
                pill="true"
                color="primary"
                variant="scrollable"
                scrollButtons="auto"
                onChange={handleCategoryTabChange}
                aria-label="Inventory Category Tabs"
              >
                {categories.map((cat) => (
                  <Tab key={cat.id} value={cat.id} label={cat.name} />
                ))}
              </CustomTabList>
            </TabContext>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default HeaderComponent;
