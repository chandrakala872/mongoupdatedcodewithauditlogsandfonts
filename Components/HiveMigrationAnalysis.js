

import React, { useEffect, useState } from "react";
import axios from "axios";
import "./Collection.css"; // ✅ reuse the same styling
 
const HIVE_API_BASE = "http://localhost:8080/api/hive";
const COUCHBASE_API_BASE = "http://localhost:8080/api/couchbase";
 
const HiveMigrationAnalysis = () => {
  // Hive states
  const [databases, setDatabases] = useState([]);
  const [tables, setTables] = useState([]);
  const [selectedDb, setSelectedDb] = useState("");
  const [selectedTables, setSelectedTables] = useState([]);
  const [selectAll, setSelectAll] = useState(true);
  const [search, setSearch] = useState("");
 
  // Couchbase states
  const [buckets, setBuckets] = useState([]);
  const [selectedBucket, setSelectedBucket] = useState("");
 
  // ✅ Fetch Hive databases
  useEffect(() => {
    const fetchDatabases = async () => {
      try {
        const res = await axios.get(`${HIVE_API_BASE}/databases`);
        setDatabases(res.data);
        if (res.data.length > 0) {
          setSelectedDb(res.data[0]);
        }
      } catch (err) {
        console.error("Failed to fetch databases", err);
      }
    };
    fetchDatabases();
  }, []);
 
  // ✅ Fetch Hive tables when DB changes
  useEffect(() => {
    const fetchTables = async () => {
      if (!selectedDb) return;
      try {
        const res = await axios.get(
          `${HIVE_API_BASE}/databases/${selectedDb}/tables`
        );
        setTables(res.data);
        setSelectedTables(res.data);
        setSelectAll(true);
      } catch (err) {
        console.error("Failed to fetch tables", err);
      }
    };
    fetchTables();
  }, [selectedDb]);
 
  // ✅ Fetch Couchbase buckets
  useEffect(() => {
    const fetchBuckets = async () => {
      try {
        const res = await axios.get(`${COUCHBASE_API_BASE}/buckets`);
        setBuckets(res.data);
        if (res.data.length > 0) {
          setSelectedBucket(res.data[0]);
        }
      } catch (err) {
        console.error("Failed to fetch Couchbase buckets", err);
      }
    };
    fetchBuckets();
  }, []);
 
  // ✅ Select All toggle
  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedTables([]);
    } else {
      setSelectedTables(tables);
    }
    setSelectAll(!selectAll);
  };
 
  // ✅ Toggle table selection
  const handleTableToggle = (table) => {
    if (selectedTables.includes(table)) {
      setSelectedTables(selectedTables.filter((t) => t !== table));
    } else {
      setSelectedTables([...selectedTables, table]);
    }
  };
 
  // ✅ Filter tables with search
  const filteredTables = tables.filter((t) =>
    t.toLowerCase().includes(search.toLowerCase())
  );
 
  return (
    <div className="migration-container">
      {/* Panels Side by Side */}
      <div className="database-panels">
        {/* Hive Source Panel */}
        <div className="database-panel mongo-panel">
          <div className="panel-header">
            <h2> Source: Hive</h2>
          </div>
 
          <div className="form-group">
            <label>Database</label>
            <select
              value={selectedDb}
              onChange={(e) => setSelectedDb(e.target.value)}
            >
              {databases.map((db) => (
                <option key={db} value={db}>
                  {db}
                </option>
              ))}
            </select>
          </div>
 
          <div className="form-group">
            <label>Tables</label>
            <div className="search-box">
              <input
                type="text"
                placeholder="Search tables..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="collections-list">
              <div className="collection-item">
                <label>
                  <input
                    type="checkbox"
                    checked={selectAll}
                    onChange={handleSelectAll}
                  />
                  Select All
                </label>
              </div>
              {filteredTables.map((table) => (
                <div key={table} className="collection-item">
                  <label>
                    <input
                      type="checkbox"
                      checked={selectedTables.includes(table)}
                      onChange={() => handleTableToggle(table)}
                    />
                    {table}
                  </label>
                </div>
              ))}
            </div>
          </div>
 
          <p className="selection-hint">
            {selectedTables.length === tables.length
              ? "All tables selected"
              : `${selectedTables.length} of ${tables.length} tables selected`}
          </p>
        </div>
 
        {/* Couchbase Target Panel */}
        <div className="database-panel couchbase-panel">
          <div className="panel-header">
            <h2> Target: Couchbase NoSQL</h2>
          </div>
 
          <div className="form-group">
            <label>Bucket</label>
            <select
              value={selectedBucket}
              onChange={(e) => setSelectedBucket(e.target.value)}
            >
              {buckets.map((bucket) => (
                <option key={bucket} value={bucket}>
                  {bucket}
                </option>
              ))}
            </select>
          </div>
 
          <div className="form-group">
            <label>Scope / Collection</label>
            <div className="collections-list">
              <div className="collection-item">
                <label>
                  <input type="checkbox" defaultChecked />
                  All
                </label>
              </div>
              <div className="collection-item">
                <label>
                  <input type="checkbox" />
                  _default
                </label>
              </div>
            </div>
          </div>
 
          <p className="selection-hint">All collections selected</p>
        </div>
      </div>
 
      {/* Controls */}
      <div className="migration-controls">
        <button className="migrate-button">Proceed to Migration</button>
      </div>
    </div>
  );
};
 
export default HiveMigrationAnalysis;