"use client"

import React, { useEffect, useState, useRef } from 'react'
import * as UIState from "@/store/ui_store/store"
import { createMessageSchema } from '@/features/messages/api/dto'
import { useUserStore } from '@/store/user.store'
import { Messages } from '@/features'
import { useSocketStore } from '@/service/socket.io'
import { PaperAirplaneIcon, PaperClipIcon } from '@heroicons/react/24/solid'

function SendMessage() {
  const [text, setText] = useState("")
  const [files, setFiles] = useState<File[]>([])
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const isTypingRef = useRef(false)

  const { selected, chatType } = UIState.useUIStore()
  const { user } = useUserStore()
  const { socket } = useSocketStore()
  const chat = selected.chat

  // ============================
  // 🔸 Typing Event
  // ============================
  const handleTyping = () => {
    if (!socket || !user?.userId || !chat?.id) return

    if (!isTypingRef.current) {
      socket.emit("typing", {
        userId: user.userId,
        chatId: chat.id,
      })
      isTypingRef.current = true
    }

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current)
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit("typing_stop", {
        userId: user.userId,
        chatId: chat.id,
      })
      isTypingRef.current = false
    }, 1500)
  }

  // ============================
  // 🔸 SEND MESSAGE HANDLER
  // ============================
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user?.userId || !chat || !chatType) return

    try {
      const validated = await createMessageSchema.validateAsync({
        text,
        chatId: chat.id,
        senderId: user.userId,
      })

      if (files.length > 0) {
        const formData = new FormData()
        files.forEach((file) => formData.append("files", file))
        formData.append("senderId", user.userId)
        formData.append("chatId", chat.id)
        await Messages.sendMessage(formData, chatType)
      } else if (text.trim()) {
        await Messages.sendMessage(validated, chatType)
      }

      setText("")
      setFiles([])

      if (socket) {
        socket.emit("typing_stop", {
          userId: user.userId,
          chatId: chat.id,
        })
      }

      isTypingRef.current = false
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current)
    } catch (err) {
      console.error("Xatolik:", err)
    }
  }

  return (
    <form
      onSubmit={handleSendMessage}
      className="flex items-center gap-3 border-t border-gray-200 bg-blue-950 p-3 shadow-sm"
    >
      {/* 📎 File Upload */}
      <input
        type="file"
        multiple
        onChange={(e) => setFiles(Array.from(e.target.files || []))}
        className="hidden"
        id="file-upload"
      />
      <label
        htmlFor="file-upload"
        className="cursor-pointer p-2 rounded-lg hover:bg-gray-200 transition"
        title="Fayl biriktirish"
      >
        <PaperClipIcon className="h-6 w-6 text-gray-500" />
      </label>

      {/* ✍️ Message Input */}
      <div className="flex-1 relative">
        <input
          type="text"
          value={text}
          onChange={(e) => {
            setText(e.target.value)
            handleTyping()
          }}
          placeholder="Xabar yozing..."
          className="w-full border border-gray-300 rounded-full py-2 pl-4 pr-12 focus:ring-2 focus:ring-blue-400 focus:outline-none bg-white shadow-sm"
        />

        {/* Fayl sonini ko‘rsatish */}
        {files.length > 0 && (
          <span className="absolute right-4 top-2 text-sm text-blue-500 font-medium">
            {files.length} 📎
          </span>
        )}
      </div>

      {/* 🚀 Send Button */}
      <button
        type="submit"
        className={`flex items-center justify-center gap-1 bg-blue-500 text-white px-5 py-2.5 rounded-full shadow hover:bg-blue-600 transition-all active:scale-95 ${(!text.trim() && files.length === 0) ? 'opacity-50 cursor-not-allowed' : ''
          }`}
        disabled={!text.trim() && files.length === 0}
      >
        <PaperAirplaneIcon className="h-5 w-5 rotate-45" />
        <span className="hidden sm:inline">Yuborish</span>
      </button>
    </form>
  )
}

export default SendMessage
