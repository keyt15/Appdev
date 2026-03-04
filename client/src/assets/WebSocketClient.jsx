import { useState, useRef, useEffect } from "react";
import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

  :root {
    --bg:        #0b0d12;
    --surface:   #161a24;
    --surface2:  #1c2030;
    --border:    rgba(255,255,255,0.07);
    --border2:   rgba(255,255,255,0.04);
    --text:      #e8eaf2;
    --text2:     #7c82a0;
    --text3:     #3a3f56;
    --accent1:   #4f8dff;
    --accent2:   #9b5cff;
    --accent3:   #00d4b8;
    --r:         18px;
  }

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  html, body {
    height: 100%;
    background: var(--bg);
    font-family: 'Plus Jakarta Sans', sans-serif;
    overflow: hidden;
    color: var(--text);
  }

  .root {
    width: 100vw;
    height: 100vh;
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    position: fixed;
    top: 0; left: 0;
    background: var(--bg);
  }

  .root::before {
    content: '';
    position: fixed; top: -300px; left: -200px;
    width: 800px; height: 800px;
    background: radial-gradient(circle, rgba(79,141,255,0.05) 0%, transparent 65%);
    pointer-events: none; z-index: 0;
  }
  .root::after {
    content: '';
    position: fixed; bottom: -200px; right: -200px;
    width: 700px; height: 700px;
    background: radial-gradient(circle, rgba(155,92,255,0.045) 0%, transparent 65%);
    pointer-events: none; z-index: 0;
  }

  /* ══ LOGIN ══ */
  .login-page {
    flex: 1;
    display: flex; align-items: center; justify-content: center;
    position: relative; z-index: 1;
    animation: fadeUp .5s ease both;
  }
  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(24px); }
    to   { opacity: 1; transform: none; }
  }

  .login-split {
    display: flex;
    width: 820px; height: 500px;
    border-radius: 28px;
    overflow: hidden;
    border: 1px solid var(--border);
    box-shadow: 0 40px 120px rgba(0,0,0,0.7);
  }

  .login-hero {
    flex: 1;
    background: linear-gradient(145deg, #0d1535, #0a0d20, #130d25);
    display: flex; align-items: center; justify-content: center;
    padding: 48px; position: relative; overflow: hidden;
  }
  .login-hero::before {
    content: ''; position: absolute; inset: 0;
    background:
      radial-gradient(circle at 30% 30%, rgba(79,141,255,0.13) 0%, transparent 55%),
      radial-gradient(circle at 80% 80%, rgba(155,92,255,0.11) 0%, transparent 50%);
  }
  .login-hero::after {
    content: ''; position: absolute; inset: 0;
    background-image:
      linear-gradient(rgba(79,141,255,0.035) 1px, transparent 1px),
      linear-gradient(90deg, rgba(79,141,255,0.035) 1px, transparent 1px);
    background-size: 42px 42px;
  }
  .hero-content {
    position: relative; z-index: 1;
    display: flex; flex-direction: column;
    align-items: center; gap: 16px; text-align: center;
  }
  .hero-logo-mark {
    width: 82px; height: 82px; border-radius: 24px;
    background: linear-gradient(145deg, #1a2040, #0d1230);
    border: 1px solid rgba(79,141,255,0.28);
    display: flex; align-items: center; justify-content: center;
    box-shadow: 0 0 0 10px rgba(79,141,255,0.05), 0 0 0 20px rgba(79,141,255,0.025), 0 24px 60px rgba(0,0,0,0.5);
    position: relative;
  }
  .hero-logo-mark::before {
    content: ''; position: absolute; inset: -12px; border-radius: 34px;
    background: linear-gradient(135deg, rgba(79,141,255,0.18), rgba(155,92,255,0.18));
    filter: blur(16px);
    animation: glow 3s ease-in-out infinite;
  }
  @keyframes glow {
    0%,100% { opacity:.45; transform:scale(1); }
    50%      { opacity:.9; transform:scale(1.04); }
  }
  .hero-title { font-size: 36px; font-weight: 800; letter-spacing: -1px; line-height: 1; }
  .hero-title .c { color: var(--text); }
  .hero-title .b {
    background: linear-gradient(135deg, var(--accent1), var(--accent2));
    -webkit-background-clip: text; -webkit-text-fill-color: transparent;
  }
  .hero-tagline {
    font-size: 13.5px; color: var(--text2); font-weight: 500;
    max-width: 210px; line-height: 1.65;
  }
  .hero-pills { display: flex; flex-direction: column; gap: 8px; width: 100%; margin-top: 6px; }
  .pill {
    display: flex; align-items: center; gap: 10px;
    background: rgba(255,255,255,0.035);
    border: 1px solid rgba(255,255,255,0.055);
    border-radius: 12px; padding: 10px 14px;
    font-size: 12.5px; font-weight: 600; color: var(--text2);
  }
  .pill-dot { width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0; }

  .login-form-panel {
    width: 340px;
    background: var(--surface);
    display: flex; flex-direction: column; justify-content: center;
    padding: 48px 38px;
    border-left: 1px solid var(--border);
  }
  .lf-title { font-size: 22px; font-weight: 800; color: var(--text); letter-spacing: -0.4px; margin-bottom: 6px; }
  .lf-sub { font-size: 13px; color: var(--text2); font-weight: 500; margin-bottom: 28px; line-height: 1.55; }
  .field-label { font-size: 11px; font-weight: 700; color: var(--text2); letter-spacing: 0.07em; text-transform: uppercase; margin-bottom: 8px; display: block; }
  .field-wrap { position: relative; margin-bottom: 18px; }
  .field-icon { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); color: var(--text3); display: flex; }
  .ig-field {
    width: 100%; background: var(--surface2);
    border: 1.5px solid var(--border); border-radius: 12px;
    padding: 13px 16px 13px 44px;
    font-family: 'Plus Jakarta Sans', sans-serif;
    font-size: 14px; font-weight: 500; color: var(--text);
    outline: none; transition: border-color .2s, background .2s;
  }
  .ig-field::placeholder { color: var(--text3); }
  .ig-field:focus { border-color: rgba(79,141,255,0.6); background: rgba(79,141,255,0.03); }
  .login-btn {
    width: 100%; padding: 14px;
    background: linear-gradient(135deg, var(--accent1), var(--accent2));
    border: none; border-radius: 12px;
    font-family: 'Plus Jakarta Sans', sans-serif;
    font-size: 14.5px; font-weight: 700; color: #fff; cursor: pointer;
    transition: opacity .2s, transform .15s;
    box-shadow: 0 8px 28px rgba(79,141,255,0.36);
  }
  .login-btn:hover { opacity: .88; }
  .login-btn:active { transform: scale(.98); }

  /* ══ CHAT SCREEN ══ */
  .chat-screen {
    flex: 1;
    display: flex; flex-direction: column;
    overflow: hidden;
    position: relative; z-index: 1;
    min-height: 0;
    animation: fadeUp .4s ease both;
  }

  /* ── TOP BAR ── */
  .topbar {
    height: 62px;
    min-height: 62px;
    display: flex; align-items: center;
    padding: 0 28px;
    border-bottom: 1px solid var(--border);
    flex-shrink: 0;
    background: rgba(11,13,18,0.98);
    backdrop-filter: blur(18px);
    gap: 0;
    z-index: 10;
  }

  .topbar-brand {
    display: flex; align-items: center; gap: 10px;
  }
  .topbar-brand-icon {
    width: 36px; height: 36px; border-radius: 11px;
    background: linear-gradient(145deg, #1a2040, #0d1230);
    border: 1px solid rgba(79,141,255,0.22);
    display: flex; align-items: center; justify-content: center;
    box-shadow: 0 4px 16px rgba(79,141,255,0.18);
  }
  .topbar-brand-name {
    font-size: 17px; font-weight: 800; letter-spacing: -0.3px;
  }
  .topbar-brand-name .c { color: var(--text); }
  .topbar-brand-name .b {
    background: linear-gradient(135deg, var(--accent1), var(--accent2));
    -webkit-background-clip: text; -webkit-text-fill-color: transparent;
  }

  .topbar-gap { flex: 1; }

  .topbar-right {
    display: flex; align-items: center; gap: 10px;
  }
  .topbar-username {
    font-size: 13.5px; font-weight: 700; color: var(--text2);
  }
  .topbar-ava-wrap {
    width: 34px; height: 34px; border-radius: 50%;
    background: linear-gradient(135deg, var(--accent1), var(--accent2));
    padding: 2px; flex-shrink: 0;
  }
  .topbar-ava {
    width: 100%; height: 100%; border-radius: 50%;
    border: 2px solid var(--bg);
    background: linear-gradient(135deg, #1a2040, #0d1230);
    display: flex; align-items: center; justify-content: center;
    font-size: 12px; font-weight: 800; color: #fff;
    box-sizing: border-box;
  }
  .topbar-online {
    display: flex; align-items: center; gap: 5px;
    font-size: 11.5px; font-weight: 600; color: var(--accent3);
  }
  .topbar-online::before {
    content: ''; width: 7px; height: 7px; border-radius: 50%;
    background: var(--accent3); display: inline-block;
  }
  .topbar-divider { width: 1px; height: 22px; background: var(--border); margin: 0 4px; }

  /* ── MESSAGES ── */
  .msgs {
    flex: 1; overflow-y: auto;
    padding: 28px 40px 16px;
    display: flex; flex-direction: column; gap: 2px;
    scroll-behavior: smooth;
    min-height: 0;
  }
  .msgs::-webkit-scrollbar { width: 5px; }
  .msgs::-webkit-scrollbar-track { background: transparent; }
  .msgs::-webkit-scrollbar-thumb { background: var(--surface2); border-radius: 3px; }

  .date-divider {
    display: flex; align-items: center; gap: 14px;
    padding: 10px 0 12px;
  }
  .date-divider::before, .date-divider::after { content: ''; flex: 1; height: 1px; background: var(--border2); }
  .date-divider span { font-size: 11px; font-weight: 700; color: var(--text3); letter-spacing: 0.06em; text-transform: uppercase; }

  .sys-msg {
    text-align: center; font-size: 12.5px; color: var(--text3);
    font-weight: 600; padding: 6px 0;
  }

  .msg-grp {
    display: flex; flex-direction: column;
    gap: 3px; margin-bottom: 10px;
    animation: pop .24s cubic-bezier(.34,1.5,.64,1) both;
  }
  @keyframes pop {
    from { opacity:0; transform:scale(.92) translateY(10px); }
    to   { opacity:1; transform:none; }
  }
  .msg-grp.me    { align-items: flex-end; }
  .msg-grp.other { flex-direction: row; align-items: flex-end; gap: 10px; }

  .msg-ava {
    width: 34px; height: 34px; border-radius: 50%; flex-shrink: 0;
    display: flex; align-items: center; justify-content: center;
    font-size: 13px; font-weight: 800; color: #fff;
    margin-bottom: 2px;
  }

  .bubbles { display: flex; flex-direction: column; gap: 3px; max-width: 62%; }
  .msg-grp.me .bubbles { align-items: flex-end; }

  .msg-sender {
    font-size: 12px; font-weight: 700; color: var(--accent1);
    padding-left: 4px; margin-bottom: 3px;
  }

  .bubble {
    padding: 11px 18px; border-radius: var(--r);
    font-size: 14.5px; font-weight: 500; line-height: 1.55;
    word-break: break-word; display: inline-block; max-width: 100%;
  }
  .bubble.me {
    background: linear-gradient(135deg, var(--accent1), var(--accent2));
    color: #fff; border-bottom-right-radius: 5px;
  }
  .bubble.me:not(:first-child) { border-top-right-radius: 5px; }
  .bubble.me:last-child         { border-bottom-right-radius: var(--r); }
  .bubble.other {
    background: var(--surface2); color: var(--text);
    border: 1px solid var(--border); border-bottom-left-radius: 5px;
  }
  .bubble.other:not(:first-child) { border-top-left-radius: 5px; }
  .bubble.other:last-child         { border-bottom-left-radius: var(--r); }

  /* media inside bubbles */
  .bubble img {
    max-width: 380px; border-radius: 13px; display: block; margin-top: 4px;
  }
  .bubble video {
    max-width: 380px; border-radius: 13px; display: block; margin-top: 4px;
    background: #000;
  }
  .bubble audio {
    width: 320px; margin-top: 6px; display: block;
    filter: invert(1) hue-rotate(180deg);
    border-radius: 30px;
  }
  .bubble.me audio {
    filter: brightness(0) invert(1) opacity(0.85);
  }

  .delivered {
    font-size: 11px; color: var(--text3); font-weight: 500;
    text-align: right; margin-top: 3px; padding-right: 3px;
  }

  .empty-state {
    flex: 1; display: flex; flex-direction: column;
    align-items: center; justify-content: center;
    gap: 14px; color: var(--text3);
    padding-bottom: 60px;
  }
  .empty-state p { font-size: 15px; font-weight: 600; }
  .empty-state span { font-size: 13px; font-weight: 500; color: var(--text3); }

  /* ── INPUT BAR ── */
  .input-bar {
    padding: 14px 40px 20px;
    flex-shrink: 0;
    border-top: 1px solid var(--border2);
    background: rgba(11,13,18,0.7);
  }
  .input-outer {
    display: flex; align-items: center; gap: 10px;
    background: var(--surface);
    border: 1.5px solid var(--border);
    border-radius: 16px;
    padding: 6px 6px 6px 20px;
    transition: border-color .2s;
  }
  .input-outer:focus-within { border-color: rgba(79,141,255,0.5); }
  .text-input {
    flex: 1; background: transparent; border: none; outline: none;
    font-family: 'Plus Jakarta Sans', sans-serif;
    font-size: 14.5px; font-weight: 500; color: var(--text);
    padding: 8px 0; min-width: 0;
  }
  .text-input::placeholder { color: var(--text3); }
  .attach-btn {
    background: none; border: none; cursor: pointer; color: var(--text3);
    display: flex; align-items: center; padding: 8px; border-radius: 9px;
    transition: all .18s;
  }
  .attach-btn:hover { color: var(--accent1); background: rgba(79,141,255,0.1); }
  .send-btn {
    width: 42px; height: 42px; border-radius: 13px;
    background: linear-gradient(135deg, var(--accent1), var(--accent2));
    border: none; cursor: pointer; color: #fff;
    display: flex; align-items: center; justify-content: center;
    transition: opacity .18s, transform .14s;
    box-shadow: 0 4px 18px rgba(79,141,255,0.4); flex-shrink: 0;
  }
  .send-btn:hover  { opacity: .85; transform: scale(1.06); }
  .send-btn:active { transform: scale(.94); }

  .hidden { display: none; }
  .upload-toast {
    position: fixed; bottom: 100px; left: 50%; transform: translateX(-50%);
    background: var(--surface); border: 1px solid var(--border);
    border-radius: 12px; padding: 10px 22px;
    font-size: 13px; font-weight: 600; color: var(--text2);
    backdrop-filter: blur(12px); z-index: 300;
    animation: fadeUp .3s ease both; white-space: nowrap;
  }
`;

/* Icons */
const IcoSend = () => <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>;
const IcoImg  = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>;
const IcoUser = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>;

const ChatBoxIcon = ({ size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M4 6C4 3.79 5.79 2 8 2H24C26.21 2 28 3.79 28 6V18C28 20.21 26.21 22 24 22H17L11 29V22H8C5.79 22 4 20.21 4 18V6Z" fill="url(#cbG)"/>
    <circle cx="11" cy="12" r="2.2" fill="white" fillOpacity="0.95"/>
    <circle cx="16" cy="12" r="2.2" fill="white" fillOpacity="0.7"/>
    <circle cx="21" cy="12" r="2.2" fill="white" fillOpacity="0.45"/>
    <defs>
      <linearGradient id="cbG" x1="4" y1="2" x2="28" y2="29" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#4f8dff"/>
        <stop offset="100%" stopColor="#9b5cff"/>
      </linearGradient>
    </defs>
  </svg>
);

/* Determine file category from MIME type */
function getFileCategory(mimeType = "") {
  if (mimeType.startsWith("image/"))  return "IMAGE";
  if (mimeType.startsWith("video/"))  return "VIDEO";
  if (mimeType.startsWith("audio/"))  return "AUDIO";
  return "VIDEO"; // fallback
}

export default function Chat() {
  const [messages,  setMessages]  = useState([]);
  const [input,     setInput]     = useState("");
  const [connected, setConnected] = useState(false);
  const [username,  setUsername]  = useState("");
  const [uploading, setUploading] = useState(false);

  const clientRef      = useRef(null);
  const messagesEndRef = useRef(null);
  const fileInputRef   = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const connect = () => {
    if (!username.trim()) return alert("Please enter your username");
    const client = new Client({
      webSocketFactory: () => new SockJS("http://localhost:8080/ws"),
      splitLargeFrames: true,
      maxWebSocketFrameSize: 20 * 1024 * 1024,
      onConnect: () => {
        setConnected(true);
        client.subscribe("/topic/chat", (msg) => {
          setMessages(prev => [...prev, JSON.parse(msg.body)]);
        });
        client.publish({ destination: "/app/join", body: JSON.stringify({ sender: username }) });
      },
      onDisconnect: () => setConnected(false),
      onStompError: frame => console.error("Broker error:", frame.headers["message"]),
    });
    client.activate();
    clientRef.current = client;
  };

  const sendMessage = () => {
    if (!input.trim() || !clientRef.current?.connected) return;
    clientRef.current.publish({
      destination: "/app/chat",
      body: JSON.stringify({ sender: username, type: "TEXT", content: input.trim() }),
    });
    setInput("");
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!clientRef.current?.connected) return alert("Not connected!");
    if (file.size > 10 * 1024 * 1024) return alert("Max 10 MB");

    setUploading(true);
    const reader = new FileReader();
    reader.onloadend = () => {
      // Derive type from actual MIME — supports image, video, AND audio
      const fileType = getFileCategory(file.type);
      clientRef.current.publish({
        destination: "/app/chat",
        body: JSON.stringify({
          sender:   username,
          type:     fileType,        // "IMAGE" | "VIDEO" | "AUDIO"
          mimeType: file.type,       // e.g. "video/webm", "audio/mpeg", "audio/ogg"
          content:  reader.result,   // base64 data URL — already includes mime prefix
        }),
      });
      e.target.value = "";
      setUploading(false);
    };
    reader.readAsDataURL(file);
  };

  const initials = username ? username.slice(0, 2).toUpperCase() : "??";

  const renderMedia = (msg) => {
    const src      = msg.content;
    const mimeType = msg.mimeType || "";

    if (msg.type === "IMAGE") {
      return <img src={src} alt="img" />;
    }

    if (msg.type === "VIDEO") {
      return (
        <video
          controls
          playsInline
          preload="metadata"
          // Do NOT set muted — browser needs unmuted for audio to play on click
        >
          <source src={src} type={mimeType || "video/mp4"} />
          Your browser does not support this video.
        </video>
      );
    }

    if (msg.type === "AUDIO") {
      return (
        <audio
          controls
          preload="metadata"
        >
          <source src={src} type={mimeType || "audio/mpeg"} />
          Your browser does not support audio playback.
        </audio>
      );
    }

    return null;
  };

  return (
    <>
      <style>{styles}</style>
      <div className="root">

        {/* ══ LOGIN ══ */}
        {!connected ? (
          <div className="login-page">
            <div className="login-split">
              <div className="login-hero">
                <div className="hero-content">
                  <div className="hero-logo-mark"><ChatBoxIcon size={46} /></div>
                  <div className="hero-title">
                    <span className="c">Chat</span><span className="b">Box</span>
                  </div>
                  <div className="hero-tagline">Real-time messaging for everyone</div>
                  <div className="hero-pills">
                  </div>
                </div>
              </div>
              <div className="login-form-panel">
                <div className="lf-title">Welcome 👋</div>
                <div className="lf-sub">Enter your username to start chatting</div>
                <div className="field-wrap">
                  <div className="field-icon"><IcoUser /></div>
                  <input
                    className="ig-field"
                    placeholder="e.g. keyt"
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && connect()}
                    autoFocus
                  />
                </div>
                <button className="login-btn" onClick={connect}>Start Chatting →</button>
              </div>
            </div>
          </div>

        ) : (
          <div className="chat-screen">

            {/* TOP BAR */}
            <div className="topbar">
              <div className="topbar-brand">
                <div className="topbar-brand-icon">
                  <ChatBoxIcon size={20} />
                </div>
                <div className="topbar-brand-name">
                  <span className="c">Chat</span><span className="b">Box</span>
                </div>
              </div>

              <div className="topbar-gap" />

              <div className="topbar-right">
                <div className="topbar-online">Online</div>
                <div className="topbar-divider" />
                <span className="topbar-username">{username}</span>
                <div className="topbar-ava-wrap">
                  <div className="topbar-ava">{initials}</div>
                </div>
              </div>
            </div>

            {/* MESSAGES */}
            <div className="msgs">
              <div className="date-divider"><span>Today</span></div>

              {messages.length === 0 && (
                <div className="empty-state">
                  <ChatBoxIcon size={54} />
                  <p>No messages yet</p>
                  <span>Be the first to say something 👋</span>
                </div>
              )}

              {messages.map((msg, i) => {
                if (msg.type === "JOIN") return (
                  <div key={i} className="sys-msg">👤 {msg.content}</div>
                );
                const isMe    = msg.sender === username;
                const nonJoin = messages.filter(m => m.type !== "JOIN");
                const isLast  = nonJoin[nonJoin.length - 1] === msg;
                const avatarBg = `linear-gradient(135deg,hsl(${msg.sender.charCodeAt(0)*5%360},65%,52%),hsl(${msg.sender.charCodeAt(0)*5%360+60},65%,38%))`;

                return (
                  <div key={i} className={`msg-grp ${isMe ? "me" : "other"}`}>
                    {!isMe && (
                      <div className="msg-ava" style={{background: avatarBg}}>
                        {msg.sender.slice(0,1).toUpperCase()}
                      </div>
                    )}
                    <div className="bubbles">
                      {!isMe && <div className="msg-sender">{msg.sender}</div>}
                      <div className={`bubble ${isMe ? "me" : "other"}`}>
                        {msg.type === "TEXT" ? msg.content : renderMedia(msg)}
                      </div>
                      {isMe && isLast && <div className="delivered">Delivered ✓</div>}
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {uploading && <div className="upload-toast">⏳ Sending file…</div>}

            {/* INPUT */}
            <div className="input-bar">
              <div className="input-outer">
                <input
                  className="text-input"
                  placeholder="Type a message…"
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && sendMessage()}
                />
                <div style={{display:"flex",alignItems:"center",gap:"4px"}}>
                  <button className="attach-btn" onClick={() => fileInputRef.current.click()} title="Attach image, video or audio">
                    <IcoImg />
                  </button>
                  <button className="send-btn" onClick={sendMessage}><IcoSend /></button>
                </div>
              </div>
            </div>

          </div>
        )}
      </div>

      {/* Accept image, video AND audio files */}
      <input
        type="file"
        accept="image/*,video/*,audio/*"
        ref={fileInputRef}
        className="hidden"
        onChange={handleFileChange}
      />
    </>
  );
}