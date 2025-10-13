// import React, { useEffect, useState } from "react";
// import axios from "axios";
// import "../Collection.css";
// import GemfireProgress from "./GemfireProgress";
 
// const COUCHBASE_API_BASE = "http://localhost:8080/api/geode/couchbase";
 
// const GemfireMapping = ({ setMigrationData, onMigrationComplete }) => {
//   const [region, setRegion] = useState("");
//   const [buckets, setBuckets] = useState([]);
//   const [selectedBucket, setSelectedBucket] = useState("");
//   const [scopes, setScopes] = useState([]);
//   const [selectedScope, setSelectedScope] = useState("");
//   const [collections, setCollections] = useState([]);
//   const [selectedCollection, setSelectedCollection] = useState("");
 
//   const [isMigrating, setIsMigrating] = useState(false);
//   const [showProgress, setShowProgress] = useState(false);
//   const [migrationId, setMigrationId] = useState(null);
//   const [migrationCompleted, setMigrationCompleted] = useState(false);
 
//   // Update migration data whenever selections change
//   useEffect(() => {
//     if (region && selectedBucket && selectedScope && selectedCollection) {
//       const migrationData = {
//         region: region,
//         bucket: selectedBucket,
//         scope: selectedScope,
//         collection: selectedCollection
//       };
//       setMigrationData(migrationData);
//     }
//   }, [region, selectedBucket, selectedScope, selectedCollection, setMigrationData]);
 
//   // Fetch buckets on mount
//   useEffect(() => {
//     axios
//       .get(`${COUCHBASE_API_BASE}/buckets`)
//       .then((res) => setBuckets(res.data.buckets || []))
//       .catch((err) => console.error("Failed to fetch Couchbase buckets:", err));
//   }, []);
 
//   // Fetch scopes whenever selected bucket changes
//   useEffect(() => {
//     if (!selectedBucket) {
//       setScopes([]);
//       setSelectedScope("");
//       setCollections([]);
//       setSelectedCollection("");
//       return;
//     }
 
//     axios
//       .get(`${COUCHBASE_API_BASE}/buckets/${selectedBucket}/scopes`)
//       .then((res) => {
//         setScopes(res.data.scopes || []);
//         setSelectedScope("");
//         setCollections([]);
//         setSelectedCollection("");
//       })
//       .catch((err) => {
//         console.error("Failed to fetch scopes:", err.response?.data || err.message);
//         setScopes([]);
//         setSelectedScope("");
//         setCollections([]);
//         setSelectedCollection("");
//       });
//   }, [selectedBucket]);
 
//   // Fetch collections whenever selected scope changes
//   useEffect(() => {
//     if (!selectedBucket || !selectedScope) {
//       setCollections([]);
//       setSelectedCollection("");
//       return;
//     }
 
//     axios
//       .get(`${COUCHBASE_API_BASE}/buckets/${selectedBucket}/scopes/${selectedScope}/collections`)
//       .then((res) => {
//         setCollections(res.data.collections || []);
//         setSelectedCollection("");
//       })
//       .catch((err) => {
//         console.error("Failed to fetch collections:", err.response?.data || err.message);
//         setCollections([]);
//         setSelectedCollection("");
//       });
//   }, [selectedBucket, selectedScope]);
 
//   const handleMigration = async () => {
//     if (!region || !selectedBucket || !selectedScope || !selectedCollection) {
//       alert("Please fill all required fields.");
//       return;
//     }
 
//     setShowProgress(true);
//     setIsMigrating(true);
//     setMigrationCompleted(false);
   
//     const newMigrationId = `gemfire-${Date.now()}`;
//     setMigrationId(newMigrationId);
 
//     // Set migration data before starting migration
//     const migrationData = {
//       region: region,
//       bucket: selectedBucket,
//       scope: selectedScope,
//       collection: selectedCollection
//     };
//     setMigrationData(migrationData);
 
//     try {
//       const migrationRequest = {
//         regionName: region,
//         bucketName: selectedBucket,
//         scopeName: selectedScope,
//         collectionName: selectedCollection,
//       };
 
