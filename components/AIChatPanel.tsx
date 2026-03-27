"use client";

import { useState } from "react";

type AIChatPanelProps = {
  isOpen: boolean;
  onToggle: () => void;
};

type ChatMessage = {
  role: "assistant" | "user";
  content: string;
};

export default function AIChatPanel({
  isOpen,
  onToggle,
}: AIChatPanelProps) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content: "Hello — I’m here to help while you work.",
    },
  ]);

  const sendMessage = async () => {
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    const userMessage: ChatMessage = {
      role: "user",
      content: trimmed,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: trimmed }),
      });

      const data = await res.json();

      const assistantMessage: ChatMessage = {
        role: "assistant",
        content: data.reply || data.error || "No reply",
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error("Send failed:", error);

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Failed to send message.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      sendMessage();
    }
  };

  return (
    <div
      className={`relative border-l border-neutral-200 bg-white transition-all duration-300 ${
        isOpen ? "w-[380px]" : "w-14"
      }`}
    >
      {isOpen ? (
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-4">
            <div>
              <h2 className="text-lg font-semibold">AI Chat</h2>
              <p className="text-sm text-neutral-500">
                Ask while using other pages.
              </p>
            </div>

            <button
              onClick={onToggle}
              className="rounded-lg border border-neutral-300 px-3 py-1.5 text-sm font-medium hover:bg-neutral-100"
            >
              Close
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-4">
            <div className="flex flex-col gap-3">
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={
                    message.role === "user"
                      ? "ml-auto max-w-[85%] rounded-2xl bg-black p-3 text-sm text-white"
                      : "max-w-[85%] rounded-2xl bg-neutral-100 p-3 text-sm text-neutral-800"
                  }
                >
                  <p className="whitespace-pre-wrap">{message.content}</p>
                </div>
              ))}

              {loading && (
                <div className="max-w-[85%] rounded-2xl bg-neutral-100 p-3 text-sm text-neutral-500">
                  Thinking...
                </div>
              )}
            </div>
          </div>

          <div className="border-t border-neutral-200 p-4">
            <div className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask something..."
                className="flex-1 rounded-xl border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-neutral-500"
              />
              <button
                type="button"
                onClick={sendMessage}
                disabled={loading}
                className="rounded-xl bg-black px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50"
              >
                {loading ? "..." : "Send"}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex h-full items-start justify-center pt-6">
          <button
            onClick={onToggle}
            className="rounded-xl border border-neutral-300 bg-white px-2 py-3 text-xs font-semibold shadow-sm hover:bg-neutral-50 [writing-mode:vertical-rl]"
          >
            AI Chat
          </button>
        </div>
      )}
    </div>
  );
}