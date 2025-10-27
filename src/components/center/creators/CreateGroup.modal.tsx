"use client";

import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  TextField,
  Button,
  IconButton,
  CircularProgress,
  Box,
  Typography,
  Stack,
  Avatar,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import * as UIState from "@/store/ui_store/store";
import { Groupes } from "@/features";

export const CreateGroupModal: React.FC = () => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [logo, setLogo] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { isOpenGroupModal: open, toggleGroupCreateModal } = UIState.useUIStore();

  const onClose = () => {
    setTitle("");
    setDescription("");
    setLogo(null);
    setLogoPreview(null);
    toggleGroupCreateModal();
  };

  useEffect(() => {
    if (!logo) {
      setLogoPreview(null);
      return;
    }
    const objectUrl = URL.createObjectURL(logo);
    setLogoPreview(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [logo]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return alert("Title bo‘sh bo‘lmasligi kerak");

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("title", title);
      formData.append("description", description);
      if (logo) formData.append("logo", logo);

      const res = await Groupes.createGroup(formData);
      console.log(res);
      onClose();
    } catch (err) {
      console.error("❌ Guruh yaratishda xato:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          width: "100%",
          maxWidth: 500,
          borderRadius: 3,
          bgcolor: "#0f172a", // 💙 bg-blue-950
          color: "white",
          boxShadow: "0 10px 25px rgba(0,0,0,0.4)",
        },
      }}
    >
      {/* 🔹 Header */}
      <DialogTitle
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderBottom: "1px solid rgba(255,255,255,0.1)",
          pb: 1.5,
        }}
      >
        <Typography variant="h6" sx={{ fontWeight: 600, color: "#bfdbfe" }}>
          🤝 Yangi Guruh yaratish
        </Typography>
        <IconButton
          onClick={onClose}
          sx={{
            color: "white",
            "&:hover": { bgcolor: "rgba(255,255,255,0.1)" },
          }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      {/* 🔹 Form */}
      <DialogContent>
        <Box
          component="form"
          onSubmit={handleSubmit}
          sx={{ display: "flex", flexDirection: "column", gap: 3, mt: 2 }}
        >
          {/* Guruh nomi */}
          <TextField
            label="Guruh nomi"
            variant="outlined"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            fullWidth
            InputLabelProps={{ sx: { color: "#bfdbfe" } }}
            InputProps={{
              sx: {
                bgcolor: "rgba(255,255,255,0.08)",
                color: "white",
                borderRadius: 2,
              },
            }}
          />

          {/* Tavsif */}
          <TextField
            label="Tavsif (ixtiyoriy)"
            variant="outlined"
            multiline
            minRows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            fullWidth
            InputLabelProps={{ sx: { color: "#bfdbfe" } }}
            InputProps={{
              sx: {
                bgcolor: "rgba(255,255,255,0.08)",
                color: "white",
                borderRadius: 2,
              },
            }}
          />

          {/* Logo upload */}
          <Stack spacing={2}>
            <Typography variant="body2" sx={{ color: "#bfdbfe", fontWeight: 500 }}>
              Logo (ixtiyoriy)
            </Typography>

            <Button
              component="label"
              variant="outlined"
              startIcon={<CloudUploadIcon />}
              sx={{
                borderStyle: "dashed",
                borderColor: "rgba(255,255,255,0.2)",
                color: "#bfdbfe",
                bgcolor: "rgba(255,255,255,0.05)",
                borderRadius: 2,
                textTransform: "none",
                "&:hover": {
                  bgcolor: "rgba(255,255,255,0.1)",
                  borderColor: "#60a5fa",
                },
              }}
            >
              {logo ? "Logoni almashtirish" : "Logo yuklash"}
              <input
                hidden
                accept="image/*"
                type="file"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    setLogo(e.target.files[0]);
                  }
                }}
              />
            </Button>

            {/* 🖼 Preview */}
            {logoPreview && (
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 1.5,
                  bgcolor: "rgba(255,255,255,0.05)",
                  p: 2,
                  borderRadius: 2,
                  border: "1px solid rgba(255,255,255,0.1)",
                }}
              >
                <Avatar
                  src={logoPreview}
                  alt="Logo preview"
                  sx={{
                    width: 96,
                    height: 96,
                    borderRadius: 2,
                    border: "2px solid #60a5fa",
                  }}
                />
                <Button
                  variant="text"
                  color="error"
                  startIcon={<DeleteOutlineIcon />}
                  onClick={() => {
                    setLogo(null);
                    setLogoPreview(null);
                  }}
                  sx={{
                    textTransform: "none",
                    "&:hover": { bgcolor: "rgba(255,0,0,0.1)" },
                  }}
                >
                  O‘chirish
                </Button>
              </Box>
            )}
          </Stack>

          {/* 🚀 Yaratish tugmasi */}
          <Button
            type="submit"
            variant="contained"
            disabled={loading}
            fullWidth
            sx={{
              bgcolor: "#2563eb",
              color: "white",
              fontWeight: 600,
              py: 1.2,
              borderRadius: 2,
              textTransform: "none",
              "&:hover": { bgcolor: "#1d4ed8" },
            }}
          >
            {loading ? (
              <>
                <CircularProgress
                  size={20}
                  sx={{ color: "white", mr: 1 }}
                />
                Yaratilmoqda...
              </>
            ) : (
              "Guruh yaratish"
            )}
          </Button>
        </Box>
      </DialogContent>
    </Dialog>
  );
};