//       console.log("Starting migration with ID:", newMigrationId);
//       await axios.post(
//         "http://localhost:8080/api/geode/transfer",
//         migrationRequest,
//         {
//           headers: { "Content-Type": "application/json" },
//           timeout: 30000
//         }
//       );
 
//       console.log("Migration started successfully");
 
//     } catch (error) {
//       console.error("Migration failed:", error);
//       const errorMessage = error.response?.data?.message || error.message || "Unknown error";
     
//       alert(`Migration failed: ${errorMessage}`);
//       setIsMigrating(false);
//       setShowProgress(false);
//     }
//   };
 
//   const handleMigrationEnd = (status) => {
//     console.log("Migration ended with status:", status);
//     setIsMigrating(false);
   
//     if (status === "completed") {
//       setMigrationCompleted(true);
//       // Notify parent that migration is completed (but don't auto-advance)
//       if (onMigrationComplete) {
//         onMigrationComplete();
//       }
//     }
//   };
 
//   const resetMigration = () => {
//     setShowProgress(false);
//     setIsMigrating(false);
//     setMigrationCompleted(false);
//     setMigrationId(null);
//   };
 
//   const canStartMigration = () => {
//     return !isMigrating && !migrationCompleted && region && selectedBucket && selectedScope && selectedCollection;
//   };
 
//   return (
//     <div className="migration-container">
//       <div className="database-panels">
//         {/* Gemfire Source Panel */}
//         <div className="database-panel mongo-panel">
//           <div className="panel-header">
//             <h2>Source: Gemfire</h2>
//           </div>
//           <div className="form-group">
//             <label>Region *</label>
//             <input
//               type="text"
//               placeholder="Enter Gemfire Region"
//               value={region}
//               onChange={(e) => setRegion(e.target.value)}
//               disabled={isMigrating || migrationCompleted}
//             />
//           </div>
//         </div>
 
//         {/* Couchbase Target Panel */}
//         <div className="database-panel couchbase-panel">
//           <div className="panel-header">
//             <h2>Target: Couchbase</h2>
//           </div>
 
//           <div className="form-group">
//             <label>Bucket *</label>
//             <select
//               value={selectedBucket}
//               onChange={(e) => setSelectedBucket(e.target.value)}
//               disabled={isMigrating || migrationCompleted}
//             >
//               <option value="" disabled>
//                 Select a bucket
//               </option>
//               {buckets.map((bucket) => (
//                 <option key={bucket} value={bucket}>
//                   {bucket}
//                 </option>
//               ))}
//             </select>
//           </div>
 
//           <div className="form-group">
//             <label>Scope *</label>
//             <select
//               value={selectedScope}
//               onChange={(e) => setSelectedScope(e.target.value)}
//               disabled={!selectedBucket || isMigrating || migrationCompleted}
//             >
//               <option value="" disabled>
//                 Select a scope
//               </option>
//               {scopes.map((scope) => (
//                 <option key={scope} value={scope}>
//                   {scope}
//                 </option>
//               ))}
//             </select>
//           </div>
 
//           <div className="form-group">
//             <label>Collection *</label>
//             <select
//               value={selectedCollection}
//               onChange={(e) => setSelectedCollection(e.target.value)}
//               disabled={!selectedScope || isMigrating || migrationCompleted}
//             >
//               <option value="" disabled>
//                 Select a collection
//               </option>
//               {collections.map((col) => (
//                 <option key={col} value={col}>
//                   {col}
//                 </option>
//               ))}
//             </select>
//           </div>
//         </div>
//       </div>
 
//       {/* Migration Status */}
//       {migrationCompleted && (
//         <div className="migration-status success">
//           <div className="status-content">
//             {/* <span className="status-icon">✓</span> */}
//             {/* <span className="status-message">
//               Migration completed successfully! Click "Next" to proceed to CDC Monitoring.
//             </span> */}
//           </div>
//         </div>
//       )}
 
