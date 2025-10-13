

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import HiveConnection from "./HiveConnection";
import CouchbaseConnection from "./CouchbaseConnection";
 
const Migration1 = () => {
  const navigate = useNavigate();
  const [hiveConnected, setHiveConnected] = useState(false);
  const [couchbaseConnected, setCouchbaseConnected] = useState(false);
 
  const handleProceed = () => {
    if (hiveConnected && couchbaseConnected) {
      navigate("/hive-details");
    }
  };
 
  return (
    <div style={{ padding: "20px" }}>
      <div
        style={{
          display: "flex",
          gap: "20px",
          alignItems: "flex-start",
          marginBottom: "20px",
        }}
      >
        <div
          style={{
            flex: 1,
            border: "1px solid #ccc",
            borderRadius: 8,
            padding: 20,
            overflowY: "auto",
            maxHeight: "80vh",
          }}
        >
          <HiveConnection onConnected={setHiveConnected} />
        </div>
 
        <div
          style={{
            flex: 1,
            border: "1px solid #ccc",
            borderRadius: 8,
            padding: 20,
            overflowY: "auto",
            maxHeight: "80vh",
          }}
        >
          <CouchbaseConnection onConnected={setCouchbaseConnected} />
        </div>
      </div>
 
      <div style={{ textAlign: "center" }}>
        <button
          onClick={handleProceed}
          disabled={!(hiveConnected && couchbaseConnected)}
          style={{
            padding: "10px 20px",
            fontSize: "16px",
            borderRadius: "5px",
            cursor: hiveConnected && couchbaseConnected ? "pointer" : "not-allowed",
            opacity: hiveConnected && couchbaseConnected ? 1 : 0.5,
            backgroundColor: hiveConnected && couchbaseConnected ? "#4CAF50" : "#ccc",
            color: "white",
            border: "none",
          }}
        >
          Proceed to Hive Details
        </button>
      </div>
    </div>
  );
};
 
export default Migration1;
 