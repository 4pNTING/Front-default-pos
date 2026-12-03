"use client";

import React, { useState } from "react";

// MUI Imports
import Card from "@mui/material/Card";
import CardHeader from "@mui/material/CardHeader";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import MenuItem from "@mui/material/MenuItem";
import InputAdornment from "@mui/material/InputAdornment";
import Pagination from "@mui/material/Pagination";

// Vuexy Components & Styles
import CustomAvatar from "@core/components/mui/Avatar";
import CustomChip from "@core/components/mui/Chip";
import CustomTextField from "@core/components/mui/TextField";
import tableStyles from "@core/styles/table.module.css";

// Types
import { OrderType, POSTableType, IPosOrderStatus } from "@/views/pos/type/posType";
import { OrderStatusFilter } from "../../type/reportType";

interface ReportOrdersTableProps {
  orders: OrderType[];
  tables: POSTableType[];
  searchKeyword: string;
  setSearchKeyword: (val: string) => void;
  selectedTableFilter: string;
  setSelectedTableFilter: (val: string) => void;
  statusFilter: OrderStatusFilter;
  setStatusFilter: (val: OrderStatusFilter) => void;
  onViewOrder: (order: OrderType) => void;
  onPrintOrder: (order: OrderType) => void;
  getTableInfo: (tableId?: string) => { number: string; zoneName: string };
  lang: string;
}

