"use client";

import React, { useState } from "react";

// MUI Imports
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import IconButton from "@mui/material/IconButton";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import Divider from "@mui/material/Divider";

// Vuexy Components
import CustomAvatar from "@core/components/mui/Avatar";

// Types & Stores
import { PrintableReceiptModalData } from "../../type/reportType";
import { usePrinterStore } from "@/views/pos/store/printerStore";
import { ToastService } from "@/utils/toastService";

interface ReportReceiptModalProps {
  receiptData: PrintableReceiptModalData | null;
  onClose: () => void;
  lang: string;
}

export const ReportReceiptModal: React.FC<ReportReceiptModalProps> = ({
  receiptData,
  onClose,
  lang,
}) => {
  const { cashierPrinter, printReceiptDirect } = usePrinterStore();
  const [isDirectPrinting, setIsDirectPrinting] = useState(false);

  if (!receiptData) return null;

  const isLao = lang.startsWith("la");

  // Browser Print (Iframe fallback)
  const handleBrowserPrint = () => {
    const iframe = document.createElement("iframe");
    iframe.style.position = "fixed";
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.border = "none";
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (!doc) return;

    const itemsHtml = receiptData.items
      .map((item) => {
        let noteHtml = "";
        if (item.note) {
          noteHtml = `<div style="font-size: 10px; color: #555; font-style: italic; margin-top: 2px;">* ${item.note}</div>`;
        }
        return `
        <tr>
          <td style="padding: 5px 6px 5px 0; text-align: left; vertical-align: top;">
            <div style="font-weight: 600;">${item.name}</div>
            ${noteHtml}
          </td>
          <td style="padding: 5px 4px; text-align: center; vertical-align: top; white-space: nowrap;">${item.quantity}</td>
          <td style="padding: 5px 6px; text-align: right; vertical-align: top; white-space: nowrap;">${item.unitPrice.toLocaleString()}</td>
          <td style="padding: 5px 0 5px 6px; text-align: right; font-weight: 700; vertical-align: top; white-space: nowrap;">${item.totalPrice.toLocaleString()}</td>
        </tr>
      `;
      })
      .join("");

    let discountHtml = "";
    if (receiptData.discount > 0) {
      discountHtml = `
        <div class="row" style="color: #dc2626;">
          <span>${isLao ? "ສ່ວນຫຼຸດ" : "Discount"}:</span>
          <span>-${receiptData.discount.toLocaleString()} ₭</span>
        </div>`;
    }

    const paperWidth = cashierPrinter.paperWidth === "58mm" ? "58mm" : "80mm";
    const verifyNote = isLao
      ? "ກະລຸນາເກັບຮັກສາໃບບິນນີ້ໄວ້ເພື່ອກວດສອບ"
      : "Please keep this receipt for verification";

    doc.open();
    doc.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8" />
          <title>${receiptData.orderNumber}</title>
          <style>
            @page {
              size: ${paperWidth} auto;
              margin: 0;
            }
            * { box-sizing: border-box; }
            html, body {
              margin: 0;
              padding: 0;
              width: 100%;
              background: #fff;
              color: #000;
              font-family: 'Noto Sans Lao', 'Phetsarath OT', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
            }
            .receipt-wrapper {
              width: 100%;
              margin: 0 auto;
              padding: 3mm 4mm 5mm;
              font-size: 11.5px;
              line-height: 1.4;
            }
            .center { text-align: center; }
            .bold { font-weight: 700; }
            .brand { font-size: 15px; font-weight: 800; letter-spacing: 0.4px; margin-bottom: 2px; }
            .sub { font-size: 10.5px; color: #444; margin-bottom: 2px; }
            .divider { border-top: 1px dashed #333; margin: 8px 0; }
            .row { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; margin-bottom: 3px; font-size: 11.5px; }
            table { width: 100%; border-collapse: collapse; font-size: 11.5px; }
            th { border-bottom: 1px solid #000; font-size: 10.5px; font-weight: 700; padding: 5px 2px; white-space: nowrap; }
            .total-row { display: flex; justify-content: space-between; align-items: baseline; font-size: 14px; font-weight: 800; margin-top: 6px; border-top: 1px solid #000; padding-top: 6px; }
            .footer { text-align: center; font-size: 10.5px; color: #555; margin-top: 12px; }
            .footer-title { font-weight: 700; font-size: 11.5px; color: #000; margin-bottom: 3px; }
            @media (min-width: 100mm) {
              .receipt-wrapper {
                padding: 8mm 12mm;
                font-size: 13.5px;
                line-height: 1.5;
              }
              .brand { font-size: 18px; }
              .sub { font-size: 12px; }
              .row, table { font-size: 13px; }
              th { font-size: 12px; padding: 6px 2px; }
              .total-row { font-size: 16px; padding-top: 8px; margin-top: 8px; }
              .footer { font-size: 12px; margin-top: 16px; }
              .footer-title { font-size: 13px; }
            }
          </style>
        </head>
        <body>
          <div class="receipt-wrapper">
            <div class="center brand">
              ${cashierPrinter.shopName || "LAO WORLD RESTAURANT"}
            </div>
            <div class="center sub">
              ${cashierPrinter.shopAddress || "Vientiane, Lao PDR"}
            </div>
            <div class="center sub" style="margin-bottom: 6px;">
              Tel: ${cashierPrinter.shopPhone || "+856 20 5555 9999"}
            </div>

            <div class="divider"></div>

            <div class="row">
              <span>${isLao ? "ເລກບິນ" : "Bill #"}: <span class="bold">${receiptData.orderNumber}</span></span>
              <span>${isLao ? "ໂຕະ" : "Table"}: <span class="bold">${receiptData.tableNumber}</span></span>
            </div>
            <div class="row">
              <span style="color: #555;">${isLao ? "ວັນທີ" : "Date"}:</span>
              <span>${receiptData.date}</span>
            </div>

            <div class="divider"></div>

            <table>
              <thead>
                <tr>
                  <th style="text-align: left; padding-left: 0;">${isLao ? "ລາຍການ" : "Item"}</th>
                  <th style="text-align: center;">${isLao ? "ຈຳນວນ" : "Qty"}</th>
                  <th style="text-align: right; padding-left: 6px; padding-right: 6px;">${isLao ? "ລາຄາ" : "Price"}</th>
                  <th style="text-align: right; padding-right: 0;">${isLao ? "ລວມ" : "Total"}</th>
                </tr>
              </thead>
              <tbody>
                ${itemsHtml}
              </tbody>
            </table>

            <div class="divider"></div>

            <div class="row">
              <span>${isLao ? "ຍອດລວມ" : "Subtotal"}:</span>
              <span>${receiptData.subTotal.toLocaleString()} ₭</span>
            </div>
            ${discountHtml}
            <div class="total-row">
              <span>${isLao ? "ຍອດສຸດທິ" : "Grand Total"}:</span>
              <span>${receiptData.total.toLocaleString()} ₭</span>
            </div>

            <div class="divider"></div>

            <div class="footer">
              <div class="footer-title">${cashierPrinter.footerText || "THANK YOU / ຂໍຂອບໃຈທີ່ມາໃຊບໍລິການ"}</div>
              <div>${verifyNote}</div>
            </div>
          </div>
        </body>
      </html>
    `);
    doc.close();

    setTimeout(() => {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
      setTimeout(() => {
        document.body.removeChild(iframe);
      }, 1000);
    }, 250);
  };

  // Direct Network ESC/POS Print
  const handleDirectPrint = async () => {
    if (!cashierPrinter.enabled || cashierPrinter.mode !== "network") {
      handleBrowserPrint();
      return;
    }

    try {
      setIsDirectPrinting(true);
      const printableData = {
        type: "receipt" as const,
        orderNumber: receiptData.orderNumber,
        tableNumber: receiptData.tableNumber,
        zoneName: receiptData.zoneName,
        date: receiptData.date,
        items: receiptData.items,
        subTotal: receiptData.subTotal,
        discount: receiptData.discount,
        total: receiptData.total,
        paymentMethod: receiptData.paymentMethod,
        currencyCode: "LAK",
      };

      const res = await printReceiptDirect(printableData);
      if (res.success) {
        ToastService.success(isLao ? "ສັ່ງພິມບິນສຳເລັດ" : "Receipt sent to printer!");
        onClose();
      } else {
        ToastService.error(res.error || (isLao ? "ພິມບໍ່ສຳເລັດ" : "Direct print failed"));
        handleBrowserPrint();
      }
    } catch {
      handleBrowserPrint();
    } finally {
      setIsDirectPrinting(false);
    }
  };

  return (
    <Dialog open={Boolean(receiptData)} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle className="flex items-center justify-between gap-2 pb-3">
        <div className="flex items-center gap-3">
          <CustomAvatar skin="light" variant="rounded" color="primary" size={38}>
            <i className="tabler-printer text-xl" />
          </CustomAvatar>
          <Typography variant="h6" className="font-bold">
            {isLao ? "ຕົວຢ່າງໃບບິນ (Receipt)" : "Print Receipt"}
          </Typography>
        </div>
        <IconButton onClick={onClose} size="small">
          <i className="tabler-x text-lg" />
        </IconButton>
      </DialogTitle>

      <Divider />

      <DialogContent className="bg-actionHover flex justify-center py-5">
        <div className="w-[72mm] bg-white text-gray-900 p-4 shadow-md font-mono text-xs rounded-sm space-y-2 border border-gray-200">
          {/* Shop Header */}
          <div className="text-center">
            <h2 className="font-bold text-sm tracking-wide">
              {cashierPrinter.shopName || "LAO WORLD RESTAURANT"}
            </h2>
            <p className="text-[10px] text-gray-500 mt-0.5">
              {cashierPrinter.shopAddress || "Vientiane, Lao PDR"}
            </p>
            <p className="text-[10px] text-gray-500">
              {cashierPrinter.shopPhone || "+856 20 5555 9999"}
            </p>
          </div>

          <div className="border-t border-dashed border-gray-300 my-2" />

          {/* Bill Meta */}
          <div className="text-[10px] space-y-0.5">
            <div className="flex justify-between">
              <span>{isLao ? "ເລກບິນ" : "Bill #"}:</span>
              <span className="font-bold">{receiptData.orderNumber}</span>
            </div>
            <div className="flex justify-between">
              <span>{isLao ? "ໂຕະ" : "Table"}:</span>
              <span className="font-bold">
                {receiptData.tableNumber} {receiptData.zoneName ? `(${receiptData.zoneName})` : ""}
              </span>
            </div>
            <div className="flex justify-between">
              <span>{isLao ? "ວັນທີ" : "Date"}:</span>
              <span>{receiptData.date}</span>
            </div>
          </div>

          <div className="border-t border-dashed border-gray-300 my-2" />

          {/* Items */}
          <div className="space-y-1.5 text-[11px]">
            {receiptData.items.map((item, idx) => (
              <div key={idx} className="flex justify-between items-start">
                <div className="pr-1 flex-1">
                  <div className="font-semibold">{item.name}</div>
                  {item.note && <div className="text-[9px] text-gray-500 italic">* {item.note}</div>}
                  <div className="text-[9px] text-gray-500">
                    {item.quantity} × {item.unitPrice.toLocaleString()} ₭
                  </div>
                </div>
                <div className="font-bold shrink-0">{item.totalPrice.toLocaleString()} ₭</div>
              </div>
            ))}
          </div>

          <div className="border-t border-dashed border-gray-300 my-2" />

          {/* Totals */}
          <div className="space-y-1 text-xs">
            <div className="flex justify-between text-gray-600">
              <span>{isLao ? "ຍອດລວມ" : "Subtotal"}:</span>
              <span>{receiptData.subTotal.toLocaleString()} ₭</span>
            </div>
            {receiptData.discount > 0 && (
              <div className="flex justify-between text-rose-600">
                <span>{isLao ? "ສ່ວນຫຼຸດ" : "Discount"}:</span>
                <span>-{receiptData.discount.toLocaleString()} ₭</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-sm border-t border-gray-900 pt-1">
              <span>{isLao ? "ຍອດສຸດທິ" : "Grand Total"}:</span>
              <span>{receiptData.total.toLocaleString()} ₭</span>
            </div>
          </div>

          <div className="border-t border-dashed border-gray-300 my-2" />

          {/* Footer */}
          <div className="text-center text-[10px] text-gray-500 pt-1">
            <p>{cashierPrinter.footerText || "THANK YOU / ຂໍຂອບໃຈທີ່ມາໃຊບໍລິການ"}</p>
          </div>
        </div>
      </DialogContent>

      <Divider />

      <DialogActions className="p-4 flex gap-2">
        <Button variant="tonal" color="secondary" onClick={onClose} fullWidth>
          {isLao ? "ປິດ" : "Close"}
        </Button>
        <Button
          variant="contained"
          color="primary"
          fullWidth
          onClick={handleDirectPrint}
          disabled={isDirectPrinting}
          startIcon={<i className="tabler-printer" />}
        >
          {isLao ? "ພິມໃບບິນ" : "Print"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ReportReceiptModal;
