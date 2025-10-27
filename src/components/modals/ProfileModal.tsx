"use client";

import React, { useEffect, useState } from "react";
import {
  Modal,
  Box,
  Typography,
  Avatar,
  CircularProgress,
  Button,
} from "@mui/material";

interface UserProfile {
  firstName: string;
  lastName: string;
  email: string;
  avatar?: string;
}

interface Props {
  open: boolean;
  onClose: () => void;
}

export const ProfileModal: React.FC<Props> = ({ open, onClose }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      setLoading(true);
      fetch("http://localhost:15976/api/users/my", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
        },
      })
        .then((res) => res.json())
        .then((data) => {
          setUser(data);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    }
  }, [open]);

  return (
    <Modal open={open} onClose={onClose}>
      <Box
        sx={{
          width: 400,
          bgcolor: "background.paper",
          color: "black",
          p: 4,
          borderRadius: 2,
          boxShadow: 24,
          mx: "auto",
          mt: "10%",
        }}
      >
        {loading ? (
          <div className="flex justify-center items-center py-6">
            <CircularProgress />
          </div>
        ) : user ? (
          <div className="flex flex-col items-center gap-3">
            <Avatar
              src={user.avatar || "/default-avatar.png"}
              alt="avatar"
              sx={{ width: 80, height: 80 }}
            />
            <Typography variant="h6">
              {user.firstName} {user.lastName}
            </Typography>
            <Typography color="text.secondary">{user.email}</Typography>

            <Button
              variant="contained"
              color="primary"
              onClick={onClose}
              sx={{ mt: 3 }}
            >
              Yopish
            </Button>
          </div>
        ) : (
          <Typography align="center">Ma’lumot topilmadi.</Typography>
        )}
      </Box>
    </Modal>
  );
};
