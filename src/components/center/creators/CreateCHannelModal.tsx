"use client";

import React, { useState } from "react";
import {
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  TextField,
  IconButton,
  CircularProgress,
  Box,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import * as UIState from "@/store/ui_store/store";
import { Channels } from "@/features";

export const CreateChannelModal: React.FC = () => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);

  const { isOpenChannelModal: open, toggleChannelCreateModal } = UIState.useUIStore();

  const onClose = () => {
    setTitle("");
    setDescription("");
    toggleChannelCreateModal();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return alert("Title bo‘sh bo‘lmasligi kerak");

    setLoading(true);
    try {
      const res = await Channels.createChannel({ title, description });
      console.log(res);
      onClose();
    } catch (err) {
      console.error("❌ Channel yaratishda xato:", err);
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
          🌐 Yangi Channel yaratish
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
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 3,
            mt: 2,
          }}
        >
          {/* 📝 Channel nomi */}
          <TextField
            label="Channel nomi"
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

          {/* 📄 Tavsif */}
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

          {/* 🚀 Submit Button */}
          <Button
            type="submit"
            disabled={loading}
            variant="contained"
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
              "Yaratish"
            )}
          </Button>
        </Box>
      </DialogContent>
    </Dialog>
  );
};
