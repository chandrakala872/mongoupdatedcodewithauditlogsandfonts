

// import React, { useState, useEffect, useMemo } from 'react';
// import axios from 'axios';
// //import { useAuth0 } from '@auth0/auth0-react';
// import './Collection.css';
// import Migrationwebsocket from './Migrationwebsocket';
// import Function from './Function'; // Import the FunctionMigration component
 
// const API_BASE = 'http://localhost:8080/api/transfer';
 
// const prependAll = (arr) => (Array.isArray(arr) ? ['All', ...arr] : ['All']);
 
// export default function Collection() {
//   //const { getAccessTokenSilently } = useAuth0();
 
//   // MongoDB State
//   const [databases, setDatabases] = useState([]);
//   const [selectedDatabase, setSelectedDatabase] = useState('');
//   const [collections, setCollections] = useState(['All']);
//   const [selectedMongoCollections, setSelectedMongoCollections] = useState(['All']);
//   const [mongoSearchTerm, setMongoSearchTerm] = useState('');
 
//   // Couchbase State
//   const [buckets, setBuckets] = useState([]);
//   const [selectedBucket, setSelectedBucket] = useState('');
//   const [scopes, setScopes] = useState([]);
//   const [selectedScope, setSelectedScope] = useState('');
//   const [couchCollections, setCouchCollections] = useState(['All']);
//   const [selectedCouchCollections, setSelectedCouchCollections] = useState(['All']);
//   const [couchSearchTerm, setCouchSearchTerm] = useState('');
 
//   // Status / errors
//   const [error, setError] = useState(null);
//   const [isMigrating, setIsMigrating] = useState(false);
//   const [isLoading, setIsLoading] = useState(false);
//   const [lastRefresh, setLastRefresh] = useState(new Date());
//   const [migrationStarted, setMigrationStarted] = useState(false);
//   const [migrationCompleted, setMigrationCompleted] = useState(false);
 
//   // New state for showing function migration
//   const [showFunctionMigration, setShowFunctionMigration] = useState(false);
 
//   // ADD MIGRATION LOGS STATE
//   const [migrationLogs, setMigrationLogs] = useState([]);
 
//   // ✅ ADD STATE TO TRACK MIGRATION SESSION (for reset functionality)
//   const [migrationSessionId, setMigrationSessionId] = useState(null);
 
//   // const getAuthHeader = async () => {
//   //   const token = await getAccessTokenSilently();
//   //   return { Authorization: `Bearer ${token}` };
//   // };
 
//   const getAuthHeader = () => {
//   const token = localStorage.getItem('jwtToken');
//   if (!token) {
//     throw new Error('No JWT token found. Please login first.');
//   }
 
//   // Optional: also set it as a cookie if backend checks cookies
//   document.cookie = `jwtToken=${token}; path=/; secure; SameSite=Strict`;
 
//   return { Authorization: `Bearer ${token}` };
// };
 
 
//   // ✅ GENERATE NEW SESSION ID FOR RESET
//   const generateSessionId = () => {
//     return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
//   };
 
//   // Auto-refresh data every 5 seconds
//   useEffect(() => {
//     const refreshData = async () => {
//       if (isMigrating) return; // Don't refresh during migration
 
//       try {
//         setIsLoading(true);
//         const headers = await getAuthHeader();
 
//         // Refresh databases
//         const dbRes = await axios.get(`${API_BASE}/databases`, { headers });
//         if (Array.isArray(dbRes.data)) {
//           setDatabases(dbRes.data);
//           if (!selectedDatabase && dbRes.data.length) {
//             setSelectedDatabase(dbRes.data[0]);
//           }
//         }
 
//         // Refresh buckets
//         const bucketRes = await axios.get(`${API_BASE}/buckets`, { headers });
//         const bucketList = bucketRes.data?.buckets || [];
//         setBuckets(bucketList);
//         if (!selectedBucket && bucketList.length) {
//           setSelectedBucket(bucketList[0]);
//         }
 
//         setLastRefresh(new Date());
//       } catch (e) {
//   console.error('Auto-refresh error:', e);
//   if (e.response?.status === 401) {
//     localStorage.removeItem('jwtToken');
//     window.location.href = '/';  // redirect to login
//   }
// }
// finally {
//         setIsLoading(false);
//       }
//     };
 
//     // Initial load
//     refreshData();
 
//     // Set up interval for auto-refresh
//     const interval = setInterval(refreshData, 8000);
//     return () => clearInterval(interval);
//   }, [isMigrating, selectedDatabase, selectedBucket]);
 
//   // Refresh collections when database changes or on auto-refresh
//   useEffect(() => {
//     const fetchCollections = async () => {
//       if (!selectedDatabase) return;
     
//       try {
//         const headers = await getAuthHeader();
//         const res = await axios.get(
//           `${API_BASE}/databases/${encodeURIComponent(selectedDatabase)}/collections`,
//           { headers }
//         );
//         if (Array.isArray(res.data)) {
//           setCollections(prependAll(res.data));
//         }
//       } catch (e) {
//         console.error('Failed to refresh collections:', e);
//       }
//     };
 
//     fetchCollections();
   
//     // Set up interval for auto-refresh of collections
//     const interval = setInterval(fetchCollections, 5000);
//     return () => clearInterval(interval);
//   }, [selectedDatabase, lastRefresh]);
 
//   // Refresh scopes and collections when bucket changes or on auto-refresh
//   useEffect(() => {
//     const fetchBucketData = async () => {
//       if (!selectedBucket) return;
     
//       try {
//         const headers = await getAuthHeader();
//         await axios.post(
//           `${API_BASE}/select-bucket`,
//           null,
//           { headers, params: { bucketName: selectedBucket } }
//         );
//         const res = await axios.get(`${API_BASE}/couchbase-collections`, {
//           headers,
//           params: { bucketName: selectedBucket },
//         });
       
//         if (res.data && typeof res.data === 'object') {
//           const mapping = res.data;
//           const scopeList = Object.keys(mapping);
//           setScopes(scopeList);
         
//           if (!selectedScope && scopeList.length) {
//             setSelectedScope(scopeList[0]);
//           }
         
//           const activeScope = selectedScope || (scopeList.length ? scopeList[0] : '');
//           if (activeScope) {
//             setCouchCollections(prependAll(mapping[activeScope] || []));
//           }
//         }
//       } catch (e) {
//         console.error('Failed to refresh bucket data:', e);
//       }
//     };
 
//     fetchBucketData();
   
//     // Set up interval for auto-refresh of scopes and collections
//     const interval = setInterval(fetchBucketData, 5000);
//     return () => clearInterval(interval);
//   }, [selectedBucket, selectedScope, lastRefresh]);
 
//   // Filter collections based on search term
//   const filteredMongoCollections = useMemo(() => {
//     return collections.filter(collection =>
//       collection.toLowerCase().includes(mongoSearchTerm.toLowerCase())
//     );
//   }, [collections, mongoSearchTerm]);
 
//   const filteredCouchCollections = useMemo(() => {
//     return couchCollections.filter(collection =>
//       collection.toLowerCase().includes(couchSearchTerm.toLowerCase())
//     );
//   }, [couchCollections, couchSearchTerm]);
 
//   // Toggle MongoDB collection selection - UPDATED with proper "All" behavior
//   const toggleMongoCollection = (col) => {
//     if (col === 'All') {
//       if (selectedMongoCollections.includes('All')) {
//         // If "All" is already selected, deselect everything
//         setSelectedMongoCollections([]);
//       } else {
//         // If "All" is not selected, select "All" and all collections
//         setSelectedMongoCollections(['All', ...collections.filter(c => c !== 'All')]);
//       }
//     } else {
//       setSelectedMongoCollections((prev) => {
//         const withoutAll = prev.filter((c) => c !== 'All');
       
