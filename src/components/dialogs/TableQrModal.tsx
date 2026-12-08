"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { useMutation } from "@apollo/client";
import QRCode from "react-qr-code";
import QRCodeLib from "qrcode";

// MUI Imports
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Divider from "@mui/material/Divider";
import CircularProgress from "@mui/material/CircularProgress";
import Alert from "@mui/material/Alert";
import Tooltip from "@mui/material/Tooltip";

// Vuexy Components
import CustomAvatar from "@core/components/mui/Avatar";
import CustomChip from "@core/components/mui/Chip";

// GraphQL & Stores & Utils
import { GENERATE_TABLE_QR } from "@/gql/queries/table";
import { usePrinterStore } from "@/views/pos/store/printerStore";
import { ToastService } from "@/utils/toastService";

export interface TableQrModalTable {
  _id: string;
  number: string;
  zoneName?: string;
  qrToken?: string | null;
  qrTokenUpdatedAt?: string | null;
}

interface TableQrModalProps {
  open: boolean;
  onClose: () => void;
  table: TableQrModalTable | null;
  lang: string;
  onTokenUpdated?: (tableId: string, newToken: string) => void;
}

export const TableQrModal: React.FC<TableQrModalProps> = ({
  open,
  onClose,
  table,
  lang,
  onTokenUpdated,
}) => {
  const isLao = lang.startsWith("la");
  const { cashierPrinter } = usePrinterStore();
  const [generateTableQrMutation] = useMutation(GENERATE_TABLE_QR);

  const [qrToken, setQrToken] = useState<string>("");
  const [updatedAt, setUpdatedAt] = useState<string>("");
  const [generating, setGenerating] = useState(false);
  const [confirmingReset, setConfirmingReset] = useState(false);

  // Keep latest callback in a ref so parent inline arrows never re-trigger effects
  const onTokenUpdatedRef = useRef(onTokenUpdated);
  onTokenUpdatedRef.current = onTokenUpdated;

  // Guard so opening the modal initializes/auto-generates only ONCE per table open
  const initializedTableIdRef = useRef<string | null>(null);
  const isGeneratingRef = useRef(false);

  const runGenerateQr = useCallback(
    async (tableId: string, showToast: boolean) => {
      if (isGeneratingRef.current) return;
      isGeneratingRef.current = true;
      try {
        setGenerating(true);
        const res = await generateTableQrMutation({
          variables: { input: { tableId } },
        });
        const newToken =
          res.data?.generateTableQr?.qrToken ||
          res.data?.generateTableQr?.table?.qrToken ||
          "";
        const newUpdatedAt =
          res.data?.generateTableQr?.table?.qrTokenUpdatedAt ||
          new Date().toISOString();

        if (newToken) {
          setQrToken(newToken);
          setUpdatedAt(newUpdatedAt);
          if (onTokenUpdatedRef.current) {
            onTokenUpdatedRef.current(tableId, newToken);
          }
          if (showToast) {
            ToastService.success(
              isLao
                ? "ສ້າງ QR Code ໃໝ່ສຳເລັດແລ້ວ! (QR ເກົ່າຖືກຍົກເລີກ)"
                : "สร้าง QR Code ใหม่สำเร็จ! (QR เก่าถูกยกเลิกแล้ว)"
            );
          }
        }
      } catch (err: any) {
        ToastService.error(
          err?.message || (isLao ? "ບໍ່ສາມາດສ້າງ QR Code ໄດ້" : "ไม่สามารถสร้าง QR Code ได้")
        );
      } finally {
        isGeneratingRef.current = false;
        setGenerating(false);
      }
    },
    [generateTableQrMutation, isLao]
  );

  const tableId = table?._id ?? null;
  const initialQrToken = table?.qrToken ?? "";
  const initialQrUpdatedAt = table?.qrTokenUpdatedAt ?? "";

  useEffect(() => {
    if (!open || !tableId) {
      initializedTableIdRef.current = null;
      setConfirmingReset(false);
      return;
    }

    if (initializedTableIdRef.current === tableId) {
      return;
    }

    initializedTableIdRef.current = tableId;

    if (initialQrToken) {
      setQrToken(initialQrToken);
      setUpdatedAt(initialQrUpdatedAt);
    } else {
      setQrToken("");
      setUpdatedAt("");
      void runGenerateQr(tableId, false);
    }
  }, [open, tableId, initialQrToken, initialQrUpdatedAt, runGenerateQr]);

  if (!table) return null;

  const getOrigin = (): string => {
    if (typeof window !== "undefined" && window.location?.origin) {
      return window.location.origin;
    }
    return process.env.NEXT_PUBLIC_APP_URL || "http://localhost:9064";
  };

  const qrUrl = qrToken ? `${getOrigin()}/${lang}/menu/${qrToken}` : "";
  const shopName = cashierPrinter.shopName || "LAO WORLD RESTAURANT";
  const tableTitle = isLao ? `ໂຕະ ${table.number}` : `โต๊ะ ${table.number}`;

  const handleCopyLink = async () => {
    if (!qrUrl) return;
    try {
      await navigator.clipboard.writeText(qrUrl);
      ToastService.success(isLao ? "ຄັດລອກລິ້ງສັ່ງອາຫານແລ້ວ!" : "คัดลอกลิงก์สั่งอาหารแล้ว!");
    } catch {
      ToastService.error(isLao ? "ບໍ່ສາມາດຄັດລອກລິ້ງໄດ້" : "ไม่สามารถคัดลอกลิงก์ได้");
    }
  };

  const handleDownloadPng = async () => {
    if (!qrUrl) return;
    try {
      const dataUrl = await QRCodeLib.toDataURL(qrUrl, {
        width: 512,
        margin: 2,
        color: { dark: "#0A3981", light: "#FFFFFF" },
      });
      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = `QR_Table_${table.number}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      ToastService.success(isLao ? "ດາວໂຫຼດຮູບ QR ສຳເລັດ!" : "ดาวน์โหลดรูป QR สำเร็จ!");
    } catch {
      ToastService.error(isLao ? "ດາວໂຫຼດບໍ່ສຳເລັດ" : "ดาวน์โหลดไม่สำเร็จ");
    }
  };

  const handlePrintStand = async () => {
    if (!qrUrl) return;
    try {
      const qrDataUrl = await QRCodeLib.toDataURL(qrUrl, {
        width: 420,
        margin: 2,
        color: { dark: "#000000", light: "#FFFFFF" },
      });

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

      const scanTitle = isLao ? "ສະແກນເພື່ອສັ່ງອາຫານ" : "สแกนเพื่อสั่งอาหาร";
      const scanSubtitle = isLao
        ? "ເປີດກ້ອງມືຖືສະແກນ QR Code ເພື່ອເບິ່ງເມນູ ແລະ ສັ່ງອາຫານໄດ້ທັນທີ"
        : "เปิดกล้องมือถือสแกน QR Code เพื่อดูเมนูและสั่งอาหารได้ทันที";

      let zoneHtml = "";
      if (table.zoneName) {
        zoneHtml = `<div class="zone">${table.zoneName}</div>`;
      }

      doc.open();
      doc.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8" />
            <title>QR ${tableTitle}</title>
            <style>
              @page { size: A6 portrait; margin: 8mm; }
              * { box-sizing: border-box; }
              html, body {
                margin: 0;
                padding: 0;
                width: 100%;
                height: 100%;
                font-family: 'Noto Sans Lao', 'Phetsarath OT', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
                background: #fff;
                color: #111;
              }
              .card {
                border: 2px solid #0A3981;
                border-radius: 16px;
                padding: 18px 16px;
                text-align: center;
                max-width: 92mm;
                margin: 0 auto;
              }
              .shop { font-size: 15px; font-weight: 800; color: #0A3981; letter-spacing: 0.5px; }
              .table-badge {
                display: inline-block;
                margin-top: 10px;
                padding: 6px 20px;
                border-radius: 999px;
                background: #0A3981;
                color: #fff;
                font-size: 20px;
                font-weight: 800;
              }
              .zone { font-size: 12px; color: #555; margin-top: 6px; font-weight: 600; }
              .qr-box {
                margin: 14px auto;
                padding: 10px;
                border: 1px dashed #cbd5e1;
                border-radius: 12px;
                display: inline-block;
                background: #fff;
              }
              .qr-box img { width: 52mm; height: 52mm; display: block; }
              .cta { font-size: 14px; font-weight: 700; color: #111; margin-top: 4px; }
              .sub { font-size: 10.5px; color: #555; margin-top: 4px; line-height: 1.4; }
            </style>
          </head>
          <body>
            <div class="card">
              <div class="shop">${shopName}</div>
              <div class="table-badge">${tableTitle}</div>
              ${zoneHtml}
              <div class="qr-box">
                <img src="${qrDataUrl}" alt="QR Code" />
              </div>
              <div class="cta">${scanTitle}</div>
              <div class="sub">${scanSubtitle}</div>
            </div>
          </body>
        </html>
      `);
      doc.close();

      setTimeout(() => {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
        setTimeout(() => {
          if (document.body.contains(iframe)) {
            document.body.removeChild(iframe);
          }
        }, 1000);
      }, 250);
    } catch {
      ToastService.error(isLao ? "ບໍ່ສາມາດພິມປ້າຍ QR ໄດ້" : "ไม่สามารถพิมพ์ป้าย QR ได้");
    }
  };

  const handleConfirmRegenerate = async () => {
    setConfirmingReset(false);
    await runGenerateQr(table._id, true);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle className="flex items-center justify-between gap-2 pb-3">
        <div className="flex items-center gap-3">
          <CustomAvatar skin="light" variant="rounded" color="primary" size={40}>
            <i className="tabler-qrcode text-xl" />
          </CustomAvatar>
          <div>
            <Typography variant="h6" className="font-bold leading-tight">
              {isLao ? `QR ສັ່ງອາຫານ — ${tableTitle}` : `QR สั่งอาหาร — ${tableTitle}`}
            </Typography>
            {table.zoneName && (
              <Typography variant="caption" color="text.secondary">
                {table.zoneName}
              </Typography>
            )}
          </div>
        </div>
        <IconButton onClick={onClose} size="small">
          <i className="tabler-x text-lg" />
        </IconButton>
      </DialogTitle>

      <Divider />

      <DialogContent className="flex flex-col items-center gap-4 py-5">
        {generating ? (
          <div className="py-12 flex flex-col items-center gap-3">
            <CircularProgress size={40} color="primary" />
            <Typography variant="body2" color="text.secondary">
              {isLao ? "ກຳລັງສ້າງ QR Code..." : "กำลังสร้าง QR Code..."}
            </Typography>
          </div>
        ) : qrUrl ? (
          <>
            {/* Printable Preview Card */}
            <div className="w-full max-w-[270px] rounded-2xl border-2 border-primary p-5 bg-white text-center shadow-sm flex flex-col items-center gap-2.5">
              <Typography
                variant="caption"
                className="font-extrabold uppercase tracking-wider"
                sx={{ color: "#0A3981" }}
              >
                {shopName}
              </Typography>

              <CustomChip
                round="true"
                size="small"
                color="primary"
                variant="filled"
                label={tableTitle}
                sx={{ fontWeight: 700, fontSize: "0.85rem", px: 1.5 }}
              />

              <div className="p-3 bg-white rounded-xl border border-dashed border-gray-300 mt-1">
                <QRCode value={qrUrl} size={172} level="M" />
              </div>

              <Typography variant="body2" className="font-bold text-gray-900 mt-1">
                {isLao ? "ສະແກນເພື່ອສັ່ງອາຫານ" : "สแกนเพื่อสั่งอาหาร"}
              </Typography>
              {updatedAt && (
                <Typography variant="caption" className="text-gray-400">
                  {isLao ? "ອັບເດດ:" : "อัปเดต:"} {new Date(updatedAt).toLocaleString()}
                </Typography>
              )}
            </div>

            {/* Quick Link Row */}
            <div className="w-full flex items-center gap-1.5 p-2 rounded-lg bg-actionHover border border-divider">
              <Typography
                variant="caption"
                color="text.secondary"
                className="truncate flex-1 font-mono px-1"
              >
                {qrUrl}
              </Typography>
              <Tooltip title={isLao ? "ຄັດລອກລິ້ງ" : "คัดลอกลิงก์"}>
                <IconButton size="small" color="primary" onClick={handleCopyLink}>
                  <i className="tabler-copy text-base" />
                </IconButton>
              </Tooltip>
              <Tooltip title={isLao ? "ເປີດທົດລອງໃນແທັບໃໝ່" : "เปิดทดสอบในแท็บใหม่"}>
                <IconButton
                  size="small"
                  color="info"
                  component="a"
                  href={qrUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <i className="tabler-external-link text-base" />
                </IconButton>
              </Tooltip>
            </div>

            <Alert
              severity="info"
              icon={<i className="tabler-shield-check text-base" />}
              sx={{ width: "100%", py: 0.5 }}
            >
              <Typography variant="caption">
                {isLao
                  ? "QR Code ຈະປ່ຽນໃໝ່ອັດຕະໂນມັດທຸກຄັ້ງທີ່ປິດບິນ ຫຼື ຍ້າຍໂຕະ ເພື່ອປ້ອງກັນການສັ່ງຊ້ຳ."
                  : "QR Code จะเปลี่ยนใหม่อัตโนมัติทุกครั้งที่ปิดบิลหรือย้ายโต๊ะ เพื่อป้องกันการสั่งซ้ำ"}
              </Typography>
            </Alert>
          </>
        ) : (
          <div className="py-8 text-center flex flex-col items-center gap-3">
            <Typography variant="body2" color="text.secondary">
              {isLao ? "ຍັງບໍ່ມີ QR Code ສຳລັບໂຕະນີ້" : "ยังไม่มี QR Code สำหรับโต๊ะนี้"}
            </Typography>
            <Button
              variant="contained"
              color="primary"
              onClick={() => runGenerateQr(table._id, true)}
              startIcon={<i className="tabler-qrcode" />}
            >
              {isLao ? "ສ້າງ QR Code" : "สร้าง QR Code"}
            </Button>
          </div>
        )}
      </DialogContent>

      <Divider />

      <DialogActions className="p-3.5 flex flex-wrap gap-2 justify-between">
        {confirmingReset ? (
          <div className="w-full flex items-center justify-between gap-2 flex-wrap">
            <Typography variant="caption" color="error.main" className="font-semibold">
              {isLao ? "QR ເກົ່າຈະໃຊ້ບໍ່ໄດ້ທັນທີ — ຢືນຢັນ?" : "QR เก่าจะใช้ไม่ได้ทันที — ยืนยัน?"}
            </Typography>
            <div className="flex items-center gap-2">
              <Button
                size="small"
                variant="tonal"
                color="secondary"
                disabled={generating}
                onClick={() => setConfirmingReset(false)}
              >
                {isLao ? "ຍົກເລີກ" : "ยกเลิก"}
              </Button>
              <Button
                size="small"
                variant="contained"
                color="error"
                disabled={generating}
                onClick={handleConfirmRegenerate}
              >
                {isLao ? "ຢືນຢັນສ້າງໃໝ່" : "ยืนยันสร้างใหม่"}
              </Button>
            </div>
          </div>
        ) : (
          <>
            <Button
              size="small"
              variant="tonal"
              color="warning"
              disabled={generating}
              onClick={() => setConfirmingReset(true)}
              startIcon={<i className="tabler-rotate" />}
            >
              {isLao ? "ຣີເຊັດ QR" : "รีเซ็ต QR"}
            </Button>

            <div className="flex items-center gap-2">
              <Button
                size="small"
                variant="tonal"
                color="secondary"
                disabled={!qrUrl || generating}
                onClick={handleDownloadPng}
                startIcon={<i className="tabler-download" />}
              >
                PNG
              </Button>
              <Button
                size="small"
                variant="contained"
                color="primary"
                disabled={!qrUrl || generating}
                onClick={handlePrintStand}
                startIcon={<i className="tabler-printer" />}
              >
                {isLao ? "ພິມປ້າຍ QR" : "พิมพ์ป้าย QR"}
              </Button>
            </div>
          </>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default TableQrModal;
