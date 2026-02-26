import { useState } from "react";

const MessageInput = ({ socket, appointmentId }) => {
  const [text, setText] = useState("");

  const sendMessage = () => {
    if (!text.trim()) return;
    if (!socket) return; // ✅ IMPORTANT

    socket.emit("send_message", {
      appointmentId,
      content: text,
      type: "text",
    });

    setText("");
  };

  return (
    <div className="flex border-t">
      <input
        disabled={!socket}
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Type a message..."
        className={`flex-1 p-2 outline-none ${
          !socket ? "bg-gray-100 cursor-not-allowed" : ""
        }`}
        onKeyDown={(e) => e.key === "Enter" && sendMessage()}
      />
      <button onClick={sendMessage} className="px-4 bg-blue-500 text-white">
        Send
      </button>
    </div>
  );
};

export default MessageInput;