//         if (withoutAll.includes(col)) {
//           // Deselect this collection
//           const newSelection = withoutAll.filter((c) => c !== col);
         
//           // If no collections are selected, select "All"
//           if (newSelection.length === 0) {
//             return ['All'];
//           }
//           return newSelection;
//         } else {
//           // Select this collection
//           const newSelection = [...withoutAll, col];
         
//           // If all collections are selected, select "All" instead
//           if (newSelection.length === collections.filter(c => c !== 'All').length) {
//             return ['All'];
//           }
//           return newSelection;
//         }
//       });
//     }
//   };
 
//   // Toggle Couchbase collection selection - UPDATED with proper "All" behavior
//   const toggleCouchCollection = (col) => {
//     if (col === 'All') {
//       if (selectedCouchCollections.includes('All')) {
//         // If "All" is already selected, deselect everything
//         setSelectedCouchCollections([]);
//       } else {
//         // If "All" is not selected, select "All" and all collections
//         setSelectedCouchCollections(['All', ...couchCollections.filter(c => c !== 'All')]);
//       }
//     } else {
//       setSelectedCouchCollections((prev) => {
//         const withoutAll = prev.filter((c) => c !== 'All');
       
//         if (withoutAll.includes(col)) {
//           // Deselect this collection
//           const newSelection = withoutAll.filter((c) => c !== col);
         
//           // If no collections are selected, select "All"
//           if (newSelection.length === 0) {
//             return ['All'];
//           }
//           return newSelection;
//         } else {
//           // Select this collection
//           const newSelection = [...withoutAll, col];
         
//           // If all collections are selected, select "All" instead
//           if (newSelection.length === couchCollections.filter(c => c !== 'All').length) {
//             return ['All'];
//           }
//           return newSelection;
//         }
//       });
//     }
//   };
 
//   // Get effective collections to migrate (excluding 'All' if selected)
//   const effectiveMongoCollections = useMemo(() => {
//     if (selectedMongoCollections.includes('All')) {
//       return collections.filter((c) => c !== 'All');
//     }
//     return selectedMongoCollections;
//   }, [selectedMongoCollections, collections]);
 
//   const effectiveCouchCollections = useMemo(() => {
//     if (selectedCouchCollections.includes('All')) {
//       return couchCollections.filter((c) => c !== 'All');
//     }
//     return selectedCouchCollections;
//   }, [selectedCouchCollections, couchCollections]);
 
//   // ✅ RESET FUNCTION FOR FRESH MIGRATION
//   const resetMigration = () => {
//     console.log('🔄 RESETTING MIGRATION - Starting fresh session');
   
//     // Generate new session ID to force Migrationwebsocket to reset
//     const newSessionId = generateSessionId();
//     setMigrationSessionId(newSessionId);
   
//     // Reset migration states
//     setMigrationStarted(true); // Keep this true to show Migrationwebsocket
//     setMigrationCompleted(false);
//     setMigrationLogs([]);
   
//     console.log('✅ READY FOR FRESH MIGRATION - New Session ID:', newSessionId);
//   };
 
//   // Handle migration process - UPDATED WITH RESET LOGIC
//   const handleMigrate = async () => {
//     setError(null);
   
//     // Validation
//     if (!selectedDatabase) {
//       setError('Please select a MongoDB database');
//       return;
//     }
//     if (!effectiveMongoCollections.length) {
//       setError('Please select at least one MongoDB collection');
//       return;
//     }
//     if (!selectedBucket) {
//       setError('Please select a Couchbase bucket');
//       return;
//     }
//     if (!selectedScope) {
//       setError('Please select a Couchbase scope');
//       return;
//     }
//     if (!effectiveCouchCollections.length) {
//       setError('Please select at least one Couchbase collection');
//       return;
//     }
 
//     // ✅ RESET BEFORE STARTING NEW MIGRATION
//     resetMigration();
   
//     setIsMigrating(true);
   
//     const tokenHeader = await getAuthHeader();
 
//     try {
//       // Process each combination of source and target collections
//       for (const mongoCol of effectiveMongoCollections) {
//         for (const couchCol of effectiveCouchCollections) {
//           // Add "in progress" log
//           setMigrationLogs(prev => [...prev, `${mongoCol} → ${couchCol} migration in progress... ⏳`]);
 
//           const payload = {
//             mongoDatabase: selectedDatabase,
//             mongoCollection: mongoCol,
//             bucketName: selectedBucket,
//             scopeName: selectedScope,
//             collectionName: couchCol,
//             sessionId: migrationSessionId, // ✅ Send session ID to backend for proper tracking
//           };
 
//           try {
//             await axios.post(`${API_BASE}/transfer`, payload, {
//               headers: {
//                 ...tokenHeader,
//                 'Content-Type': 'application/json',
//               },
//             });
 
//             // Replace "in progress..." with "done ✅"
//             setMigrationLogs(prev => {
//               const updated = [...prev];
//               updated[updated.length - 1] = `${mongoCol} → ${couchCol} migration done ✅`;
//               return updated;
//             });
 
//           } catch (e) {
//             console.error(`Failed to migrate: ${mongoCol} → ${couchCol}`, e);
 
//             // Replace last one with failed ❌
//             setMigrationLogs(prev => {
//               const updated = [...prev];
//               updated[updated.length - 1] = `${mongoCol} → ${couchCol} FAILED ❌`;
//               return updated;
//             });
//           }
//         }
//       }
//     } finally {
//       setIsMigrating(false);
//       setMigrationCompleted(true);
//     }
//   };
 
//   // Toggle function migration view
//   const toggleFunctionMigration = () => {
//     setShowFunctionMigration(!showFunctionMigration);
//   };
 
//   return (
//     <div className="migration-container">
//       <div className="migration-header">
//         <div className="refresh-info">
//         </div>
//       </div>
 
//       <div className="migration-content">
//         <div className="database-panels">
//           {/* MongoDB Source Panel */}
//           <div className="database-panel mongo-panel">
//             <div className="panel-header">
//               <h2>Source: MongoDB</h2>
//             </div>
           
//             <div className="form-group">
//               <label>Database</label>
//               <select
//                 value={selectedDatabase}
//                 onChange={(e) => setSelectedDatabase(e.target.value)}
//                 disabled={isLoading || isMigrating}
//               >
//                 {databases.map((db) => (
//                   <option key={db} value={db}>{db}</option>
//                 ))}
//               </select>
//             </div>
 
//             <div className="form-group">
//               <label>Collections</label>
//               <div className="search-box">
//                 <input
//                   type="text"
//                   placeholder="Search collections..."
//                   value={mongoSearchTerm}
//                   onChange={(e) => setMongoSearchTerm(e.target.value)}
//                   disabled={isMigrating}
//                 />
//               </div>
//               <div className="collections-list">
//                 {filteredMongoCollections.map((col) => (
//                   <div key={col} className="collection-item">
//                     <label>
//                       <input
//                         type="checkbox"
//                         checked={selectedMongoCollections.includes(col)}
//                         onChange={() => toggleMongoCollection(col)}
//                         disabled={isMigrating}
//                       />
//                       <span>{col}</span>
//                     </label>
//                   </div>
//                 ))}
//               </div>
//               <div className="selection-hint">
//                 {selectedMongoCollections.includes('All')
//                   ? 'All collections selected'
//                   : `${selectedMongoCollections.filter(c => c !== 'All').length} selected`}
//               </div>
//             </div>
//           </div>
 
//           {/* Couchbase Target Panel */}
//           <div className="database-panel couchbase-panel">
//             <div className="panel-header">
//               <h2>Target: Couchbase</h2>
//             </div>
           
