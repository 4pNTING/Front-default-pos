import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  Box,
  Button,
} from "@mui/material";
import { CategoryItemType, CategoryListProps, CategoryType } from "@/views/category/type/categoryType";
import {
  useCategoryStore,
  useCategoryMutations,
} from "@/views/category/store/categoryStore";
import CustomTextField from "@/@core/components/mui/TextField";
import { msgError, msgSuccess } from "@/utils/sweetalert";
import { ToastService } from "@/utils/toastService";

interface FormUpdateComponentProps {
  props: CategoryListProps;
  item?: CategoryType;
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export default function FormUpdateComponent({
  props,
  item,
  open,
  onClose,
  onSuccess,
}: FormUpdateComponentProps) {
  const { dictionary: dic } = props;
  const [name, setName] = useState("");
  const [type, setType] = useState<CategoryItemType>("food");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);

  const { updateCategoryAPI } = useCategoryStore();
  const { updateCategoryMutation } = useCategoryMutations();

  useEffect(() => {
    if (item) {
      setName(item.name || "");
      let initialType: CategoryItemType = "food";
      if (item.type === "drink") {
        initialType = "drink";
      } else if (item.type === "other") {
        initialType = "other";
      }
      setType(initialType);
      setDescription(item.description || "");
    }
  }, [item]);

  const handleClose = () => {
    setName("");
    setType("food");
    setDescription("");
    setLoading(false);
    onClose();
  };

  const handleSubmit = async () => {
    if (!item?._id) {
      ToastService.actionError("ແກ້ໄຂ Category", "ບໍ່ສາມາດແກ້ໄຂ Category ໄດ້", dic);
      return;
    }

    setLoading(true);

    try {
      await updateCategoryAPI({
        props: {
          _id: item._id,
          mutation: updateCategoryMutation,
          name: name.trim(),
          type,
        },
      });

      ToastService.updateSuccess(dic);
      handleClose();
      if (onSuccess) onSuccess();
    } catch (error: any) {
      ToastService.actionError("ແກ້ໄຂ Category", error.message, dic);
    } finally {
      setLoading(false);
    }
  };

  const isFormValid = name.trim();

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="xs"
      fullWidth
      disableRestoreFocus
      disableEnforceFocus
    >
      {/* Modal Header */}
      <DialogTitle
        sx={{
          m: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          backgroundColor: "#0A3981",
          color: "white",
          padding: "16px 24px",
          fontWeight: 600,
          fontSize: "18px",
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            color: "white",
            fontWeight: 600,
          }}
        >
          <i className="tabler-edit text-[20px] mr-2" />
          {dic?.editCategory}
        </Box>
        <IconButton
          onClick={handleClose}
          sx={{
            color: "white",
            "&:hover": { backgroundColor: "rgba(255, 255, 255, 0.1)" },
            padding: "4px",
          }}
        >
          <i className="tabler-x text-[20px]" />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ p: 0 }}>
        <div className="p-6">
          {/* Category Name */}
          <div className="mb-4">
            <div className="text-sm font-medium text-gray-700 mb-2 flex items-center">
              {dic?.name}
            </div>
            <CustomTextField
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !loading && name.trim()) {
                  e.preventDefault();
                  handleSubmit();
                }
              }}
              fullWidth
              size="small"
              placeholder="Enter category name"
              disabled={loading}
              autoFocus
              InputProps={{
                startAdornment: (
                  <i className="tabler-tag text-[16px] mr-2 text-gray-500" />
                ),
              }}
            />
          </div>

          {/* Category Type Selector (Food / Drink / Other) */}
          <div className="mb-5">
            <div className="text-sm font-medium text-gray-700 mb-2 flex items-center">
              ປະເພດ (Type) <span className="text-red-500 ml-1">*</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <Button
                type="button"
                variant={type === "food" ? "contained" : "outlined"}
                color="warning"
                onClick={() => setType("food")}
                disabled={loading}
                sx={{ py: 1.25, px: 1, fontWeight: 600, flexDirection: "column", gap: 0.5 }}
              >
                <i className="tabler-tools-kitchen-2 text-[20px]" />
                <span className="text-xs leading-tight">ອາຫານ</span>
              </Button>
              <Button
                type="button"
                variant={type === "drink" ? "contained" : "outlined"}
                color="info"
                onClick={() => setType("drink")}
                disabled={loading}
                sx={{ py: 1.25, px: 1, fontWeight: 600, flexDirection: "column", gap: 0.5 }}
              >
                <i className="tabler-glass-full text-[20px]" />
                <span className="text-xs leading-tight">ເຄື່ອງດື່ມ</span>
              </Button>
              <Button
                type="button"
                variant={type === "other" ? "contained" : "outlined"}
                color="secondary"
                onClick={() => setType("other")}
                disabled={loading}
                sx={{ py: 1.25, px: 1, fontWeight: 600, flexDirection: "column", gap: 0.5 }}
              >
                <i className="tabler-package text-[20px]" />
                <span className="text-xs leading-tight">ອື່ນໆ</span>
              </Button>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
            <Button
              onClick={handleClose}
              variant="contained"
              color="secondary"
              disabled={loading}
              size="medium"
              className="min-w-[100px]"
              startIcon={<i className="tabler-x text-[16px]" />}
            >
              {dic?.cancel}
            </Button>

            <Button
              onClick={handleSubmit}
              variant="contained"
              color="warning"
              disabled={loading || !isFormValid}
              size="medium"
              className="min-w-[120px] hover:bg-yellow-700"
              startIcon={
                loading ? (
                  <i className="tabler-loader-2 text-[16px] animate-spin" />
                ) : (
                  <i className="tabler-edit text-[16px]" />
                )
              }
            >
              {loading ? "Updating..." : dic?.update}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
