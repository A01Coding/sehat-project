import { useEffect, useState } from "react";
import axios from "axios";
import MessageList from "./MessageList";
import MessageInput from "./MessageInput";

const ChatBox = ({ appointmentId, token, user, socket, readOnly }) => {
  const [messages, setMessages] = useState([]);

  // 🔹 Load previous messages
  useEffect(() => {
    if (!appointmentId || !token) return;

    axios
      .get(`http://localhost:5000/api/chat/${appointmentId}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => setMessages(res.data))
      .catch((err) => console.error(err));
  }, [appointmentId, token]);

  // 🔹 Socket listeners
  useEffect(() => {
    if (!socket) return;

    const handleReceiveMessage = (msg) => {
      setMessages((prev) => [...prev, msg]);
    };

    socket.off("new_message"); // 🔥 important
    socket.on("new_message", handleReceiveMessage);

    return () => {
      socket.off("new_message", handleReceiveMessage);
    };
  }, [socket]);

  return (
    <div className="flex flex-col h-full border rounded">
      <MessageList messages={messages} user={user} />

      {!readOnly ? (
        <MessageInput
          socket={socket}
          appointmentId={appointmentId}
          className="flex border-t"
        />
      ) : (
        <div className="border-t p-2 text-sm text-gray-500 text-center">
          🔒 Chat is read-only. Appointment completed.
        </div>
      )}
    </div>
  );
};

export default ChatBox;
