import React, { useState } from "react";
import axios from "axios";
import "./GemfireCdc.css";
 
const GemfireCdc = ({ migrationData }) => {
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isStopping, setIsStopping] = useState(false);
  const [cdcStopped, setCdcStopped] = useState(false); // ✅ new state
 
  const MIGRATION_API_BASE = "http://localhost:8080/api/geode";
 
  const stopCdcMonitoring = async () => {
    if (!migrationData) {
      setErrorMessage("Migration data is missing. Cannot stop CDC.");
      return;
    }
 
    setIsStopping(true);
    setErrorMessage("");
    setStatusMessage("");
 
    try {
      const stopRequest = {
        regionName: migrationData.region,
        bucketName: migrationData.bucket,
        scopeName: migrationData.scope,
        collectionName: migrationData.collection
      };
 
      console.log("Sending stop request:", stopRequest);
 
      const response = await axios.post(
        `${MIGRATION_API_BASE}/cdc/stop`,
        stopRequest,
        {
          headers: {
            "Content-Type": "application/json"
          },
          timeout: 10000
        }
      );
 
      console.log("Stop CDC response:", response.data);
 
      if (response.data && response.data.message) {
        setStatusMessage(response.data.message);
      } else {
        setStatusMessage("CDC operations have been successfully stopped. You can now finish the pipeline.");
 
      }
 
      setCdcStopped(true); // ✅ mark CDC as stopped
 
    } catch (error) {
      console.error("Stop CDC error:", error);
      setIsStopping(false);
      if (error.response && error.response.data) {
        setErrorMessage(error.response.data.message || error.response.data.error || "Failed to stop CDC monitoring");
      } else if (error.message) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage("Failed to stop CDC monitoring");
      }
      return;
    }
 
    setIsStopping(false);
  };
 
  return (
    <div className="gemfire-cdc-container">
      <div className="cdc-simple-control">
        <button
          onClick={stopCdcMonitoring}
          disabled={isStopping || cdcStopped}
          className="stop-cdc-button"
        >
          {isStopping
            ? "Stopping CDC..."
            : cdcStopped
            ? "CDC Stopped"
            : "Stop CDC Monitoring"}
        </button>
      </div>
 
      {/* Status messages */}
      {statusMessage && (
        <div className="status-message success">
          <span className="message-icon">✓</span>
          {statusMessage}
        </div>
      )}
 
      {errorMessage && (
        <div className="status-message error">
          <span className="message-icon">✗</span>
          {errorMessage}
        </div>
      )}
    </div>
  );
};
 
export default GemfireCdc;