//             <div className="form-group">
//               <label>Bucket</label>
//               <select
//                 value={selectedBucket}
//                 onChange={(e) => setSelectedBucket(e.target.value)}
//                 disabled={isLoading || isMigrating}
//               >
//                 {buckets.map((b) => (
//                   <option key={b} value={b}>{b}</option>
//                 ))}
//               </select>
//             </div>
 
//             <div className="form-group">
//               <label>Scope</label>
//               <select
//                 value={selectedScope}
//                 onChange={(e) => setSelectedScope(e.target.value)}
//                 disabled={isLoading || isMigrating}
//               >
//                 {scopes.map((s) => (
//                   <option key={s} value={s}>{s}</option>
//                 ))}
//               </select>
//             </div>
 
//             <div className="form-group">
//               <label>Collections</label>
//               <div className="search-box">
//                 <input
//                   type="text"
//                   placeholder="Search collections..."
//                   value={couchSearchTerm}
//                   onChange={(e) => setCouchSearchTerm(e.target.value)}
//                   disabled={isMigrating}
//                 />
//               </div>
//               <div className="collections-list">
//                 {filteredCouchCollections.map((col) => (
//                   <div key={col} className="collection-item">
//                     <label>
//                       <input
//                         type="checkbox"
//                         checked={selectedCouchCollections.includes(col)}
//                         onChange={() => toggleCouchCollection(col)}
//                         disabled={isMigrating}
//                       />
//                       <span>{col}</span>
//                     </label>
//                   </div>
//                 ))}
//               </div>
//               <div className="selection-hint">
//                 {selectedCouchCollections.includes('All')
//                   ? 'All collections selected'
//                   : `${selectedCouchCollections.filter(c => c !== 'All').length} selected`}
//               </div>
//             </div>
//           </div>
//         </div>
 
//         {/* Migration Controls */}
//         <div className="migration-controls">
//           {error && <div className="error-message">{error}</div>}
         
//           <div className="button-row">
//             {/* ✅ Start Migration Button - NOW WITH RESET LOGIC */}
//             <button
//               onClick={handleMigrate}
//               disabled={isLoading || isMigrating}
//               className="migrate-button"
//             >
//               {isMigrating ? (
//                 <>
//                   <span className="spinner"></span>
//                   Migrating...
//                 </>
//               ) : 'Start Migration'}
//             </button>
 
//             {/* Migrate Functions Button - Always visible */}
//             <button
//               className="function-button"
//               onClick={toggleFunctionMigration}
//               disabled={isMigrating}
//             >
//               {showFunctionMigration ? 'Hide Functions' : 'Migrate Functions'}
//             </button>
//           </div>
 
//           {/* ADD MIGRATION PROGRESS LOGS */}
//           {migrationStarted && (
//             <div className="migration-log">
//               <h3>Migration Progress</h3>
//               <ul>
//                 {migrationLogs.map((log, idx) => (
//                   <li key={idx}>{log}</li>
//                 ))}
//               </ul>
//             </div>
//           )}
 
//           {/* Migration Progress - Existing WebSocket component */}
//           {migrationStarted && (
//             <Migrationwebsocket
//               key={migrationSessionId} // ✅ This forces Migrationwebsocket to reset when sessionId changes
//               migrationBatch={effectiveMongoCollections.flatMap(mongoCol =>
//                 effectiveCouchCollections.map(couchCol => ({
//                   source: {
//                     database: selectedDatabase,
//                     collection: mongoCol
//                   },
//                   target: {
//                     bucket: selectedBucket,
//                     scope: selectedScope,
//                     collection: couchCol
//                   }
//                 }))
//               )}
//             />
//           )}
//         </div>
 
//         {/* Function Migration Section */}
//         {showFunctionMigration && (
//           <div className="function-migration-section">
//             <Function
//               selectedDatabase={selectedDatabase}
//               selectedBucket={selectedBucket}
//               selectedScope={selectedScope}
//             />
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }
 
 








// new code after refresh option said 

// import React, { useState, useEffect, useMemo } from 'react';
// import axios from 'axios';
// //import { useAuth0 } from '@auth0/auth0-react';
// import './Collection.css';
// import Migrationwebsocket from './Migrationwebsocket';
// import Function from './Function'; // Import the FunctionMigration component

// const API_BASE = 'http://localhost:8080/api/transfer';

// const prependAll = (arr) => (Array.isArray(arr) ? ['All', ...arr] : ['All']);

// export default function Collection() {
//   //const { getAccessTokenSilently } = useAuth0();

//   // MongoDB State
//   const [databases, setDatabases] = useState([]);
//   const [selectedDatabase, setSelectedDatabase] = useState('');
//   const [collections, setCollections] = useState(['All']);
//   const [selectedMongoCollections, setSelectedMongoCollections] = useState(['All']);
//   const [mongoSearchTerm, setMongoSearchTerm] = useState('');

//   // Couchbase State
//   const [buckets, setBuckets] = useState([]);
//   const [selectedBucket, setSelectedBucket] = useState('');
//   const [scopes, setScopes] = useState([]);
//   const [selectedScope, setSelectedScope] = useState('');
//   const [couchCollections, setCouchCollections] = useState(['All']);
//   const [selectedCouchCollections, setSelectedCouchCollections] = useState(['All']);
//   const [couchSearchTerm, setCouchSearchTerm] = useState('');

//   // Status / errors
//   const [error, setError] = useState(null);
//   const [isMigrating, setIsMigrating] = useState(false);
//   const [isLoading, setIsLoading] = useState(false);
//   const [lastRefresh, setLastRefresh] = useState(new Date());
//   const [migrationStarted, setMigrationStarted] = useState(false);
//   const [migrationCompleted, setMigrationCompleted] = useState(false);

//   // New state for showing function migration
//   const [showFunctionMigration, setShowFunctionMigration] = useState(false);

//   // ADD MIGRATION LOGS STATE
//   const [migrationLogs, setMigrationLogs] = useState([]);

//   // ✅ ADD STATE TO TRACK MIGRATION SESSION (for reset functionality)
//   const [migrationSessionId, setMigrationSessionId] = useState(null);

//   // const getAuthHeader = async () => {
//   //   const token = await getAccessTokenSilently();
//   //   return { Authorization: `Bearer ${token}` };
//   // };

//   const getAuthHeader = () => {
//   const token = localStorage.getItem('jwtToken');
//   if (!token) {
//     throw new Error('No JWT token found. Please login first.');
//   }

//   // Optional: also set it as a cookie if backend checks cookies
//   document.cookie = `jwtToken=${token}; path=/; secure; SameSite=Strict`;

//   return { Authorization: `Bearer ${token}` };
// };

//   // ✅ GENERATE NEW SESSION ID FOR RESET
//   const generateSessionId = () => {
//     return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
//   };

//   // ✅ SMART REFRESH FUNCTION
//   const refreshAllData = async () => {
//     if (isMigrating) return;

//     try {
//       setIsLoading(true);
//       const headers = await getAuthHeader();

//       // Refresh databases
//       const dbRes = await axios.get(`${API_BASE}/databases`, { headers });
//       if (Array.isArray(dbRes.data)) {
//         setDatabases(dbRes.data);
//         if (!selectedDatabase && dbRes.data.length) {
//           setSelectedDatabase(dbRes.data[0]);
//         }
//       }

//       // Refresh buckets
//       const bucketRes = await axios.get(`${API_BASE}/buckets`, { headers });
//       const bucketList = bucketRes.data?.buckets || [];
//       setBuckets(bucketList);
//       if (!selectedBucket && bucketList.length) {
//         setSelectedBucket(bucketList[0]);
//       }

//       setLastRefresh(new Date());
//     } catch (e) {
//       console.error('Refresh error:', e);
//       if (e.response?.status === 401) {
//         localStorage.removeItem('jwtToken');
//         window.location.href = '/';
//       }
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   // ✅ INITIAL LOAD ONLY
//   useEffect(() => {
//     refreshAllData();
//   }, []); // Empty dependency array - load once on component mount

