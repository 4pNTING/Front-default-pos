"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";

// MUI Imports
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Badge from "@mui/material/Badge";
import CircularProgress from "@mui/material/CircularProgress";
import InputAdornment from "@mui/material/InputAdornment";
import Avatar from "@mui/material/Avatar";

// Vuexy Components
import CustomAvatar from "@core/components/mui/Avatar";
import CustomChip from "@core/components/mui/Chip";
import CustomTextField from "@core/components/mui/TextField";

// API, Types & Modals
import {
  fetchPublicMenu,
  fetchPublicTableOrder,
  submitPublicOrder,
  resolvePublicImageUrl,
} from "./api/qrOrderApi";
import {
  PublicTable,
  PublicCategory,
  PublicMenuItem,
  PublicMenuOption,
  PublicOrder,
  QrCartItem,
} from "./type/qrOrderType";
import QrItemOptionsModal from "./components/QrItemOptionsModal";
import QrCartDialog from "./components/QrCartDialog";
import QrBillStatusDialog from "./components/QrBillStatusDialog";
import { ToastService } from "@/utils/toastService";

interface QrOrderViewProps {
  qrToken: string;
  lang: string;
}

export const QrOrderView: React.FC<QrOrderViewProps> = ({ qrToken, lang }) => {
  const isLao = lang.startsWith("la");

  // Data state
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [table, setTable] = useState<PublicTable | null>(null);
  const [categories, setCategories] = useState<PublicCategory[]>([]);
  const [menuItems, setMenuItems] = useState<PublicMenuItem[]>([]);
  const [activeOrder, setActiveOrder] = useState<PublicOrder | null>(null);

  // Filter state
  const [selectedItemType, setSelectedItemType] = useState<"all" | "food" | "drink" | "other">("all");
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("all");
  const [searchKeyword, setSearchKeyword] = useState<string>("");

  // Cart & Modals state
  const [cart, setCart] = useState<QrCartItem[]>([]);
  const [orderNote, setOrderNote] = useState<string>("");
  const [selectedItemForOptions, setSelectedItemForOptions] = useState<PublicMenuItem | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [billOpen, setBillOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Initial load: menu + active table order
  const loadInitialData = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMsg(null);
      const [menuData, orderData] = await Promise.all([
        fetchPublicMenu(qrToken),
        fetchPublicTableOrder(qrToken).catch(() => null),
      ]);

      setTable(menuData.table);
      setCategories(menuData.categories || []);
      setMenuItems(menuData.menuItems || []);
      if (orderData) {
        setActiveOrder(orderData.order);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || "Invalid or expired QR code");
    } finally {
      setLoading(false);
    }
  }, [qrToken]);

  useEffect(() => {
    void loadInitialData();
  }, [loadInitialData]);

  // Auto-poll live table order every 8 seconds
  const pollTableOrder = useCallback(async () => {
    if (errorMsg || !table) return;
    try {
      const res = await fetchPublicTableOrder(qrToken);
      setActiveOrder(res.order);
    } catch (err: any) {
      // If QR token was rotated (e.g. table paid/closed), reflect expired state
      const message = String(err?.message || "").toLowerCase();
      if (message.includes("invalid") || message.includes("expired") || message.includes("not found")) {
        setErrorMsg(err?.message || "QR code expired");
      }
    }
  }, [qrToken, errorMsg, table]);

  useEffect(() => {
    if (errorMsg || !table) return;
    const interval = setInterval(() => {
      if (typeof document !== "undefined" && document.hidden) return;
      void pollTableOrder();
    }, 8000);
    return () => clearInterval(interval);
  }, [pollTableOrder, errorMsg, table]);

  const categoryTypeMap = useMemo(() => {
    const map = new Map<string, "food" | "drink" | "other">();
    for (const cat of categories) {
      if (cat.type === "drink") {
        map.set(cat._id, "drink");
      } else if (cat.type === "other") {
        map.set(cat._id, "other");
      } else {
        map.set(cat._id, "food");
      }
    }
    return map;
  }, [categories]);

  const resolveMenuItemType = useCallback(
    (item: PublicMenuItem): "food" | "drink" | "other" => {
      if (item.categoryType === "drink") return "drink";
      if (item.categoryType === "other") return "other";
      if (item.categoryType === "food") return "food";
      if (item.categoryId && categoryTypeMap.has(item.categoryId)) {
        return categoryTypeMap.get(item.categoryId) || "food";
      }
      return "food";
    },
    [categoryTypeMap]
  );

  const { foodCount, drinkCount, otherCount } = useMemo(() => {
    let food = 0;
    let drink = 0;
    let other = 0;
    for (const item of menuItems) {
      const kind = resolveMenuItemType(item);
      if (kind === "drink") {
        drink += 1;
      } else if (kind === "other") {
        other += 1;
      } else {
        food += 1;
      }
    }
    return { foodCount: food, drinkCount: drink, otherCount: other };
  }, [menuItems, resolveMenuItemType]);

  const visibleCategories = useMemo(() => {
    if (selectedItemType === "all") return categories;
    return categories.filter((cat) => {
      let catType: "food" | "drink" | "other" = "food";
      if (cat.type === "drink") {
        catType = "drink";
      } else if (cat.type === "other") {
        catType = "other";
      }
      return catType === selectedItemType;
    });
  }, [categories, selectedItemType]);

  const handleSelectItemType = (nextType: "all" | "food" | "drink" | "other") => {
    setSelectedItemType(nextType);
    setSelectedCategoryId("all");
  };

  const getPlaceholderAvatarColor = (kind: "food" | "drink" | "other"): "warning" | "info" | "secondary" => {
    if (kind === "drink") return "info";
    if (kind === "other") return "secondary";
    return "warning";
  };

  const getPlaceholderAvatarIcon = (kind: "food" | "drink" | "other"): string => {
    if (kind === "drink") return "tabler-glass-full text-3xl";
    if (kind === "other") return "tabler-package text-3xl";
    return "tabler-soup text-3xl";
  };

  // Filtered menu items
  const filteredMenuItems = useMemo(() => {
    return menuItems.filter((item) => {
      if (selectedItemType !== "all" && resolveMenuItemType(item) !== selectedItemType) {
        return false;
      }
      if (selectedCategoryId !== "all" && item.categoryId !== selectedCategoryId) {
        return false;
      }
      if (searchKeyword.trim()) {
        const kw = searchKeyword.toLowerCase();
        const matchName = item.name?.toLowerCase().includes(kw);
        const matchDesc = item.description?.toLowerCase().includes(kw);
        if (!matchName && !matchDesc) return false;
      }
      return true;
    });
  }, [menuItems, selectedItemType, resolveMenuItemType, selectedCategoryId, searchKeyword]);

  // Cart helpers
  const buildCartKey = (menuItemId: string, optionIds: string[], note: string): string => {
    const sortedOpts = [...optionIds].sort().join(",");
    return `${menuItemId}__${sortedOpts}__${note.trim()}`;
  };

  const handleAddToCart = (
    item: PublicMenuItem,
    quantity: number,
    selectedOptions: PublicMenuOption[],
    note: string
  ) => {
    const optionIds = selectedOptions.map((o) => o._id);
    const extraSum = selectedOptions.reduce((sum, o) => sum + Number(o.extraPrice || 0), 0);
    const unitPriceWithOptions = Number(item.price || 0) + extraSum;
    const cartKey = buildCartKey(item._id, optionIds, note);

    setCart((prev) => {
      const existingIndex = prev.findIndex((c) => c.cartKey === cartKey);
      if (existingIndex !== -1) {
        const next = [...prev];
        next[existingIndex] = {
          ...next[existingIndex],
          quantity: next[existingIndex].quantity + quantity,
        };
        return next;
      }
      return [
        ...prev,
        {
          cartKey,
          menuItem: item,
          quantity,
          selectedOptions,
          note,
          unitPriceWithOptions,
        },
      ];
    });

    ToastService.success(
      isLao ? `ເພີ່ມ "${item.name}" ໃສ່ກະຕ່າແລ້ວ` : `Added "${item.name}" to cart`
    );
  };

  const handleQuickAdd = (item: PublicMenuItem) => {
    if (!item.isAvailable) return;
    if (item.options && item.options.length > 0) {
      setSelectedItemForOptions(item);
      return;
    }
    handleAddToCart(item, 1, [], "");
  };

  const handleUpdateCartQty = (cartKey: string, delta: number) => {
    setCart((prev) => {
      return prev
        .map((c) => {
          if (c.cartKey !== cartKey) return c;
          return { ...c, quantity: c.quantity + delta };
        })
        .filter((c) => c.quantity > 0);
    });
  };

  const handleRemoveCartItem = (cartKey: string) => {
    setCart((prev) => prev.filter((c) => c.cartKey !== cartKey));
  };

  const getItemCountInCart = (menuItemId: string): number => {
    return cart
      .filter((c) => c.menuItem._id === menuItemId)
      .reduce((sum, c) => sum + c.quantity, 0);
  };

  const totalCartQty = cart.reduce((sum, c) => sum + c.quantity, 0);
  const totalCartPrice = cart.reduce(
    (sum, c) => sum + c.unitPriceWithOptions * c.quantity,
    0
  );
  const activeOrderedQty = (activeOrder?.items || []).reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  // Submit public order
  const handleSubmitOrder = async () => {
    if (cart.length === 0) return;

    try {
      setSubmitting(true);
      const res = await submitPublicOrder({
        qrToken,
        note: orderNote.trim() || undefined,
        items: cart.map((entry) => ({
          menuItemId: entry.menuItem._id,
          quantity: entry.quantity,
          optionIds: entry.selectedOptions.map((o) => o._id),
          note: entry.note || undefined,
        })),
      });

      setActiveOrder(res.order);
      setCart([]);
      setOrderNote("");
      setCartOpen(false);
      setBillOpen(true);

      ToastService.success(
        isLao
          ? "ສົ່ງອໍເດີເຂົ້າເຮືອນຄົວສຳເລັດແລ້ວ!"
          : "Order sent to the kitchen successfully!"
      );
    } catch (err: any) {
      ToastService.error(
        err?.message || (isLao ? "ສົ່ງອໍເດີບໍ່ສຳເລັດ" : "Failed to submit order")
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Loading Screen
  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 gap-3 bg-backgroundDefault">
        <CircularProgress size={44} color="primary" />
        <Typography variant="body1" color="text.secondary">
          {isLao ? "ກຳລັງໂຫຼດລາຍການອາຫານ..." : "Loading menu..."}
        </Typography>
      </div>
    );
  }

  // Expired / Invalid QR Token Screen
  if (errorMsg || !table) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-backgroundDefault">
        <Card sx={{ maxWidth: 420, width: "100%" }}>
          <CardContent className="flex flex-col items-center text-center gap-3 py-10 px-6">
            <CustomAvatar skin="light" variant="rounded" color="error" size={64}>
              <i className="tabler-qrcode-off text-3xl" />
            </CustomAvatar>
            <Typography variant="h5" className="font-bold">
              {isLao ? "QR Code ໝົດອາຍຸ ຫຼື ບໍ່ຖືກຕ້ອງ" : "QR Code Expired or Invalid"}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {isLao
                ? "ໂຕະນີ້ອາດຖືກປິດບິນ ຫຼື ຍ້າຍໂຕະແລ້ວ. ກະລຸນາສະແກນ QR Code ໃໝ່ທີ່ໂຕະ ຫຼື ແຈ້ງພະນັກງານ."
                : "This table session may have closed or moved. Please scan the new QR code at your table or ask our staff."}
            </Typography>
            <Button
              variant="tonal"
              color="primary"
              onClick={() => void loadInitialData()}
              startIcon={<i className="tabler-rotate" />}
              sx={{ mt: 1 }}
            >
              {isLao ? "ລອງໂຫຼດໃໝ່" : "Try Again"}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const otherLang = isLao ? "en" : "la";
  const tableTitle = isLao ? `ໂຕະ ${table.number}` : `Table ${table.number}`;

  return (
    <div className="min-h-screen bg-backgroundDefault pb-28">
      {/* Sticky Top Header */}
      <div className="sticky top-0 z-30 bg-backgroundPaper border-b border-divider shadow-xs">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <CustomAvatar skin="light" variant="rounded" color="primary" size={40}>
              <i className="tabler-tools-kitchen-2 text-xl" />
            </CustomAvatar>
            <div className="min-w-0">
              <Typography variant="subtitle1" className="font-bold leading-tight truncate">
                LAO WORLD RESTAURANT
              </Typography>
              <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                <CustomChip
                  round="true"
                  size="small"
                  variant="tonal"
                  color="primary"
                  label={tableTitle}
                  sx={{ height: 20, fontSize: "11px", fontWeight: 700 }}
                />
                {table.zone?.name && (
                  <Typography variant="caption" color="text.secondary" className="truncate">
                    {table.zone.name}
                  </Typography>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link href={`/${otherLang}/menu/${qrToken}`} passHref>
              <Button size="small" variant="tonal" color="secondary" sx={{ minWidth: 44, px: 1.5 }}>
                {isLao ? "EN" : "ລາວ"}
              </Button>
            </Link>

            <Badge badgeContent={activeOrderedQty} color="success" max={99}>
              <Button
                size="small"
                variant="tonal"
                color="success"
                onClick={() => setBillOpen(true)}
                startIcon={<i className="tabler-receipt" />}
              >
                {isLao ? "ບິນຂອງຂ້ອຍ" : "My Bill"}
              </Button>
            </Badge>
          </div>
        </div>

        {/* Search & Category Filter Bar */}
        <div className="max-w-2xl mx-auto px-4 pb-3 flex flex-col gap-2.5">
          <CustomTextField
            fullWidth
            size="small"
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            placeholder={isLao ? "ຄົ້ນຫາເມນູອາຫານ & ເຄື່ອງດື່ມ..." : "Search dishes & drinks..."}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <i className="tabler-search text-base text-textSecondary" />
                </InputAdornment>
              ),
            }}
          />

          {/* Food / Drink / Other Top Filter Tabs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <Button
              size="small"
              variant={selectedItemType === "all" ? "contained" : "tonal"}
              color={selectedItemType === "all" ? "primary" : "secondary"}
              onClick={() => handleSelectItemType("all")}
              startIcon={<i className="tabler-layout-grid text-base" />}
              sx={{ fontWeight: 600 }}
            >
              {isLao ? "ທັງໝົດ" : "All"} ({menuItems.length})
            </Button>
            <Button
              size="small"
              variant={selectedItemType === "food" ? "contained" : "tonal"}
              color={selectedItemType === "food" ? "warning" : "secondary"}
              onClick={() => handleSelectItemType("food")}
              startIcon={<i className="tabler-tools-kitchen-2 text-base" />}
              sx={{ fontWeight: 600 }}
            >
              {isLao ? "ອາຫານ" : "Food"} ({foodCount})
            </Button>
            <Button
              size="small"
              variant={selectedItemType === "drink" ? "contained" : "tonal"}
              color={selectedItemType === "drink" ? "info" : "secondary"}
              onClick={() => handleSelectItemType("drink")}
              startIcon={<i className="tabler-glass-full text-base" />}
              sx={{ fontWeight: 600 }}
            >
              {isLao ? "ເຄື່ອງດື່ມ" : "Drinks"} ({drinkCount})
            </Button>
            <Button
              size="small"
              variant={selectedItemType === "other" ? "contained" : "tonal"}
              color="secondary"
              onClick={() => handleSelectItemType("other")}
              startIcon={<i className="tabler-package text-base" />}
              sx={{ fontWeight: 600 }}
            >
              {isLao ? "ອື່ນໆ" : "Other"} ({otherCount})
            </Button>
          </div>

          {/* Sub-Category Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-0.5 no-scrollbar">
            <Button
              size="small"
              variant={selectedCategoryId === "all" ? "contained" : "tonal"}
              color={selectedCategoryId === "all" ? "primary" : "secondary"}
              onClick={() => setSelectedCategoryId("all")}
              className="shrink-0"
            >
              {isLao ? "ທັງໝົດ" : "All"} (
              {(() => {
                if (selectedItemType === "food") return foodCount;
                if (selectedItemType === "drink") return drinkCount;
                if (selectedItemType === "other") return otherCount;
                return menuItems.length;
              })()}
              )
            </Button>
            {visibleCategories.map((cat) => {
              const count = menuItems.filter((m) => m.categoryId === cat._id).length;
              if (count === 0) return null;
              const isSelected = selectedCategoryId === cat._id;

              return (
                <Button
                  key={cat._id}
                  size="small"
                  variant={isSelected ? "contained" : "tonal"}
                  color={isSelected ? "primary" : "secondary"}
                  onClick={() => setSelectedCategoryId(cat._id)}
                  className="shrink-0"
                >
                  {cat.name} ({count})
                </Button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Menu Items List */}
      <div className="max-w-2xl mx-auto px-4 pt-4">
        {filteredMenuItems.length === 0 ? (
          <Card>
            <CardContent className="py-12 flex flex-col items-center justify-center gap-2 text-center">
              <CustomAvatar skin="light" variant="rounded" color="secondary" size={52}>
                <i className="tabler-soup-off text-2xl" />
              </CustomAvatar>
              <Typography variant="subtitle1" className="font-semibold">
                {isLao ? "ບໍ່ພົບເມນູທີ່ຄົ້ນຫາ" : "No menu items found"}
              </Typography>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {filteredMenuItems.map((item) => {
              const imageUrl = resolvePublicImageUrl(item.photo);
              const qtyInCart = getItemCountInCart(item._id);
              const hasOptions = Boolean(item.options && item.options.length > 0);
              const isSoldOut = !item.isAvailable;

              return (
                <Card
                  key={item._id}
                  onClick={() => {
                    if (!isSoldOut) {
                      setSelectedItemForOptions(item);
                    }
                  }}
                  sx={{
                    opacity: isSoldOut ? 0.6 : 1,
                    cursor: isSoldOut ? "not-allowed" : "pointer",
                    transition: "box-shadow 0.2s ease",
                    "&:hover": isSoldOut ? {} : { boxShadow: "var(--mui-customShadows-md)" },
                  }}
                >
                  <CardContent className="p-3.5 flex gap-3 items-start">
                    {/* Photo or Placeholder */}
                    <div className="relative shrink-0">
                      {imageUrl ? (
                        <Avatar
                          src={imageUrl}
                          alt={item.name}
                          variant="rounded"
                          sx={{ width: 80, height: 80, borderRadius: "12px" }}
                        />
                      ) : (
                        <CustomAvatar
                          skin="light"
                          variant="rounded"
                          color={getPlaceholderAvatarColor(resolveMenuItemType(item))}
                          size={80}
                        >
                          <i className={getPlaceholderAvatarIcon(resolveMenuItemType(item))} />
                        </CustomAvatar>
                      )}
                      {qtyInCart > 0 && (
                        <span className="absolute -top-2 -right-2 min-w-[22px] h-[22px] px-1 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center shadow">
                          {qtyInCart}
                        </span>
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0 flex flex-col justify-between min-h-[80px]">
                      <div>
                        <Typography variant="subtitle2" className="font-bold leading-snug line-clamp-1">
                          {item.name}
                        </Typography>
                        {item.description && (
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            className="line-clamp-2 block mt-0.5"
                          >
                            {item.description}
                          </Typography>
                        )}
                      </div>

                      <div className="flex items-center justify-between gap-2 mt-2">
                        <Typography variant="subtitle2" color="primary" className="font-extrabold">
                          {Number(item.price || 0).toLocaleString()} ₭
                        </Typography>

                        {isSoldOut ? (
                          <CustomChip
                            size="small"
                            variant="tonal"
                            color="error"
                            label={isLao ? "ໝົດແລ້ວ" : "Sold Out"}
                          />
                        ) : (
                          <Button
                            size="small"
                            variant="tonal"
                            color="primary"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleQuickAdd(item);
                            }}
                            sx={{ minWidth: 0, px: 2, py: 0.5 }}
                            startIcon={<i className="tabler-plus text-sm" />}
                          >
                            {(() => {
                              if (hasOptions) {
                                if (isLao) return "ເລືອກ";
                                return "Select";
                              }
                              if (isLao) return "ເພີ່ມ";
                              return "Add";
                            })()}
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Floating Bottom Cart Bar */}
      {totalCartQty > 0 && (
        <div className="fixed bottom-0 inset-x-0 z-40 p-3 bg-backgroundPaper/95 backdrop-blur-sm border-t border-divider shadow-lg">
          <div className="max-w-2xl mx-auto">
            <Button
              fullWidth
              variant="contained"
              color="primary"
              size="large"
              onClick={() => setCartOpen(true)}
              sx={{ py: 1.5, borderRadius: 2.5 }}
            >
              <div className="w-full flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-full bg-white/20 text-xs font-bold">
                    {totalCartQty}
                  </span>
                  <span className="font-bold">
                    {isLao ? "ເບິ່ງກະຕ່າ & ສັ່ງອາຫານ" : "View Cart & Order"}
                  </span>
                </div>
                <span className="font-extrabold">{totalCartPrice.toLocaleString()} ₭</span>
              </div>
            </Button>
          </div>
        </div>
      )}

      {/* Item Options Modal */}
      <QrItemOptionsModal
        item={selectedItemForOptions}
        onClose={() => setSelectedItemForOptions(null)}
        onAddToCart={handleAddToCart}
        lang={lang}
      />

      {/* Cart & Confirm Order Dialog */}
      <QrCartDialog
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        orderNote={orderNote}
        setOrderNote={setOrderNote}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onSubmitOrder={handleSubmitOrder}
        submitting={submitting}
        lang={lang}
      />

      {/* Live Bill & Cooking Status Dialog */}
      <QrBillStatusDialog
        open={billOpen}
        onClose={() => setBillOpen(false)}
        table={table}
        order={activeOrder}
        lang={lang}
      />
    </div>
  );
};

export default QrOrderView;
