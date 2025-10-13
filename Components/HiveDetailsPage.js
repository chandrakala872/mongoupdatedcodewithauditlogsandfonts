
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import AnimatedNumber from './AnimatedNumber';
import './Analysispage.css';
 
const HIVE_API_BASE = 'http://localhost:8080/api/hive';
 
const HiveDetailsPage = () => {
  const navigate = useNavigate();
 
  const [databases, setDatabases] = useState([]);
  const [tablesCount, setTablesCount] = useState(0);
  const [rowsCount, setRowsCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState('');
 
  // Fetch Hive databases and their stats
  const fetchHiveMetadata = async () => {
    try {
      setLoading(true);
 
      // Fetch databases
      const dbRes = await axios.get(`${HIVE_API_BASE}/databases`);
      const dbs = dbRes.data;
      setDatabases(dbs);
 
      let totalTables = 0;
      let totalRows = 0;
 
      // Fetch tables and sample rows per database
      for (const db of dbs) {
        const tableRes = await axios.get(`${HIVE_API_BASE}/databases/${db}/tables`);
        const tables = tableRes.data;
        totalTables += tables.length;
 
        for (const table of tables) {
          const rowRes = await axios.get(`${HIVE_API_BASE}/databases/${db}/tables/${table}/data?limit=10`);
          totalRows += rowRes.data.length;
        }
      }
 
      setTablesCount(totalTables);
      setRowsCount(totalRows);
      setLastUpdated(new Date().toLocaleTimeString());
      setError(null);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch Hive metadata');
    } finally {
      setLoading(false);
    }
  };
 
  // Fetch metadata once on component mount
  useEffect(() => {
    fetchHiveMetadata();
  }, []);
 
  if (loading) return <div className="loading-container">Loading Hive metadata...</div>;
  if (error) return <div className="error-container">{error}</div>;
 
  return (
    <div className="analysis-container">
      <div className="summary-row">
        <div className="summary-card">
          <h3>Databases</h3>
          <p><AnimatedNumber value={databases.length} /></p>
        </div>
 
        <div className="summary-card">
          <h3>Tables</h3>
          <p><AnimatedNumber value={tablesCount} /></p>
        </div>
 
        <div className="summary-card">
          <h3>Rows </h3>
          <p><AnimatedNumber value={rowsCount} /></p>
        </div>
      </div>
 
      <div className="navigation-buttons">
        <button
          onClick={() => navigate('/hive-migration-analysis')}
          className="proceed-button"
        >
          Proceed to Migration Analysis
        </button>
      </div>
 
      <div className="last-updated">Last Updated: {lastUpdated}</div>
    </div>
  );
};
 
export default HiveDetailsPage;