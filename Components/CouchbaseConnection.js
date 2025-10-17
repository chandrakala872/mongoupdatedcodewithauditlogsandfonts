
// it s working with jwt cocuhabse connection
 import React, { useState } from "react";
 import "./CouchbaseConnection1.css"
 
const CouchbaseConnection = ({ onConnected }) => {
  const [url, setUrl] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [bucketName, setBucketName] = useState("");
  const [message, setMessage] = useState("");
  const [connected, setConnected] = useState(false);
 
  const connectToCouchbase = async () => {
    if (!url || !username || !password || !bucketName) {
      setMessage("❌ Please fill all Couchbase fields");
      console.log("Connection aborted: missing fields");
      setConnected(false);
      onConnected(false); // ✅ always report
      return;
    }
 
    try {
      const params = new URLSearchParams({ url, username, password, bucketName });
      console.log("Attempting Couchbase connection with params:", {
        url,
        username,
        bucketName,
      });
 
      const response = await fetch(
        `http://localhost:8080/api/couchbase/connect?${params.toString()}`,
        { method: "POST" }
      );
 
      const text = await response.text();
      console.log("Backend response:", text);
 
      setMessage(text);
 
      const success = text.startsWith("✅");
      setConnected(success);
      onConnected(success); // ✅ mandatory notify parent
    } catch (error) {
      console.error("Error connecting to Couchbase:", error);
      setMessage("❌ Failed to connect to Couchbase");
      setConnected(false);
      onConnected(false); // ✅ mandatory notify parent
    }
  };
 
  return (
    <div>
      <h2>Target: Couchbase</h2>
      <input
        type="text"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder="Couchbase URL"
      />
      <input
        type="text"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        placeholder="Username"
      />
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Password"
      />
      <input
        type="text"
        value={bucketName}
        onChange={(e) => setBucketName(e.target.value)}
        placeholder="Bucket Name"
      />
      <button onClick={connectToCouchbase}>Connect</button>
      <p>{message}</p>
 
      {connected && <p>✅ Couchbase Connected Successfully</p>}
    </div>
  );
};
 
export default CouchbaseConnection;