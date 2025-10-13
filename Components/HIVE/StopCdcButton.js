// src/Components/StopCDCButton.jsx
import React, { useState } from "react";
import api from "../api/axiosConfig"; // axios instance with withCredentials: true
console.log("StopCDCButton loaded (no confirm version)");
const StopCDCButton = ({
  apiPath = "/migrate/cdc/stop", // relative to axios baseURL (which should be /api)
  params = {},                   // migration params: { database, table, bucket, scope, collection }
  onStopSuccess,
  onStopError,
  initialStopped = false,
  showStatusMessages = true
}) => {
  const [stopping, setStopping] = useState(false);
  const [stopped, setStopped] = useState(initialStopped);
  const [error, setError] = useState(null);
 
  const handleStopCDC = async () => {
    if (!params || Object.keys(params).length === 0) {
      setError("❌ Migration parameters are missing. Cannot stop CDC.");
      return;
    }
    console.log("StopCDCButton.handleStopCDC called", { params });
    setStopping(true);
    setError(null);
 
    try {
      // POST to /api/migrate/cdc/stop with query params (cookies automatically included by api)
      const res = await api.post(apiPath, {}, {
        params,
        timeout: 15000,
        headers: {
          "Content-Type": "application/json",
        },
      });
 
      setStopped(true);
      setStopping(false);
 
      if (onStopSuccess) onStopSuccess(res.data);
    } catch (e) {
      const msg = e?.response?.data?.message || e?.response?.data || e?.message || "Failed to stop CDC";
      setError(String(msg));
      setStopping(false);
 
      if (onStopError) onStopError(msg, e);
    }
  };
 
  const handleReset = () => {
    setStopped(false);
    setError(null);
  };
 
  return (
    <div className="stop-cdc-button-container">
      <button
        className={`stop-cdc-button ${stopped ? "stopped" : ""} ${stopping ? "stopping" : ""}`}
        onClick={stopped ? handleReset : handleStopCDC}
        disabled={stopping}
      >
        {stopping ? "⏳ Stopping CDC..." : stopped ? "✅ CDC Stopped" : "⏹️ Stop CDC Operations"}
      </button>
 
      {showStatusMessages && (
        <div className="cdc-status-message">
          {error && <p className="cdc-error" style={{ color: "red" }}>{error}</p>}
          {!error && stopped && <p className="cdc-success" style={{ color: "green" }}>✅ CDC stopped successfully</p>}
        </div>
      )}
    </div>
  );
};
 
export default StopCDCButton;