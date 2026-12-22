"use client";

import React, { useState, useMemo } from "react";
import Image from "next/image";
import Button from "@mui/material/Button";
import { usePOSStore } from "../../store/posStore";
import { POSListProps, IEntityStatus } from "../../type/posType";
import { resolveImageUrl } from "@/utils/imageUrl";
import { PosOptionModal } from "./posOptionModal.component";
import { ToastService } from "@/utils/toastService";

interface MenuItemImageProps {
  photo?: string | null;
  name: string;
  noImageLabel?: string;
}

type SortMode = "default" | "asc" | "desc" | "price_asc" | "price_desc";

const MenuItemImage: React.FC<MenuItemImageProps> = ({ photo, name, noImageLabel = "No Image" }) => {
  const [imgError, setImgError] = useState(false);
  const imageUrl = resolveImageUrl(photo);

  if (!photo || imgError || !imageUrl) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center text-center text-gray-400 dark:text-gray-500 select-none">
        <i className="tabler-photo text-3xl mb-1 group-hover:scale-110 transition-transform" />
        <span className="text-[10px] font-medium tracking-wide uppercase">
          {noImageLabel}
        </span>
      </div>
    );
  }

  return (
    <Image
      src={imageUrl}
      alt={name}
      fill
      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
      className="object-cover group-hover:scale-105 transition-transform duration-300"
      onError={() => setImgError(true)}
      unoptimized
    />
  );
};