//       {/* Migration Controls */}
//       <div className="migration-controls">
//         <button
//           className={`migrate-button ${!canStartMigration() ? 'disabled' : ''}`}
//           onClick={handleMigration}
//           disabled={!canStartMigration()}
//         >
//           {isMigrating ? (
//             <>
//               <span className="spinner"></span>
//               Migrating...
//             </>
//           ) : migrationCompleted ? (
//             " Migrated"
//           ) : (
//             "Start Migration"
//           )}
//         </button>
 
//         {/* Progress Component */}
//         {showProgress && (
//           <GemfireProgress
//             migrationId={migrationId}
//             regionName={region}
//             onMigrationEnd={handleMigrationEnd}
//             migrationStarted={isMigrating}
//           />
//         )}
//       </div>
//     </div>
//   );
// };
 
// export default GemfireMapping;
import React, { useEffect, useState } from "react";
import axios from "axios";
import "../Collection.css";
import GemfireProgress from "./GemfireProgress";
 
const COUCHBASE_API_BASE = "http://localhost:8080/api/geode/couchbase";
 
const GemfireMapping = ({ setMigrationData, onMigrationComplete }) => {
  const [region, setRegion] = useState("");
  const [buckets, setBuckets] = useState([]);
  const [selectedBucket, setSelectedBucket] = useState("");
  const [scopes, setScopes] = useState([]);
  const [selectedScope, setSelectedScope] = useState("");
  const [collections, setCollections] = useState([]);
  const [selectedCollection, setSelectedCollection] = useState("");
 
  const [isMigrating, setIsMigrating] = useState(false);
  const [showProgress, setShowProgress] = useState(false);
  const [migrationId, setMigrationId] = useState(null);
  const [migrationCompleted, setMigrationCompleted] = useState(false);
 
  // Update migration data whenever selections change
  useEffect(() => {
    if (region && selectedBucket && selectedScope && selectedCollection) {
      const migrationData = {
        region,
        bucket: selectedBucket,
        scope: selectedScope,
        collection: selectedCollection,
      };
      setMigrationData(migrationData);
    }
  }, [region, selectedBucket, selectedScope, selectedCollection, setMigrationData]);
 
  // Fetch buckets on mount
  useEffect(() => {
    axios
      .get(`${COUCHBASE_API_BASE}/buckets`)
      .then((res) => setBuckets(res.data.buckets || []))
      .catch((err) => console.error("Failed to fetch Couchbase buckets:", err));
  }, []);
 
  // Fetch scopes whenever selected bucket changes
  useEffect(() => {
    if (!selectedBucket) {
      setScopes([]);
      setSelectedScope("");
      setCollections([]);
      setSelectedCollection("");
      return;
    }
 
    axios
      .get(`${COUCHBASE_API_BASE}/buckets/${selectedBucket}/scopes`)
      .then((res) => {
        setScopes(res.data.scopes || []);
        setSelectedScope("");
        setCollections([]);
        setSelectedCollection("");
      })
      .catch((err) => {
        console.error("Failed to fetch scopes:", err.response?.data || err.message);
        setScopes([]);
        setSelectedScope("");
        setCollections([]);
        setSelectedCollection("");
      });
  }, [selectedBucket]);
 
  // Fetch collections whenever selected scope changes
  useEffect(() => {
    if (!selectedBucket || !selectedScope) {
      setCollections([]);
      setSelectedCollection("");
      return;
    }
 
    axios
      .get(`${COUCHBASE_API_BASE}/buckets/${selectedBucket}/scopes/${selectedScope}/collections`)
      .then((res) => {
        setCollections(res.data.collections || []);
        setSelectedCollection("");
      })
      .catch((err) => {
        console.error("Failed to fetch collections:", err.response?.data || err.message);
        setCollections([]);
        setSelectedCollection("");
      });
  }, [selectedBucket, selectedScope]);
 
  const handleMigration = async () => {
    if (!region || !selectedBucket || !selectedScope || !selectedCollection) {
      alert("Please fill all required fields.");
      return;
    }
 
    setShowProgress(true);
    setIsMigrating(true);
    setMigrationCompleted(false);
 
    const newMigrationId = `gemfire-${Date.now()}`;
    setMigrationId(newMigrationId);
 
    const migrationData = {
      region,
      bucket: selectedBucket,
      scope: selectedScope,
      collection: selectedCollection,
    };
    setMigrationData(migrationData);
 
    try {
      const migrationRequest = {
        regionName: region,
        bucketName: selectedBucket,
        scopeName: selectedScope,
        collectionName: selectedCollection,
      };
 
      console.log("Starting migration with ID:", newMigrationId);
      await axios.post(
        "http://localhost:8080/api/geode/transfer",
        migrationRequest,
        { headers: { "Content-Type": "application/json" }, timeout: 30000 }
      );
 
      console.log("Migration started successfully");
    } catch (error) {
      console.error("Migration failed:", error);
      const errorMessage = error.response?.data?.message || error.message || "Unknown error";
      alert(`Migration failed: ${errorMessage}`);
      setIsMigrating(false);
      setShowProgress(false);
    }
  };
 
  const handleMigrationEnd = (status) => {
    console.log("Migration ended with status:", status);
    setIsMigrating(false);
 
    if (status === "completed") {
      setMigrationCompleted(true);
      if (onMigrationComplete) onMigrationComplete();
    }
  };
 
  const resetMigration = () => {
    setShowProgress(false);
    setIsMigrating(false);
    setMigrationCompleted(false);
    setMigrationId(null);
  };
 
  const canStartMigration = () => {
    return !isMigrating && !migrationCompleted && region && selectedBucket && selectedScope && selectedCollection;
  };
 
  return (
    <div className="migration-container">
      <div className="database-panels">
        <div className="database-panel mongo-panel">
          <div className="panel-header">
            <h2>Source: Gemfire</h2>
          </div>
          <div className="form-group">
            <label>Region *</label>
            <input
              type="text"
              placeholder="Enter Gemfire Region"
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              disabled={isMigrating || migrationCompleted}
            />
          </div>
        </div>
 
        <div className="database-panel couchbase-panel">
          <div className="panel-header">
            <h2>Target: Couchbase</h2>
          </div>
 
          <div className="form-group">
            <label>Bucket *</label>
            <select
              value={selectedBucket}
              onChange={(e) => setSelectedBucket(e.target.value)}
              disabled={isMigrating || migrationCompleted}
            >
              <option value="" disabled>Select a bucket</option>
              {buckets.map((bucket) => (
                <option key={bucket} value={bucket}>{bucket}</option>
              ))}
            </select>
          </div>
 
          <div className="form-group">
            <label>Scope *</label>
            <select
              value={selectedScope}
              onChange={(e) => setSelectedScope(e.target.value)}
              disabled={!selectedBucket || isMigrating || migrationCompleted}
            >
              <option value="" disabled>Select a scope</option>
              {scopes.map((scope) => (
                <option key={scope} value={scope}>{scope}</option>
              ))}
            </select>
          </div>
 
          <div className="form-group">
            <label>Collection *</label>
            <select
              value={selectedCollection}
              onChange={(e) => setSelectedCollection(e.target.value)}
              disabled={!selectedScope || isMigrating || migrationCompleted}
            >
              <option value="" disabled>Select a collection</option>
              {collections.map((col) => (
                <option key={col} value={col}>{col}</option>
              ))}
            </select>
          </div>
        </div>
      </div>
 
      <div className="migration-controls">
        <button
          className={`migrate-button ${!canStartMigration() ? 'disabled' : ''}`}
          onClick={handleMigration}
          disabled={!canStartMigration()}
        >
          {isMigrating ? (
            <>
              <span className="spinner"></span>
              Migrating...
            </>
          ) : migrationCompleted ? (
            "Migrated"
          ) : (
            "Start Migration"
          )}
        </button>
 
        {/* ✅ Auto-refresh by forcing remount using key */}
        {showProgress && (
          <GemfireProgress
            key={migrationId}
            migrationId={migrationId}
            regionName={region}
            onMigrationEnd={handleMigrationEnd}
            migrationStarted={isMigrating}
          />
        )}
      </div>
    </div>
  );
};
 
export default GemfireMapping;
 
 