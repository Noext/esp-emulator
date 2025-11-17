"use client";

import { useEffect, useRef } from "react";
import type { SerialMessage } from "@emulator/shared";

interface SerialConsoleProps {
  messages: SerialMessage[];
  onClear: () => void;
}

export function SerialConsole({ messages, onClear }: SerialConsoleProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Auto-scroll to bottom
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const getLevelColor = (level?: string): string => {
    switch (level) {
      case "error":
        return "text-red-400";
      case "warn":
        return "text-yellow-400";
      case "debug":
        return "text-gray-400";
      default:
        return "text-green-400";
    }
  };

  return (
    <div className="h-full flex flex-col bg-gray-900">
      <div className="flex justify-between items-center px-4 py-2 border-b border-gray-700">
        <span className="text-sm text-gray-400">{messages.length} messages</span>
        <button
          onClick={onClear}
          className="text-sm text-gray-400 hover:text-white px-2 py-1 rounded hover:bg-gray-700"
        >
          Clear
        </button>
      </div>
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 font-mono text-sm space-y-1"
      >
        {messages.length === 0 ? (
          <div className="text-gray-500 italic">No messages yet...</div>
        ) : (
          messages.map((msg) => (
            <div key={msg.id} className={`${getLevelColor(msg.level)}`}>
              <span className="text-gray-500">
                [{new Date(msg.timestamp).toLocaleTimeString()}]
              </span>{" "}
              <span>{msg.message}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