//   // ✅ REFRESH COLLECTIONS WHEN DATABASE CHANGES
//   useEffect(() => {
//     const fetchCollections = async () => {
//       if (!selectedDatabase) return;
     
//       try {
//         const headers = await getAuthHeader();
//         const res = await axios.get(
//           `${API_BASE}/databases/${encodeURIComponent(selectedDatabase)}/collections`,
//           { headers }
//         );
//         if (Array.isArray(res.data)) {
//           setCollections(prependAll(res.data));
//         }
//       } catch (e) {
//         console.error('Failed to refresh collections:', e);
//       }
//     };

//     fetchCollections();
//   }, [selectedDatabase]);

//   // ✅ REFRESH SCOPES AND COLLECTIONS WHEN BUCKET/SCOPE CHANGES
//   useEffect(() => {
//     const fetchBucketData = async () => {
//       if (!selectedBucket) return;
     
//       try {
//         const headers = await getAuthHeader();
//         await axios.post(
//           `${API_BASE}/select-bucket`,
//           null,
//           { headers, params: { bucketName: selectedBucket } }
//         );
//         const res = await axios.get(`${API_BASE}/couchbase-collections`, {
//           headers,
//           params: { bucketName: selectedBucket },
//         });
       
//         if (res.data && typeof res.data === 'object') {
//           const mapping = res.data;
//           const scopeList = Object.keys(mapping);
//           setScopes(scopeList);
         
//           if (!selectedScope && scopeList.length) {
//             setSelectedScope(scopeList[0]);
//           }
         
//           const activeScope = selectedScope || (scopeList.length ? scopeList[0] : '');
//           if (activeScope) {
//             setCouchCollections(prependAll(mapping[activeScope] || []));
//           }
//         }
//       } catch (e) {
//         console.error('Failed to refresh bucket data:', e);
//       }
//     };

//     fetchBucketData();
//   }, [selectedBucket, selectedScope]);

//   // ✅ AUTO-REFRESH AFTER MIGRATION COMPLETES (when new resources are created)
//   useEffect(() => {
//     if (migrationCompleted) {
//       console.log('🔄 Auto-refreshing data after migration completion');
//       refreshAllData();
      
//       // Also refresh collections for current selections
//       if (selectedDatabase) {
//         const refreshCollections = async () => {
//           try {
//             const headers = await getAuthHeader();
//             const res = await axios.get(
//               `${API_BASE}/databases/${encodeURIComponent(selectedDatabase)}/collections`,
//               { headers }
//             );
//             if (Array.isArray(res.data)) {
//               setCollections(prependAll(res.data));
//             }
//           } catch (e) {
//             console.error('Failed to refresh collections after migration:', e);
//           }
//         };
//         refreshCollections();
//       }

//       if (selectedBucket) {
//         const refreshBucketData = async () => {
//           try {
//             const headers = await getAuthHeader();
//             const res = await axios.get(`${API_BASE}/couchbase-collections`, {
//               headers,
//               params: { bucketName: selectedBucket },
//             });
           
//             if (res.data && typeof res.data === 'object') {
//               const mapping = res.data;
//               const scopeList = Object.keys(mapping);
//               setScopes(scopeList);
             
//               const activeScope = selectedScope || (scopeList.length ? scopeList[0] : '');
//               if (activeScope) {
//                 setCouchCollections(prependAll(mapping[activeScope] || []));
//               }
//             }
//           } catch (e) {
//             console.error('Failed to refresh bucket data after migration:', e);
//           }
//         };
//         refreshBucketData();
//       }

//       setMigrationCompleted(false);
//     }
//   }, [migrationCompleted]);

//   // ✅ AUTO-REFRESH WHEN FUNCTION MIGRATION OPENS/CLOSES (user might have created functions)
//   useEffect(() => {
//     if (showFunctionMigration) {
//       console.log('🔄 Refreshing data when function migration opens');
//       refreshAllData();
//     }
//   }, [showFunctionMigration]);

//   // Filter collections based on search term
//   const filteredMongoCollections = useMemo(() => {
//     return collections.filter(collection =>
//       collection.toLowerCase().includes(mongoSearchTerm.toLowerCase())
//     );
//   }, [collections, mongoSearchTerm]);

//   const filteredCouchCollections = useMemo(() => {
//     return couchCollections.filter(collection =>
//       collection.toLowerCase().includes(couchSearchTerm.toLowerCase())
//     );
//   }, [couchCollections, couchSearchTerm]);

//   // Toggle MongoDB collection selection - UPDATED with proper "All" behavior
//   const toggleMongoCollection = (col) => {
//     if (col === 'All') {
//       if (selectedMongoCollections.includes('All')) {
//         // If "All" is already selected, deselect everything
//         setSelectedMongoCollections([]);
//       } else {
//         // If "All" is not selected, select "All" and all collections
//         setSelectedMongoCollections(['All', ...collections.filter(c => c !== 'All')]);
//       }
//     } else {
//       setSelectedMongoCollections((prev) => {
//         const withoutAll = prev.filter((c) => c !== 'All');
       
//         if (withoutAll.includes(col)) {
//           // Deselect this collection
//           const newSelection = withoutAll.filter((c) => c !== col);
         
//           // If no collections are selected, select "All"
//           if (newSelection.length === 0) {
//             return ['All'];
//           }
//           return newSelection;
//         } else {
//           // Select this collection
//           const newSelection = [...withoutAll, col];
         
//           // If all collections are selected, select "All" instead
//           if (newSelection.length === collections.filter(c => c !== 'All').length) {
//             return ['All'];
//           }
//           return newSelection;
//         }
//       });
//     }
//   };

//   // Toggle Couchbase collection selection - UPDATED with proper "All" behavior
//   const toggleCouchCollection = (col) => {
//     if (col === 'All') {
//       if (selectedCouchCollections.includes('All')) {
//         // If "All" is already selected, deselect everything
//         setSelectedCouchCollections([]);
//       } else {
//         // If "All" is not selected, select "All" and all collections
//         setSelectedCouchCollections(['All', ...couchCollections.filter(c => c !== 'All')]);
//       }
//     } else {
//       setSelectedCouchCollections((prev) => {
//         const withoutAll = prev.filter((c) => c !== 'All');
       
//         if (withoutAll.includes(col)) {
//           // Deselect this collection
//           const newSelection = withoutAll.filter((c) => c !== col);
         
//           // If no collections are selected, select "All"
//           if (newSelection.length === 0) {
//             return ['All'];
//           }
//           return newSelection;
//         } else {
//           // Select this collection
//           const newSelection = [...withoutAll, col];
         
//           // If all collections are selected, select "All" instead
//           if (newSelection.length === couchCollections.filter(c => c !== 'All').length) {
//             return ['All'];
//           }
//           return newSelection;
//         }
//       });
//     }
//   };

//   // Get effective collections to migrate (excluding 'All' if selected)
//   const effectiveMongoCollections = useMemo(() => {
//     if (selectedMongoCollections.includes('All')) {
//       return collections.filter((c) => c !== 'All');
//     }
//     return selectedMongoCollections;
//   }, [selectedMongoCollections, collections]);

//   const effectiveCouchCollections = useMemo(() => {
//     if (selectedCouchCollections.includes('All')) {
//       return couchCollections.filter((c) => c !== 'All');
//     }
//     return selectedCouchCollections;
//   }, [selectedCouchCollections, couchCollections]);

//   // ✅ RESET FUNCTION FOR FRESH MIGRATION
//   const resetMigration = () => {
//     console.log('🔄 RESETTING MIGRATION - Starting fresh session');
   