const MenuComponent: React.FC<{ props: POSListProps }> = ({ props }) => {
  // Var
  const { lang, dictionary: dic } = props;

  const {
    categories,
    menuItems,
    selectedCategoryId,
    setSelectedCategoryId,
    menuSearchKeyword,
    addToCart,
    updateCartItemQuantity,
    cart,
    loading,
  } = usePOSStore();

  const [selectedOptionItem, setSelectedOptionItem] = useState<any | null>(null);
  const [selectedItemType, setSelectedItemType] = useState<"all" | "food" | "drink" | "other">("all");

  const normalizeKind = (raw?: string): "food" | "drink" | "other" => {
    if (raw === "drink") return "drink";
    if (raw === "other") return "other";
    return "food";
  };

  const categoryTypeMap = useMemo(() => {
    const map = new Map<string, "food" | "drink" | "other">();
    for (const cat of categories) {
      map.set(cat._id, normalizeKind(cat.type));
    }
    return map;
  }, [categories]);

  const { foodCount, drinkCount, otherCount } = useMemo(() => {
    let food = 0;
    let drink = 0;
    let other = 0;
    for (const item of menuItems) {
      let itemKind: "food" | "drink" | "other" = "food";
      if (item?.categoryType) {
        itemKind = normalizeKind(item.categoryType);
      } else if (item?.categoryId && categoryTypeMap.has(item.categoryId)) {
        itemKind = categoryTypeMap.get(item.categoryId) || "food";
      }

      if (itemKind === "drink") {
        drink += 1;
      } else if (itemKind === "other") {
        other += 1;
      } else {
        food += 1;
      }
    }
    return { foodCount: food, drinkCount: drink, otherCount: other };
  }, [menuItems, categoryTypeMap]);

  const visibleCategories = useMemo(() => {
    if (selectedItemType === "all") return categories;
    return categories.filter((cat) => normalizeKind(cat.type) === selectedItemType);
  }, [categories, selectedItemType]);

  const handleSelectItemType = (nextType: "all" | "food" | "drink" | "other") => {
    setSelectedItemType(nextType);
    setSelectedCategoryId(IEntityStatus.all);
  };

  const [layoutMode, setLayoutMode] = useState<"grid" | "list">(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("pos_menu_layout_mode");
      if (saved === "list" || saved === "grid") return saved;
    }
    return "grid";
  });

  const handleLayoutModeChange = (mode: "grid" | "list") => {
    setLayoutMode(mode);
    if (typeof window !== "undefined") {
      localStorage.setItem("pos_menu_layout_mode", mode);
    }
  };

  const [sortMode, setSortMode] = useState<SortMode>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("pos_menu_sort_mode");
      if (
        saved === "asc" ||
        saved === "desc" ||
        saved === "price_asc" ||
        saved === "price_desc" ||
        saved === "default"
      ) {
        return saved as SortMode;
      }
    }
    return "default";
  });

  const handleSortChange = (mode: SortMode) => {
    setSortMode(mode);
    if (typeof window !== "undefined") {
      localStorage.setItem("pos_menu_sort_mode", mode);
    }
  };

  const toggleAlphabeticalSort = () => {
    let next: SortMode = "asc";
    if (sortMode === "asc") {
      next = "desc";
    } else if (sortMode === "desc") {
      next = "default";
    }
    handleSortChange(next);
  };

  // Helper to get category name by id
  const getCategoryName = (catId?: string) => {
    if (!catId) return "";
    const found = categories.find((c) => c._id === catId);
    return found ? found.name : "";
  };

  // Filter items by food/drink/other type, category, and search keyword, then sort
  const filteredItems = useMemo(() => {
    const list = menuItems.filter((item) => {
      if (selectedItemType !== "all") {
        let itemKind: "food" | "drink" | "other" = "food";
        if (item?.categoryType) {
          itemKind = normalizeKind(item.categoryType);
        } else if (item?.categoryId && categoryTypeMap.has(item.categoryId)) {
          itemKind = categoryTypeMap.get(item.categoryId) || "food";
        }
        if (itemKind !== selectedItemType) return false;
      }
      const matchesCategory =
        selectedCategoryId === IEntityStatus.all || item.categoryId === selectedCategoryId;
      const matchesKeyword =
        !menuSearchKeyword ||
        item.name.toLowerCase().includes(menuSearchKeyword.toLowerCase());
      return matchesCategory && matchesKeyword;
    });

    if (sortMode === "asc") {
      return [...list].sort((a, b) =>
        (a.name || "").localeCompare(b.name || "", undefined, {
          sensitivity: "base",
          numeric: true,
        })
      );
    }
    if (sortMode === "desc") {
      return [...list].sort((a, b) =>
        (b.name || "").localeCompare(a.name || "", undefined, {
          sensitivity: "base",
          numeric: true,
        })
      );
    }
    if (sortMode === "price_asc") {
      return [...list].sort(
        (a, b) => (Number(a.price) || 0) - (Number(b.price) || 0)
      );
    }
    if (sortMode === "price_desc") {
      return [...list].sort(
        (a, b) => (Number(b.price) || 0) - (Number(a.price) || 0)
      );
    }

    return list;
  }, [menuItems, selectedItemType, categoryTypeMap, selectedCategoryId, menuSearchKeyword, sortMode]);

  // Helper to get quantity of an item currently in local cart
  const getItemCartQty = (itemId: string) => {
    const found = cart.find((c) => c.menuItemId === itemId);
    return found ? found.quantity : 0;
  };

  const getVisibleAllCount = () => {
    if (selectedItemType === "food") return foodCount;
    if (selectedItemType === "drink") return drinkCount;
    if (selectedItemType === "other") return otherCount;
    return menuItems.length;
  };

  const getCategoryPillIcon = (rawType?: string): string => {
    if (rawType === "drink") return "tabler-glass-full text-[13px]";
    if (rawType === "other") return "tabler-package text-[13px]";
    return "tabler-tools-kitchen-2 text-[13px]";
  };

  const getSortTitle = () => {
    if (sortMode === "asc") return "A - Z (Ascending) - Click for Z - A";
    if (sortMode === "desc") return "Z - A (Descending) - Click to Reset";
    return "Sort A - Z";
  };

  const getSortIconClass = () => {
    if (sortMode === "asc") return "tabler-sort-ascending-letters";
    if (sortMode === "desc") return "tabler-sort-descending-letters";
    return "tabler-arrows-sort text-gray-400";
  };

  const isLao = lang.startsWith("la");

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden p-4 md:p-6 space-y-3">
      {/* Row 1: Food / Drink Type Switcher + Sort & Layout Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Food vs Drink Tabs */}
        <div className="flex items-center gap-2 flex-wrap">
          <Button
            size="small"
            variant={selectedItemType === "all" ? "contained" : "tonal"}
            color={selectedItemType === "all" ? "primary" : "secondary"}
            onClick={() => handleSelectItemType("all")}
            startIcon={<i className="tabler-layout-grid text-base" />}
            sx={{ borderRadius: "999px", px: 2, fontWeight: 600 }}
          >
            {isLao ? "ທັງໝົດ" : "All"} ({menuItems.length})
          </Button>
          <Button
            size="small"
            variant={selectedItemType === "food" ? "contained" : "tonal"}
            color={selectedItemType === "food" ? "warning" : "secondary"}
            onClick={() => handleSelectItemType("food")}
            startIcon={<i className="tabler-tools-kitchen-2 text-base" />}
            sx={{ borderRadius: "999px", px: 2, fontWeight: 600 }}
          >
            {isLao ? "ອາຫານ" : "Food"} ({foodCount})
          </Button>
          <Button
            size="small"
            variant={selectedItemType === "drink" ? "contained" : "tonal"}
            color={selectedItemType === "drink" ? "info" : "secondary"}
            onClick={() => handleSelectItemType("drink")}
            startIcon={<i className="tabler-glass-full text-base" />}
            sx={{ borderRadius: "999px", px: 2, fontWeight: 600 }}
          >
            {isLao ? "ເຄື່ອງດື່ມ" : "Drinks"} ({drinkCount})
          </Button>
          <Button
            size="small"
            variant={selectedItemType === "other" ? "contained" : "tonal"}
            color={selectedItemType === "other" ? "secondary" : "secondary"}
            onClick={() => handleSelectItemType("other")}
            startIcon={<i className="tabler-package text-base" />}
            sx={{ borderRadius: "999px", px: 2, fontWeight: 600 }}
          >
            {isLao ? "ອື່ນໆ" : "Other"} ({otherCount})
          </Button>
        </div>

        {/* Right Side: A-Z Sort + View Mode Switcher (Grid vs List Icons) */}
        <div className="flex items-center gap-2 shrink-0">
          {/* A-Z Quick Sort Button */}
          <button
            type="button"
            onClick={toggleAlphabeticalSort}
            className={`h-9 px-2.5 rounded-lg text-xs font-bold flex items-center gap-1.5 border shadow-xs transition-all ${
              sortMode === "asc" || sortMode === "desc"
                ? "bg-[#2F57AB] text-white border-[#2F57AB]"
                : "bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 border-gray-200 dark:border-gray-700 hover:border-[#2F57AB] hover:text-[#2F57AB]"
            }`}
            title={getSortTitle()}
          >
            <i className={`text-base ${getSortIconClass()}`} />
            <span>{sortMode === "desc" ? "Z - A" : "A - Z"}</span>
          </button>

          {/* View Mode Switcher: Grid vs List (Icon Style) */}
          <div className="inline-flex items-center rounded-lg p-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-xs shrink-0">
            <button
              type="button"
              onClick={() => handleLayoutModeChange("grid")}
              className={`p-1.5 rounded-md transition-all ${
                layoutMode === "grid"
                  ? "bg-[#2F57AB] text-white shadow-xs"
                  : "text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
              }`}
              title="Grid View"
            >
              <i className="tabler-layout-grid text-base" />
            </button>
            <button
              type="button"
              onClick={() => handleLayoutModeChange("list")}
              className={`p-1.5 rounded-md transition-all ${
                layoutMode === "list"
                  ? "bg-[#2F57AB] text-white shadow-xs"
                  : "text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
              }`}
              title="List View"
            >
              <i className="tabler-list text-base" />
            </button>
          </div>
        </div>
      </div>

      {/* Row 2: Sub-Category Pills Slider */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
        <button
          onClick={() => setSelectedCategoryId(IEntityStatus.all)}
          className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
            selectedCategoryId === IEntityStatus.all
              ? "bg-[#2F57AB] text-white shadow-sm"
              : "bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:border-[#2F57AB]"
          }`}
        >
          {dic.posPage?.allCategories ?? "All Items"} ({getVisibleAllCount()})
        </button>
        {visibleCategories.map((cat) => {
          const countInCat = menuItems.filter((m) => m.categoryId === cat._id).length;
          return (
            <button
              key={cat._id}
              onClick={() => setSelectedCategoryId(cat._id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                selectedCategoryId === cat._id
                  ? "bg-[#2F57AB] text-white shadow-sm"
                  : "bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:border-[#2F57AB]"
              }`}
            >
              <i className={getCategoryPillIcon(cat.type)} />
              <span>
                {cat.name} ({countInCat})
              </span>
            </button>
          );
        })}
      </div>

      {/* Menu Content Area: Grid or List */}
      <div className="flex-1 overflow-y-auto pr-1">
        {loading && menuItems.length === 0 ? (
          <div className="flex justify-center items-center py-20 text-gray-400">
            <i className="tabler-loader animate-spin text-3xl mr-2" />
            <span>{dic.posPage?.loadingMenu ?? "Loading menu items..."}</span>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-500 text-center">
            <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-700/50 flex items-center justify-center mb-3 text-gray-400 dark:text-gray-500">
              <i className="tabler-meat-off text-3xl" />
            </div>
            <p className="text-sm font-medium">{dic.posPage?.noMenuItems ?? "No menu items found."}</p>
          </div>
        ) : layoutMode === "grid" ? (
          /* ==================== GRID VIEW ==================== */
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5">
            {filteredItems.map((item) => {
              const qtyInCart = getItemCartQty(item._id);
              const price = Number(item.price) || 0;
              const isOutOfStock = item.isAvailable === false;

              let cardBorderClass = "border-gray-200 dark:border-gray-700 hover:border-[#2F57AB] dark:hover:border-blue-500";
              if (isOutOfStock) {
                cardBorderClass = "opacity-60 border-rose-200 dark:border-rose-900/40";
              } else if (qtyInCart > 0) {
                cardBorderClass = "border-[#2F57AB] ring-1 ring-[#2F57AB]/40 shadow-sm";
              }

              return (
                <div
                  key={item._id}
                  onClick={() => {
                    if (isOutOfStock) {
                      ToastService.warning(lang === "la" ? "ລາຍການນີ້ໝົດແລ້ວ (Out of stock)" : "เมนูนี้สินค้าหมดแล้ว");
                      return;
                    }
                    addToCart(item);
                  }}
                  className={`group relative bg-white dark:bg-gray-800 rounded-xl border overflow-hidden shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col justify-between select-none active:scale-[0.98] ${cardBorderClass}`}
                >
                  {/* Item Image or Fallback */}
                  <div className="relative w-full h-28 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-800 flex items-center justify-center overflow-hidden">
                    <MenuItemImage
                      photo={item.photo}
                      name={item.name}
                      noImageLabel={dic.posPage?.noImage ?? "No Image"}
                    />

                    {/* Out of Stock Overlay */}
                    {isOutOfStock && (
                      <div className="absolute inset-0 bg-black/60 backdrop-blur-[1px] flex items-center justify-center z-10">
                        <span className="bg-rose-600 text-white text-[10px] font-extrabold px-2.5 py-0.5 rounded-full shadow-md tracking-wider">
                          {lang === "la" ? "ໝົດແລ້ວ" : "สินค้าหมด"}
                        </span>
                      </div>
                    )}

                    {/* Quantity Badge if in cart */}
                    {!isOutOfStock && qtyInCart > 0 && (
                      <span className="absolute top-2 right-2 bg-[#2F57AB] text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center shadow-md animate-bounce">
                        {qtyInCart}
                      </span>
                    )}
                  </div>

                  {/* Item Info */}
                  <div className="p-3 flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="font-semibold text-sm text-gray-800 dark:text-gray-100 line-clamp-1 group-hover:text-[#2F57AB] dark:group-hover:text-blue-400 transition-colors">
                        {item.name}
                      </h4>
                      {item.description && (
                        <p className="text-xs text-gray-400 dark:text-gray-500 line-clamp-1 mt-0.5">
                          {item.description}
                        </p>
                      )}
                    </div>

                    {/* Price and Add/Stepper button */}
                    <div className="mt-3 flex items-center justify-between pt-2 border-t border-gray-100 dark:border-gray-700/60">
                      <span className="text-sm font-bold text-gray-900 dark:text-white">
                        {price.toLocaleString()} ₭
                      </span>

                      <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                        {/* Option Button */}
                        <button
                          type="button"
                          onClick={() => setSelectedOptionItem(item)}
                          className="w-7 h-7 rounded-lg bg-gray-100 hover:bg-blue-50 text-gray-500 hover:text-[#2F57AB] dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-650 flex items-center justify-center transition-all shadow-2xs"
                          title="Custom Options / Toppings"
                        >
                          <i className="tabler-adjustments-alt text-xs" />
                        </button>

                        {qtyInCart > 0 ? (
                          <div
                            className="flex items-center gap-1 bg-blue-50 dark:bg-blue-950/50 p-0.5 rounded-lg border border-blue-200 dark:border-blue-900/60"
                          >
                            <button
                              type="button"
                              onClick={() => updateCartItemQuantity(item._id, -1)}
                              className="w-6 h-6 rounded-md bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 flex items-center justify-center hover:bg-rose-50 hover:text-rose-600 transition-colors shadow-xs"
                              title="Decrease"
                            >
                              <i className="tabler-minus text-xs" />
                            </button>
                            <span className="w-5 text-center text-xs font-bold text-[#2F57AB] dark:text-blue-300">
                              {qtyInCart}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateCartItemQuantity(item._id, 1)}
                              className="w-6 h-6 rounded-md bg-[#2F57AB] text-white flex items-center justify-center hover:bg-[#25468a] transition-colors shadow-xs"
                              title="Increase"
                            >
                              <i className="tabler-plus text-xs" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => addToCart(item)}
                            className="w-7 h-7 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-[#2F57AB] dark:text-blue-300 flex items-center justify-center hover:bg-[#2F57AB] hover:text-white transition-all shadow-sm"
                          >
                            <i className="tabler-plus text-sm" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* ==================== LIST VIEW ==================== */
          <div className="space-y-2">
            {filteredItems.map((item) => {
              const qtyInCart = getItemCartQty(item._id);
              const price = Number(item.price) || 0;
              const categoryName = getCategoryName(item.categoryId);
              const isOutOfStock = item.isAvailable === false;

              let listBorderClass = "border-gray-200 dark:border-gray-700 hover:border-[#2F57AB] dark:hover:border-blue-500";
              if (isOutOfStock) {
                listBorderClass = "opacity-60 border-rose-200 dark:border-rose-900/40";
              } else if (qtyInCart > 0) {
                listBorderClass = "border-[#2F57AB] bg-blue-50/20 dark:bg-blue-950/20 ring-1 ring-[#2F57AB]/30";
              }

              return (
                <div
                  key={item._id}
                  onClick={() => {
                    if (isOutOfStock) {
                      ToastService.warning(lang === "la" ? "ລາຍການນີ້ໝົດແລ້ວ (Out of stock)" : "เมนูนี้สินค้าหมดแล้ว");
                      return;
                    }
                    addToCart(item);
                  }}
                  className={`group bg-white dark:bg-gray-800 rounded-xl border p-2.5 sm:p-3 flex items-center justify-between gap-3 shadow-xs hover:shadow-md transition-all cursor-pointer select-none active:scale-[0.99] ${listBorderClass}`}
                >
                  {/* Left: Thumbnail & Details */}
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-lg bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-800 shrink-0 overflow-hidden">
                      <MenuItemImage
                        photo={item.photo}
                        name={item.name}
                        noImageLabel={dic.posPage?.noImage ?? "No Image"}
                      />
                      {isOutOfStock && (
                        <div className="absolute inset-0 bg-black/60 backdrop-blur-[1px] flex items-center justify-center z-10">
                          <span className="bg-rose-600 text-white text-[9px] font-extrabold px-1.5 py-0.2 rounded-full tracking-wider">
                            {lang === "la" ? "ໝົດ" : "หมด"}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-semibold text-sm text-gray-800 dark:text-gray-100 truncate group-hover:text-[#2F57AB] dark:group-hover:text-blue-400 transition-colors">
                          {item.name}
                        </h4>
                        {categoryName && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 font-medium shrink-0">
                            {categoryName}
                          </span>
                        )}
                      </div>
                      {item.description && (
                        <p className="text-xs text-gray-400 dark:text-gray-500 truncate mt-0.5 max-w-sm sm:max-w-md">
                          {item.description}
                        </p>
                      )}
                      <div className="text-xs font-bold text-gray-900 dark:text-white mt-1 sm:hidden">
                        {price.toLocaleString()} ₭
                      </div>
                    </div>
                  </div>

                  {/* Right: Price & Stepper / Add Button */}
                  <div
                    className="flex items-center gap-2 sm:gap-3 shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <span className="text-sm sm:text-base font-bold text-gray-900 dark:text-white hidden sm:block">
                      {price.toLocaleString()} ₭
                    </span>

                    {/* Option Button */}
                    <button
                      type="button"
                      onClick={() => setSelectedOptionItem(item)}
                      className="w-7 h-7 rounded-lg bg-gray-100 hover:bg-blue-50 text-gray-500 hover:text-[#2F57AB] dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-650 flex items-center justify-center transition-all shadow-2xs"
                      title="Custom Options / Toppings"
                    >
                      <i className="tabler-adjustments-alt text-xs" />
                    </button>

                    {qtyInCart > 0 ? (
                      <div className="flex items-center gap-1.5 bg-blue-50 dark:bg-blue-950/50 p-1 rounded-lg border border-blue-200 dark:border-blue-900/60">
                        <button
                          type="button"
                          onClick={() => updateCartItemQuantity(item._id, -1)}
                          className="w-7 h-7 rounded-md bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 flex items-center justify-center hover:bg-rose-50 hover:text-rose-600 transition-colors shadow-xs"
                          title="Decrease"
                        >
                          <i className="tabler-minus text-xs" />
                        </button>
                        <span className="w-6 text-center text-xs font-bold text-[#2F57AB] dark:text-blue-300">
                          {qtyInCart}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartItemQuantity(item._id, 1)}
                          className="w-7 h-7 rounded-md bg-[#2F57AB] text-white flex items-center justify-center hover:bg-[#25468a] transition-colors shadow-xs"
                          title="Increase"
                        >
                          <i className="tabler-plus text-xs" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => addToCart(item)}
                        className="py-1.5 px-3 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-[#2F57AB] dark:text-blue-300 font-semibold text-xs flex items-center gap-1 hover:bg-[#2F57AB] hover:text-white transition-all shadow-xs"
                      >
                        <i className="tabler-plus text-sm" />
                        <span className="hidden sm:inline">{dic.posPage?.orderNow ?? "Add"}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Menu Option Customization Modal */}
      <PosOptionModal
        props={props}
        item={selectedOptionItem}
        open={Boolean(selectedOptionItem)}
        onClose={() => setSelectedOptionItem(null)}
      />
    </div>
  );
};

export default MenuComponent;
