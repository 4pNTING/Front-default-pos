"use client";

import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import Link from "next/link";
import { useQuery, useMutation } from "@apollo/client";

// MUI Imports
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import CircularProgress from "@mui/material/CircularProgress";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Button from "@mui/material/Button";

// Vuexy Components
import CustomAvatar from "@core/components/mui/Avatar";
import HorizontalWithSubtitle from "@/components/card-statistics/HorizontalWithSubtitle";

// KDS Components & Store
import { KdsProps } from "../type/kdsType";
import { useKdsStore } from "../store/kdsStore";
import { KdsHeaderComponent, KdsStatusCounts } from "./components/kdsHeader.component";
import { KdsTicketCardComponent } from "./components/kdsTicketCard.component";

// GraphQL Queries & Types
import { LOAD_ORDER, UPDATE_ORDER_STATUS } from "@/gql/queries/order";
import { LOAD_TABLE } from "@/gql/queries/table";
import { LOAD_ZONE } from "@/gql/queries/zone";
import { LOAD_CATEGORY } from "@/gql/queries/category";
import { OrderType, POSTableType, IPosOrderStatus, IPosTableStatus } from "@/views/pos/type/posType";
import { ToastService } from "@/utils/toastService";

export const KdsList: React.FC<{ props: KdsProps }> = ({ props }) => {
  const { lang } = props;
  const isLao = lang.startsWith("la");

  const {
    statusFilter,
    setStatusFilter,
    stationTypeFilter,
    stationFilter,
    audioEnabled,
    showDemo,
    setShowDemo,
    setOrders,
    setTables,
    setCategories,
    setLastUpdated,
  } = useKdsStore();

  const [currentTime, setCurrentTime] = useState<number>(Date.now());
  const prevOrdersCountRef = useRef<number>(0);

  // Demo orders state for instant testing (Lao dishes & zones)
  const [demoOrdersList, setDemoOrdersList] = useState<OrderType[]>([
    {
      _id: "demo_1",
      orderNumber: "1001",
      tableId: "table_demo_1",
      staffId: "staff_1",
      status: IPosOrderStatus.pending,
      note: "ບໍ່ໃສ່ຜັກຊີ / ບໍ່ໃສ່ແປ້ງນົວ",
      subTotal: 285000,
      discount: 0,
      total: 285000,
      createdAt: new Date(Date.now() - 3 * 60 * 1000).toISOString(),
      items: [
        {
          _id: "item_1",
          menuItemId: "m1",
          menuItemName: "ຕົ້ມຍຳກຸ້ງນ້ຳຂຸ້ນ",
          itemType: "food",
          quantity: 1,
          unitPrice: 250000,
          totalPrice: 250000,
          note: "ເຜັດໜ້ອຍ",
        },
        {
          _id: "item_2",
          menuItemId: "m2",
          menuItemName: "ລາບໄກ່ລາວ",
          itemType: "food",
          quantity: 1,
          unitPrice: 35000,
          totalPrice: 35000,
        },
      ],
    },
    {
      _id: "demo_2",
      orderNumber: "1002",
      tableId: "table_demo_2",
      staffId: "staff_1",
      status: IPosOrderStatus.preparing,
      subTotal: 205000,
      discount: 0,
      total: 205000,
      createdAt: new Date(Date.now() - 13 * 60 * 1000).toISOString(),
      items: [
        {
          _id: "item_3",
          menuItemId: "m3",
          menuItemName: "ປີ້ງໄກ່ສະເຕະ",
          itemType: "food",
          quantity: 1,
          unitPrice: 120000,
          totalPrice: 120000,
        },
        {
          _id: "item_4",
          menuItemId: "m4",
          menuItemName: "ຕຳໝາກຫຸ່ງລາວ",
          itemType: "food",
          quantity: 1,
          unitPrice: 85000,
          totalPrice: 85000,
          note: "ເຜັດກາງ",
        },
      ],
    },
    {
      _id: "demo_3",
      orderNumber: "1003",
      tableId: "table_demo_3",
      staffId: "staff_1",
      status: IPosOrderStatus.preparing,
      note: "ລູກຄ້າຮີບດ່ວນ",
      subTotal: 390000,
      discount: 0,
      total: 390000,
      createdAt: new Date(Date.now() - 24 * 60 * 1000).toISOString(),
      items: [
        {
          _id: "item_5",
          menuItemId: "m5",
          menuItemName: "ປາແຊລມອນປີ້ງສະໝຸນໄພ",
          itemType: "food",
          quantity: 1,
          unitPrice: 390000,
          totalPrice: 390000,
          note: "ສຸກກຳລັງດີ",
        },
      ],
    },
    {
      _id: "demo_4",
      orderNumber: "1004",
      tableId: "table_demo_4",
      staffId: "staff_1",
      status: IPosOrderStatus.served,
      subTotal: 120000,
      discount: 0,
      total: 120000,
      createdAt: new Date(Date.now() - 35 * 60 * 1000).toISOString(),
      items: [
        {
          _id: "item_6",
          menuItemId: "m6",
          menuItemName: "ຊາເຢັນນົມສົດ",
          itemType: "drink",
          quantity: 2,
          unitPrice: 60000,
          totalPrice: 120000,
          note: "ຫວານໜ້ອຍ",
        },
        {
          _id: "item_7",
          menuItemId: "m7",
          menuItemName: "ນ້ຳກ້ອນ (1 ຖັງ)",
          itemType: "other",
          quantity: 1,
          unitPrice: 15000,
          totalPrice: 15000,
        },
      ],
    },
  ]);

  const demoTables: POSTableType[] = useMemo(
    () => [
      {
        _id: "table_demo_1",
        number: "01",
        zoneId: "z1",
        zoneName: "ຫ້ອງ VIP 1",
        capacity: 4,
        status: IPosTableStatus.occupied,
        isActive: "active",
      },
      {
        _id: "table_demo_2",
        number: "04",
        zoneId: "z2",
        zoneName: "ຫ້ອງອາຫານຫຼັກ A",
        capacity: 4,
        status: IPosTableStatus.occupied,
        isActive: "active",
      },
      {
        _id: "table_demo_3",
        number: "07",
        zoneId: "z3",
        zoneName: "ລະບຽງກາງແຈ້ງ",
        capacity: 6,
        status: IPosTableStatus.occupied,
        isActive: "active",
      },
      {
        _id: "table_demo_4",
        number: "02",
        zoneId: "z4",
        zoneName: "ໂຊນສວນ",
        capacity: 2,
        status: IPosTableStatus.occupied,
        isActive: "active",
      },
    ],
    []
  );

  // 1. Fetch Orders with Auto-Polling every 5 seconds
  const {
    data: ordersData,
    loading: ordersLoading,
    refetch: refetchOrders,
  } = useQuery(LOAD_ORDER, {
    variables: { input: { limit: 100 } },
    fetchPolicy: "cache-and-network",
    pollInterval: 5000,
  });

  // 2. Fetch Tables
  const { data: tablesData } = useQuery(LOAD_TABLE, {
    variables: { input: { limit: 100, isActive: "active" } },
    fetchPolicy: "cache-and-network",
  });

  // 3. Fetch Zones (for table zone badges)
  const { data: zonesData } = useQuery(LOAD_ZONE, {
    variables: { input: { limit: 100, isActive: "active" } },
    fetchPolicy: "cache-and-network",
  });

  // 4. Fetch Categories (Stations)
  const { data: categoriesData } = useQuery(LOAD_CATEGORY, {
    variables: { input: { limit: 100, isActive: "active" } },
    fetchPolicy: "cache-and-network",
  });

  // 5. Update Order Status Mutation
  const [updateOrderStatusMutation] = useMutation(UPDATE_ORDER_STATUS);

  const rawOrders: OrderType[] = useMemo(() => {
    return ordersData?.loadOrder?.order || [];
  }, [ordersData]);

  const rawTables: POSTableType[] = useMemo(() => {
    return tablesData?.loadTable?.table || [];
  }, [tablesData]);

  const rawZones: Array<{ _id: string; name: string }> = useMemo(() => {
    return zonesData?.loadZone?.zone || [];
  }, [zonesData]);

  const rawCategories = useMemo(() => {
    return categoriesData?.loadCategory?.category || [];
  }, [categoriesData]);

  // Sync to Store
  useEffect(() => {
    setOrders(rawOrders);
    if (ordersData) {
      setLastUpdated(new Date());
    }
  }, [rawOrders, ordersData, setOrders, setLastUpdated]);

  useEffect(() => {
    setTables(rawTables);
  }, [rawTables, setTables]);

  useEffect(() => {
    setCategories(rawCategories);
  }, [rawCategories, setCategories]);

  // 1-second live ticker
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Web Audio Chime on new orders
  const playNewOrderChime = useCallback(() => {
    if (typeof window === "undefined" || !audioEnabled) {
      return;
    }
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) {
        return;
      }
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
      osc.frequency.setValueAtTime(880, ctx.currentTime + 0.12); // A5
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.45);
    } catch {
      // Ignored if browser blocks audio before user interaction
    }
  }, [audioEnabled]);

  const activeSourceOrders = useMemo(() => {
    if (showDemo) {
      return demoOrdersList;
    }
    return rawOrders;
  }, [showDemo, demoOrdersList, rawOrders]);

  const categoryTypeMap = useMemo(() => {
    const map = new Map<string, "food" | "drink" | "other">();
    for (const cat of rawCategories) {
      if (cat.type === "drink") {
        map.set(cat._id, "drink");
      } else if (cat.type === "other") {
        map.set(cat._id, "other");
      } else {
        map.set(cat._id, "food");
      }
    }
    return map;
  }, [rawCategories]);

  // Station-filtered base orders (Kitchen/Bar/Other type + Category station)
  const stationOrders = useMemo(() => {
    if (stationTypeFilter === "all" && stationFilter === "all") {
      return activeSourceOrders;
    }
    return activeSourceOrders.filter((order) => {
      const items = order.items || [];
      return items.some((item: any) => {
        if (stationTypeFilter !== "all") {
          let resolvedType: "food" | "drink" | "other" = "food";
          if (item.itemType === "drink") {
            resolvedType = "drink";
          } else if (item.itemType === "other") {
            resolvedType = "other";
          } else if (item.itemType === "food") {
            resolvedType = "food";
          } else if (item.categoryId && categoryTypeMap.has(item.categoryId)) {
            resolvedType = categoryTypeMap.get(item.categoryId) || "food";
          }
          if (resolvedType !== stationTypeFilter) {
            return false;
          }
        }
        if (stationFilter !== "all" && item.categoryId !== stationFilter) {
          return false;
        }
        return true;
      });
    });
  }, [activeSourceOrders, stationTypeFilter, stationFilter, categoryTypeMap]);

  // Status counts for Tabs & KPI cards
  const statusCounts: KdsStatusCounts & { urgent: number } = useMemo(() => {
    let confirmed = 0;
    let preparing = 0;
    let served = 0;
    let allActive = 0;
    let urgent = 0;

    stationOrders.forEach((order) => {
      const isPendingOrConfirmed =
        order.status === IPosOrderStatus.pending || order.status === IPosOrderStatus.confirmed;
      const isPreparing =
        order.status === IPosOrderStatus.preparing || order.status === "cooking";
      const isServed = order.status === IPosOrderStatus.served;
      const isClosed =
        order.status === IPosOrderStatus.paid ||
        order.status === IPosOrderStatus.completed ||
        order.status === IPosOrderStatus.cancelled;

      if (isPendingOrConfirmed) {
        confirmed += 1;
      }
      if (isPreparing) {
        preparing += 1;
      }
      if (isServed) {
        served += 1;
      }
      if (!isClosed) {
        allActive += 1;
      }

      if ((isPendingOrConfirmed || isPreparing) && order.createdAt) {
        const mins = Math.floor((currentTime - new Date(order.createdAt).getTime()) / 60000);
        if (mins >= 20) {
          urgent += 1;
        }
      }
    });

    return {
      allActive,
      confirmed,
      preparing,
      served,
      all: stationOrders.length,
      urgent,
    };
  }, [stationOrders, currentTime]);

  // Filter Active Tickets for KDS board
  const filteredOrders = useMemo(() => {
    return stationOrders.filter((order) => {
      if (statusFilter === "all") {
        return true;
      }
      if (statusFilter === "all_active") {
        if (
          order.status === IPosOrderStatus.paid ||
          order.status === IPosOrderStatus.completed ||
          order.status === IPosOrderStatus.cancelled
        ) {
          return false;
        }
      } else if (statusFilter === "confirmed") {
        if (
          order.status !== IPosOrderStatus.confirmed &&
          order.status !== IPosOrderStatus.pending
        ) {
          return false;
        }
      } else if (statusFilter === "preparing") {
        if (
          order.status !== IPosOrderStatus.preparing &&
          order.status !== "cooking"
        ) {
          return false;
        }
      } else if (statusFilter === "served") {
        if (order.status !== IPosOrderStatus.served) {
          return false;
        }
      }
      return true;
    });
  }, [stationOrders, statusFilter]);

  // Detect incoming orders and trigger audio alert
  useEffect(() => {
    if (filteredOrders.length > prevOrdersCountRef.current && prevOrdersCountRef.current > 0) {
      playNewOrderChime();
    }
    prevOrdersCountRef.current = filteredOrders.length;
  }, [filteredOrders.length, playNewOrderChime]);

  // Status transition handler from tickets
  const handleUpdateStatus = async (order: OrderType, newStatus: string) => {
    if (order._id.startsWith("demo_")) {
      setDemoOrdersList((prev) =>
        prev.map((o) => {
          if (o._id === order._id) {
            return { ...o, status: newStatus as any };
          }
          return o;
        })
      );
      if (newStatus === IPosOrderStatus.preparing) {
        ToastService.success(isLao ? "ເລີ່ມປຸງແຕ່ງອໍເດີແລ້ວ" : "เริ่มปรุงอาหารแล้ว");
      } else if (newStatus === IPosOrderStatus.served) {
        ToastService.success(isLao ? "ເສີບອາຫານຮຽບຮ້ອຍ" : "เสิร์ฟอาหารเรียบร้อย");
      }
      return;
    }

    try {
      await updateOrderStatusMutation({
        variables: {
          input: {
            _id: order._id,
            status: newStatus,
          },
        },
      });
      await refetchOrders();
      setLastUpdated(new Date());

      if (newStatus === IPosOrderStatus.preparing) {
        ToastService.success(isLao ? "ເລີ່ມປຸງແຕ່ງອໍເດີແລ້ວ" : "เริ่มปรุงอาหารแล้ว");
      } else if (newStatus === IPosOrderStatus.served) {
        ToastService.success(isLao ? "ເສີບອາຫານຮຽບຮ້ອຍ" : "เสิร์ฟอาหารเรียบร้อย");
      }
    } catch (err: any) {
      ToastService.error(err?.message || "Failed to update status");
    }
  };

  const getTableById = (tableId: string): POSTableType | undefined => {
    if (showDemo) {
      return demoTables.find((t) => t._id === tableId);
    }
    const found = rawTables.find((t) => t._id === tableId);
    if (found) {
      return found;
    }
    return demoTables.find((t) => t._id === tableId);
  };

  const getZoneNameByTable = (table?: POSTableType): string => {
    if (!table) return "";
    if (table.zoneName) return table.zoneName;
    const foundZone = rawZones.find((z) => z._id === table.zoneId);
    if (foundZone) return foundZone.name;
    return "";
  };

  const isLoadingInitial = ordersLoading && rawOrders.length === 0 && !showDemo;

  if (isLoadingInitial) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
        <CircularProgress size={44} color="warning" />
        <Typography variant="body1" color="text.secondary">
          {isLao ? "ກຳລັງໂຫຼດຂໍ້ມູນຄົວ (KDS)..." : "กำลังโหลดข้อมูลครัว (KDS)..."}
        </Typography>
      </div>
    );
  }

  const getUrgentTrend = (): string => {
    if (statusCounts.urgent > 0) return "negative";
    return "positive";
  };

  const renderEmptyState = () => {
    if (rawOrders.length > 0 && !showDemo) {
      return (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 text-center gap-3">
            <CustomAvatar skin="light" variant="rounded" color="info" size={64}>
              <i className="tabler-checkup-list text-[34px]" />
            </CustomAvatar>
            <Typography variant="h5" className="font-bold">
              {isLao ? "ບໍ່ມີອໍເດີທີ່ຄ້າງປຸງແຕ່ງໃນຄິວ" : "ไม่มีออเดอร์ที่ค้างปรุงในคิว"}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 460 }}>
              {isLao
                ? `ມີອໍເດີໃນລະບົບ ${rawOrders.length} ລາຍການ ແຕ່ທຸກລາຍການຖືກຊຳລະເງິນ ຫຼື ເສີບຄົບຖ້ວນແລ້ວ. ທ່ານສາມາດເລືອກແຖບ "ທັງໝົດ" ເພື່ອກວດສອບໄດ້.`
                : `มีออเดอร์ในระบบ ${rawOrders.length} รายการ แต่ทุกรายการถูกชำระเงินหรือเสิร์ฟครบถ้วนแล้ว คุณสามารถเลือกแท็บ "ทั้งหมด" เพื่อตรวจสอบได้`}
            </Typography>
            <div className="flex items-center gap-2 mt-2 flex-wrap justify-center">
              <Button
                variant="contained"
                color="primary"
                size="small"
                startIcon={<i className="tabler-list-details" />}
                onClick={() => setStatusFilter("all")}
              >
                {isLao
                  ? `ເບິ່ງອໍເດີທັງໝົດ (${rawOrders.length})`
                  : `ดูออเดอร์ทั้งหมด (${rawOrders.length})`}
              </Button>
              <Button
                variant="tonal"
                color="warning"
                size="small"
                startIcon={<i className="tabler-eye" />}
                onClick={() => setShowDemo(true)}
              >
                {isLao ? "ເປີດອໍເດີຕົວຢ່າງ" : "เปิดออเดอร์ตัวอย่าง"}
              </Button>
              <Link href={`/${lang}/pos`} passHref>
                <Button
                  variant="tonal"
                  color="secondary"
                  size="small"
                  startIcon={<i className="tabler-cash-register" />}
                >
                  {isLao ? "ສັ່ງອໍເດີໃໝ່ໃນ POS" : "สั่งออเดอร์ใหม่ใน POS"}
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      );
    }

    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-16 text-center gap-3">
          <CustomAvatar skin="light" variant="rounded" color="success" size={64}>
            <i className="tabler-soup text-[34px]" />
          </CustomAvatar>
          <Typography variant="h5" className="font-bold">
            {isLao ? "ຄິວອາຫານໃນຄົວວ່າງ!" : "คิวอาหารในครัวว่าง!"}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 460 }}>
            {isLao
              ? "ຍັງບໍ່ມີອໍເດີທີ່ກຳລັງປຸງແຕ່ງ. ອໍເດີໃໝ່ຈາກໜ້າຮ້ານ POS ຈະສະແດງຢູ່ນີ້ອັດຕະໂນມັດ ພ້ອມສຽງແຈ້ງເຕືອນ."
              : "ยังไม่มีออเดอร์ที่กำลังปรุง ออเดอร์ใหม่จากหน้าร้าน POS จะปรากฏที่นี่อัตโนมัติพร้อมเสียงเตือน"}
          </Typography>
          <div className="flex items-center gap-2 mt-2 flex-wrap justify-center">
            <Button
              variant="contained"
              color="warning"
              size="small"
              startIcon={<i className="tabler-eye" />}
              onClick={() => setShowDemo(true)}
            >
              {isLao ? "ເປີດອໍເດີຕົວຢ່າງ" : "เปิดออเดอร์ตัวอย่าง"}
            </Button>
            <Link href={`/${lang}/pos`} passHref>
              <Button
                variant="tonal"
                color="primary"
                size="small"
                startIcon={<i className="tabler-cash-register" />}
              >
                {isLao ? "ໄປໜ້າ POS ເພື່ອສັ່ງອາຫານ" : "ไปหน้า POS เพื่อสั่งอาหาร"}
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <Grid container spacing={6}>
      {/* 1. KDS Header & Vuexy Pill Tabs */}
      <Grid item xs={12}>
        <KdsHeaderComponent
          props={props}
          totalTickets={filteredOrders.length}
          counts={statusCounts}
        />
      </Grid>

      {/* 2. Vuexy KPI Summary Row */}
      <Grid item xs={12}>
        <Grid container spacing={6}>
          <Grid item xs={12} sm={6} lg={3}>
            <div onClick={() => setStatusFilter("confirmed")} className="cursor-pointer">
              <HorizontalWithSubtitle
                title={isLao ? "ອໍເດີໃໝ່ (ລໍຖ້າປຸງ)" : "ออเดอร์ใหม่ (รอปรุง)"}
                stats={`${statusCounts.confirmed}`}
                avatarIcon="tabler-clock"
                avatarColor="info"
                trend="positive"
                trendNumber={isLao ? "ລໍຖ້າ" : "New"}
                subtitle={isLao ? "ກົດເພື່ອກັ່ນຕອງອໍເດີໃໝ່" : "คลิกเพื่อกรองออเดอร์ใหม่"}
              />
            </div>
          </Grid>

          <Grid item xs={12} sm={6} lg={3}>
            <div onClick={() => setStatusFilter("preparing")} className="cursor-pointer">
              <HorizontalWithSubtitle
                title={isLao ? "ກຳລັງປຸງແຕ່ງ" : "กำลังปรุงอาหาร"}
                stats={`${statusCounts.preparing}`}
                avatarIcon="tabler-flame"
                avatarColor="warning"
                trend="positive"
                trendNumber={isLao ? "ໃນຄົວ" : "Active"}
                subtitle={isLao ? "ກຳລັງປຸງຢູ່ໃນເຮືອນຄົວ" : "กำลังทำอาหารในครัว"}
              />
            </div>
          </Grid>

          <Grid item xs={12} sm={6} lg={3}>
            <div onClick={() => setStatusFilter("served")} className="cursor-pointer">
              <HorizontalWithSubtitle
                title={isLao ? "ເສີບສຳເລັດແລ້ວ" : "เสิร์ฟสำเร็จแล้ว"}
                stats={`${statusCounts.served}`}
                avatarIcon="tabler-circle-check"
                avatarColor="success"
                trend="positive"
                trendNumber={isLao ? "ສຳເລັດ" : "Done"}
                subtitle={isLao ? "ຍົກເສີບເຖິງໂຕະລູກຄ້າແລ້ວ" : "เสิร์ฟถึงโต๊ะลูกค้าแล้ว"}
              />
            </div>
          </Grid>

          <Grid item xs={12} sm={6} lg={3}>
            <div onClick={() => setStatusFilter("all_active")} className="cursor-pointer">
              <HorizontalWithSubtitle
                title={isLao ? "ລ່າຊ້າ / ຮີບດ່ວນ" : "ล่าช้า / เร่งด่วน"}
                stats={`${statusCounts.urgent}`}
                avatarIcon="tabler-alert-triangle"
                avatarColor="error"
                trend={getUrgentTrend()}
                trendNumber=">20m"
                subtitle={isLao ? "ອໍເດີທີ່ລໍຖ້າເກີນ 20 ນາທີ" : "ออเดอร์ที่รอเกิน 20 นาที"}
              />
            </div>
          </Grid>
        </Grid>
      </Grid>

      {/* 3. Tickets Grid Display */}
      <Grid item xs={12}>
        {filteredOrders.length === 0 ? (
          renderEmptyState()
        ) : (
          <Grid container spacing={6}>
            {filteredOrders.map((order) => {
              const table = getTableById(order.tableId);
              const zoneName = getZoneNameByTable(table);

              return (
                <Grid item xs={12} sm={6} lg={4} xl={3} key={order._id}>
                  <KdsTicketCardComponent
                    order={order}
                    table={table}
                    zoneName={zoneName}
                    currentTime={currentTime}
                    lang={lang}
                    stationTypeFilter={stationTypeFilter}
                    stationFilter={stationFilter}
                    categoryTypeMap={categoryTypeMap}
                    onUpdateStatus={handleUpdateStatus}
                  />
                </Grid>
              );
            })}
          </Grid>
        )}
      </Grid>
    </Grid>
  );
};

export default KdsList;