//     // Generate new session ID to force Migrationwebsocket to reset
//     const newSessionId = generateSessionId();
//     setMigrationSessionId(newSessionId);
   
//     // Reset migration states
//     setMigrationStarted(true); // Keep this true to show Migrationwebsocket
//     setMigrationCompleted(false);
//     setMigrationLogs([]);
   
//     console.log('✅ READY FOR FRESH MIGRATION - New Session ID:', newSessionId);
//   };

//   // Handle migration process - UPDATED WITH RESET LOGIC
//   const handleMigrate = async () => {
//     setError(null);
   
//     // Validation
//     if (!selectedDatabase) {
//       setError('Please select a MongoDB database');
//       return;
//     }
//     if (!effectiveMongoCollections.length) {
//       setError('Please select at least one MongoDB collection');
//       return;
//     }
//     if (!selectedBucket) {
//       setError('Please select a Couchbase bucket');
//       return;
//     }
//     if (!selectedScope) {
//       setError('Please select a Couchbase scope');
//       return;
//     }
//     if (!effectiveCouchCollections.length) {
//       setError('Please select at least one Couchbase collection');
//       return;
//     }

//     // ✅ RESET BEFORE STARTING NEW MIGRATION
//     resetMigration();
   
//     setIsMigrating(true);
   
//     const tokenHeader = await getAuthHeader();

//     try {
//       // Process each combination of source and target collections
//       for (const mongoCol of effectiveMongoCollections) {
//         for (const couchCol of effectiveCouchCollections) {
//           // Add "in progress" log
//           setMigrationLogs(prev => [...prev, `${mongoCol} → ${couchCol} migration in progress... ⏳`]);

//           const payload = {
//             mongoDatabase: selectedDatabase,
//             mongoCollection: mongoCol,
//             bucketName: selectedBucket,
//             scopeName: selectedScope,
//             collectionName: couchCol,
//             sessionId: migrationSessionId, // ✅ Send session ID to backend for proper tracking
//           };

//           try {
//             await axios.post(`${API_BASE}/transfer`, payload, {
//               headers: {
//                 ...tokenHeader,
//                 'Content-Type': 'application/json',
//               },
//             });

//             // Replace "in progress..." with "done ✅"
//             setMigrationLogs(prev => {
//               const updated = [...prev];
//               updated[updated.length - 1] = `${mongoCol} → ${couchCol} migration done ✅`;
//               return updated;
//             });

//           } catch (e) {
//             console.error(`Failed to migrate: ${mongoCol} → ${couchCol}`, e);

//             // Replace last one with failed ❌
//             setMigrationLogs(prev => {
//               const updated = [...prev];
//               updated[updated.length - 1] = `${mongoCol} → ${couchCol} FAILED ❌`;
//               return updated;
//             });
//           }
//         }
//       }
//     } finally {
//       setIsMigrating(false);
//       setMigrationCompleted(true); // This will trigger auto-refresh
//     }
//   };

//   // Toggle function migration view
//   const toggleFunctionMigration = () => {
//     setShowFunctionMigration(!showFunctionMigration);
//   };

//   return (
//     <div className="migration-container">
//       <div className="migration-header">
//         <div className="refresh-info">
//           {/* Removed Refresh Button - Auto-refresh happens smartly */}
//         </div>
//       </div>

//       <div className="migration-content">
//         <div className="database-panels">
//           {/* MongoDB Source Panel */}
//           <div className="database-panel mongo-panel">
//             <div className="panel-header">
//               <h2>Source: MongoDB</h2>
//             </div>
           
//             <div className="form-group">
//               <label>Database</label>
//               <select
//                 value={selectedDatabase}
//                 onChange={(e) => setSelectedDatabase(e.target.value)}
//                 disabled={isLoading || isMigrating}
//               >
//                 {databases.map((db) => (
//                   <option key={db} value={db}>{db}</option>
//                 ))}
//               </select>
//             </div>

//             <div className="form-group">
//               <label>Collections</label>
//               <div className="search-box">
//                 <input
//                   type="text"
//                   placeholder="Search collections..."
//                   value={mongoSearchTerm}
//                   onChange={(e) => setMongoSearchTerm(e.target.value)}
//                   disabled={isMigrating}
//                 />
//               </div>
//               <div className="collections-list">
//                 {filteredMongoCollections.map((col) => (
//                   <div key={col} className="collection-item">
//                     <label>
//                       <input
//                         type="checkbox"
//                         checked={selectedMongoCollections.includes(col)}
//                         onChange={() => toggleMongoCollection(col)}
//                         disabled={isMigrating}
//                       />
//                       <span>{col}</span>
//                     </label>
//                   </div>
//                 ))}
//               </div>
//               <div className="selection-hint">
//                 {selectedMongoCollections.includes('All')
//                   ? 'All collections selected'
//                   : `${selectedMongoCollections.filter(c => c !== 'All').length} selected`}
//               </div>
//             </div>
//           </div>

//           {/* Couchbase Target Panel */}
//           <div className="database-panel couchbase-panel">
//             <div className="panel-header">
//               <h2>Target: Couchbase</h2>
//             </div>
           
//             <div className="form-group">
//               <label>Bucket</label>
//               <select
//                 value={selectedBucket}
//                 onChange={(e) => setSelectedBucket(e.target.value)}
//                 disabled={isLoading || isMigrating}
//               >
//                 {buckets.map((b) => (
//                   <option key={b} value={b}>{b}</option>
//                 ))}
//               </select>
//             </div>

//             <div className="form-group">
//               <label>Scope</label>
//               <select
//                 value={selectedScope}
//                 onChange={(e) => setSelectedScope(e.target.value)}
//                 disabled={isLoading || isMigrating}
//               >
//                 {scopes.map((s) => (
//                   <option key={s} value={s}>{s}</option>
//                 ))}
//               </select>
//             </div>

//             <div className="form-group">
//               <label>Collections</label>
//               <div className="search-box">
//                 <input
//                   type="text"
//                   placeholder="Search collections..."
//                   value={couchSearchTerm}
//                   onChange={(e) => setCouchSearchTerm(e.target.value)}
//                   disabled={isMigrating}
//                 />
//               </div>
//               <div className="collections-list">
//                 {filteredCouchCollections.map((col) => (
//                   <div key={col} className="collection-item">
//                     <label>
//                       <input
//                         type="checkbox"
//                         checked={selectedCouchCollections.includes(col)}
//                         onChange={() => toggleCouchCollection(col)}
//                         disabled={isMigrating}
//                       />
//                       <span>{col}</span>
//                     </label>
//                   </div>
//                 ))}
//               </div>
//               <div className="selection-hint">
//                 {selectedCouchCollections.includes('All')
//                   ? 'All collections selected'
//                   : `${selectedCouchCollections.filter(c => c !== 'All').length} selected`}
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Migration Controls */}
//         <div className="migration-controls">
//           {error && <div className="error-message">{error}</div>}
         
//           <div className="button-row">
//             {/* ✅ Start Migration Button - NOW WITH RESET LOGIC */}
//             <button
//               onClick={handleMigrate}
//               disabled={isLoading || isMigrating}
//               className="migrate-button"
//             >
//               {isMigrating ? (
//                 <>
//                   <span className="spinner"></span>
//                   Migrating...
//                 </>
//               ) : 'Start Migration'}
//             </button>

//             {/* Migrate Functions Button - Always visible */}
//             <button
//               className="function-button"
//               onClick={toggleFunctionMigration}
//               disabled={isMigrating}
//             >
//               {showFunctionMigration ? 'Hide Functions' : 'Migrate Functions'}
//             </button>
//           </div>

//           {/* ADD MIGRATION PROGRESS LOGS */}
//           {migrationStarted && (
//             <div className="migration-log">
//               <h3>Migration Progress</h3>
//               <ul>
//                 {migrationLogs.map((log, idx) => (
//                   <li key={idx}>{log}</li>
//                 ))}
//               </ul>
//             </div>
//           )}

