// src/Components/HiveCdc.js
import React, { useState, useEffect } from "react";
import api from "../../api/axiosConfig"; // axios instance with withCredentials: true
import "./HiveCdc.css";
 
const HiveCdc = ({ migrationData, cdcStatus, setCdcStatus }) => {
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isStopping, setIsStopping] = useState(false);
  const MIGRATION_API_BASE = "/migrate"; // relative to api.baseURL in axiosConfig
 
  // Fetch CDC status on mount and whenever migrationData changes
  useEffect(() => {
    fetchCdcStatus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [migrationData]);
 
  const fetchCdcStatus = async () => {
    try {
      const response = await api.get(`${MIGRATION_API_BASE}/cdc/status`);
      setCdcStatus(response.data);
    } catch (error) {
      console.error("Failed to fetch CDC status:", error);
      setCdcStatus(null);
    }
  };
 
  // STOP: No window.confirm here
  const stopCdcMonitoring = async () => {
    if (!migrationData) {
      setErrorMessage("Migration data is missing. Cannot stop CDC.");
      return;
    }
 
    setIsStopping(true);
    setErrorMessage("");
    setStatusMessage("");
 
    try {
      const res = await api.post(
        `${MIGRATION_API_BASE}/cdc/stop`,
        null,
        {
          params: {
            database: migrationData.database,
            table: migrationData.table,
            bucket: migrationData.bucket,
            scope: migrationData.scope,
            collection: migrationData.collection,
          },
          timeout: 15000,
        }
      );
 
      const msg =
        res?.data?.message ||
        (typeof res?.data === "string" ? res.data : "CDC monitoring stopped successfully");
 
      setStatusMessage(String(msg));
      setErrorMessage("");
      // refresh status shortly
      setTimeout(fetchCdcStatus, 1000);
    } catch (error) {
      console.error("Error stopping CDC:", error);
      const msg =
        error?.response?.data?.message ||
        (typeof error?.response?.data === "string" ? error.response.data : null) ||
        error.message ||
        "Failed to stop CDC monitoring";
      setErrorMessage(String(msg));
      setStatusMessage("");
    } finally {
      setIsStopping(false);
    }
  };
 
  const isTableMonitored = () => {
    if (!cdcStatus || !Array.isArray(cdcStatus.tables) || !migrationData) return false;
    return cdcStatus.tables.some((t) =>
      t.database === migrationData.database &&
      t.table === migrationData.table &&
      t.bucket === migrationData.bucket &&
      t.scope === migrationData.scope &&
      t.collection === migrationData.collection
    );
  };
 
  return (
    <div className="hive-cdc-container">
      <h2>CDC Monitoring</h2>
 
      <div className="cdc-info">
        <h3>Current Status</h3>
        {cdcStatus ? (
          <div>
            {migrationData ? (
              <div className="monitoring-active">
                {isTableMonitored() ? (
                  <p>
                    <strong>{migrationData.database}.{migrationData.table}</strong> is being monitored
                  </p>
                ) : (
                  <p>
                    <strong>{migrationData.database}.{migrationData.table}</strong> is <em>not</em> monitored
                  </p>
                )}
 
                <p>Target: {migrationData.bucket}.{migrationData.scope}.{migrationData.collection}</p>
 
                <button
                  onClick={stopCdcMonitoring}
                  disabled={isStopping}
                  className="stop-cdc-button"
                >
                  {isStopping ? "Stopping..." : "Stop CDC Monitoring"}
                </button>
              </div>
            ) : (
              <p>Please select migration source and target to see CDC controls.</p>
            )}
 
            {Array.isArray(cdcStatus.tables) && (
              <p style={{ marginTop: 8 }}>
                Monitored tables: {cdcStatus.tables.length}
              </p>
            )}
          </div>
        ) : (
          <p>Loading CDC status...</p>
        )}
      </div>
 
      {statusMessage && (
        <div className="status-message success">{statusMessage}</div>
      )}
 
      {errorMessage && (
        <div className="status-message error">{errorMessage}</div>
      )}
    </div>
  );
};
 
export default HiveCdc;