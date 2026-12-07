"use client";

import React from "react";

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

// Vuexy Components
import CustomAvatar from "@core/components/mui/Avatar";
import CustomChip from "@core/components/mui/Chip";
import CustomTextField from "@core/components/mui/TextField";

// Types
import { QrCartItem } from "../type/qrOrderType";

interface QrCartDialogProps {
  open: boolean;
  onClose: () => void;
  cart: QrCartItem[];
  orderNote: string;
  setOrderNote: (val: string) => void;
  onUpdateQty: (cartKey: string, delta: number) => void;
  onRemoveItem: (cartKey: string) => void;
  onSubmitOrder: () => Promise<void>;
  submitting: boolean;
  lang: string;
}

export const QrCartDialog: React.FC<QrCartDialogProps> = ({
  open,
  onClose,
  cart,
  orderNote,
  setOrderNote,
  onUpdateQty,
  onRemoveItem,
  onSubmitOrder,
  submitting,
  lang,
}) => {
  const isLao = lang.startsWith("la");
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const estimatedTotal = cart.reduce(
    (sum, item) => sum + item.unitPriceWithOptions * item.quantity,
    0
  );

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle className="flex items-center justify-between gap-2 pb-3">
        <div className="flex items-center gap-3">
          <CustomAvatar skin="light" variant="rounded" color="primary" size={40}>
            <i className="tabler-shopping-cart text-xl" />
          </CustomAvatar>
          <div>
            <Typography variant="h6" className="font-bold leading-tight">
              {isLao ? "ກະຕ່າອາຫານຂອງທ່ານ" : "Your Order Cart"}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {isLao ? `${totalItems} ລາຍການ` : `${totalItems} items`}
            </Typography>
          </div>
        </div>
        <IconButton onClick={onClose} size="small">
          <i className="tabler-x text-lg" />
        </IconButton>
      </DialogTitle>

      <Divider />

      <DialogContent className="flex flex-col gap-4 py-4">
        {cart.length === 0 ? (
          <div className="py-10 flex flex-col items-center justify-center gap-2 text-center">
            <CustomAvatar skin="light" variant="rounded" color="secondary" size={52}>
              <i className="tabler-shopping-cart-off text-2xl" />
            </CustomAvatar>
            <Typography variant="body2" color="text.secondary">
              {isLao ? "ຍັງບໍ່ມີລາຍການອາຫານໃນກະຕ່າ" : "Your cart is currently empty"}
            </Typography>
          </div>
        ) : (
          <>
            <div className="flex flex-col gap-3 max-h-[340px] overflow-y-auto pr-1">
              {cart.map((entry) => {
                const rowTotal = entry.unitPriceWithOptions * entry.quantity;

                return (
                  <div
                    key={entry.cartKey}
                    className="p-3 rounded-xl border border-divider bg-backgroundPaper flex flex-col gap-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <Typography variant="subtitle2" className="font-bold">
                          {entry.menuItem.name}
                        </Typography>
                        {entry.selectedOptions.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-1">
                            {entry.selectedOptions.map((opt) => (
                              <CustomChip
                                key={opt._id}
                                size="small"
                                variant="tonal"
                                color="info"
                                label={
                                  Number(opt.extraPrice) > 0
                                    ? `${opt.name} (+${Number(opt.extraPrice).toLocaleString()} ₭)`
                                    : opt.name
                                }
                                sx={{ height: 20, fontSize: "10px" }}
                              />
                            ))}
                          </div>
                        )}
                        {entry.note && (
                          <Typography variant="caption" color="warning.main" className="italic block mt-1">
                            ↳ {entry.note}
                          </Typography>
                        )}
                      </div>

                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => onRemoveItem(entry.cartKey)}
                      >
                        <i className="tabler-trash text-base" />
                      </IconButton>
                    </div>

                    <div className="flex items-center justify-between pt-1 border-t border-dashed border-divider">
                      <Typography variant="body2" color="primary" className="font-bold">
                        {rowTotal.toLocaleString()} ₭
                      </Typography>

                      <div className="flex items-center gap-2">
                        <IconButton
                          size="small"
                          color="secondary"
                          onClick={() => onUpdateQty(entry.cartKey, -1)}
                          sx={{ border: "1px solid", borderColor: "divider", p: 0.5 }}
                        >
                          <i className="tabler-minus text-xs" />
                        </IconButton>
                        <Typography variant="body2" className="font-bold min-w-[20px] text-center">
                          {entry.quantity}
                        </Typography>
                        <IconButton
                          size="small"
                          color="primary"
                          onClick={() => onUpdateQty(entry.cartKey, 1)}
                          sx={{ border: "1px solid", borderColor: "divider", p: 0.5 }}
                        >
                          <i className="tabler-plus text-xs" />
                        </IconButton>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <CustomTextField
              fullWidth
              size="small"
              label={isLao ? "ໝາຍເຫດເພີ່ມເຕີມສຳລັບໂຕະ (ຖ້າມີ)" : "Order note (optional)"}
              placeholder={isLao ? "ເຊັ່ນ: ຂໍນ້ຳກ້ອນ, ຂໍຈານເພີ່ມ..." : "e.g. Extra ice, extra plates..."}
              value={orderNote}
              onChange={(e) => setOrderNote(e.target.value)}
            />

            <div className="p-3 rounded-xl bg-actionHover flex items-center justify-between">
              <Typography variant="subtitle2" color="text.secondary">
                {isLao ? "ຍອດລວມໂດຍປະມານ" : "Estimated Total"}
              </Typography>
              <Typography variant="h6" color="primary" className="font-bold">
                {estimatedTotal.toLocaleString()} ₭
              </Typography>
            </div>
          </>
        )}
      </DialogContent>

      <Divider />

      <DialogActions className="p-4 flex gap-2">
        <Button variant="tonal" color="secondary" onClick={onClose} disabled={submitting}>
          {isLao ? "ເລືອກເພີ່ມ" : "Add More"}
        </Button>
        <Button
          fullWidth
          variant="contained"
          color="primary"
          size="large"
          disabled={cart.length === 0 || submitting}
          onClick={onSubmitOrder}
          startIcon={
            submitting ? (
              <CircularProgress size={16} color="inherit" />
            ) : (
              <i className="tabler-send" />
            )
          }
        >
          {(() => {
            if (submitting) {
              if (isLao) return "ກຳລັງສົ່ງອໍເດີ...";
              return "Sending...";
            }
            if (isLao) return "ຢືນຢັນສັ່ງອາຫານ";
            return "Confirm Order";
          })()}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default QrCartDialog;