//           {/* Migration Progress - Existing WebSocket component */}
//           {migrationStarted && (
//             <Migrationwebsocket
//               key={migrationSessionId} // ✅ This forces Migrationwebsocket to reset when sessionId changes
//               migrationBatch={effectiveMongoCollections.flatMap(mongoCol =>
//                 effectiveCouchCollections.map(couchCol => ({
//                   source: {
//                     database: selectedDatabase,
//                     collection: mongoCol
//                   },
//                   target: {
//                     bucket: selectedBucket,
//                     scope: selectedScope,
//                     collection: couchCol
//                   }
//                 }))
//               )}
//             />
//           )}
//         </div>

//         {/* Function Migration Section */}
//         {showFunctionMigration && (
//           <div className="function-migration-section">
//             <Function
//               selectedDatabase={selectedDatabase}
//               selectedBucket={selectedBucket}
//               selectedScope={selectedScope}
//             />
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }





// it is working with autorefresh with less audit logs


import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import './Collection.css';
import Migrationwebsocket from './Migrationwebsocket';
import Function from './Function';

const API_BASE = 'http://localhost:8080/api/transfer';

const prependAll = (arr) => (Array.isArray(arr) ? ['All', ...arr] : ['All']);

export default function Collection() {
  // MongoDB State
  const [databases, setDatabases] = useState([]);
  const [selectedDatabase, setSelectedDatabase] = useState('');
  const [collections, setCollections] = useState(['All']);
  const [selectedMongoCollections, setSelectedMongoCollections] = useState(['All']);
  const [mongoSearchTerm, setMongoSearchTerm] = useState('');

  // Couchbase State
  const [buckets, setBuckets] = useState([]);
  const [selectedBucket, setSelectedBucket] = useState('');
  const [scopes, setScopes] = useState([]);
  const [selectedScope, setSelectedScope] = useState('');
  const [couchCollections, setCouchCollections] = useState(['All']);
  const [selectedCouchCollections, setSelectedCouchCollections] = useState(['All']);
  const [couchSearchTerm, setCouchSearchTerm] = useState('');

  // Status / errors
  const [error, setError] = useState(null);
  const [isMigrating, setIsMigrating] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [lastRefresh, setLastRefresh] = useState(new Date());
  const [migrationStarted, setMigrationStarted] = useState(false);
  const [migrationCompleted, setMigrationCompleted] = useState(false);

  // New state for showing function migration
  const [showFunctionMigration, setShowFunctionMigration] = useState(false);

  // ADD MIGRATION LOGS STATE
  const [migrationLogs, setMigrationLogs] = useState([]);

  // ✅ ADD STATE TO TRACK MIGRATION SESSION (for reset functionality)
  const [migrationSessionId, setMigrationSessionId] = useState(null);

  // ✅ ADD STATE FOR DROPDOWN REFRESH
  const [activeDropdown, setActiveDropdown] = useState(null); // 'databases', 'buckets', 'scopes'

  // ✅ ADD STATE FOR COLLECTIONS SEARCH REFRESH
  const [activeSearch, setActiveSearch] = useState(null); // 'mongoCollections', 'couchbaseCollections'

  const getAuthHeader = () => {
    const token = localStorage.getItem('jwtToken');
    if (!token) {
      throw new Error('No JWT token found. Please login first.');
    }

    document.cookie = `jwtToken=${token}; path=/; secure; SameSite=Strict`;
    return { Authorization: `Bearer ${token}` };
  };

  // ✅ GENERATE NEW SESSION ID FOR RESET
  const generateSessionId = () => {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  };

  // ✅ SMART REFRESH FUNCTION
  const refreshAllData = async () => {
    if (isMigrating) return;

    try {
      setIsLoading(true);
      const headers = await getAuthHeader();

      // Refresh databases
      const dbRes = await axios.get(`${API_BASE}/databases`, { headers });
      if (Array.isArray(dbRes.data)) {
        setDatabases(dbRes.data);
        if (!selectedDatabase && dbRes.data.length) {
          setSelectedDatabase(dbRes.data[0]);
        }
      }

      // Refresh buckets
      const bucketRes = await axios.get(`${API_BASE}/buckets`, { headers });
      const bucketList = bucketRes.data?.buckets || [];
      setBuckets(bucketList);
      if (!selectedBucket && bucketList.length) {
        setSelectedBucket(bucketList[0]);
      }

      setLastRefresh(new Date());
    } catch (e) {
      console.error('Refresh error:', e);
      if (e.response?.status === 401) {
        localStorage.removeItem('jwtToken');
        window.location.href = '/';
      }
    } finally {
      setIsLoading(false);
    }
  };

  // ✅ TARGETED REFRESH FUNCTIONS (SILENT - NO AUDIT LOGS)
  const refreshDatabasesOnly = async () => {
    try {
      const headers = await getAuthHeader();
      const dbRes = await axios.get(`${API_BASE}/databases`, { headers });
      if (Array.isArray(dbRes.data)) {
        setDatabases(dbRes.data);
      }
    } catch (e) {
      console.error('Database refresh error:', e);
    }
  };

  const refreshBucketsOnly = async () => {
    try {
      const headers = await getAuthHeader();
      const bucketRes = await axios.get(`${API_BASE}/buckets`, { headers });
      const bucketList = bucketRes.data?.buckets || [];
      setBuckets(bucketList);
    } catch (e) {
      console.error('Bucket refresh error:', e);
    }
  };

  const refreshScopesCollectionsOnly = async () => {
    if (!selectedBucket) return;
    try {
      const headers = await getAuthHeader();
      const res = await axios.get(`${API_BASE}/couchbase-collections`, {
        headers,
        params: { bucketName: selectedBucket },
      });
      if (res.data && typeof res.data === 'object') {
        const mapping = res.data;
        const scopeList = Object.keys(mapping);
        setScopes(scopeList);
        const activeScope = selectedScope || (scopeList.length ? scopeList[0] : '');
        if (activeScope) {
          setCouchCollections(prependAll(mapping[activeScope] || []));
        }
      }
    } catch (e) {
      console.error('Scope/collection refresh error:', e);
    }
  };

  // ✅ REFRESH MONGODB COLLECTIONS ONLY
  const refreshMongoCollectionsOnly = async () => {
    if (!selectedDatabase) return;
    
    try {
      const headers = await getAuthHeader();
      const res = await axios.get(
        `${API_BASE}/databases/${encodeURIComponent(selectedDatabase)}/collections`,
        { headers }
      );
      if (Array.isArray(res.data)) {
        setCollections(prependAll(res.data));
      }
    } catch (e) {
      console.error('Failed to refresh MongoDB collections:', e);
    }
  };

  // ✅ REFRESH COUCHBASE COLLECTIONS ONLY
  const refreshCouchbaseCollectionsOnly = async () => {
    if (!selectedBucket || !selectedScope) return;
    
    try {
      const headers = await getAuthHeader();
      const res = await axios.get(`${API_BASE}/couchbase-collections`, {
        headers,
        params: { bucketName: selectedBucket },
      });
      
      if (res.data && typeof res.data === 'object') {
        const mapping = res.data;
        const activeScope = selectedScope;
        if (activeScope && mapping[activeScope]) {
          setCouchCollections(prependAll(mapping[activeScope] || []));
        }
      }
    } catch (e) {
      console.error('Failed to refresh Couchbase collections:', e);
    }
  };

  // ✅ 10-SECOND REFRESH ONLY WHILE DROPDOWN ACTIVE
  useEffect(() => {
    if (!activeDropdown) return;

    const interval = setInterval(() => {
      if (activeDropdown === 'databases') {
        refreshDatabasesOnly();
      } else if (activeDropdown === 'buckets') {
        refreshBucketsOnly();
      } else if (activeDropdown === 'scopes') {
        refreshScopesCollectionsOnly();
      }
    }, 10000); // Every 10 seconds

    return () => clearInterval(interval);
  }, [activeDropdown]);

  // ✅ 10-SECOND REFRESH ONLY WHILE SEARCH BOX ACTIVE
  useEffect(() => {
    if (!activeSearch) return;

    const interval = setInterval(() => {
      if (activeSearch === 'mongoCollections') {
        refreshMongoCollectionsOnly();
      } else if (activeSearch === 'couchbaseCollections') {
        refreshCouchbaseCollectionsOnly();
      }
    }, 10000);

    return () => clearInterval(interval);
  }, [activeSearch]);

  // ✅ INITIAL LOAD ONLY
  useEffect(() => {
    refreshAllData();
  }, []);

  // ✅ REFRESH COLLECTIONS WHEN DATABASE CHANGES
  useEffect(() => {
    const fetchCollections = async () => {
      if (!selectedDatabase) return;
     
      try {
        const headers = await getAuthHeader();
        const res = await axios.get(
          `${API_BASE}/databases/${encodeURIComponent(selectedDatabase)}/collections`,
          { headers }
        );
        if (Array.isArray(res.data)) {
          setCollections(prependAll(res.data));
        }
      } catch (e) {
        console.error('Failed to refresh collections:', e);
      }
    };

    fetchCollections();
  }, [selectedDatabase]);

  // ✅ REFRESH SCOPES AND COLLECTIONS WHEN BUCKET/SCOPE CHANGES
  useEffect(() => {
    const fetchBucketData = async () => {
      if (!selectedBucket) return;
     
      try {
        const headers = await getAuthHeader();
        await axios.post(
          `${API_BASE}/select-bucket`,
          null,
          { headers, params: { bucketName: selectedBucket } }
        );
        const res = await axios.get(`${API_BASE}/couchbase-collections`, {
          headers,
          params: { bucketName: selectedBucket },
        });
       
        if (res.data && typeof res.data === 'object') {
          const mapping = res.data;
          const scopeList = Object.keys(mapping);
          setScopes(scopeList);
         
          if (!selectedScope && scopeList.length) {
            setSelectedScope(scopeList[0]);
          }
         
          const activeScope = selectedScope || (scopeList.length ? scopeList[0] : '');
          if (activeScope) {
            setCouchCollections(prependAll(mapping[activeScope] || []));
          }
        }
      } catch (e) {
        console.error('Failed to refresh bucket data:', e);
      }
    };

    fetchBucketData();
  }, [selectedBucket, selectedScope]);

  // ✅ AUTO-REFRESH AFTER MIGRATION COMPLETES
  useEffect(() => {
    if (migrationCompleted) {
      console.log('🔄 Auto-refreshing data after migration completion');
      refreshAllData();
      
      if (selectedDatabase) {
        const refreshCollections = async () => {
          try {
            const headers = await getAuthHeader();
            const res = await axios.get(
              `${API_BASE}/databases/${encodeURIComponent(selectedDatabase)}/collections`,
              { headers }
            );
            if (Array.isArray(res.data)) {
              setCollections(prependAll(res.data));
            }
          } catch (e) {
            console.error('Failed to refresh collections after migration:', e);
          }
        };
        refreshCollections();
      }

      if (selectedBucket) {
        const refreshBucketData = async () => {
          try {
            const headers = await getAuthHeader();
            const res = await axios.get(`${API_BASE}/couchbase-collections`, {
              headers,
              params: { bucketName: selectedBucket },
            });
           
            if (res.data && typeof res.data === 'object') {
              const mapping = res.data;
              const scopeList = Object.keys(mapping);
              setScopes(scopeList);
             
              const activeScope = selectedScope || (scopeList.length ? scopeList[0] : '');
              if (activeScope) {
                setCouchCollections(prependAll(mapping[activeScope] || []));
              }
            }
          } catch (e) {
            console.error('Failed to refresh bucket data after migration:', e);
          }
        };
        refreshBucketData();
      }

      setMigrationCompleted(false);
    }
  }, [migrationCompleted]);

  // ✅ AUTO-REFRESH WHEN FUNCTION MIGRATION OPENS/CLOSES
  useEffect(() => {
    if (showFunctionMigration) {
      console.log('🔄 Refreshing data when function migration opens');
      refreshAllData();
    }
  }, [showFunctionMigration]);

  // Filter collections based on search term
  const filteredMongoCollections = useMemo(() => {
    return collections.filter(collection =>
      collection.toLowerCase().includes(mongoSearchTerm.toLowerCase())
    );
  }, [collections, mongoSearchTerm]);

  const filteredCouchCollections = useMemo(() => {
    return couchCollections.filter(collection =>
      collection.toLowerCase().includes(couchSearchTerm.toLowerCase())
    );
  }, [couchCollections, couchSearchTerm]);

  // Toggle MongoDB collection selection
  const toggleMongoCollection = (col) => {
    if (col === 'All') {
      if (selectedMongoCollections.includes('All')) {
        setSelectedMongoCollections([]);
      } else {
        setSelectedMongoCollections(['All', ...collections.filter(c => c !== 'All')]);
      }
    } else {
      setSelectedMongoCollections((prev) => {
        const withoutAll = prev.filter((c) => c !== 'All');
       
        if (withoutAll.includes(col)) {
          const newSelection = withoutAll.filter((c) => c !== col);
          if (newSelection.length === 0) {
            return ['All'];
          }
          return newSelection;
        } else {
          const newSelection = [...withoutAll, col];
          if (newSelection.length === collections.filter(c => c !== 'All').length) {
            return ['All'];
          }
          return newSelection;
        }
      });
    }
  };

  // Toggle Couchbase collection selection
  const toggleCouchCollection = (col) => {
    if (col === 'All') {
      if (selectedCouchCollections.includes('All')) {
        setSelectedCouchCollections([]);
      } else {
        setSelectedCouchCollections(['All', ...couchCollections.filter(c => c !== 'All')]);
      }
    } else {
      setSelectedCouchCollections((prev) => {
        const withoutAll = prev.filter((c) => c !== 'All');
       
        if (withoutAll.includes(col)) {
          const newSelection = withoutAll.filter((c) => c !== col);
          if (newSelection.length === 0) {
            return ['All'];
          }
          return newSelection;
        } else {
          const newSelection = [...withoutAll, col];
          if (newSelection.length === couchCollections.filter(c => c !== 'All').length) {
            return ['All'];
          }
          return newSelection;
        }
      });
    }
  };

  // Get effective collections to migrate
  const effectiveMongoCollections = useMemo(() => {
    if (selectedMongoCollections.includes('All')) {
      return collections.filter((c) => c !== 'All');
    }
    return selectedMongoCollections;
  }, [selectedMongoCollections, collections]);

  const effectiveCouchCollections = useMemo(() => {
    if (selectedCouchCollections.includes('All')) {
      return couchCollections.filter((c) => c !== 'All');
    }
    return selectedCouchCollections;
  }, [selectedCouchCollections, couchCollections]);

  // ✅ RESET FUNCTION FOR FRESH MIGRATION
  const resetMigration = () => {
    console.log('🔄 RESETTING MIGRATION - Starting fresh session');
    const newSessionId = generateSessionId();
    setMigrationSessionId(newSessionId);
    setMigrationStarted(true);
    setMigrationCompleted(false);
    setMigrationLogs([]);
    console.log('✅ READY FOR FRESH MIGRATION - New Session ID:', newSessionId);
  };

  // Handle migration process
  const handleMigrate = async () => {
    setError(null);
   
    if (!selectedDatabase) {
      setError('Please select a MongoDB database');
      return;
    }
    if (!effectiveMongoCollections.length) {
      setError('Please select at least one MongoDB collection');
      return;
    }
    if (!selectedBucket) {
      setError('Please select a Couchbase bucket');
      return;
    }
    if (!selectedScope) {
      setError('Please select a Couchbase scope');
      return;
    }
    if (!effectiveCouchCollections.length) {
      setError('Please select at least one Couchbase collection');
      return;
    }

    resetMigration();
    setIsMigrating(true);
    const tokenHeader = await getAuthHeader();

    try {
      for (const mongoCol of effectiveMongoCollections) {
        for (const couchCol of effectiveCouchCollections) {
          setMigrationLogs(prev => [...prev, `${mongoCol} → ${couchCol} migration in progress... ⏳`]);

          const payload = {
            mongoDatabase: selectedDatabase,
            mongoCollection: mongoCol,
            bucketName: selectedBucket,
            scopeName: selectedScope,
            collectionName: couchCol,
            sessionId: migrationSessionId,
          };

          try {
            await axios.post(`${API_BASE}/transfer`, payload, {
              headers: {
                ...tokenHeader,
                'Content-Type': 'application/json',
              },
            });

            setMigrationLogs(prev => {
              const updated = [...prev];
              updated[updated.length - 1] = `${mongoCol} → ${couchCol} migration done ✅`;
              return updated;
            });

          } catch (e) {
            console.error(`Failed to migrate: ${mongoCol} → ${couchCol}`, e);
            setMigrationLogs(prev => {
              const updated = [...prev];
              updated[updated.length - 1] = `${mongoCol} → ${couchCol} FAILED ❌`;
              return updated;
            });
          }
        }
      }
    } finally {
      setIsMigrating(false);
      setMigrationCompleted(true);
    }
  };

  // Toggle function migration view
  const toggleFunctionMigration = () => {
    setShowFunctionMigration(!showFunctionMigration);
  };

  return (
    <div className="migration-container">
      <div className="migration-header">
        <div className="refresh-info">
          {/* Removed Refresh Button - Auto-refresh happens smartly */}
        </div>
      </div>

      <div className="migration-content">
        <div className="database-panels">
          {/* MongoDB Source Panel */}
          <div className="database-panel mongo-panel">
            <div className="panel-header">
              <h2>Source: MongoDB</h2>
            </div>
           
            <div className="form-group">
              <label>Database</label>
              <select
                value={selectedDatabase}
                onChange={(e) => {
                  setSelectedDatabase(e.target.value);
                  setActiveDropdown(null);
                }}
                onFocus={() => {
                  setActiveDropdown('databases');
                  refreshDatabasesOnly();
                }}
                onBlur={() => setActiveDropdown(null)}
                disabled={isLoading || isMigrating}
              >
                {databases.map((db) => (
                  <option key={db} value={db}>{db}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Collections</label>
              <div className="search-box">
                <input
                  type="text"
                  placeholder="Search collections..."
                  value={mongoSearchTerm}
                  onChange={(e) => setMongoSearchTerm(e.target.value)}
                  onFocus={() => {
                    setActiveSearch('mongoCollections');
                    refreshMongoCollectionsOnly();
                  }}
                  onBlur={() => setActiveSearch(null)}
                  disabled={isMigrating}
                />
              </div>
              <div className="collections-list">
                {filteredMongoCollections.map((col) => (
                  <div key={col} className="collection-item">
                    <label>
                      <input
                        type="checkbox"
                        checked={selectedMongoCollections.includes(col)}
                        onChange={() => toggleMongoCollection(col)}
                        disabled={isMigrating}
                      />
                      <span>{col}</span>
                    </label>
                  </div>
                ))}
              </div>
              <div className="selection-hint">
                {selectedMongoCollections.includes('All')
                  ? 'All collections selected'
                  : `${selectedMongoCollections.filter(c => c !== 'All').length} selected`}
              </div>
            </div>
          </div>

          {/* Couchbase Target Panel */}
          <div className="database-panel couchbase-panel">
            <div className="panel-header">
              <h2>Target: Couchbase</h2>
            </div>
           
            <div className="form-group">
              <label>Bucket</label>
              <select
                value={selectedBucket}
                onChange={(e) => {
                  setSelectedBucket(e.target.value);
                  setActiveDropdown(null);
                }}
                onFocus={() => {
                  setActiveDropdown('buckets');
                  refreshBucketsOnly();
                }}
                onBlur={() => setActiveDropdown(null)}
                disabled={isLoading || isMigrating}
              >
                {buckets.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Scope</label>
              <select
                value={selectedScope}
                onChange={(e) => {
                  setSelectedScope(e.target.value);
                  setActiveDropdown(null);
                }}
                onFocus={() => {
                  setActiveDropdown('scopes');
                  refreshScopesCollectionsOnly();
                }}
                onBlur={() => setActiveDropdown(null)}
                disabled={isLoading || isMigrating}
              >
                {scopes.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Collections</label>
              <div className="search-box">
                <input
                  type="text"
                  placeholder="Search collections..."
                  value={couchSearchTerm}
                  onChange={(e) => setCouchSearchTerm(e.target.value)}
                  onFocus={() => {
                    setActiveSearch('couchbaseCollections');
                    refreshCouchbaseCollectionsOnly();
                  }}
                  onBlur={() => setActiveSearch(null)}
                  disabled={isMigrating}
                />
              </div>
              <div className="collections-list">
                {filteredCouchCollections.map((col) => (
                  <div key={col} className="collection-item">
                    <label>
                      <input
                        type="checkbox"
                        checked={selectedCouchCollections.includes(col)}
                        onChange={() => toggleCouchCollection(col)}
                        disabled={isMigrating}
                      />
                      <span>{col}</span>
                    </label>
                  </div>
                ))}
              </div>
              <div className="selection-hint">
                {selectedCouchCollections.includes('All')
                  ? 'All collections selected'
                  : `${selectedCouchCollections.filter(c => c !== 'All').length} selected`}
              </div>
            </div>
          </div>
        </div>

        {/* Migration Controls */}
        <div className="migration-controls">
          {error && <div className="error-message">{error}</div>}
         
          <div className="button-row">
            <button
              onClick={handleMigrate}
              disabled={isLoading || isMigrating}
              className="migrate-button"
            >
              {isMigrating ? (
                <>
                  <span className="spinner"></span>
                  Migrating...
                </>
              ) : 'Start Migration'}
            </button>

            <button
              className="function-button"
              onClick={toggleFunctionMigration}
              disabled={isMigrating}
            >
              {showFunctionMigration ? 'Hide Functions' : 'Migrate Functions'}
            </button>
          </div>

          {/* ADD MIGRATION PROGRESS LOGS */}
          {migrationStarted && (
            <div className="migration-log">
              <h3>Migration Progress</h3>
              <ul>
                {migrationLogs.map((log, idx) => (
                  <li key={idx}>{log}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Migration Progress - Existing WebSocket component */}
          {migrationStarted && (
            <Migrationwebsocket
              key={migrationSessionId}
              migrationBatch={effectiveMongoCollections.flatMap(mongoCol =>
                effectiveCouchCollections.map(couchCol => ({
                  source: {
                    database: selectedDatabase,
                    collection: mongoCol
                  },
                  target: {
                    bucket: selectedBucket,
                    scope: selectedScope,
                    collection: couchCol
                  }
                }))
              )}
            />
          )}
        </div>

        {/* Function Migration Section */}
        {showFunctionMigration && (
          <div className="function-migration-section">
            <Function
              selectedDatabase={selectedDatabase}
              selectedBucket={selectedBucket}
              selectedScope={selectedScope}
            />
          </div>
        )}
      </div>
    </div>
  );
}