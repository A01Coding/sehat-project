import { useEffect, useRef } from "react";

const MessageList = ({ messages, user }) => {
  const bottomRef = useRef(null);

  // 👇 Auto-scroll to bottom when messages change
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="flex-1 overflow-y-auto p-3 space-y-2">
      {messages.map((msg) => {
        const senderId =
          typeof msg.sender === "object" ? msg.sender._id : msg.sender;

        const isMine = senderId === user._id;

        return (
          <div
            key={msg._id}
            className={`max-w-xs p-2 rounded text-sm ${
              isMine
                ? "ml-auto bg-blue-500 text-white"
                : "mr-auto bg-gray-200 text-black"
            }`}
          >
            <p>{msg.content}</p>
            <span className="text-xs opacity-70 block text-right">
              {new Date(msg.createdAt).toLocaleTimeString()}
            </span>
          </div>
        );
      })}

      {/* 👇 Invisible anchor */}
      <div ref={bottomRef} />
    </div>
  );
};

export default MessageList;
