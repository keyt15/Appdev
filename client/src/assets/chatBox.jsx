import React, { useState, useRef } from "react";
import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";

const ChatRoom = () => {
  const [username, setUsername] = useState("");
  const [connected, setConnected] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const clientRef = useRef(null);

  const connect = () => {
    if (!username.trim()) return alert("Please enter your username");

    const client = new Client({
      webSocketFactory: () => new SockJS("http://localhost:8080/ws"),
      onConnect: () => {
        setConnected(true);

        client.subscribe("/topic/chat", (msg) => {
          const message = JSON.parse(msg.body);
          setMessages((prev) => [...prev, message]);
        });

        client.publish({
          destination: "/app/join",
          body: JSON.stringify({ sender: username }),
        });
      },
      onStompError: (frame) => {
        console.error("Broker error:", frame);
      },
    });

    client.activate();
    clientRef.current = client;
  };

  const sendMessage = () => {
    if (!input.trim()) return;

    clientRef.current.publish({
      destination: "/app/chat",
      body: JSON.stringify({
        sender: username,
        type: "TEXT",
        content: input.trim(),
      }),
    });

    setInput("");
  };

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result;
      const fileType = file.type.startsWith("image") ? "IMAGE" : "VIDEO";

      clientRef.current.publish({
        destination: "/app/chat",
        body: JSON.stringify({
          sender: username,
          type: fileType,
          content: base64,
        }),
      });
    };
    reader.readAsDataURL(file);
  };

  if (!connected) {
    return (
      <div style={{ textAlign: "center", marginTop: "100px" }}>
        <h2>Join Chat Room</h2>
        <input
          placeholder="Enter username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <button onClick={connect}>Join</button>
      </div>
    );
  }

  return (
    <div style={{ padding: 20 }}>
      <h3>Logged in as: <b>{username}</b></h3>

      <div
        style={{
          border: "1px solid gray",
          height: 400,
          overflowY: "auto",
          padding: 10,
          marginBottom: 10,
        }}
      >
        {messages.map((msg, i) => (
          <div key={i} style={{ marginBottom: 8 }}>
            {msg.type === "JOIN" ? (
              <em style={{ color: "gray" }}>{msg.content}</em>
            ) : (
              <div>
                <strong>{msg.sender}: </strong>
                {msg.type === "TEXT" && <span>{msg.content}</span>}
                {msg.type === "IMAGE" && (
                  <img
                    src={msg.content}
                    alt="sent"
                    style={{ maxWidth: "200px", borderRadius: 8 }}
                  />
                )}
                {msg.type === "VIDEO" && (
                  <video
                    width="250"
                    controls
                    src={msg.content}
                    style={{ borderRadius: 8 }}
                  />
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      <input
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Type message"
        onKeyDown={(e) => e.key === "Enter" && sendMessage()}
        style={{ width: "70%", marginRight: 8 }}
      />
      <button onClick={sendMessage}>Send</button>

      <br />
      <br />

      <input type="file" accept="image/*,video/*" onChange={handleFile} />
    </div>
  );
};

export default ChatRoom;