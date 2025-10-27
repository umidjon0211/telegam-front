"use client";

import { useUserStore } from "@/store/user.store";
import {
  Button,
  IconButton,
  Modal,
  Box,
  Typography,
  Avatar,
  Divider,
  Stack,
  List,
  ListItem,
} from "@mui/material";
import React from "react";
import * as UIState from "@/store/ui_store/store";
import { useRouter } from "next/navigation";
import CloseIcon from "@mui/icons-material/Close";
import { CreateGroupModal } from "../center/creators/CreateGroup.modal";
import { CreateChannelModal } from "../center/creators/CreateCHannelModal";

interface LeftMenuProps {
  open: boolean;
  onClose: () => void;
}

const LeftMenu: React.FC<LeftMenuProps> = ({ open, onClose }) => {
  const { user } = useUserStore();

  const {
    left,
    toggleLeft,
    toggleGroupCreateModal,
    toggleChannelCreateModal,
    isOpenChannelModal,
    isOpenGroupModal,
  } = UIState.useUIStore();

  const router = useRouter();

  // 🔹 Logout handler
  const logoutHandler = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("sessionToken");
    router.push("/sign");
    onClose();
  };

  // 🔹 Modal ichidan boshqa modal ochish
  const handleAction = (toggle: () => void) => {
    onClose();
    setTimeout(() => {
      toggle();
    }, 200);
  };

  return (
    <div
      className={`absolute top-0 w-[310px] bg-blue-950 z-10 border h-screen p-6 transition-all ${
        left ? "left-0" : "-left-[410px]"
      }`}
    >
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-3">
          <img
            src={user?.avatar || "/default-avatar.png"}
            alt="avatar"
            className="w-10 h-10 rounded-full object-cover"
          />
          <div>
            <h1 className="font-semibold text-lg">
              {`${user?.firstName ?? ""} ${user?.lastName ?? ""}`}
            </h1>
            {user?.username && (
              <p className="text-sm text-gray-300">@{user.username}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Close button */}
          <IconButton
            aria-label="close left menu"
            onClick={() => toggleLeft()}
            size="small"
          >
            <CloseIcon />
          </IconButton>
        </div>
      </div>

      {/* Buttons for modals */}
      <List>
        <ListItem>
          <Button
            variant="contained"
            fullWidth
            onClick={() => handleAction(toggleGroupCreateModal)}
          >
            Create Group
          </Button>
        </ListItem>
        <ListItem className="mt-3">
          <Button
            variant="contained"
            fullWidth
            onClick={() => handleAction(toggleChannelCreateModal)}
          >
            Create Channel
          </Button>
        </ListItem>
      </List>

      {/* Modallar */}
      {isOpenGroupModal && <CreateGroupModal />}
      {isOpenChannelModal && <CreateChannelModal />}

      {/* 🔹 Modal (Menu bosilganda) */}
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
          <Box sx={{ textAlign: "center" }}>
            <Avatar
              src={user?.avatar || "/default-avatar.png"}
              alt="avatar"
              sx={{ width: 90, height: 90, mx: "auto", mb: 2 }}
            />
            <Typography variant="h6">
              {user?.firstName} {user?.lastName}
            </Typography>
            {user?.username && (
              <Typography color="text.secondary">@{user.username}</Typography>
            )}
            {user?.email && (
              <Typography color="text.secondary">{user.email}</Typography>
            )}
          </Box>

          <Divider sx={{ my: 3 }} />

          <Stack spacing={2}>
            <Button
              variant="contained"
              color="primary"
              fullWidth
              onClick={() => handleAction(toggleGroupCreateModal)}
            >
              Create Group
            </Button>
            <Button
              variant="contained"
              color="primary"
              fullWidth
              onClick={() => handleAction(toggleChannelCreateModal)}
            >
              Create Channel
            </Button>
            <Button
              variant="outlined"
              color="error"
              fullWidth
              onClick={logoutHandler}
            >
              Chiqish
            </Button>
            <Button
              variant="outlined"
              color="inherit"
              fullWidth
              onClick={onClose}
            >
              Yopish
            </Button>
          </Stack>
        </Box>
      </Modal>
    </div>
  );
};

export default LeftMenu;
