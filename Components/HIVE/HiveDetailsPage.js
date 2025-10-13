// src/components/HiveDetailsPage.jsx
import React, { useState, useEffect } from "react";
import api from "../../api/axiosConfig";
import AnimatedNumber from "./AnimatedNumber";
import "./Analysispage1.css";
 
const HIVE_API_SUMMARY = "/hive/summary"; // axios baseURL already points to /api
 
const HiveDetailsPage = () => {
  const [databasesCount, setDatabasesCount] = useState(0);
  const [tablesCount, setTablesCount] = useState(0);
  const [sizeMB, setSizeMB] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState("");
 
  // Fetch Hive cluster summary from backend
  const fetchHiveSummary = async () => {
    setLoading(true);
    setError(null);
 
    try {
      const res = await api.get(HIVE_API_SUMMARY); // withCredentials: true will be used
      const summary = res.data || {};
 
      // Defensive parsing (ensure numbers)
      setDatabasesCount(Number(summary.databaseCount) || 0);
      setTablesCount(Number(summary.tableCount) || 0);
      setSizeMB(Number(summary.totalSizeMB) || 0);
 
      setLastUpdated(new Date().toLocaleTimeString());
    } catch (err) {
      console.error("Failed to fetch Hive summary:", err);
      setError("Failed to fetch Hive summary");
    } finally {
      setLoading(false);
    }
  };
 
  useEffect(() => {
    let mounted = true;
    // call and ensure we update state only when mounted
    (async () => {
      if (!mounted) return;
      await fetchHiveSummary();
    })();
 
    // optional: poll every N seconds
    // const interval = setInterval(fetchHiveSummary, 60_000);
 
    return () => {
      mounted = false;
      // clearInterval(interval);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // run once on mount
 
  if (loading) return <div className="loading-container">Loading Hive metadata...</div>;
  if (error) return <div className="error-container">{error}</div>;
 
  return (
    <div className="analysis-container">
      <div className="summary-row">
        <div className="summary-card">
          <h3>Databases</h3>
          <p><AnimatedNumber value={databasesCount} /></p>
        </div>
 
        <div className="summary-card">
          <h3>Tables</h3>
          <p><AnimatedNumber value={tablesCount} /></p>
        </div>
 
        <div className="summary-card">
          <h3>Total Size (MB)</h3>
          <p><AnimatedNumber value={Number(sizeMB.toFixed(2))} /></p>
        </div>
      </div>
 
      <div className="last-updated">Last Updated: {lastUpdated}</div>
    </div>
  );
};
 
export default HiveDetailsPage;