export const ReportOrdersTableComponent: React.FC<ReportOrdersTableProps> = ({
  orders,
  tables,
  searchKeyword,
  setSearchKeyword,
  selectedTableFilter,
  setSelectedTableFilter,
  statusFilter,
  setStatusFilter,
  onViewOrder,
  onPrintOrder,
  getTableInfo,
  lang,
}) => {
  const isLao = lang.startsWith("la");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 15;

  const totalPages = Math.ceil(orders.length / pageSize) || 1;
  const safePage = Math.min(currentPage, totalPages);
  const paginatedOrders = orders.slice((safePage - 1) * pageSize, safePage * pageSize);

  const getStatusColor = (
    status: string
  ): "success" | "warning" | "info" | "error" | "secondary" | "primary" => {
    if (status === IPosOrderStatus.paid || status === IPosOrderStatus.completed) {
      return "success";
    }
    if (status === IPosOrderStatus.served) {
      return "info";
    }
    if (
      status === IPosOrderStatus.preparing ||
      status === IPosOrderStatus.cooking ||
      status === IPosOrderStatus.confirmed
    ) {
      return "warning";
    }
    if (status === IPosOrderStatus.cancelled) {
      return "error";
    }
    return "secondary";
  };

  const getStatusIcon = (status: string): string => {
    if (status === IPosOrderStatus.paid || status === IPosOrderStatus.completed) {
      return "tabler-check text-xs";
    }
    if (status === IPosOrderStatus.served) {
      return "tabler-tools-kitchen-2 text-xs";
    }
    if (status === IPosOrderStatus.preparing || status === IPosOrderStatus.cooking) {
      return "tabler-flame text-xs";
    }
    if (status === IPosOrderStatus.confirmed) {
      return "tabler-clock text-xs";
    }
    if (status === IPosOrderStatus.cancelled) {
      return "tabler-x text-xs";
    }
    return "tabler-point text-xs";
  };

  const getStatusLabel = (status: string): string => {
    if (status === IPosOrderStatus.paid || status === IPosOrderStatus.completed) {
      return isLao ? "ຊຳລະແລ້ວ" : "PAID";
    }
    if (status === IPosOrderStatus.served) {
      return isLao ? "ເສີບແລ້ວ" : "SERVED";
    }
    if (status === IPosOrderStatus.preparing || status === IPosOrderStatus.cooking) {
      return isLao ? "ກຳລັງປຸງ" : "COOKING";
    }
    if (status === IPosOrderStatus.confirmed) {
      return isLao ? "ຢືນຢັນແລ້ວ" : "CONFIRMED";
    }
    if (status === IPosOrderStatus.pending) {
      return isLao ? "ລໍຖ້າ" : "PENDING";
    }
    if (status === IPosOrderStatus.cancelled) {
      return isLao ? "ຍົກເລີກ" : "CANCELLED";
    }
    return status.toUpperCase();
  };

  const getFilterButtonVariant = (target: OrderStatusFilter): "contained" | "tonal" => {
    if (statusFilter === target) {
      return "contained";
    }
    return "tonal";
  };

  const getFilterButtonColor = (target: OrderStatusFilter): "primary" | "success" | "warning" | "error" | "secondary" => {
    if (statusFilter !== target) {
      return "secondary";
    }
    if (target === "paid") return "success";
    if (target === "active") return "warning";
    if (target === "cancelled") return "error";
    return "primary";
  };

  const formatDate = (dateStr?: string): string => {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleDateString();
  };

  const formatTime = (dateStr?: string): string => {
    if (!dateStr) return "";
    return new Date(dateStr).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const startEntry = orders.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endEntry = Math.min(safePage * pageSize, orders.length);

  return (
    <Card>
      <CardHeader
        avatar={
          <CustomAvatar skin="light" variant="rounded" color="primary" size={36}>
            <i className="tabler-receipt text-[20px]" />
          </CustomAvatar>
        }
        title={isLao ? "ປະຫວັດບິນທັງໝົດ (Order History)" : "Order History"}
        subheader={
          isLao
            ? `ພົບທັງໝົດ ${orders.length} ລາຍການຕາມເງື່ອນໄຂ`
            : `Showing ${orders.length} matching orders`
        }
      />

      {/* Search & Filter Toolbar */}
      <CardContent className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-divider pt-0 pb-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1">
          <CustomTextField
            size="small"
            value={searchKeyword}
            onChange={(e) => {
              setSearchKeyword(e.target.value);
              setCurrentPage(1);
            }}
            placeholder={isLao ? "ຄົ້ນຫາເລກບິນ, ເບີໂຕະ..." : "Search order # or table..."}
            sx={{ minWidth: { sm: 260 } }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <i className="tabler-search text-base text-textSecondary" />
                </InputAdornment>
              ),
            }}
          />

          <CustomTextField
            select
            size="small"
            value={selectedTableFilter}
            onChange={(e) => {
              setSelectedTableFilter(e.target.value);
              setCurrentPage(1);
            }}
            sx={{ minWidth: { sm: 180 } }}
          >
            <MenuItem value="all">{isLao ? "ທຸກໂຕະ (All Tables)" : "All Tables"}</MenuItem>
            {tables.map((t) => (
              <MenuItem key={t._id} value={t._id}>
                {isLao ? "ໂຕະ" : "Table"} {t.number}
              </MenuItem>
            ))}
          </CustomTextField>
        </div>

        {/* Status Filter Pills */}
        <div className="flex items-center gap-2 flex-wrap">
          <Button
            size="small"
            variant={getFilterButtonVariant("all")}
            color={getFilterButtonColor("all")}
            onClick={() => {
              setStatusFilter("all");
              setCurrentPage(1);
            }}
          >
            {isLao ? "ທັງໝົດ" : "All"}
          </Button>
          <Button
            size="small"
            variant={getFilterButtonVariant("paid")}
            color={getFilterButtonColor("paid")}
            onClick={() => {
              setStatusFilter("paid");
              setCurrentPage(1);
            }}
          >
            {isLao ? "ຊຳລະແລ້ວ" : "Paid"}
          </Button>
          <Button
            size="small"
            variant={getFilterButtonVariant("active")}
            color={getFilterButtonColor("active")}
            onClick={() => {
              setStatusFilter("active");
              setCurrentPage(1);
            }}
          >
            {isLao ? "ກຳລັງບໍລິການ / ເສີບແລ້ວ" : "Active / Served"}
          </Button>
          <Button
            size="small"
            variant={getFilterButtonVariant("cancelled")}
            color={getFilterButtonColor("cancelled")}
            onClick={() => {
              setStatusFilter("cancelled");
              setCurrentPage(1);
            }}
          >
            {isLao ? "ຍົກເລີກ" : "Cancelled"}
          </Button>
        </div>
      </CardContent>

      {/* Vuexy Standard Table */}
      <div className="overflow-x-auto">
        <table className={tableStyles.table}>
          <thead>
            <tr>
              <th>#</th>
              <th>{isLao ? "ເລກບິນ" : "Order #"}</th>
              <th>{isLao ? "ໂຕະ / ໂຊນ" : "Table / Zone"}</th>
              <th>{isLao ? "ວັນທີ & ເວລາ" : "Date & Time"}</th>
              <th>{isLao ? "ລາຍການ" : "Items"}</th>
              <th>{isLao ? "ສ່ວນຫຼຸດ" : "Discount"}</th>
              <th className="text-right">{isLao ? "ຍອດສຸດທິ" : "Total"}</th>
              <th className="text-center">{isLao ? "ສະຖານະ" : "Status"}</th>
              <th className="text-center">{isLao ? "ຈັດການ" : "Actions"}</th>
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 ? (
              <tr>
                <td colSpan={9} className="text-center py-12">
                  <div className="flex flex-col items-center justify-center gap-2 text-textSecondary">
                    <CustomAvatar skin="light" color="secondary" size={48}>
                      <i className="tabler-receipt-off text-2xl" />
                    </CustomAvatar>
                    <Typography variant="subtitle1" color="text.primary" className="font-semibold">
                      {isLao ? "ບໍ່ພົບລາຍການບິນ" : "No orders found"}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {isLao
                        ? "ບໍ່ມີຂໍ້ມູນບິນທີ່ກົງກັບເງື່ອນໄຂ ຫຼື ຊ່ວງວັນທີທີ່ເລືອກ"
                        : "No order records match the selected date or filter."}
                    </Typography>
                  </div>
                </td>
              </tr>
            ) : (
              paginatedOrders.map((order, index) => {
                const tableInfo = getTableInfo(order.tableId);
                const itemsCount = (order.items || []).reduce((sum, i) => sum + i.quantity, 0);
                const rowIndex = (safePage - 1) * pageSize + index + 1;
                const tableLabel = isLao ? `ໂຕະ ${tableInfo.number}` : `Table ${tableInfo.number}`;
                const hasDiscount = Number(order.discount || 0) > 0;

                return (
                  <tr key={order._id}>
                    <td>
                      <Typography variant="body2" color="text.secondary">
                        {rowIndex}
                      </Typography>
                    </td>
                    <td>
                      <Typography variant="body2" color="primary" className="font-semibold font-mono">
                        {order.orderNumber}
                      </Typography>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <CustomChip
                          size="small"
                          variant="tonal"
                          color="secondary"
                          icon={<i className="tabler-armchair text-xs" />}
                          label={tableLabel}
                        />
                        {tableInfo.zoneName && (
                          <Typography variant="caption" color="text.secondary">
                            {tableInfo.zoneName}
                          </Typography>
                        )}
                      </div>
                    </td>
                    <td>
                      <div className="flex flex-col">
                        <Typography variant="body2" color="text.primary">
                          {formatDate(order.createdAt)}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {formatTime(order.createdAt)}
                        </Typography>
                      </div>
                    </td>
                    <td>
                      <Typography variant="body2" color="text.primary">
                        {itemsCount} {isLao ? "ລາຍການ" : "items"}
                      </Typography>
                    </td>
                    <td>
                      {hasDiscount ? (
                        <Typography variant="body2" color="error.main" className="font-medium">
                          -{Number(order.discount).toLocaleString()} ₭
                        </Typography>
                      ) : (
                        <Typography variant="body2" color="text.disabled">
                          -
                        </Typography>
                      )}
                    </td>
                    <td className="text-right">
                      <Typography variant="body2" color="text.primary" className="font-bold">
                        {Number(order.total || 0).toLocaleString()} ₭
                      </Typography>
                    </td>
                    <td className="text-center">
                      <CustomChip
                        round="true"
                        size="small"
                        variant="tonal"
                        color={getStatusColor(order.status)}
                        icon={<i className={getStatusIcon(order.status)} />}
                        label={getStatusLabel(order.status)}
                      />
                    </td>
                    <td className="text-center">
                      <div className="flex items-center justify-center gap-1">
                        <Tooltip title={isLao ? "ເບິ່ງລາຍລະອຽດ" : "View Details"}>
                          <IconButton size="small" color="secondary" onClick={() => onViewOrder(order)}>
                            <i className="tabler-eye text-lg" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title={isLao ? "ພິມໃບບິນ" : "Print Receipt"}>
                          <IconButton size="small" color="primary" onClick={() => onPrintOrder(order)}>
                            <i className="tabler-printer text-lg" />
                          </IconButton>
                        </Tooltip>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Vuexy Standard Pagination Footer */}
      {orders.length > 0 && (
        <div className="flex justify-between items-center flex-wrap pli-6 border-bs bs-auto plb-[12.5px] gap-2">
          <Typography color="text.disabled" variant="body2">
            {isLao
              ? `ສະແດງ ${startEntry} ຫາ ${endEntry} ຈາກທັງໝົດ ${orders.length} ລາຍການ`
              : `Showing ${startEntry} to ${endEntry} of ${orders.length} entries`}
          </Typography>
          <Pagination
            shape="rounded"
            color="primary"
            variant="tonal"
            count={totalPages}
            page={safePage}
            onChange={(_, page) => setCurrentPage(page)}
            showFirstButton
            showLastButton
          />
        </div>
      )}
    </Card>
  );
};

export default ReportOrdersTableComponent;
