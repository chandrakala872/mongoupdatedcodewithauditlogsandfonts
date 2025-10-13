

import React, { useState } from "react";
import axios from "axios";
import { useAuth0 } from "@auth0/auth0-react";

const API_BASE = "http://localhost:8080/api/transfer";

const cdccomponent = ({ selectedMongo, selectedCouchbase }) => {
  const { getAccessTokenSilently } = useAuth0();
  const [isRunning, setIsRunning] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  const startCDC = async () => {
    try {
      const token = await getAccessTokenSilently();
      const payload = {
        mongoDatabase: selectedMongo.database,
        mongoCollection: selectedMongo.collection,
        bucketName: selectedCouchbase.bucket,
        scopeName: selectedCouchbase.scope,
        collectionName: selectedCouchbase.collection,
      };

      console.log("Starting CDC:", payload);

      const res = await axios.post(`${API_BASE}/start-cdc`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setIsRunning(true);
      setStatusMsg(res.data || "CDC started successfully ✅");
    } catch (err) {
      console.error("Error starting CDC:", err);
      setStatusMsg("❌ Failed to start CDC");
    }
  };

  const stopCDC = async () => {
    try {
      const token = await getAccessTokenSilently();
      const payload = {
        mongoDatabase: selectedMongo.database,
        mongoCollection: selectedMongo.collection,
        bucketName: selectedCouchbase.bucket,
        scopeName: selectedCouchbase.scope,
        collectionName: selectedCouchbase.collection,
      };

      console.log("Stopping CDC:", payload);

      const res = await axios.post(`${API_BASE}/stop-cdc`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setIsRunning(false);
      setStatusMsg(res.data || "CDC stopped successfully 🛑");
    } catch (err) {
      console.error("Error stopping CDC:", err);
      setStatusMsg("❌ Failed to stop CDC");
    }
  };

  return (
    <div style={{ marginTop: "1rem", padding: "12px", border: "1px solid #ddd", borderRadius: "8px" }}>
      <h3>CDC Controls</h3>
      {!isRunning ? (
        <button
          onClick={startCDC}
          style={{
            padding: "10px 18px",
            marginRight: "10px",
            background: "green",
            color: "white",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer",
          }}
        >
          ▶ Start CDC
        </button>
      ) : (
        <button
          onClick={stopCDC}
          style={{
            padding: "10px 18px",
            background: "red",
            color: "white",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer",
          }}
        >
          ⏹ Stop CDC
        </button>
      )}
      <p style={{ marginTop: "10px", color: "#555" }}>{statusMsg}</p>
    </div>
  );
};

export default cdccomponent;
