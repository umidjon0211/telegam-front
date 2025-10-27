"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useUserStore } from "@/store/user.store";
import { useSocketStore } from "@/service/socket.io";
import { LeftProps } from "@/types/left/left.types";
import { Chat } from "@/types/ui/chat.types";
import { User } from "@/types/ui/user.types";
import api from "@/features/axiosInstance";
import { Users, Groupes, UserChats } from "@/features";
import { UserCard } from "./left-render/UserRender";
import { ChatCard } from "./left-render/ChatRender";
import * as UIState from "@/store/ui_store/store";
import { Button, Typography, Box } from "@mui/material";
import  LeftMenu  from "./left-render/LeftMenu"; // ✅ import modal


function Left({ props }: LeftProps) {
  const { socket } = useSocketStore();
  const useUsers = Users.useAllUsers(socket);
  const { data: fetchedPrivateChats } = UserChats.useMyChats();
  const { user } = useUserStore();
  const { left, selected, toggleLeft } = UIState.useUIStore();
  const { setSelectedChat, setChatType } = props;

  const [targetFolder, setTargetFolder] = useState<
    "all" | "group" | "channel" | "users" | "private"
  >("all");
  const [chats, setChats] = useState<Chat[]>([]);
  const [openMenu, setOpenMenu] = useState(false); // ✅ modal holati

  if (!useUsers) return null;
  const { data: fetchedUsers, refetch: refetchUsers } = useUsers;
  const targetFolders: typeof targetFolder[] = [
    "all",
    "group",
    "channel",
    "users",
    "private",
  ];

  const fetchChats = useCallback(async () => {
    try {
      let url = "chats/get-all";
      if (targetFolder === "users") return;
      if (targetFolder !== "all")
        url = `chats/get-all/${
          targetFolder === "private" ? "user" : targetFolder
        }`;
      const { data } = await api.get(url);
      setChats(data);
    } catch (error) {
      console.error("❌ Chatlarni olishda xato:", error);
    }
  }, [targetFolder]);

  useEffect(() => {
    if (socket) {
      socket.on("create-user", () => {
        refetchUsers?.();
      });
    }

    return () => {
      socket?.off("create-user");
    };
  }, [socket, refetchUsers]);

  useEffect(() => {
    if (targetFolder !== "users") fetchChats();
  }, [targetFolder, fetchChats]);

  const handleUserSelect = async (selectedUser: User) => {
    try {
      const { data } = await api.post(selectedUser.publicUrl);
      setSelectedChat(data);
      setChatType("user");
    } catch (error) {
      console.error("❌ Chat yaratishda xato:", error);
    }
  };

  const setChatTypeFunction = (chatType: UIState.UIState["chatType"]) => {
    setChatType(chatType);
  };

  return (
    <Box
      sx={{
        display: "flex",
        width: "100%",
        minHeight: "100vh",
        bgcolor: "#0f172a",
        borderRight: "1px solid rgba(255,255,255,0.1)",
        color: "white",
      }}
    >
      <Box sx={{ width: "100%", display: "flex", flexDirection: "column" }}>
        {/* Header */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            p: 2,
            borderBottom: "1px solid rgba(255,255,255,0.1)",
          }}
        >
          <Typography variant="h6">Chatlar</Typography>
          <Button
            variant="outlined"
            size="small"
            onClick={() => setOpenMenu(true)} // ✅ modal ochiladi
            sx={{ borderColor: "#2563eb", color: "white" }}
          >
            Menu
          </Button>
        </Box>

        {/* Filter buttons */}
        <Box
          sx={{
            display: "flex",
            gap: 1,
            overflowX: "auto",
            borderBottom: "1px solid rgba(255,255,255,0.1)",
            px: 2,
            py: 1,
            bgcolor: "#111827",
          }}
        >
          {targetFolders.map((target) => (
            <Button
              key={target}
              onClick={() => setTargetFolder(target)}
              variant={targetFolder === target ? "contained" : "outlined"}
              sx={{
                textTransform: "capitalize",
                bgcolor: targetFolder === target ? "#2563eb" : "transparent",
                color: targetFolder === target ? "white" : "#cbd5e1",
                borderColor:
                  targetFolder === target ? "#2563eb" : "#374151",
                "&:hover": {
                  bgcolor:
                    targetFolder === target
                      ? "#1d4ed8"
                      : "rgba(255,255,255,0.1)",
                },
                flexShrink: 0,
              }}
            >
              {target}
            </Button>
          ))}
        </Box>

        {/* Chat list */}
        <Box sx={{ flex: 1, overflowY: "auto", p: 2 }}>
          {targetFolder === "users" ? (
            fetchedUsers && fetchedUsers.length > 0 ? (
              fetchedUsers.map((item: User) => (
                <UserCard
                  key={item.userId}
                  user={item}
                  socket={socket}
                  onSelect={handleUserSelect}
                />
              ))
            ) : (
              <Typography
                sx={{ textAlign: "center", mt: 5, color: "#9ca3af" }}
              >
                Foydalanuvchilar mavjud emas
              </Typography>
            )
          ) : chats.length > 0 ? (
            chats.map((ch) => (
              <ChatCard
                key={ch.id}
                chat={ch}
                onSelect={setSelectedChat}
                userId={user?.userId || ""}
                setChatType={setChatTypeFunction}
              />
            ))
          ) : (
            <Typography
              sx={{ textAlign: "center", mt: 5, color: "#9ca3af" }}
            >
              Chatlar mavjud emas
            </Typography>
          )}
        </Box>
      </Box>

      <LeftMenu open={openMenu} onClose={() => setOpenMenu(false)} />
    </Box>
  );
}

export default Left;
