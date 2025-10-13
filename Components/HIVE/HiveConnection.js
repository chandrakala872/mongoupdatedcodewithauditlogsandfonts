import React, { useState } from "react";
 
const HiveConnection = ({ onConnected }) => {
  const [url, setUrl] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [connected, setConnected] = useState(false);
  const [loading, setLoading] = useState(false);
 
  const connectToHive = async () => {
    setMessage("");
    setLoading(true);
 
    try {
      // Build form body (application/x-www-form-urlencoded)
      const body = new URLSearchParams();
      body.append("url", url);
      body.append("username", username);
      body.append("password", password);
 
      const response = await fetch(
        "http://localhost:8080/api/hive/connect",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            // do NOT set Authorization here for cookie flow
          },
          body: body.toString(),
          credentials: "include", // IMPORTANT: include cookies (HTTP-only cookie will be sent)
        }
      );
 
      // Try to parse JSON response; fallback to text
      let data;
      try {
        data = await response.json();
      } catch (jsonErr) {
        data = await response.text();
      }
 
      if (!response.ok) {
        // Non-200 responses
        const errMsg =
          typeof data === "object" ? data.message || JSON.stringify(data) : String(data);
        setMessage(errMsg || "Hive connection failed");
        setConnected(false);
        if (onConnected) onConnected(false);
      } else {
        // 200 OK — cookie should be set by backend (HTTP-only), so we don't store token in JS
        const successMsg =
          typeof data === "object" ? data.message || "Connected" : String(data);
        setMessage(successMsg);
        setConnected(true);
        if (onConnected) onConnected(true);
        // optional: you can fetch current user/profile here using credentials
      }
    } catch (error) {
      console.error("Connection request failed:", error);
      setMessage("Hive connection failed");
      setConnected(false);
      if (onConnected) onConnected(false);
    } finally {
      setLoading(false);
    }
  };
 
  return (
    <div>
      <div style={{ marginBottom: "10px" }}>
        <label htmlFor="hive-url"><strong>Hive URL:</strong></label>
        <input
          id="hive-url"
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          style={{ display: "block", width: "100%", marginTop: 6 }}
        />
      </div>
 
      <div style={{ marginBottom: "10px" }}>
        <label htmlFor="hive-username"><strong>Username:</strong></label>
        <input
          id="hive-username"
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          style={{ display: "block", width: "100%", marginTop: 6 }}
        />
      </div>
 
      <div style={{ marginBottom: "10px" }}>
        <label htmlFor="hive-password"><strong>Password:</strong></label>
        <input
          id="hive-password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{ display: "block", width: "100%", marginTop: 6 }}
        />
      </div>
 
      <button
        onClick={connectToHive}
        disabled={connected || loading || !url.trim() || !username.trim() || !password.trim()}
      >
        {connected ? "Connected" : loading ? "Connecting..." : "Connect"}
      </button>
 
      {message && (
        <p
          style={{
            color: connected ? "green" : "red",
            fontWeight: "bold",
            marginTop: "10px",
          }}
        >
          {message}
        </p>
      )}
    </div>
  );
};
 
export default HiveConnection;