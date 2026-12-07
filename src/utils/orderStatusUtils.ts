import { IPosOrderStatus } from "@/utils/base";

export type OrderStatusChipColor =
  | "info"
  | "warning"
  | "success"
  | "secondary"
  | "error"
  | "primary";

export interface OrderStatusColorOptions {
  servedColor?: "success" | "info";
}

export interface OrderStatusLabelOptions {
  variant?: "default" | "kds" | "report" | "qr";
}

export const getStatusChipColor = (
  status?: string,
  options?: OrderStatusColorOptions
): OrderStatusChipColor => {
  const servedColor = options?.servedColor || "success";

  if (status === IPosOrderStatus.paid || status === IPosOrderStatus.completed) {
    return "success";
  }
  if (status === IPosOrderStatus.served) {
    return servedColor;
  }
  if (status === IPosOrderStatus.preparing || status === IPosOrderStatus.cooking) {
    return "warning";
  }
  if (status === IPosOrderStatus.confirmed) {
    return "info";
  }
  if (status === IPosOrderStatus.pending) {
    return "info";
  }
  if (status === IPosOrderStatus.cancelled) {
    return "error";
  }
  return "secondary";
};

export const getStatusIcon = (status?: string): string => {
  if (status === IPosOrderStatus.paid || status === IPosOrderStatus.completed) {
    return "tabler-check text-xs";
  }
  if (status === IPosOrderStatus.served) {
    return "tabler-tools-kitchen-2 text-xs";
  }
  if (status === IPosOrderStatus.preparing || status === IPosOrderStatus.cooking) {
    return "tabler-flame text-xs";
  }
  if (status === IPosOrderStatus.confirmed || status === IPosOrderStatus.pending) {
    return "tabler-clock text-xs";
  }
  if (status === IPosOrderStatus.cancelled) {
    return "tabler-x text-xs";
  }
  return "tabler-point text-xs";
};

export const getStatusLabel = (
  status?: string,
  lang: string = "la",
  options?: OrderStatusLabelOptions
): string => {
  const isLao = lang.startsWith("la");
  const isEn = lang.startsWith("en");
  const variant = options?.variant || "default";

  if (!status) {
    return "-";
  }

  if (status === IPosOrderStatus.paid || status === IPosOrderStatus.completed) {
    if (isLao) {
      if (variant === "kds") return "ຊຳລະເງິນແລ້ວ";
      return "ຊຳລະແລ້ວ";
    }
    if (isEn) {
      if (variant === "report") return "PAID";
      return "Paid";
    }
    if (variant === "kds") return "ชำระเงินแล้ว";
    return "ชำระแล้ว";
  }

  if (status === IPosOrderStatus.served) {
    if (isLao) return "ເສີບແລ້ວ";
    if (isEn) {
      if (variant === "report") return "SERVED";
      return "Served";
    }
    return "เสิร์ฟแล้ว";
  }

  if (status === IPosOrderStatus.preparing || status === IPosOrderStatus.cooking) {
    if (isLao) return "ກຳລັງປຸງ";
    if (isEn) {
      if (variant === "report") return "COOKING";
      return "Cooking";
    }
    return "กำลังปรุง";
  }

  if (status === IPosOrderStatus.confirmed) {
    if (variant === "kds") {
      if (isLao) return "ອໍເດີໃໝ່";
      if (isEn) return "New Order";
      return "ออเดอร์ใหม่";
    }
    if (variant === "qr") {
      if (isLao) return "ຮັບອໍເດີແລ້ວ";
      if (isEn) return "Confirmed";
      return "รับออเดอร์แล้ว";
    }
    if (isLao) return "ຢືນຢັນແລ້ວ";
    if (isEn) {
      if (variant === "report") return "CONFIRMED";
      return "Confirmed";
    }
    return "ยืนยันแล้ว";
  }

  if (status === IPosOrderStatus.pending) {
    if (variant === "kds") {
      if (isLao) return "ອໍເດີໃໝ່";
      if (isEn) return "New Order";
      return "ออเดอร์ใหม่";
    }
    if (variant === "qr") {
      if (isLao) return "ລໍຖ້າຄົວຮັບ";
      if (isEn) return "Pending";
      return "รอครัวรับ";
    }
    if (isLao) return "ລໍຖ້າ";
    if (isEn) {
      if (variant === "report") return "PENDING";
      return "Pending";
    }
    return "รอดำเนินการ";
  }

  if (status === IPosOrderStatus.cancelled) {
    if (isLao) return "ຍົກເລີກ";
    if (isEn) {
      if (variant === "report") return "CANCELLED";
      return "Cancelled";
    }
    return "ยกเลิก";
  }

  if (variant === "report") {
    return status.toUpperCase();
  }
  return status;
};
