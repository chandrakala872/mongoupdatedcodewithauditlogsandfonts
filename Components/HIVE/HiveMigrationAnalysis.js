// src/Components/HiveMigrationAnalysis.js
import React, { useEffect, useState, useRef } from "react";
import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";
import api from "../../api/axiosConfig"; // <- axios instance with withCredentials:true
import "./Collection1.css";
 
const HIVE_BASE = "/hive";
const COUCHBASE_BASE = "/couchbase";
const MIGRATION_BASE = "/migrate";
 
const HiveMigrationAnalysis = ({ onConnected = () => {}, setMigrationData, setCdcStatus }) => {
  const [migrationParams, setMigrationParams] = useState(null);
  const [databases, setDatabases] = useState([]);
  const [tables, setTables] = useState([]);
  const [selectedDb, setSelectedDb] = useState("");
  const [selectedTables, setSelectedTables] = useState([]);
  const [tableSearch, setTableSearch] = useState("");
  const [buckets, setBuckets] = useState([]);
  const [selectedBucket, setSelectedBucket] = useState("");
  const [scopes, setScopes] = useState([]);
  const [selectedScope, setSelectedScope] = useState("");
  const [collections, setCollections] = useState([]);
  const [selectedCollections, setSelectedCollections] = useState([]);
  const [collectionSearch, setCollectionSearch] = useState("");
  const [migrationResults, setMigrationResults] = useState([]);
  const [isMigrating, setIsMigrating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [docsTransferred, setDocsTransferred] = useState(0);
  const [timeTakenMs, setTimeTakenMs] = useState(0);
  const migrationStartTimeRef = useRef(null);
  const [progressMsg, setProgressMsg] = useState(null);
  const stompClientRef = useRef(null);
  const selectAll = selectedTables.length === tables.length && tables.length > 0;
  const [totalStats, setTotalStats] = useState({
  totalDocs: 0,
  totalTime: 0,
  overallSpeed: 0
  });
  // Filtering logic
  const filteredTables = tables.filter((t) =>
    t.toLowerCase().includes(tableSearch.toLowerCase())
  );
 
  const filteredCollections = collections.filter((c) => {
    const name = typeof c === "string" ? c : (c?.name ?? "").toString();
    return name.toLowerCase().includes(collectionSearch.toLowerCase());
  });
 
  useEffect(() => {
    const actualBucket = selectedBucket === "sameAsSource" ? selectedDb : selectedBucket;
    const actualScope = selectedBucket === "sameAsSource" ? selectedDb : selectedScope;
 
    if (
      selectedDb &&
      selectedTables.length > 0 &&
      actualBucket &&
      actualScope &&
      selectedCollections.length > 0
    ) {
      const params = {
        database: selectedDb,
        table: selectedTables[0],
        bucket: actualBucket,
        scope: actualScope,
        collection: selectedCollections[0],
      };
      setMigrationParams(params);
      setMigrationData(params);
    } else {
      setMigrationParams(null);
      setMigrationData(null);
    }
  }, [selectedDb, selectedTables, selectedBucket, selectedScope, selectedCollections, setMigrationData]);
 
  // Fetch Hive databases
  useEffect(() => {
    let mounted = true;
    api.get(`${HIVE_BASE}/databases`)
      .then((res) => {
        if (!mounted) return;
        setDatabases(res.data || []);
      })
      .catch((err) => {
        console.error("Failed to fetch Hive databases:", err);
        setDatabases([]);
      });
    return () => { mounted = false; };
  }, []);
 
  // Fetch Hive tables when DB changes
  useEffect(() => {
    let mounted = true;
    if (!selectedDb) {
      setTables([]);
      setSelectedTables([]);
      return;
    }
    api.get(`${HIVE_BASE}/databases/${encodeURIComponent(selectedDb)}/tables`)
      .then((res) => {
        if (!mounted) return;
        setTables(res.data || []);
        setSelectedTables([]);
      })
      .catch((err) => {
        console.error("Failed to fetch Hive tables:", err);
        setTables([]);
        setSelectedTables([]);
      });
    return () => { mounted = false; };
  }, [selectedDb]);
 
  // Fetch Couchbase buckets
  useEffect(() => {
    let mounted = true;
    api.get(`${COUCHBASE_BASE}/buckets`)
      .then((res) => {
        if (!mounted) return;
        setBuckets(res.data || []);
      })
      .catch((err) => {
        console.error("Failed to fetch Couchbase buckets:", err);
        setBuckets([]);
      });
    return () => { mounted = false; };
  }, []);
 
  // Update scopes/collections when bucket changes
  useEffect(() => {
    if (!selectedBucket) {
      setScopes([]);
      setSelectedScope("");
      setCollections([]);
      setSelectedCollections([]);
      return;
    }
 
    if (selectedBucket === "sameAsSource") {
      if (selectedDb) {
        setScopes([selectedDb]);
        setSelectedScope(selectedDb);
        const mappedCollections = selectedTables.map((t) => ({ name: t }));
        setCollections(mappedCollections);
        if (selectedTables.length > 0) {
          setSelectedCollections([selectedTables[0]]);
        }
      }
    } else {
      api.get(`${COUCHBASE_BASE}/buckets/${encodeURIComponent(selectedBucket)}/scopes`)
        .then((res) => {
          const scopeNames = Array.isArray(res.data) ? res.data : Object.keys(res.data || {});
          setScopes(scopeNames);
          setSelectedScope("");
          setCollections([]);
          setSelectedCollections([]);
        })
        .catch((err) => {
          console.error("Failed to fetch scopes:", err);
          setScopes([]);
          setSelectedScope("");
          setCollections([]);
          setSelectedCollections([]);
        });
    }
  }, [selectedBucket, selectedDb, selectedTables]);
 
  const fetchCollections = (bucket, scope) => {
    api.get(`${COUCHBASE_BASE}/buckets/${encodeURIComponent(bucket)}/scopes/${encodeURIComponent(scope)}/collections`)
      .then((res) => {
        const normalized = Array.isArray(res.data)
          ? res.data.map((c) => (typeof c === "string" ? { name: c } : c))
          : [];
        setCollections(normalized);
        setSelectedCollections([]);
      })
      .catch((err) => {
        console.error(`Failed to fetch collections for scope ${scope}:`, err);
        setCollections([]);
        setSelectedCollections([]);
      });
  };
 
  const handleScopeChange = (scopeName) => {
    setSelectedScope(scopeName);
    setSelectedCollections([]);
    if (scopeName && selectedBucket !== "sameAsSource") {
      fetchCollections(selectedBucket, scopeName);
    }
  };
 
  const handleCollectionToggle = (name) => {
    setSelectedCollections((prev) =>
      prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]
    );
  };
 
  const handleSelectAllTables = () => {
    if (selectAll) {
      setSelectedTables([]);
    } else {
      setSelectedTables([...tables]);
    }
  };
 
  const handleTableToggle = (table) => {
    setSelectedTables((prev) =>
      prev.includes(table) ? prev.filter((t) => t !== table) : [...prev, table]
    );
  };
 
  const handleBucketChange = (value) => {
    setSelectedBucket(value);
  };
 
  // WebSocket setup with CDC handling
  useEffect(() => {
    // Note: cookies (HTTP-only JWT cookie) will be sent automatically by the browser
    // for same-origin SockJS / WebSocket handshakes. For cross-origin setups, you
    // may need alternative auth (e.g., short-lived token in connect headers).
    const socket = new SockJS('http://localhost:8080/ws');
    const client = new Client({
      webSocketFactory: () => socket,
      reconnectDelay: 5000,
      onConnect: () => {
        client.subscribe("/topic/migration-progress", (msg) => {
          try {
            const message = JSON.parse(msg.body);
 
            // Handle CDC messages
            if (message.status === "CDC_STARTED") {
              fetchCdcStatus();
            }
 
            if (message.status === "COMPLETED") {
              setProgressMsg(message);
            }
 
            if (message.status !== "CDC_STARTED" &&
                message.status !== "CDC_UPDATE" &&
                message.status !== "CDC_COMPLETED") {
              setProgressMsg(message);
            }
          } catch (e) {
            console.error("Invalid WebSocket message:", msg.body);
          }
        });
      },
      onStompError: (frame) => {
        console.error("STOMP error:", frame.headers?.message || frame);
      },
    });
    client.activate();
    stompClientRef.current = client;
 
    return () => {
      try {
        client.deactivate();
      } catch (e) {
        // ignore
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
 
  // Fetch CDC status
  const fetchCdcStatus = async () => {
    try {
      const response = await api.get(`${MIGRATION_BASE}/cdc/status`);
      setCdcStatus(response.data);
    } catch (error) {
      console.error("Failed to fetch CDC status:", error);
    }
  };
 
 const handleMigration = async () => {
  if (selectedTables.length === 0 || selectedCollections.length === 0) {
    setMigrationResults([{ success: false, message: "Please select at least one table and one collection." }]);
    return;
  }
 
  setIsMigrating(true);
  setMigrationResults([]); // Start with empty array
  setProgress(0);
  setDocsTransferred(0);
  setTimeTakenMs(0);
 
  // Reset total stats
  setTotalStats({
    totalDocs: 0,
    totalTime: 0,
    overallSpeed: 0
  });
 
  migrationStartTimeRef.current = Date.now();
 
  const targetCollection = selectedCollections[0];
  const actualBucket = selectedBucket === "sameAsSource" ? selectedDb : selectedBucket;
  const actualScope = selectedBucket === "sameAsSource" ? selectedDb : selectedScope;
 
  // If using "sameAsSource", first create the target structure
  if (selectedBucket === "sameAsSource") {
    try {
      // Call the createSameAsSource API for each table
      for (const table of selectedTables) {
        await api.post(`${MIGRATION_BASE}/createSameAsSource`, {
          sourceDbName: selectedDb,
          tableName: table,
        });
      }
    } catch (error) {
      console.error("Failed to create same as source structure:", error);
      setMigrationResults([{
        success: false,
        message: `Failed to create target structure: ${error.response?.data?.message || error.message}`,
      }]);
      setIsMigrating(false);
      return;
    }
  }
 
  // Variables to accumulate totals
  let totalSuccessCount = 0;
  let totalMigrationTime = 0;
 
  // Create a fresh array to track results
  const currentResults = [];
 
  // Now perform the migration - update results after EACH table
  for (let i = 0; i < selectedTables.length; i++) {
    const table = selectedTables[i];
 
    try {
      const res = await api.post(
        `${MIGRATION_BASE}`,
        {},
        {
          params: {
            database: selectedDb,
            table,
            bucket: actualBucket,
            scope: actualScope,
            collection: targetCollection,
          },
        }
      );
 
      // Accumulate totals from successful migration
      if (res.data && res.data.successCount) {
        totalSuccessCount += res.data.successCount;
      }
      if (res.data && res.data.migrationTimeMs) {
        totalMigrationTime += res.data.migrationTimeMs;
      }
 
      // Create new result object
      const newResult = {
        success: true,
        table,
        collection: targetCollection,
        data: res.data,
      };
 
      // Update results immediately - use functional update with spread
      setMigrationResults(prev => [...prev, newResult]);
     
      // Also add to local array for consistency
      currentResults.push(newResult);
 
    } catch (error) {
      // Create error result object
      const errorResult = {
        success: false,
        table,
        collection: targetCollection,
        error: error.response?.data?.message || error.message || "Migration failed.",
      };
 
      // Update results immediately - use functional update with spread
      setMigrationResults(prev => [...prev, errorResult]);
     
      // Also add to local array for consistency
      currentResults.push(errorResult);
    }
 
    // Force a state update by creating a new array reference
    setMigrationResults(currentResults.slice());
 
    const elapsed = Date.now() - migrationStartTimeRef.current;
    setDocsTransferred(i + 1);
    setTimeTakenMs(elapsed);
    setProgress(Math.round(((i + 1) / selectedTables.length) * 100));
 
    // Small delay to ensure React updates the UI
    await new Promise(resolve => setTimeout(resolve, 10));
  }
 
  // Calculate final overall statistics
  const finalElapsed = Date.now() - migrationStartTimeRef.current;
  const overallSpeed = finalElapsed > 0 ? (totalSuccessCount / (finalElapsed / 1000)).toFixed(2) : 0;
 
  setTotalStats({
    totalDocs: totalSuccessCount,
    totalTime: finalElapsed,
    overallSpeed: parseFloat(overallSpeed)
  });
 
  setIsMigrating(false);
  onConnected(true);
 
  // After migration, check if CDC was automatically started
  setTimeout(fetchCdcStatus, 2000);
};
 
  const speed = timeTakenMs > 0
    ? (docsTransferred / (timeTakenMs / 1000)).toFixed(2)
    : 0;
 
  return (
    <div className="migration-container">
      <div className="database-panels">
        {/* Hive Source Panel */}
        <div className="database-panel mongo-panel">
          <div className="panel-header">
            <h2>Source: Hive</h2>
          </div>
 
          <div className="form-group">
            <label>Database</label>
            <select value={selectedDb} onChange={(e) => setSelectedDb(e.target.value)}>
              <option value="" disabled>Select a database</option>
              {databases.map((db) => (
                <option key={db} value={db}>{db}</option>
              ))}
            </select>
          </div>
 
          <div className="form-group">
            <label>Tables</label>
            <div className="search-box">
              <input
                type="text"
                placeholder="Search tables..."
                value={tableSearch}
                onChange={(e) => setTableSearch(e.target.value)}
              />
            </div>
            <div className="collections-list">
              {tables.length > 0 && (
                <div className="collection-item">
                  <label>
                    <input
                      type="checkbox"
                      checked={selectAll}
                      onChange={handleSelectAllTables}
                    />
                    Select All
                  </label>
                </div>
              )}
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
            {selectAll ? "All tables selected" : `${selectedTables.length} of ${tables.length} tables selected`}
          </p>
        </div>
 
        {/* Couchbase Target Panel */}
        <div className="database-panel couchbase-panel">
          <div className="panel-header">
            <h2>Target: Couchbase NoSQL</h2>
          </div>
 
          <div className="form-group">
            <label>Bucket</label>
            <select value={selectedBucket} onChange={(e) => handleBucketChange(e.target.value)}>
              <option value="" disabled>Select a bucket</option>
              <option value="sameAsSource">Same as Source {selectedDb ? `(${selectedDb})` : ""}</option>
              {buckets.map((bucket) => (
                <option key={bucket} value={bucket}>{bucket}</option>
              ))}
            </select>
          </div>
 
          <div className="form-group">
            <label>Scope</label>
            <select
              value={selectedScope}
              onChange={(e) => handleScopeChange(e.target.value)}
              disabled={!selectedBucket || selectedBucket === "" || selectedBucket === "sameAsSource"}
            >
              <option value="" disabled>Select a scope</option>
              {scopes.map((scope) => (
                <option key={scope} value={scope}>{scope}</option>
              ))}
            </select>
          </div>
 
          <div className="form-group">
            <label>Collections</label>
            <div className="search-box">
              <input
                type="text"
                placeholder="Search collections..."
                value={collectionSearch}
                onChange={(e) => setCollectionSearch(e.target.value)}
                disabled={!selectedScope}
              />
            </div>
            <div className="collections-list">
              {collections.length === 0 ? (
                <p>No collections available</p>
              ) : (
                filteredCollections.map((coll, idx) => {
                  const name = typeof coll === "string" ? coll : coll?.name || `Collection ${idx}`;
                  return (
                    <div key={name + idx} className="collection-item">
                      <label>
                        <input
                          type="checkbox"
                          checked={selectedCollections.includes(name)}
                          onChange={() => handleCollectionToggle(name)}
                          disabled={!selectedScope}
                        />
                        {name}
                      </label>
                    </div>
                  );
                })
              )}
            </div>
          </div>
 
          <p className="selection-hint">
            {selectedCollections.length === collections.length && collections.length > 0
              ? "All collections selected"
              : `${selectedCollections.length} of ${collections.length} collections selected`}
          </p>
        </div>
      </div>
 
      {/* Migration Controls */}
      <div className="migration-controls">
        <button
          className="migrate-button"
          onClick={handleMigration}
          disabled={
            isMigrating ||
            !selectedDb ||
            !selectedBucket ||
            !selectedScope ||
            selectedTables.length === 0 ||
            selectedCollections.length === 0
          }
        >
          {isMigrating ? "Migrating..." : "Start Migration"}
        </button>
 
        {progressMsg && (
  <div className="websocket-progress">
    <h3 style={{ textAlign: "center", marginBottom: "10px" }}>Migration Progress</h3>
 
    {migrationResults.length > 0 && (
  <div className="migration-results">
    <ul>
      {migrationResults.map((res, idx) => (
        <li key={idx} style={{ color: res.success ? "green" : "red" }}>
          {res.success
            ? `Migrated table "${res.table}" to collection "${res.collection}"`
            : `Failed to migrate table "${res.table}" to collection "${res.collection}": ${res.error || res.message}`}
        </li>
      ))}
    </ul>
  </div>
)}
 
    {/* SHOW EITHER TOTAL SUMMARY OR INDIVIDUAL PROGRESS, NOT BOTH */}
    {!isMigrating && migrationResults.length > 0 && totalStats.totalDocs > 0 ? (
      // Show Total Summary when migration is complete
      <div className="total-stats" style={{
        marginTop: '20px',
        padding: '15px',
        backgroundColor: '#f8f9fa',
        borderRadius: '8px',
        border: '1px solid #e9ecef'
      }}>
        <h3 style={{ textAlign: "center", marginBottom: "15px", color: "#28a745" }}>
          Total Migration Summary
        </h3>
        <div className="progress-stats">
          <div className="stat-card">
            <h4>Total Documents</h4>
            <p>{totalStats.totalDocs.toLocaleString()}</p>
          </div>
          <div className="stat-card">
            <h4>Total Time</h4>
            <p>{(totalStats.totalTime / 1000).toFixed(2)} sec</p>
          </div>
          <div className="stat-card">
            <h4>Overall Speed</h4>
            <p>{totalStats.overallSpeed} docs/sec</p>
          </div>
        </div>
      </div>
    ) : (
      // Show Individual Table Progress during migration
      <>
        <div className="progress-bar-bg">
          <div
            className="progress-bar-fg"
            style={{ width: `${Math.min(Number(progressMsg.progress ?? 0), 100).toFixed(2)}%` }}
          />
        </div>
        <p style={{ textAlign: "center", fontWeight: "600" }}>
          {progressMsg.recordsProcessed ?? 0} / {progressMsg.totalRecords ?? 0} (
          {Math.min(Number(progressMsg.progress ?? 0), 100).toFixed(2)}%)
        </p>
 
        <div className="progress-stats">
          <div className="stat-card">
            <h4>Documents Transferred</h4>
            <p>{(progressMsg.documentsTransferred || progressMsg.recordsProcessed || 0).toLocaleString()}</p>
          </div>
          <div className="stat-card">
            <h4>Time Taken</h4>
            <p>
              {progressMsg.timeTaken != null
                ? (Number(progressMsg.timeTaken) / 1000).toFixed(2) + " sec"
                : "0.00 sec"}
            </p>
          </div>
          <div className="stat-card">
            <h4>Speed</h4>
            <p>
              {progressMsg.speed != null
                ? Number(progressMsg.speed).toFixed(2) + " docs/sec"
                : "0.00 docs/sec"}
            </p>
          </div>
        </div>
      </>
    )}
  </div>
)}
 
        {isMigrating && !progressMsg && (
 
          <div className="progress-container">
            <div className="progress-bar-background">
              <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
            </div>
            <p>{progress}% completed</p>
            <p>Documents Transferred: {docsTransferred}</p>
            <p>Time Taken: {timeTakenMs} ms</p>
            <p>Speed: {speed} docs/sec</p>
          </div>
        )}
      </div>
    </div>
  );
};
 
export default HiveMigrationAnalysis;