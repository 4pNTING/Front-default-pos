"use client";

import React, { useState, useEffect } from "react";

// MUI Imports
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Divider from "@mui/material/Divider";
import Checkbox from "@mui/material/Checkbox";
import Avatar from "@mui/material/Avatar";

// Vuexy Components
import CustomAvatar from "@core/components/mui/Avatar";
import CustomTextField from "@core/components/mui/TextField";

// Types & API
import { PublicMenuItem, PublicMenuOption } from "../type/qrOrderType";
import { resolvePublicImageUrl } from "../api/qrOrderApi";

interface QrItemOptionsModalProps {
  item: PublicMenuItem | null;
  onClose: () => void;
  onAddToCart: (
    item: PublicMenuItem,
    quantity: number,
    selectedOptions: PublicMenuOption[],
    note: string
  ) => void;
  lang: string;
}

export const QrItemOptionsModal: React.FC<QrItemOptionsModalProps> = ({
  item,
  onClose,
  onAddToCart,
  lang,
}) => {
  const isLao = lang.startsWith("la");
  const [quantity, setQuantity] = useState(1);
  const [selectedOptionIds, setSelectedOptionIds] = useState<string[]>([]);
  const [note, setNote] = useState("");

  useEffect(() => {
    if (item) {
      setQuantity(1);
      setSelectedOptionIds([]);
      setNote("");
    }
  }, [item]);

  if (!item) return null;

  const options = item.options || [];
  const selectedOptions = options.filter((opt) => selectedOptionIds.includes(opt._id));
  const extraPriceSum = selectedOptions.reduce((sum, opt) => sum + Number(opt.extraPrice || 0), 0);
  const unitTotal = Number(item.price || 0) + extraPriceSum;
  const lineTotal = unitTotal * quantity;
  const imageUrl = resolvePublicImageUrl(item.photo);

  const handleToggleOption = (optionId: string) => {
    setSelectedOptionIds((prev) => {
      if (prev.includes(optionId)) {
        return prev.filter((id) => id !== optionId);
      }
      return [...prev, optionId];
    });
  };

  const handleConfirm = () => {
    onAddToCart(item, quantity, selectedOptions, note.trim());
    onClose();
  };

  return (
    <Dialog open={Boolean(item)} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle className="flex items-start justify-between gap-2 pb-3">
        <div className="flex items-center gap-3 min-w-0">
          {imageUrl ? (
            <Avatar
              src={imageUrl}
              alt={item.name}
              variant="rounded"
              sx={{ width: 52, height: 52, borderRadius: "12px" }}
            />
          ) : (
            <CustomAvatar skin="light" variant="rounded" color="primary" size={52}>
              <i className="tabler-soup text-2xl" />
            </CustomAvatar>
          )}
          <div className="min-w-0">
            <Typography variant="h6" className="font-bold leading-snug">
              {item.name}
            </Typography>
            <Typography variant="body2" color="primary" className="font-bold">
              {Number(item.price || 0).toLocaleString()} ₭
            </Typography>
          </div>
        </div>
        <IconButton onClick={onClose} size="small">
          <i className="tabler-x text-lg" />
        </IconButton>
      </DialogTitle>

      <Divider />

      <DialogContent className="flex flex-col gap-4 py-4">
        {item.description && (
          <Typography variant="body2" color="text.secondary">
            {item.description}
          </Typography>
        )}

        {/* Options list */}
        {options.length > 0 && (
          <div className="flex flex-col gap-2">
            <Typography variant="subtitle2" className="font-bold">
              {isLao ? "ຕົວເລືອກເສີມ (Options)" : "Add-ons / Options"}
            </Typography>
            <div className="flex flex-col gap-1.5">
              {options.map((opt) => {
                const isChecked = selectedOptionIds.includes(opt._id);
                const extra = Number(opt.extraPrice || 0);

                return (
                  <div
                    key={opt._id}
                    onClick={() => handleToggleOption(opt._id)}
                    className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 cursor-pointer transition-all ${
                      isChecked
                        ? "border-primary bg-primary-lightOpacity"
                        : "border-divider bg-backgroundPaper"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Checkbox checked={isChecked} size="small" sx={{ p: 0 }} />
                      <Typography variant="body2" color="text.primary" className="font-medium">
                        {opt.name}
                      </Typography>
                    </div>
                    <Typography variant="body2" color="text.secondary" className="font-semibold">
                      {(() => {
                        if (extra > 0) return `+${extra.toLocaleString()} ₭`;
                        if (isLao) return "ຟຣີ";
                        return "Free";
                      })()}
                    </Typography>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Special Note */}
        <CustomTextField
          fullWidth
          size="small"
          multiline
          rows={2}
          label={isLao ? "ໝາຍເຫດເຖິງພໍ່ຄົວ (ຖ້າມີ)" : "Special instructions (optional)"}
          placeholder={isLao ? "ເຊັ່ນ: ບໍ່ເຜັດ, ບໍ່ໃສ່ຜັກຊີ..." : "e.g. No spicy, no coriander..."}
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />

        {/* Quantity Selector */}
        <div className="flex items-center justify-between p-3 rounded-xl bg-actionHover">
          <Typography variant="subtitle2" className="font-bold">
            {isLao ? "ຈຳນວນ" : "Quantity"}
          </Typography>
          <div className="flex items-center gap-3">
            <IconButton
              size="small"
              color="primary"
              disabled={quantity <= 1}
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              sx={{ border: "1px solid", borderColor: "divider" }}
            >
              <i className="tabler-minus text-base" />
            </IconButton>
            <Typography variant="h6" className="font-bold min-w-[28px] text-center">
              {quantity}
            </Typography>
            <IconButton
              size="small"
              color="primary"
              onClick={() => setQuantity((q) => q + 1)}
              sx={{ border: "1px solid", borderColor: "divider" }}
            >
              <i className="tabler-plus text-base" />
            </IconButton>
          </div>
        </div>
      </DialogContent>

      <Divider />

      <DialogActions className="p-4">
        <Button
          fullWidth
          variant="contained"
          color="primary"
          size="large"
          onClick={handleConfirm}
          startIcon={<i className="tabler-shopping-cart-plus" />}
        >
          {isLao
            ? `ເພີ່ມໃສ່ກະຕ່າ • ${lineTotal.toLocaleString()} ₭`
            : `Add to Cart • ${lineTotal.toLocaleString()} ₭`}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default QrItemOptionsModal;
