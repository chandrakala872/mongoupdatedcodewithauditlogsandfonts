
// // last updated code 

// import React, { useEffect, useState, useCallback, useRef } from 'react';
// import axios from 'axios';
// import { useAuth0 } from '@auth0/auth0-react';
// import './Function.css';
// import FunctionProgressBar from './FunctionProgressbar';
 
// const API_BASE = 'http://localhost:8080/api/transfer';
 
// export default function UnifiedFunctionTransfer() {
//   const { getAccessTokenSilently } = useAuth0();
 
//   // Connection & selection state
//   const [mongoDatabase, setMongoDatabase] = useState('');
//   const [mongoDatabases, setMongoDatabases] = useState([]);
//   const [mongoCollections, setMongoCollections] = useState([]);
//   const [selectedCollection, setSelectedCollection] = useState('');
 
//   const [couchbaseBucket, setCouchbaseBucket] = useState(
//     () => sessionStorage.getItem('couchbaseBucket') || ''
//   );
//   const [couchbaseBuckets, setCouchbaseBuckets] = useState([]);
//   const [couchbaseScope, setCouchbaseScope] = useState(
//     () => sessionStorage.getItem('couchbaseScope') || ''
//   );
//   const [couchbaseScopes, setCouchbaseScopes] = useState([]);
 
//   const [functions, setFunctions] = useState([]);
//   const [selectedFunction, setSelectedFunction] = useState('');
//   const [selectedFunctions, setSelectedFunctions] = useState([]);
 
//   // UI feedback
//   const [statusMessage, setStatusMessage] = useState(null);
//   const [errorMessage, setErrorMessage] = useState(null);
//   const [loading, setLoading] = useState({
//     mongoDBs: false,
//     mongoColls: false,
//     mongoFuncs: false,
//     cbBuckets: false,
//     cbScopes: false,
//     transferSingle: false,
//     transferAll: false,
//   });
 
//   // Progress state
//   const [showProgress, setShowProgress] = useState(false);
//   const [transferStatus, setTransferStatus] = useState('idle'); // idle, in-progress, completed, error
 
//   // Set up axios instance with auth header injection
//   const axiosInstance = useCallback(async () => {
//     const token = await getAccessTokenSilently();
//     const instance = axios.create();
//     instance.defaults.headers.common.Authorization = `Bearer ${token}`;
//     return instance;
//   }, [getAccessTokenSilently]);
 
//   // Persist couchbase selections
//   useEffect(() => {
//     if (couchbaseBucket) sessionStorage.setItem('couchbaseBucket', couchbaseBucket);
//   }, [couchbaseBucket]);
 
//   useEffect(() => {
//     if (couchbaseScope) sessionStorage.setItem('couchbaseScope', couchbaseScope);
//   }, [couchbaseScope]);
 
//   // Fetch MongoDB databases
//   const fetchMongoDatabases = useCallback(async () => {
//     setErrorMessage(null);
//     setLoading((l) => ({ ...l, mongoDBs: true }));
//     try {
//       const ax = await axiosInstance();
//       const resp = await ax.get(`${API_BASE}/databases`);
//       if (Array.isArray(resp.data)) {
//         setMongoDatabases(resp.data);
       
//         // If current database no longer exists, clear it
//         if (mongoDatabase && !resp.data.includes(mongoDatabase)) {
//           setMongoDatabase('');
//           setMongoCollections([]);
//           setSelectedCollection('');
//         }
//       } else {
//         setMongoDatabases([]);
//         setMongoDatabase('');
//         setMongoCollections([]);
//         setSelectedCollection('');
//       }
//     } catch (err) {
//       console.warn('Failed to fetch MongoDB databases', err);
//       setErrorMessage('Failed to fetch MongoDB databases.');
//       setMongoDatabases([]);
//       setMongoDatabase('');
//       setMongoCollections([]);
//       setSelectedCollection('');
//     } finally {
//       setLoading((l) => ({ ...l, mongoDBs: false }));
//     }
//   }, [axiosInstance, mongoDatabase]);
 
//   // Fetch MongoDB collections when database changes
//   const fetchMongoCollections = useCallback(async () => {
//     setErrorMessage(null);
//     setLoading((l) => ({ ...l, mongoColls: true }));
//     if (!mongoDatabase) {
//       setMongoCollections([]);
//       setSelectedCollection('');
//       setLoading((l) => ({ ...l, mongoColls: false }));
//       return;
//     }
//     try {
//       const ax = await axiosInstance();
//       const resp = await ax.get(
//         `${API_BASE}/databases/${encodeURIComponent(mongoDatabase)}/collections`
//       );
//       if (Array.isArray(resp.data)) {
//         setMongoCollections(resp.data);
//         setSelectedCollection((prev) => (prev && resp.data.includes(prev) ? prev : resp.data[0] || ''));
//       } else {
//         setMongoCollections([]);
//         setSelectedCollection('');
//       }
//     } catch (err) {
//       console.warn('Failed to fetch MongoDB collections', err);
//       setErrorMessage('Failed to fetch MongoDB collections.');
//       setMongoCollections([]);
//       setSelectedCollection('');
//     } finally {
//       setLoading((l) => ({ ...l, mongoColls: false }));
//     }
//   }, [mongoDatabase, axiosInstance]);
 
//   // Fetch Couchbase buckets
//   const fetchCouchbaseBuckets = useCallback(async () => {
//     setErrorMessage(null);
//     setLoading((l) => ({ ...l, cbBuckets: true }));
//     try {
//       const ax = await axiosInstance();
//       const resp = await ax.get(`${API_BASE}/buckets`);
//       const bucketList = Array.isArray(resp.data)
//         ? resp.data
//         : Array.isArray(resp.data?.buckets)
//         ? resp.data.buckets
//         : [];
//       setCouchbaseBuckets(bucketList);
     
//       // If current bucket no longer exists, clear it
//       if (couchbaseBucket && !bucketList.includes(couchbaseBucket)) {
//         setCouchbaseBucket('');
//         setCouchbaseScopes([]);
//         setCouchbaseScope('');
//       } else if (!couchbaseBucket && bucketList.length) {
//         setCouchbaseBucket(bucketList[0]);
//       }
//     } catch (err) {
//       console.warn('Failed to fetch Couchbase buckets', err);
//       setErrorMessage('Failed to fetch Couchbase buckets.');
//       setCouchbaseBuckets([]);
//       setCouchbaseBucket('');
//       setCouchbaseScopes([]);
//       setCouchbaseScope('');
//     } finally {
//       setLoading((l) => ({ ...l, cbBuckets: false }));
//     }
//   }, [axiosInstance, couchbaseBucket]);
 
//   // Fetch Couchbase scopes
//   const fetchCouchbaseScopes = useCallback(async () => {
//     setErrorMessage(null);
//     setLoading((l) => ({ ...l, cbScopes: true }));
//     if (!couchbaseBucket) {
//       setCouchbaseScopes([]);
//       setCouchbaseScope('');
//       setLoading((l) => ({ ...l, cbScopes: false }));
//       return;
//     }
//     try {
//       const ax = await axiosInstance();
//       // Notify backend about bucket selection
//       await ax.post(`${API_BASE}/select-bucket?bucketName=${encodeURIComponent(couchbaseBucket)}`, null);
//       // Then fetch scopes / collections mapping
//       const res = await ax.get(`${API_BASE}/couchbase-collections`, {
//         params: { bucketName: couchbaseBucket },
//       });
//       if (res.data && typeof res.data === 'object') {
//         const mapping = res.data;
//         const scopeList = Object.keys(mapping);
//         setCouchbaseScopes(scopeList);
       
//         // If current scope no longer exists, clear it
//         if (couchbaseScope && !scopeList.includes(couchbaseScope)) {
//           setCouchbaseScope(scopeList[0] || '');
//         } else if (!couchbaseScope && scopeList.length) {
//           setCouchbaseScope(scopeList[0] || '');
//         }
//       } else {
//         setCouchbaseScopes([]);
//         setCouchbaseScope('');
//       }
//     } catch (err) {
//       console.warn('Failed to fetch Couchbase scopes', err);
//       setErrorMessage('Failed to fetch Couchbase scopes.');
//       setCouchbaseScopes([]);
//       setCouchbaseScope('');
//     } finally {
//       setLoading((l) => ({ ...l, cbScopes: false }));
//     }
//   }, [couchbaseBucket, couchbaseScope, axiosInstance]);
 
//   // Fetch MongoDB functions when database changes - MAIN FUNCTION
//   const fetchFunctions = useCallback(async () => {
//     if (!mongoDatabase) {
//       setFunctions([]);
//       setSelectedFunction('');
//       setSelectedFunctions([]);
//       return;
//     }
   
//     try {
//       const ax = await axiosInstance();
//       const resp = await ax.get(
//         `${API_BASE}/mongo-functions?database=${encodeURIComponent(mongoDatabase)}`
//       );
//       if (Array.isArray(resp.data)) {
//         const funcNames = resp.data
//           .map((fn) => fn.name || fn._id || '')
//           .filter(Boolean);
//         setFunctions(funcNames);
       
//         // Preserve selected functions if they still exist
//         setSelectedFunctions(prev =>
//           prev.filter(fn => funcNames.includes(fn))
//         );
       
//         // Preserve or set selected function
//         if (funcNames.includes(selectedFunction)) {
//           // Keep current selection
//         } else if (funcNames.length > 0) {
//           setSelectedFunction(funcNames[0]);
//         } else {
//           setSelectedFunction('');
//         }
//       } else {
//         setFunctions([]);
//         setSelectedFunction('');
//         setSelectedFunctions([]);
//       }
//     } catch (err) {
//       console.warn('Failed to fetch functions', err);
//     }
//   }, [mongoDatabase, axiosInstance, selectedFunction]);
 
//   // Auto-refresh for MongoDB databases (every 15 seconds)
//   useEffect(() => {
//     const intervalId = setInterval(() => {
//       fetchMongoDatabases();
//     }, 15000);
   
//     return () => clearInterval(intervalId);
//   }, [fetchMongoDatabases]);
 
//   // Auto-refresh for MongoDB collections (every 15 seconds) when database is selected
//   useEffect(() => {
//     if (!mongoDatabase) return;
   
//     const intervalId = setInterval(() => {
//       fetchMongoCollections();
//     }, 15000);
   
//     return () => clearInterval(intervalId);
//   }, [mongoDatabase, fetchMongoCollections]);
 
//   // Auto-refresh for Couchbase buckets (every 15 seconds)
//   useEffect(() => {
//     const intervalId = setInterval(() => {
//       fetchCouchbaseBuckets();
//     }, 15000);
   
//     return () => clearInterval(intervalId);
//   }, [fetchCouchbaseBuckets]);
 
//   // Auto-refresh for Couchbase scopes (every 15 seconds) when bucket is selected
//   useEffect(() => {
//     if (!couchbaseBucket) return;
   
//     const intervalId = setInterval(() => {
//       fetchCouchbaseScopes();
//     }, 15000);
   
//     return () => clearInterval(intervalId);
//   }, [couchbaseBucket, fetchCouchbaseScopes]);
 
//   // Auto-refresh timer for functions (every 10 seconds) - SILENT BACKGROUND REFRESH
//   useEffect(() => {
//     if (!mongoDatabase) return;
   
//     const intervalId = setInterval(() => {
//       fetchFunctions();
//     }, 10000);
   
//     return () => clearInterval(intervalId);
//   }, [mongoDatabase, fetchFunctions]);
 
//   // Initial load
//   useEffect(() => {
//     fetchMongoDatabases();
//     fetchCouchbaseBuckets();
//   }, [fetchMongoDatabases, fetchCouchbaseBuckets]);
 
//   // Fetch collections when database changes
//   useEffect(() => {
//     fetchMongoCollections();
//   }, [mongoDatabase, fetchMongoCollections]);
 
//   // Fetch scopes when bucket changes
//   useEffect(() => {
//     fetchCouchbaseScopes();
//   }, [couchbaseBucket, fetchCouchbaseScopes]);
 
//   // Fetch functions when database changes
//   useEffect(() => {
//     setErrorMessage(null);
//     setLoading((l) => ({ ...l, mongoFuncs: true }));
   
//     const fetchFunctionsWithLoading = async () => {
//       await fetchFunctions();
//       setLoading((l) => ({ ...l, mongoFuncs: false }));
//     };
   
//     fetchFunctionsWithLoading();
//   }, [mongoDatabase, fetchFunctions]);
 
//   const toggleFunctionSelection = (fnName) => {
//     setSelectedFunctions((prev) =>
//       prev.includes(fnName) ? prev.filter((f) => f !== fnName) : [...prev, fnName]
//     );
//   };
 
//   const handleTransferAll = async () => {
//     setStatusMessage(null);
//     setErrorMessage(null);
//     setTransferStatus('in-progress');
//     setShowProgress(true);
   
//     if (!mongoDatabase || !couchbaseBucket) {
//       setErrorMessage('MongoDB database and Couchbase bucket are required.');
//       setTransferStatus('error');
//       return;
//     }
//     if (selectedFunctions.length === 0) {
//       setErrorMessage('Please select at least one function to transfer.');
//       setTransferStatus('error');
//       return;
//     }
//     try {
//       setLoading((l) => ({ ...l, transferAll: true }));
//       setStatusMessage('Transferring all selected functions...');
//       const ax = await axiosInstance();
//       const payload = {
//         mongoDatabase,
//         couchbaseBucket,
//         couchbaseScope: couchbaseScope || null,
//         functionNames: selectedFunctions,
//       };
//       const resp = await ax.post(`${API_BASE}/transfer-functions`, payload);
//       setStatusMessage(resp.data || 'All functions transferred successfully.');
//       setTransferStatus('completed');
     
//       // Hide progress bar after a delay
//       setTimeout(() => {
//         setShowProgress(false);
//       }, 3000);
//     } catch (err) {
//       console.warn('Transfer all failed', err);
//       setErrorMessage(
//         (err?.response?.data?.message || err?.message) || 'Transfer failed'
//       );
//       setTransferStatus('error');
//       setShowProgress(false);
//     } finally {
//       setLoading((l) => ({ ...l, transferAll: false }));
//     }
//   };
 
//   const handleTransferSingle = async () => {
//     setStatusMessage(null);
//     setErrorMessage(null);
//     setTransferStatus('in-progress');
//     setShowProgress(true);
   
//     const cleanedFunction = (selectedFunction || '').trim();
//     if (!mongoDatabase || !cleanedFunction || !couchbaseBucket) {
//       setErrorMessage('MongoDB database, function, and Couchbase bucket are required.');
//       setTransferStatus('error');
//       return;
//     }
//     try {
//       setLoading((l) => ({ ...l, transferSingle: true }));
//       setStatusMessage('Transferring single function...');
//       const ax = await axiosInstance();
//       const payload = {
//         mongoDatabase,
//         functionName: cleanedFunction,
//         couchbaseScope: couchbaseScope || null,
//       };
//       const resp = await ax.post(`${API_BASE}/transfer-function`, payload);
//       setStatusMessage(resp.data || 'Function transferred successfully.');
//       setTransferStatus('completed');
     
//       // Hide progress bar after a delay
//       setTimeout(() => {
//         setShowProgress(false);
//       }, 3000);
//     } catch (err) {
//       console.warn('Transfer single failed', err);
//       setErrorMessage(
//         (err?.response?.data?.message || err?.message) || 'Transfer failed'
//       );
//       setTransferStatus('error');
//       setShowProgress(false);
//     } finally {
//       setLoading((l) => ({ ...l, transferSingle: false }));
//     }
//   };
 
//   return (
//     <div className="function-transfer-container">
//       <div className="database-panels-container">
//         {/* MongoDB Panel */}
//         <div className="database-panel mongo-panel">
//           <div className="panel-header">
//             <h3>MongoDB Source</h3>
//           </div>
 
//           <div className="form-group">
//             <label>Database</label>
//             <div className="select-row">
//               <select
//                 value={mongoDatabase}
//                 onChange={(e) => setMongoDatabase(e.target.value)}
//                 disabled={loading.mongoDBs}
//               >
//                 <option value="">-- Select database --</option>
//                 {mongoDatabases.map((db) => (
//                   <option key={db} value={db}>
//                     {db}
//                   </option>
//                 ))}
//               </select>
//             </div>
//           </div>
 
//           <div className="form-group">
//             <label>Collection</label>
//             <select
//               value={selectedCollection}
//               onChange={(e) => setSelectedCollection(e.target.value)}
//               disabled={mongoCollections.length === 0 || loading.mongoColls}
//             >
//               <option value="">-- Select collection --</option>
//               {mongoCollections.map((c) => (
//                 <option key={c} value={c}>
//                   {c}
//                 </option>
//               ))}
//             </select>
//           </div>
//         </div>
 
//         {/* Couchbase Panel */}
//         <div className="database-panel couchbase-panel">
//           <div className="panel-header">
//             <h3>Couchbase Target</h3>
//           </div>
 
//           <div className="form-group">
//             <label>Bucket</label>
//             <div className="select-row">
//               <select
//                 value={couchbaseBucket}
//                 onChange={(e) => setCouchbaseBucket(e.target.value)}
//                 disabled={loading.cbBuckets}
//               >
//                 <option value="">-- Select bucket --</option>
//                 {couchbaseBuckets.map((b) => (
//                   <option key={b} value={b}>
//                     {b}
//                   </option>
//                 ))}
//               </select>
//             </div>
//           </div>
 
//           <div className="form-group">
//             <label>Scope</label>
//             <select
//               value={couchbaseScope}
//               onChange={(e) => setCouchbaseScope(e.target.value)}
//               disabled={couchbaseScopes.length === 0 || loading.cbScopes}
//             >
//               <option value="">-- Select scope --</option>
//               {couchbaseScopes.map((s) => (
//                 <option key={s} value={s}>
//                   {s}
//                 </option>
//               ))}
//             </select>
//           </div>
//         </div>
//       </div>
 
//       {/* Functions Section */}
//       <div className="functions-section">
//         <div className="functions-list-container">
//           <h3>Available Functions</h3>
//           <div className="functions-list">
//             {functions.length === 0 ? (
//               <div className="no-functions">No functions found</div>
//             ) : (
//               <>
//                 <div className="select-all-functions">
//                   <label>
//                     <input
//                       type="checkbox"
//                       checked={selectedFunctions.length === functions.length}
//                       onChange={() => {
//                         if (selectedFunctions.length === functions.length) {
//                           setSelectedFunctions([]);
//                         } else {
//                           setSelectedFunctions([...functions]);
//                         }
//                       }}
//                     />
//                     All Functions
//                   </label>
//                 </div>
//                 {functions.map((fnName) => (
//                   <div key={fnName} className="function-item">
//                     <label>
//                       <input
//                         type="checkbox"
//                         checked={selectedFunctions.includes(fnName)}
//                         onChange={() => toggleFunctionSelection(fnName)}
//                       />
//                       {fnName}
//                     </label>
//                   </div>
//                 ))}
//               </>
//             )}
//           </div>
//         </div>
 
//         <div className="transfer-actions">
//           <div className="single-transfer">
//             <label>Transfer Single Function</label>
//             <div className="single-transfer-row">
//               <select
//                 value={selectedFunction}
//                 onChange={(e) => setSelectedFunction(e.target.value)}
//                 disabled={functions.length === 0}
//               >
//                 <option value="">-- Select function --</option>
//                 {functions.map((fn) => (
//                   <option key={fn} value={fn}>
//                     {fn}
//                   </option>
//                 ))}
//               </select>
//               <button
//                 className="transfer-button secondary"
//                 onClick={handleTransferSingle}
//                 disabled={
//                   !mongoDatabase || !selectedFunction || !couchbaseBucket || loading.transferSingle
//                 }
//               >
//                 {loading.transferSingle ? 'Transferring...' : 'Transfer Single'}
//               </button>
//             </div>
//           </div>
 
//           <div className="bulk-transfer">
//             <button
//               className="transfer-button primary"
//               onClick={handleTransferAll}
//               disabled={
//                 !mongoDatabase ||
//                 !couchbaseBucket ||
//                 selectedFunctions.length === 0 ||
//                 loading.transferAll
//               }
//             >
//               {loading.transferAll
//                 ? `Transferring (${selectedFunctions.length})...`
//                 : `Transfer All Selected (${selectedFunctions.length})`}
//             </button>
//           </div>
//         </div>
//       </div>
 
//       {/* Progress Bar */}
//       {showProgress && <FunctionProgressBar />}
 
//       {/* Status Messages */}
//       <div className="status-messages">
//         {statusMessage && <div className="status-message success">{statusMessage}</div>}
//         {errorMessage && <div className="status-message error">{errorMessage}</div>}
//       </div>
//     </div>
//   );
// }






// this code is working with jwt
// import React, { useEffect, useState, useCallback, useRef } from 'react';
// import axios from 'axios';
// import './Function.css';
// import FunctionProgressBar from './FunctionProgressbar';

// const API_BASE = 'http://localhost:8080/api/transfer';

// export default function UnifiedFunctionTransfer() {
//   // Connection & selection state
//   const [mongoDatabase, setMongoDatabase] = useState('');
//   const [mongoDatabases, setMongoDatabases] = useState([]);
//   const [mongoCollections, setMongoCollections] = useState([]);
//   const [selectedCollection, setSelectedCollection] = useState('');

//   const [couchbaseBucket, setCouchbaseBucket] = useState(
//     () => sessionStorage.getItem('couchbaseBucket') || ''
//   );
//   const [couchbaseBuckets, setCouchbaseBuckets] = useState([]);
//   const [couchbaseScope, setCouchbaseScope] = useState(
//     () => sessionStorage.getItem('couchbaseScope') || ''
//   );
//   const [couchbaseScopes, setCouchbaseScopes] = useState([]);

//   const [functions, setFunctions] = useState([]);
//   const [selectedFunction, setSelectedFunction] = useState('');
//   const [selectedFunctions, setSelectedFunctions] = useState([]);

//   // UI feedback
//   const [statusMessage, setStatusMessage] = useState(null);
//   const [errorMessage, setErrorMessage] = useState(null);
//   const [authError, setAuthError] = useState(null);
//   const [loading, setLoading] = useState({
//     mongoDBs: false,
//     mongoColls: false,
//     mongoFuncs: false,
//     cbBuckets: false,
//     cbScopes: false,
//     transferSingle: false,
//     transferAll: false,
//   });

//   // Progress state
//   const [showProgress, setShowProgress] = useState(false);
//   const [transferStatus, setTransferStatus] = useState('idle'); // idle, in-progress, completed, error

//   // Check authentication status
//   const isAuthenticated = localStorage.getItem('jwtToken') !== null;

//   // Get JWT token from localStorage for authentication - EXACTLY LIKE MONGODB
//   const getAuthHeader = () => {
//     const token = localStorage.getItem('jwtToken');
//     console.log('🔐 JWT Token from localStorage:', token ? 'Token found' : 'No token');
   
//     if (!token) {
//       throw new Error('No JWT token found. Please login first.');
//     }
   
//     return {
//       Authorization: `Bearer ${token}`,
//       'Content-Type': 'application/json'
//     };
//   };

//   // Enhanced error handler for JWT authentication
//   const handleApiError = (error, operation) => {
//     console.error(`❌ ${operation} Failed:`, error);
    
//     let errorMessage = `Failed to ${operation}`;
//     let authError = null;
    
//     if (error.response) {
//       console.log('📡 Server Response Status:', error.response.status);
//       console.log('📡 Server Response Data:', error.response.data);
     
//       if (error.response.status === 401) {
//         errorMessage = 'Authentication failed. JWT token may be invalid or expired. Please login again.';
//         authError = errorMessage;
//         localStorage.removeItem('jwtToken');
//       } else if (error.response.status === 403) {
//         errorMessage = 'Access denied. You do not have permission to perform this operation.';
//         authError = errorMessage;
//       } else if (error.response.status === 404) {
//         errorMessage = `API endpoint not found (404). Please check if the ${operation} endpoint exists.`;
//       } else if (error.response.status === 500) {
//         errorMessage = 'Server error. Please check backend logs for more details.';
//       } else {
//         errorMessage = error.response?.data?.message || 
//                        error.response?.data?.error || 
//                        `Server error: ${error.response.status} - ${JSON.stringify(error.response.data)}`;
//       }
//     } else if (error.request) {
//       console.log('❌ No response received from server');
//       errorMessage = 'No response from server. Please check: 1) Backend is running, 2) CORS is configured, 3) Network connectivity';
//     } else if (error.code === 'ECONNABORTED') {
//       errorMessage = 'Request timeout. Operation might be taking too long.';
//     } else if (error.message.includes('No JWT token')) {
//       errorMessage = error.message;
//       authError = errorMessage;
//     } else {
//       errorMessage = error.message || 'Unknown error occurred';
//     }

//     if (authError) {
//       setAuthError(authError);
//       setErrorMessage(null);
//     } else {
//       setErrorMessage(errorMessage);
//       setAuthError(null);
//     }

//     return { errorMessage, authError };
//   };

//   // Persist couchbase selections
//   useEffect(() => {
//     if (couchbaseBucket) sessionStorage.setItem('couchbaseBucket', couchbaseBucket);
//   }, [couchbaseBucket]);

//   useEffect(() => {
//     if (couchbaseScope) sessionStorage.setItem('couchbaseScope', couchbaseScope);
//   }, [couchbaseScope]);

//   // Fetch MongoDB databases
//   const fetchMongoDatabases = useCallback(async () => {
//     if (!isAuthenticated) {
//       setAuthError('Please login first to fetch MongoDB databases.');
//       return;
//     }

//     setErrorMessage(null);
//     setAuthError(null);
//     setLoading((l) => ({ ...l, mongoDBs: true }));
    
//     try {
//       const headers = getAuthHeader();
//       console.log('📊 Fetching MongoDB databases...');
//       console.log('🔐 Using JWT Token for authentication');

//       const resp = await axios.get(`${API_BASE}/databases`, { headers });
      
//       if (Array.isArray(resp.data)) {
//         setMongoDatabases(resp.data);
       
//         // If current database no longer exists, clear it
//         if (mongoDatabase && !resp.data.includes(mongoDatabase)) {
//           setMongoDatabase('');
//           setMongoCollections([]);
//           setSelectedCollection('');
//         }
//       } else {
//         setMongoDatabases([]);
//         setMongoDatabase('');
//         setMongoCollections([]);
//         setSelectedCollection('');
//       }
//     } catch (err) {
//       handleApiError(err, 'fetch MongoDB databases');
//       setMongoDatabases([]);
//       setMongoDatabase('');
//       setMongoCollections([]);
//       setSelectedCollection('');
//     } finally {
//       setLoading((l) => ({ ...l, mongoDBs: false }));
//     }
//   }, [isAuthenticated, mongoDatabase]);

//   // Fetch MongoDB collections when database changes
//   const fetchMongoCollections = useCallback(async () => {
//     if (!isAuthenticated) {
//       setAuthError('Please login first to fetch MongoDB collections.');
//       return;
//     }

//     setErrorMessage(null);
//     setAuthError(null);
//     setLoading((l) => ({ ...l, mongoColls: true }));
    
//     if (!mongoDatabase) {
//       setMongoCollections([]);
//       setSelectedCollection('');
//       setLoading((l) => ({ ...l, mongoColls: false }));
//       return;
//     }
    
//     try {
//       const headers = getAuthHeader();
//       console.log(`📊 Fetching collections for database: ${mongoDatabase}`);
//       console.log('🔐 Using JWT Token for authentication');

//       const resp = await axios.get(
//         `${API_BASE}/databases/${encodeURIComponent(mongoDatabase)}/collections`,
//         { headers }
//       );
      
//       if (Array.isArray(resp.data)) {
//         setMongoCollections(resp.data);
//         setSelectedCollection((prev) => (prev && resp.data.includes(prev) ? prev : resp.data[0] || ''));
//       } else {
//         setMongoCollections([]);
//         setSelectedCollection('');
//       }
//     } catch (err) {
//       handleApiError(err, 'fetch MongoDB collections');
//       setMongoCollections([]);
//       setSelectedCollection('');
//     } finally {
//       setLoading((l) => ({ ...l, mongoColls: false }));
//     }
//   }, [mongoDatabase, isAuthenticated]);

//   // Fetch Couchbase buckets
//   const fetchCouchbaseBuckets = useCallback(async () => {
//     if (!isAuthenticated) {
//       setAuthError('Please login first to fetch Couchbase buckets.');
//       return;
//     }

//     setErrorMessage(null);
//     setAuthError(null);
//     setLoading((l) => ({ ...l, cbBuckets: true }));
    
//     try {
//       const headers = getAuthHeader();
//       console.log('📊 Fetching Couchbase buckets...');
//       console.log('🔐 Using JWT Token for authentication');

//       const resp = await axios.get(`${API_BASE}/buckets`, { headers });
//       const bucketList = Array.isArray(resp.data)
//         ? resp.data
//         : Array.isArray(resp.data?.buckets)
//         ? resp.data.buckets
//         : [];
//       setCouchbaseBuckets(bucketList);
     
//       // If current bucket no longer exists, clear it
//       if (couchbaseBucket && !bucketList.includes(couchbaseBucket)) {
//         setCouchbaseBucket('');
//         setCouchbaseScopes([]);
//         setCouchbaseScope('');
//       } else if (!couchbaseBucket && bucketList.length) {
//         setCouchbaseBucket(bucketList[0]);
//       }
//     } catch (err) {
//       handleApiError(err, 'fetch Couchbase buckets');
//       setCouchbaseBuckets([]);
//       setCouchbaseBucket('');
//       setCouchbaseScopes([]);
//       setCouchbaseScope('');
//     } finally {
//       setLoading((l) => ({ ...l, cbBuckets: false }));
//     }
//   }, [isAuthenticated, couchbaseBucket]);

//   // Fetch Couchbase scopes
//   const fetchCouchbaseScopes = useCallback(async () => {
//     if (!isAuthenticated) {
//       setAuthError('Please login first to fetch Couchbase scopes.');
//       return;
//     }

//     setErrorMessage(null);
//     setAuthError(null);
//     setLoading((l) => ({ ...l, cbScopes: true }));
    
//     if (!couchbaseBucket) {
//       setCouchbaseScopes([]);
//       setCouchbaseScope('');
//       setLoading((l) => ({ ...l, cbScopes: false }));
//       return;
//     }
    
//     try {
//       const headers = getAuthHeader();
//       console.log(`📊 Fetching scopes for bucket: ${couchbaseBucket}`);
//       console.log('🔐 Using JWT Token for authentication');

//       // Notify backend about bucket selection
//       await axios.post(
//         `${API_BASE}/select-bucket?bucketName=${encodeURIComponent(couchbaseBucket)}`, 
//         null, 
//         { headers }
//       );
      
//       // Then fetch scopes / collections mapping
//       const res = await axios.get(`${API_BASE}/couchbase-collections`, {
//         params: { bucketName: couchbaseBucket },
//         headers
//       });
      
//       if (res.data && typeof res.data === 'object') {
//         const mapping = res.data;
//         const scopeList = Object.keys(mapping);
//         setCouchbaseScopes(scopeList);
       
//         // If current scope no longer exists, clear it
//         if (couchbaseScope && !scopeList.includes(couchbaseScope)) {
//           setCouchbaseScope(scopeList[0] || '');
//         } else if (!couchbaseScope && scopeList.length) {
//           setCouchbaseScope(scopeList[0] || '');
//         }
//       } else {
//         setCouchbaseScopes([]);
//         setCouchbaseScope('');
//       }
//     } catch (err) {
//       handleApiError(err, 'fetch Couchbase scopes');
//       setCouchbaseScopes([]);
//       setCouchbaseScope('');
//     } finally {
//       setLoading((l) => ({ ...l, cbScopes: false }));
//     }
//   }, [couchbaseBucket, couchbaseScope, isAuthenticated]);

//   // Fetch MongoDB functions when database changes - MAIN FUNCTION
//   const fetchFunctions = useCallback(async () => {
//     if (!isAuthenticated) {
//       setAuthError('Please login first to fetch functions.');
//       return;
//     }

//     if (!mongoDatabase) {
//       setFunctions([]);
//       setSelectedFunction('');
//       setSelectedFunctions([]);
//       return;
//     }
   
//     try {
//       const headers = getAuthHeader();
//       console.log(`📊 Fetching functions for database: ${mongoDatabase}`);
//       console.log('🔐 Using JWT Token for authentication');

//       const resp = await axios.get(
//         `${API_BASE}/mongo-functions?database=${encodeURIComponent(mongoDatabase)}`,
//         { headers }
//       );
      
//       if (Array.isArray(resp.data)) {
//         const funcNames = resp.data
//           .map((fn) => fn.name || fn._id || '')
//           .filter(Boolean);
//         setFunctions(funcNames);
       
//         // Preserve selected functions if they still exist
//         setSelectedFunctions(prev =>
//           prev.filter(fn => funcNames.includes(fn))
//         );
       
//         // Preserve or set selected function
//         if (funcNames.includes(selectedFunction)) {
//           // Keep current selection
//         } else if (funcNames.length > 0) {
//           setSelectedFunction(funcNames[0]);
//         } else {
//           setSelectedFunction('');
//         }
//       } else {
//         setFunctions([]);
//         setSelectedFunction('');
//         setSelectedFunctions([]);
//       }
//     } catch (err) {
//       handleApiError(err, 'fetch MongoDB functions');
//       setFunctions([]);
//       setSelectedFunction('');
//       setSelectedFunctions([]);
//     }
//   }, [mongoDatabase, isAuthenticated, selectedFunction]);

//   // Auto-refresh for MongoDB databases (every 15 seconds)
//   useEffect(() => {
//     if (!isAuthenticated) return;
    
//     const intervalId = setInterval(() => {
//       fetchMongoDatabases();
//     }, 15000);
   
//     return () => clearInterval(intervalId);
//   }, [fetchMongoDatabases, isAuthenticated]);

//   // Auto-refresh for MongoDB collections (every 15 seconds) when database is selected
//   useEffect(() => {
//     if (!isAuthenticated || !mongoDatabase) return;
   
//     const intervalId = setInterval(() => {
//       fetchMongoCollections();
//     }, 15000);
   
//     return () => clearInterval(intervalId);
//   }, [mongoDatabase, fetchMongoCollections, isAuthenticated]);

//   // Auto-refresh for Couchbase buckets (every 15 seconds)
//   useEffect(() => {
//     if (!isAuthenticated) return;
   
//     const intervalId = setInterval(() => {
//       fetchCouchbaseBuckets();
//     }, 15000);
   
//     return () => clearInterval(intervalId);
//   }, [fetchCouchbaseBuckets, isAuthenticated]);

//   // Auto-refresh for Couchbase scopes (every 15 seconds) when bucket is selected
//   useEffect(() => {
//     if (!isAuthenticated || !couchbaseBucket) return;
   
//     const intervalId = setInterval(() => {
//       fetchCouchbaseScopes();
//     }, 15000);
   
//     return () => clearInterval(intervalId);
//   }, [couchbaseBucket, fetchCouchbaseScopes, isAuthenticated]);

//   // Auto-refresh timer for functions (every 10 seconds) - SILENT BACKGROUND REFRESH
//   useEffect(() => {
//     if (!isAuthenticated || !mongoDatabase) return;
   
//     const intervalId = setInterval(() => {
//       fetchFunctions();
//     }, 10000);
   
//     return () => clearInterval(intervalId);
//   }, [mongoDatabase, fetchFunctions, isAuthenticated]);

//   // Initial load
//   useEffect(() => {
//     if (isAuthenticated) {
//       fetchMongoDatabases();
//       fetchCouchbaseBuckets();
//     }
//   }, [fetchMongoDatabases, fetchCouchbaseBuckets, isAuthenticated]);

//   // Fetch collections when database changes
//   useEffect(() => {
//     if (isAuthenticated) {
//       fetchMongoCollections();
//     }
//   }, [mongoDatabase, fetchMongoCollections, isAuthenticated]);

//   // Fetch scopes when bucket changes
//   useEffect(() => {
//     if (isAuthenticated) {
//       fetchCouchbaseScopes();
//     }
//   }, [couchbaseBucket, fetchCouchbaseScopes, isAuthenticated]);

//   // Fetch functions when database changes
//   useEffect(() => {
//     if (!isAuthenticated) return;
    
//     setErrorMessage(null);
//     setAuthError(null);
//     setLoading((l) => ({ ...l, mongoFuncs: true }));
   
//     const fetchFunctionsWithLoading = async () => {
//       await fetchFunctions();
//       setLoading((l) => ({ ...l, mongoFuncs: false }));
//     };
   
//     fetchFunctionsWithLoading();
//   }, [mongoDatabase, fetchFunctions, isAuthenticated]);

//   const toggleFunctionSelection = (fnName) => {
//     setSelectedFunctions((prev) =>
//       prev.includes(fnName) ? prev.filter((f) => f !== fnName) : [...prev, fnName]
//     );
//   };

//   const handleTransferAll = async () => {
//     // First, check if user has JWT token (is logged in)
//     const token = localStorage.getItem('jwtToken');
//     if (!token) {
//       setAuthError('Please login first to transfer functions. No authentication token found.');
//       setErrorMessage(null);
//       setTransferStatus('error');
//       return;
//     }

//     setStatusMessage(null);
//     setErrorMessage(null);
//     setAuthError(null);
//     setTransferStatus('in-progress');
//     setShowProgress(true);
   
//     if (!mongoDatabase || !couchbaseBucket) {
//       setErrorMessage('MongoDB database and Couchbase bucket are required.');
//       setTransferStatus('error');
//       return;
//     }
//     if (selectedFunctions.length === 0) {
//       setErrorMessage('Please select at least one function to transfer.');
//       setTransferStatus('error');
//       return;
//     }
    
//     try {
//       setLoading((l) => ({ ...l, transferAll: true }));
//       setStatusMessage('Transferring all selected functions...');
      
//       const headers = getAuthHeader();
//       console.log('🚀 Transferring all selected functions...');
//       console.log('📤 API Endpoint:', `${API_BASE}/transfer-functions`);
//       console.log('🔐 Using JWT Token for authentication');
//       console.log('📦 Request Body:', {
//         mongoDatabase,
//         couchbaseBucket,
//         couchbaseScope: couchbaseScope || null,
//         functionNames: selectedFunctions,
//       });

//       const payload = {
//         mongoDatabase,
//         couchbaseBucket,
//         couchbaseScope: couchbaseScope || null,
//         functionNames: selectedFunctions,
//       };
      
//       const resp = await axios.post(`${API_BASE}/transfer-functions`, payload, { headers });
      
//       console.log('✅ All functions transfer successful:', resp.data);
//       setStatusMessage(resp.data || 'All functions transferred successfully.');
//       setTransferStatus('completed');
     
//       // Hide progress bar after a delay
//       setTimeout(() => {
//         setShowProgress(false);
//       }, 3000);
//     } catch (err) {
//       const { errorMessage: apiError, authError: apiAuthError } = handleApiError(err, 'transfer all functions');
//       setTransferStatus('error');
//       setShowProgress(false);
//     } finally {
//       setLoading((l) => ({ ...l, transferAll: false }));
//     }
//   };

//   const handleTransferSingle = async () => {
//     // First, check if user has JWT token (is logged in)
//     const token = localStorage.getItem('jwtToken');
//     if (!token) {
//       setAuthError('Please login first to transfer functions. No authentication token found.');
//       setErrorMessage(null);
//       setTransferStatus('error');
//       return;
//     }

//     setStatusMessage(null);
//     setErrorMessage(null);
//     setAuthError(null);
//     setTransferStatus('in-progress');
//     setShowProgress(true);
   
//     const cleanedFunction = (selectedFunction || '').trim();
//     if (!mongoDatabase || !cleanedFunction || !couchbaseBucket) {
//       setErrorMessage('MongoDB database, function, and Couchbase bucket are required.');
//       setTransferStatus('error');
//       return;
//     }
    
//     try {
//       setLoading((l) => ({ ...l, transferSingle: true }));
//       setStatusMessage('Transferring single function...');
      
//       const headers = getAuthHeader();
//       console.log('🚀 Transferring single function...');
//       console.log('📤 API Endpoint:', `${API_BASE}/transfer-function`);
//       console.log('🔐 Using JWT Token for authentication');
//       console.log('📦 Request Body:', {
//         mongoDatabase,
//         functionName: cleanedFunction,
//         couchbaseScope: couchbaseScope || null,
//       });

//       const payload = {
//         mongoDatabase,
//         functionName: cleanedFunction,
//         couchbaseScope: couchbaseScope || null,
//       };
      
//       const resp = await axios.post(`${API_BASE}/transfer-function`, payload, { headers });
      
//       console.log('✅ Single function transfer successful:', resp.data);
//       setStatusMessage(resp.data || 'Function transferred successfully.');
//       setTransferStatus('completed');
     
//       // Hide progress bar after a delay
//       setTimeout(() => {
//         setShowProgress(false);
//       }, 3000);
//     } catch (err) {
//       const { errorMessage: apiError, authError: apiAuthError } = handleApiError(err, 'transfer single function');
//       setTransferStatus('error');
//       setShowProgress(false);
//     } finally {
//       setLoading((l) => ({ ...l, transferSingle: false }));
//     }
//   };

//   // Authentication status display
//   if (!isAuthenticated) {
//     return (
//       <div className="function-transfer-container">
//         <div className="auth-required-message">
//           <div className="auth-icon">🔐</div>
//           <h3>Authentication Required</h3>
//           <p>Please login first to access function transfer features.</p>
//           <div className="auth-help">
//             You need a valid JWT token to connect to MongoDB and Couchbase databases.
//           </div>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="function-transfer-container">
//       {/* Authentication Error Display */}
//       {authError && (
//         <div className="auth-error-container">
//           <span className="auth-error-text">🔐 {authError}</span>
//           <div className="auth-help">
//             Please make sure you are logged in and have a valid JWT token.
//           </div>
//         </div>
//       )}

//       <div className="database-panels-container">
//         {/* MongoDB Panel */}
//         <div className="database-panel mongo-panel">
//           <div className="panel-header">
//             <h3>MongoDB Source</h3>
//           </div>

//           <div className="form-group">
//             <label>Database</label>
//             <div className="select-row">
//               <select
//                 value={mongoDatabase}
//                 onChange={(e) => setMongoDatabase(e.target.value)}
//                 disabled={loading.mongoDBs}
//               >
//                 <option value="">-- Select database --</option>
//                 {mongoDatabases.map((db) => (
//                   <option key={db} value={db}>
//                     {db}
//                   </option>
//                 ))}
//               </select>
//             </div>
//           </div>

//           <div className="form-group">
//             <label>Collection</label>
//             <select
//               value={selectedCollection}
//               onChange={(e) => setSelectedCollection(e.target.value)}
//               disabled={mongoCollections.length === 0 || loading.mongoColls}
//             >
//               <option value="">-- Select collection --</option>
//               {mongoCollections.map((c) => (
//                 <option key={c} value={c}>
//                   {c}
//                 </option>
//               ))}
//             </select>
//           </div>
//         </div>

//         {/* Couchbase Panel */}
//         <div className="database-panel couchbase-panel">
//           <div className="panel-header">
//             <h3>Couchbase Target</h3>
//           </div>

//           <div className="form-group">
//             <label>Bucket</label>
//             <div className="select-row">
//               <select
//                 value={couchbaseBucket}
//                 onChange={(e) => setCouchbaseBucket(e.target.value)}
//                 disabled={loading.cbBuckets}
//               >
//                 <option value="">-- Select bucket --</option>
//                 {couchbaseBuckets.map((b) => (
//                   <option key={b} value={b}>
//                     {b}
//                   </option>
//                 ))}
//               </select>
//             </div>
//           </div>

//           <div className="form-group">
//             <label>Scope</label>
//             <select
//               value={couchbaseScope}
//               onChange={(e) => setCouchbaseScope(e.target.value)}
//               disabled={couchbaseScopes.length === 0 || loading.cbScopes}
//             >
//               <option value="">-- Select scope --</option>
//               {couchbaseScopes.map((s) => (
//                 <option key={s} value={s}>
//                   {s}
//                 </option>
//               ))}
//             </select>
//           </div>
//         </div>
//       </div>

//       {/* Functions Section */}
//       <div className="functions-section">
//         <div className="functions-list-container">
//           <h3>Available Functions</h3>
//           <div className="functions-list">
//             {functions.length === 0 ? (
//               <div className="no-functions">No functions found</div>
//             ) : (
//               <>
//                 <div className="select-all-functions">
//                   <label>
//                     <input
//                       type="checkbox"
//                       checked={selectedFunctions.length === functions.length}
//                       onChange={() => {
//                         if (selectedFunctions.length === functions.length) {
//                           setSelectedFunctions([]);
//                         } else {
//                           setSelectedFunctions([...functions]);
//                         }
//                       }}
//                     />
//                     All Functions
//                   </label>
//                 </div>
//                 {functions.map((fnName) => (
//                   <div key={fnName} className="function-item">
//                     <label>
//                       <input
//                         type="checkbox"
//                         checked={selectedFunctions.includes(fnName)}
//                         onChange={() => toggleFunctionSelection(fnName)}
//                       />
//                       {fnName}
//                     </label>
//                   </div>
//                 ))}
//               </>
//             )}
//           </div>
//         </div>

//         <div className="transfer-actions">
//           <div className="single-transfer">
//             <label>Transfer Single Function</label>
//             <div className="single-transfer-row">
//               <select
//                 value={selectedFunction}
//                 onChange={(e) => setSelectedFunction(e.target.value)}
//                 disabled={functions.length === 0}
//               >
//                 <option value="">-- Select function --</option>
//                 {functions.map((fn) => (
//                   <option key={fn} value={fn}>
//                     {fn}
//                   </option>
//                 ))}
//               </select>
//               <button
//                 className="transfer-button secondary"
//                 onClick={handleTransferSingle}
//                 disabled={
//                   !mongoDatabase || !selectedFunction || !couchbaseBucket || loading.transferSingle
//                 }
//               >
//                 {loading.transferSingle ? 'Transferring...' : 'Transfer Single'}
//               </button>
//             </div>
//           </div>

//           <div className="bulk-transfer">
//             <button
//               className="transfer-button primary"
//               onClick={handleTransferAll}
//               disabled={
//                 !mongoDatabase ||
//                 !couchbaseBucket ||
//                 selectedFunctions.length === 0 ||
//                 loading.transferAll
//               }
//             >
//               {loading.transferAll
//                 ? `Transferring (${selectedFunctions.length})...`
//                 : `Transfer All Selected (${selectedFunctions.length})`}
//             </button>
//           </div>
//         </div>
//       </div>

//       {/* Progress Bar */}
//       {showProgress && <FunctionProgressBar />}

//       {/* Status Messages */}
//       <div className="status-messages">
//         {statusMessage && <div className="status-message success">{statusMessage}</div>}
//         {errorMessage && <div className="status-message error">{errorMessage}</div>}
//       </div>
//     </div>
//   );
// }







// saturday

// import React, { useEffect, useState, useCallback, useRef } from 'react';
// import axios from 'axios';
// import './Function.css';
// import FunctionProgressBar from './FunctionProgressbar';
 
// const API_BASE = 'http://localhost:8080/api/transfer';
 
// export default function UnifiedFunctionTransfer() {
//   // Connection & selection state
//   const [mongoDatabase, setMongoDatabase] = useState('');
//   const [mongoDatabases, setMongoDatabases] = useState([]);
//   const [mongoCollections, setMongoCollections] = useState([]);
//   const [selectedCollection, setSelectedCollection] = useState('');
 
//   const [couchbaseBucket, setCouchbaseBucket] = useState(
//     () => sessionStorage.getItem('couchbaseBucket') || ''
//   );
//   const [couchbaseBuckets, setCouchbaseBuckets] = useState([]);
//   const [couchbaseScope, setCouchbaseScope] = useState(
//     () => sessionStorage.getItem('couchbaseScope') || ''
//   );
//   const [couchbaseScopes, setCouchbaseScopes] = useState([]);
 
//   const [functions, setFunctions] = useState([]);
//   const [selectedFunction, setSelectedFunction] = useState('');
//   const [selectedFunctions, setSelectedFunctions] = useState([]);
 
//   // UI feedback
//   const [statusMessage, setStatusMessage] = useState(null);
//   const [errorMessage, setErrorMessage] = useState(null);
//   const [authError, setAuthError] = useState(null);
//   const [loading, setLoading] = useState({
//     mongoDBs: false,
//     mongoColls: false,
//     mongoFuncs: false,
//     cbBuckets: false,
//     cbScopes: false,
//     transferSingle: false,
//     transferAll: false,
//   });
 
//   // Progress state
//   const [showProgress, setShowProgress] = useState(false);
//   const [transferStatus, setTransferStatus] = useState('idle'); // idle, in-progress, completed, error
 
//   // Check authentication status
//   const isAuthenticated = localStorage.getItem('jwtToken') !== null;
 
//   // Get JWT token from localStorage for authentication - EXACTLY LIKE MONGODB
//   const getAuthHeader = () => {
//     const token = localStorage.getItem('jwtToken');
//     console.log('🔐 JWT Token from localStorage:', token ? 'Token found' : 'No token');
   
//     if (!token) {
//       throw new Error('No JWT token found. Please login first.');
//     }
   
//     return {
//       Authorization: `Bearer ${token}`,
//       'Content-Type': 'application/json'
//     };
//   };
 
//   // Enhanced error handler for JWT authentication
//   const handleApiError = (error, operation) => {
//     console.error(`❌ ${operation} Failed:`, error);
   
//     let errorMessage = `Failed to ${operation}`;
//     let authError = null;
   
//     if (error.response) {
//       console.log('📡 Server Response Status:', error.response.status);
//       console.log('📡 Server Response Data:', error.response.data);
     
//       if (error.response.status === 401) {
//         errorMessage = 'Authentication failed. JWT token may be invalid or expired. Please login again.';
//         authError = errorMessage;
//         localStorage.removeItem('jwtToken');
//       } else if (error.response.status === 403) {
//         errorMessage = 'Access denied. You do not have permission to perform this operation.';
//         authError = errorMessage;
//       } else if (error.response.status === 404) {
//         errorMessage = `API endpoint not found (404). Please check if the ${operation} endpoint exists.`;
//       } else if (error.response.status === 500) {
//         errorMessage = 'Server error. Please check backend logs for more details.';
//       } else {
//         errorMessage = error.response?.data?.message ||
//                        error.response?.data?.error ||
//                        `Server error: ${error.response.status} - ${JSON.stringify(error.response.data)}`;
//       }
//     } else if (error.request) {
//       console.log('❌ No response received from server');
//       errorMessage = 'No response from server. Please check: 1) Backend is running, 2) CORS is configured, 3) Network connectivity';
//     } else if (error.code === 'ECONNABORTED') {
//       errorMessage = 'Request timeout. Operation might be taking too long.';
//     } else if (error.message.includes('No JWT token')) {
//       errorMessage = error.message;
//       authError = errorMessage;
//     } else {
//       errorMessage = error.message || 'Unknown error occurred';
//     }
 
//     if (authError) {
//       setAuthError(authError);
//       setErrorMessage(null);
//     } else {
//       setErrorMessage(errorMessage);
//       setAuthError(null);
//     }
 
//     return { errorMessage, authError };
//   };
 
//   // Persist couchbase selections
//   useEffect(() => {
//     if (couchbaseBucket) sessionStorage.setItem('couchbaseBucket', couchbaseBucket);
//   }, [couchbaseBucket]);
 
//   useEffect(() => {
//     if (couchbaseScope) sessionStorage.setItem('couchbaseScope', couchbaseScope);
//   }, [couchbaseScope]);
 
//   // Fetch MongoDB databases
//   const fetchMongoDatabases = useCallback(async () => {
//     if (!isAuthenticated) {
//       setAuthError('Please login first to fetch MongoDB databases.');
//       return;
//     }
 
//     setErrorMessage(null);
//     setAuthError(null);
//     setLoading((l) => ({ ...l, mongoDBs: true }));
   
//     try {
//       const headers = getAuthHeader();
//       console.log('📊 Fetching MongoDB databases...');
//       console.log('🔐 Using JWT Token for authentication');
 
//       const resp = await axios.get(`${API_BASE}/databases`, { headers });
     
//       if (Array.isArray(resp.data)) {
//         setMongoDatabases(resp.data);
       
//         // If current database no longer exists, clear it
//         if (mongoDatabase && !resp.data.includes(mongoDatabase)) {
//           setMongoDatabase('');
//           setMongoCollections([]);
//           setSelectedCollection('');
//         }
//       } else {
//         setMongoDatabases([]);
//         setMongoDatabase('');
//         setMongoCollections([]);
//         setSelectedCollection('');
//       }
//     } catch (err) {
//       handleApiError(err, 'fetch MongoDB databases');
//       setMongoDatabases([]);
//       setMongoDatabase('');
//       setMongoCollections([]);
//       setSelectedCollection('');
//     } finally {
//       setLoading((l) => ({ ...l, mongoDBs: false }));
//     }
//   }, [isAuthenticated, mongoDatabase]);
 
//   // Fetch MongoDB collections when database changes
//   const fetchMongoCollections = useCallback(async () => {
//     if (!isAuthenticated) {
//       setAuthError('Please login first to fetch MongoDB collections.');
//       return;
//     }
 
//     setErrorMessage(null);
//     setAuthError(null);
//     setLoading((l) => ({ ...l, mongoColls: true }));
   
//     if (!mongoDatabase) {
//       setMongoCollections([]);
//       setSelectedCollection('');
//       setLoading((l) => ({ ...l, mongoColls: false }));
//       return;
//     }
   
//     try {
//       const headers = getAuthHeader();
//       console.log(`📊 Fetching collections for database: ${mongoDatabase}`);
//       console.log('🔐 Using JWT Token for authentication');
 
//       const resp = await axios.get(
//         `${API_BASE}/databases/${encodeURIComponent(mongoDatabase)}/collections`,
//         { headers }
//       );
     
//       if (Array.isArray(resp.data)) {
//         setMongoCollections(resp.data);
//         setSelectedCollection((prev) => (prev && resp.data.includes(prev) ? prev : resp.data[0] || ''));
//       } else {
//         setMongoCollections([]);
//         setSelectedCollection('');
//       }
//     } catch (err) {
//       handleApiError(err, 'fetch MongoDB collections');
//       setMongoCollections([]);
//       setSelectedCollection('');
//     } finally {
//       setLoading((l) => ({ ...l, mongoColls: false }));
//     }
//   }, [mongoDatabase, isAuthenticated]);
 
//   // Fetch Couchbase buckets
//   const fetchCouchbaseBuckets = useCallback(async () => {
//     if (!isAuthenticated) {
//       setAuthError('Please login first to fetch Couchbase buckets.');
//       return;
//     }
 
//     setErrorMessage(null);
//     setAuthError(null);
//     setLoading((l) => ({ ...l, cbBuckets: true }));
   
//     try {
//       const headers = getAuthHeader();
//       console.log('📊 Fetching Couchbase buckets...');
//       console.log('🔐 Using JWT Token for authentication');
 
//       const resp = await axios.get(`${API_BASE}/buckets`, { headers });
//       const bucketList = Array.isArray(resp.data)
//         ? resp.data
//         : Array.isArray(resp.data?.buckets)
//         ? resp.data.buckets
//         : [];
//       setCouchbaseBuckets(bucketList);
     
//       // If current bucket no longer exists, clear it
//       if (couchbaseBucket && !bucketList.includes(couchbaseBucket)) {
//         setCouchbaseBucket('');
//         setCouchbaseScopes([]);
//         setCouchbaseScope('');
//       } else if (!couchbaseBucket && bucketList.length) {
//         setCouchbaseBucket(bucketList[0]);
//       }
//     } catch (err) {
//       handleApiError(err, 'fetch Couchbase buckets');
//       setCouchbaseBuckets([]);
//       setCouchbaseBucket('');
//       setCouchbaseScopes([]);
//       setCouchbaseScope('');
//     } finally {
//       setLoading((l) => ({ ...l, cbBuckets: false }));
//     }
//   }, [isAuthenticated, couchbaseBucket]);
 
//   // Fetch Couchbase scopes
//   const fetchCouchbaseScopes = useCallback(async () => {
//     if (!isAuthenticated) {
//       setAuthError('Please login first to fetch Couchbase scopes.');
//       return;
//     }
 
//     setErrorMessage(null);
//     setAuthError(null);
//     setLoading((l) => ({ ...l, cbScopes: true }));
   
//     if (!couchbaseBucket) {
//       setCouchbaseScopes([]);
//       setCouchbaseScope('');
//       setLoading((l) => ({ ...l, cbScopes: false }));
//       return;
//     }
   
//     try {
//       const headers = getAuthHeader();
//       console.log(`📊 Fetching scopes for bucket: ${couchbaseBucket}`);
//       console.log('🔐 Using JWT Token for authentication');
 
//       // Notify backend about bucket selection
//       await axios.post(
//         `${API_BASE}/select-bucket?bucketName=${encodeURIComponent(couchbaseBucket)}`,
//         null,
//         { headers }
//       );
     
//       // Then fetch scopes / collections mapping
//       const res = await axios.get(`${API_BASE}/couchbase-collections`, {
//         params: { bucketName: couchbaseBucket },
//         headers
//       });
     
//       if (res.data && typeof res.data === 'object') {
//         const mapping = res.data;
//         const scopeList = Object.keys(mapping);
//         setCouchbaseScopes(scopeList);
       
//         // If current scope no longer exists, clear it
//         if (couchbaseScope && !scopeList.includes(couchbaseScope)) {
//           setCouchbaseScope(scopeList[0] || '');
//         } else if (!couchbaseScope && scopeList.length) {
//           setCouchbaseScope(scopeList[0] || '');
//         }
//       } else {
//         setCouchbaseScopes([]);
//         setCouchbaseScope('');
//       }
//     } catch (err) {
//       handleApiError(err, 'fetch Couchbase scopes');
//       setCouchbaseScopes([]);
//       setCouchbaseScope('');
//     } finally {
//       setLoading((l) => ({ ...l, cbScopes: false }));
//     }
//   }, [couchbaseBucket, couchbaseScope, isAuthenticated]);
 
//   // Fetch MongoDB functions when database changes - MAIN FUNCTION
//   const fetchFunctions = useCallback(async () => {
//     if (!isAuthenticated) {
//       setAuthError('Please login first to fetch functions.');
//       return;
//     }
 
//     if (!mongoDatabase) {
//       setFunctions([]);
//       setSelectedFunction('');
//       setSelectedFunctions([]);
//       return;
//     }
   
//     try {
//       const headers = getAuthHeader();
//       console.log(`📊 Fetching functions for database: ${mongoDatabase}`);
//       console.log('🔐 Using JWT Token for authentication');
 
//       const resp = await axios.get(
//         `${API_BASE}/mongo-functions?database=${encodeURIComponent(mongoDatabase)}`,
//         { headers }
//       );
     
//       if (Array.isArray(resp.data)) {
//         const funcNames = resp.data
//           .map((fn) => fn.name || fn._id || '')
//           .filter(Boolean);
//         setFunctions(funcNames);
       
//         // Preserve selected functions if they still exist
//         setSelectedFunctions(prev =>
//           prev.filter(fn => funcNames.includes(fn))
//         );
       
//         // Preserve or set selected function
//         if (funcNames.includes(selectedFunction)) {
//           // Keep current selection
//         } else if (funcNames.length > 0) {
//           setSelectedFunction(funcNames[0]);
//         } else {
//           setSelectedFunction('');
//         }
//       } else {
//         setFunctions([]);
//         setSelectedFunction('');
//         setSelectedFunctions([]);
//       }
//     } catch (err) {
//       handleApiError(err, 'fetch MongoDB functions');
//       setFunctions([]);
//       setSelectedFunction('');
//       setSelectedFunctions([]);
//     }
//   }, [mongoDatabase, isAuthenticated, selectedFunction]);
 
//   // Auto-refresh for MongoDB databases (every 15 seconds)
//   useEffect(() => {
//     if (!isAuthenticated) return;
   
//     const intervalId = setInterval(() => {
//       fetchMongoDatabases();
//     }, 15000);
   
//     return () => clearInterval(intervalId);
//   }, [fetchMongoDatabases, isAuthenticated]);
 
//   // Auto-refresh for MongoDB collections (every 15 seconds) when database is selected
//   useEffect(() => {
//     if (!isAuthenticated || !mongoDatabase) return;
   
//     const intervalId = setInterval(() => {
//       fetchMongoCollections();
//     }, 15000);
   
//     return () => clearInterval(intervalId);
//   }, [mongoDatabase, fetchMongoCollections, isAuthenticated]);
 
//   // Auto-refresh for Couchbase buckets (every 15 seconds)
//   useEffect(() => {
//     if (!isAuthenticated) return;
   
//     const intervalId = setInterval(() => {
//       fetchCouchbaseBuckets();
//     }, 15000);
   
//     return () => clearInterval(intervalId);
//   }, [fetchCouchbaseBuckets, isAuthenticated]);
 
//   // Auto-refresh for Couchbase scopes (every 15 seconds) when bucket is selected
//   useEffect(() => {
//     if (!isAuthenticated || !couchbaseBucket) return;
   
//     const intervalId = setInterval(() => {
//       fetchCouchbaseScopes();
//     }, 15000);
   
//     return () => clearInterval(intervalId);
//   }, [couchbaseBucket, fetchCouchbaseScopes, isAuthenticated]);
 
//   // Auto-refresh timer for functions (every 10 seconds) - SILENT BACKGROUND REFRESH
//   useEffect(() => {
//     if (!isAuthenticated || !mongoDatabase) return;
   
//     const intervalId = setInterval(() => {
//       fetchFunctions();
//     }, 10000);
   
//     return () => clearInterval(intervalId);
//   }, [mongoDatabase, fetchFunctions, isAuthenticated]);
 
//   // Initial load
//   useEffect(() => {
//     if (isAuthenticated) {
//       fetchMongoDatabases();
//       fetchCouchbaseBuckets();
//     }
//   }, [fetchMongoDatabases, fetchCouchbaseBuckets, isAuthenticated]);
 
//   // Fetch collections when database changes
//   useEffect(() => {
//     if (isAuthenticated) {
//       fetchMongoCollections();
//     }
//   }, [mongoDatabase, fetchMongoCollections, isAuthenticated]);
 
//   // Fetch scopes when bucket changes
//   useEffect(() => {
//     if (isAuthenticated) {
//       fetchCouchbaseScopes();
//     }
//   }, [couchbaseBucket, fetchCouchbaseScopes, isAuthenticated]);
 
//   // Fetch functions when database changes
//   useEffect(() => {
//     if (!isAuthenticated) return;
   
//     setErrorMessage(null);
//     setAuthError(null);
//     setLoading((l) => ({ ...l, mongoFuncs: true }));
   
//     const fetchFunctionsWithLoading = async () => {
//       await fetchFunctions();
//       setLoading((l) => ({ ...l, mongoFuncs: false }));
//     };
   
//     fetchFunctionsWithLoading();
//   }, [mongoDatabase, fetchFunctions, isAuthenticated]);
 
//   const toggleFunctionSelection = (fnName) => {
//     setSelectedFunctions((prev) =>
//       prev.includes(fnName) ? prev.filter((f) => f !== fnName) : [...prev, fnName]
//     );
//   };
 
//   const handleTransferAll = async () => {
//     // First, check if user has JWT token (is logged in)
//     const token = localStorage.getItem('jwtToken');
//     if (!token) {
//       setAuthError('Please login first to transfer functions. No authentication token found.');
//       setErrorMessage(null);
//       setTransferStatus('error');
//       return;
//     }
 
//     setStatusMessage(null);
//     setErrorMessage(null);
//     setAuthError(null);
//     setTransferStatus('in-progress');
//     setShowProgress(true);
//     localStorage.setItem('showProgressBar', 'true');
 
   
//     if (!mongoDatabase || !couchbaseBucket) {
//       setErrorMessage('MongoDB database and Couchbase bucket are required.');
//       setTransferStatus('error');
//       return;
//     }
//     if (selectedFunctions.length === 0) {
//       setErrorMessage('Please select at least one function to transfer.');
//       setTransferStatus('error');
//       return;
//     }
   
//     try {
//       setLoading((l) => ({ ...l, transferAll: true }));
//       setStatusMessage('Transferring all selected functions...');
     
//       const headers = getAuthHeader();
//       console.log('🚀 Transferring all selected functions...');
//       console.log('📤 API Endpoint:', `${API_BASE}/transfer-functions`);
//       console.log('🔐 Using JWT Token for authentication');
//       console.log('📦 Request Body:', {
//         mongoDatabase,
//         couchbaseBucket,
//         couchbaseScope: couchbaseScope || null,
//         functionNames: selectedFunctions,
//       });
 
//       const payload = {
//         mongoDatabase,
//         couchbaseBucket,
//         couchbaseScope: couchbaseScope || null,
//         functionNames: selectedFunctions,
//       };
     
//       const resp = await axios.post(`${API_BASE}/transfer-functions`, payload, { headers });
     
//       console.log('✅ All functions transfer successful:', resp.data);
//       setStatusMessage(resp.data || 'All functions transferred successfully.');
//       setTransferStatus('completed');
     
//     } catch (err) {
//       const { errorMessage: apiError, authError: apiAuthError } = handleApiError(err, 'transfer all functions');
//       setTransferStatus('error');
//     } finally {
//       setLoading((l) => ({ ...l, transferAll: false }));
//     }
//   };
 
//   const handleTransferSingle = async () => {
//     // First, check if user has JWT token (is logged in)
//     // 
//     console.log('🔍 DEBUG: Single transfer STARTED');
//     // 
//     const token = localStorage.getItem('jwtToken');
//     if (!token) {
//       console.log('🔍 DEBUG: No JWT token found');

//       setAuthError('Please login first to transfer functions. No authentication token found.');
//       setErrorMessage(null);
//       setTransferStatus('error');
//       return;
//     }
//     console.log('🔍 DEBUG: JWT token found, proceeding...');
 
//     setStatusMessage(null);
//     setErrorMessage(null);
//     setAuthError(null);
//     setTransferStatus('in-progress');
//     // setShowProgress(true);
//     // localStorage.setItem('showProgressBar', 'true');
 
   
//     const cleanedFunction = (selectedFunction || '').trim();
//     if (!mongoDatabase || !cleanedFunction || !couchbaseBucket) {
//       setErrorMessage('MongoDB database, function, and Couchbase bucket are required.');
//       setTransferStatus('error');
//       return;
//     }
   
//     try {
//       setLoading((l) => ({ ...l, transferSingle: true }));
//       setStatusMessage('Transferring single function...');
     
//       const headers = getAuthHeader();
//       console.log('🚀 Transferring single function...');
//       console.log('📤 API Endpoint:', `${API_BASE}/transfer-function`);
//       console.log('🔐 Using JWT Token for authentication');
//       console.log('📦 Request Body:', {
//         mongoDatabase,
//         functionName: cleanedFunction,
//         couchbaseScope: couchbaseScope || null,
//       });
 
//       const payload = {
//         mongoDatabase,
//         functionName: cleanedFunction,
//         couchbaseScope: couchbaseScope || null,
//       };
     
//       const resp = await axios.post(`${API_BASE}/transfer-function`, payload, { headers });
     
//       console.log('✅ Single function transfer successful:', resp.data);
//       setStatusMessage(resp.data || 'Function transferred successfully.');
//       setTransferStatus('completed');
     
//     } catch (err) {
//       const { errorMessage: apiError, authError: apiAuthError } = handleApiError(err, 'transfer single function');
//       setTransferStatus('error');
//     } finally {
//       setLoading((l) => ({ ...l, transferSingle: false }));
//     }
//   };
 
//   // Authentication status display
//   if (!isAuthenticated) {
//     return (
//       <div className="function-transfer-container">
//         <div className="auth-required-message">
//           <div className="auth-icon">🔐</div>
//           <h3>Authentication Required</h3>
//           <p>Please login first to access function transfer features.</p>
//           <div className="auth-help">
//             You need a valid JWT token to connect to MongoDB and Couchbase databases.
//           </div>
//         </div>
//       </div>
//     );
//   }
 
//   return (
//     <div className="function-transfer-container">
//       {/* Authentication Error Display */}
//       {authError && (
//         <div className="auth-error-container">
//           <span className="auth-error-text">🔐 {authError}</span>
//           <div className="auth-help">
//             Please make sure you are logged in and have a valid JWT token.
//           </div>
//         </div>
//       )}
 
//       <div className="database-panels-container">
//         {/* MongoDB Panel */}
//         <div className="database-panel mongo-panel">
//           <div className="panel-header">
//             <h3>MongoDB Source</h3>
//           </div>
 
//           <div className="form-group">
//             <label>Database</label>
//             <div className="select-row">
//               <select
//                 value={mongoDatabase}
//                 onChange={(e) => setMongoDatabase(e.target.value)}
//                 disabled={loading.mongoDBs}
//               >
//                 <option value="">-- Select database --</option>
//                 {mongoDatabases.map((db) => (
//                   <option key={db} value={db}>
//                     {db}
//                   </option>
//                 ))}
//               </select>
//             </div>
//           </div>
 
//           <div className="form-group">
//             <label>Collection</label>
//             <select
//               value={selectedCollection}
//               onChange={(e) => setSelectedCollection(e.target.value)}
//               disabled={mongoCollections.length === 0 || loading.mongoColls}
//             >
//               <option value="">-- Select collection --</option>
//               {mongoCollections.map((c) => (
//                 <option key={c} value={c}>
//                   {c}
//                 </option>
//               ))}
//             </select>
//           </div>
//         </div>
 
//         {/* Couchbase Panel */}
//         <div className="database-panel couchbase-panel">
//           <div className="panel-header">
//             <h3>Couchbase Target</h3>
//           </div>
 
//           <div className="form-group">
//             <label>Bucket</label>
//             <div className="select-row">
//               <select
//                 value={couchbaseBucket}
//                 onChange={(e) => setCouchbaseBucket(e.target.value)}
//                 disabled={loading.cbBuckets}
//               >
//                 <option value="">-- Select bucket --</option>
//                 {couchbaseBuckets.map((b) => (
//                   <option key={b} value={b}>
//                     {b}
//                   </option>
//                 ))}
//               </select>
//             </div>
//           </div>
 
//           <div className="form-group">
//             <label>Scope</label>
//             <select
//               value={couchbaseScope}
//               onChange={(e) => setCouchbaseScope(e.target.value)}
//               disabled={couchbaseScopes.length === 0 || loading.cbScopes}
//             >
//               <option value="">-- Select scope --</option>
//               {couchbaseScopes.map((s) => (
//                 <option key={s} value={s}>
//                   {s}
//                 </option>
//               ))}
//             </select>
//           </div>
//         </div>
//       </div>
 
//       {/* Functions Section */}
//       <div className="functions-section">
//         <div className="functions-list-container">
//           <h3>Available Functions</h3>
//           <div className="functions-list">
//             {functions.length === 0 ? (
//               <div className="no-functions">No functions found</div>
//             ) : (
//               <>
//                 <div className="select-all-functions">
//                   <label>
//                     <input
//                       type="checkbox"
//                       checked={selectedFunctions.length === functions.length}
//                       onChange={() => {
//                         if (selectedFunctions.length === functions.length) {
//                           setSelectedFunctions([]);
//                         } else {
//                           setSelectedFunctions([...functions]);
//                         }
//                       }}
//                     />
//                     All Functions
//                   </label>
//                 </div>
//                 {functions.map((fnName) => (
//                   <div key={fnName} className="function-item">
//                     <label>
//                       <input
//                         type="checkbox"
//                         checked={selectedFunctions.includes(fnName)}
//                         onChange={() => toggleFunctionSelection(fnName)}
//                       />
//                       {fnName}
//                     </label>
//                   </div>
//                 ))}
//               </>
//             )}
//           </div>
//         </div>
 
//         <div className="transfer-actions">
//           <div className="single-transfer">
//             <label>Transfer Single Function</label>
//             <div className="single-transfer-row">
//               <select
//                 value={selectedFunction}
//                 onChange={(e) => setSelectedFunction(e.target.value)}
//                 disabled={functions.length === 0}
//               >
//                 <option value="">-- Select function --</option>
//                 {functions.map((fn) => (
//                   <option key={fn} value={fn}>
//                     {fn}
//                   </option>
//                 ))}
//               </select>
//               <button
//                 className="transfer-button secondary"
//                 onClick={handleTransferSingle}
//                 disabled={
//                   !mongoDatabase || !selectedFunction || !couchbaseBucket || loading.transferSingle
//                 }
//               >
//                 {loading.transferSingle ? 'Transferring...' : 'Transfer Single'}
//               </button>
//             </div>
//           </div>
 
//           <div className="bulk-transfer">
//             <button
//               className="transfer-button primary"
//               onClick={handleTransferAll}
//               disabled={
//                 !mongoDatabase ||
//                 !couchbaseBucket ||
//                 selectedFunctions.length === 0 ||
//                 loading.transferAll
//               }
//             >
//               {loading.transferAll
//                 ? `Transferring (${selectedFunctions.length})...`
//                 : `Transfer All Selected (${selectedFunctions.length})`}
//             </button>
//           </div>
//         </div>
//       </div>
 
//       {/* Progress Bar */}
//       {showProgress && <FunctionProgressBar />}
 
//       {/* Status Messages */}
//       <div className="status-messages">
//         {statusMessage && <div className="status-message success">{statusMessage}</div>}
//         {errorMessage && <div className="status-message error">{errorMessage}</div>}
//       </div>
//     </div>
//   );
// }





import React, { useEffect, useState, useCallback, useRef } from 'react';
import axios from 'axios';
import './Function.css';
import FunctionProgressBar from './FunctionProgressbar';

const API_BASE = 'http://localhost:8080/api/transfer';

export default function UnifiedFunctionTransfer() {
  // Connection & selection state
  const [mongoDatabase, setMongoDatabase] = useState('');
  const [mongoDatabases, setMongoDatabases] = useState([]);
  const [mongoCollections, setMongoCollections] = useState([]);
  const [selectedCollection, setSelectedCollection] = useState('');

  const [couchbaseBucket, setCouchbaseBucket] = useState(
    () => sessionStorage.getItem('couchbaseBucket') || ''
  );
  const [couchbaseBuckets, setCouchbaseBuckets] = useState([]);
  const [couchbaseScope, setCouchbaseScope] = useState(
    () => sessionStorage.getItem('couchbaseScope') || ''
  );
  const [couchbaseScopes, setCouchbaseScopes] = useState([]);

  const [functions, setFunctions] = useState([]);
  const [selectedFunction, setSelectedFunction] = useState('');
  const [selectedFunctions, setSelectedFunctions] = useState([]);

  // UI feedback
  const [statusMessage, setStatusMessage] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);
  const [authError, setAuthError] = useState(null);
  const [loading, setLoading] = useState({
    mongoDBs: false,
    mongoColls: false,
    mongoFuncs: false,
    cbBuckets: false,
    cbScopes: false,
    transferSingle: false,
    transferAll: false,
  });

  // Progress state
  const [showProgress, setShowProgress] = useState(false);
  const [transferStatus, setTransferStatus] = useState('idle'); // idle, in-progress, completed, error

  // Check authentication status
  const isAuthenticated = localStorage.getItem('jwtToken') !== null;

  // Get JWT token from localStorage for authentication - EXACTLY LIKE MONGODB
  const getAuthHeader = () => {
    const token = localStorage.getItem('jwtToken');
    console.log('🔐 JWT Token from localStorage:', token ? 'Token found' : 'No token');
   
    if (!token) {
      throw new Error('No JWT token found. Please login first.');
    }
   
    return {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
  };

  // Enhanced error handler for JWT authentication
  const handleApiError = (error, operation) => {
    console.error(`❌ ${operation} Failed:`, error);
   
    let errorMessage = `Failed to ${operation}`;
    let authError = null;
   
    if (error.response) {
      console.log('📡 Server Response Status:', error.response.status);
      console.log('📡 Server Response Data:', error.response.data);
     
      if (error.response.status === 401) {
        errorMessage = 'Authentication failed. JWT token may be invalid or expired. Please login again.';
        authError = errorMessage;
        localStorage.removeItem('jwtToken');
      } else if (error.response.status === 403) {
        errorMessage = 'Access denied. You do not have permission to perform this operation.';
        authError = errorMessage;
      } else if (error.response.status === 404) {
        errorMessage = `API endpoint not found (404). Please check if the ${operation} endpoint exists.`;
      } else if (error.response.status === 500) {
        errorMessage = 'Server error. Please check backend logs for more details.';
      } else {
        errorMessage = error.response?.data?.message ||
                       error.response?.data?.error ||
                       `Server error: ${error.response.status} - ${JSON.stringify(error.response.data)}`;
      }
    } else if (error.request) {
      console.log('❌ No response received from server');
      errorMessage = 'No response from server. Please check: 1) Backend is running, 2) CORS is configured, 3) Network connectivity';
    } else if (error.code === 'ECONNABORTED') {
      errorMessage = 'Request timeout. Operation might be taking too long.';
    } else if (error.message.includes('No JWT token')) {
      errorMessage = error.message;
      authError = errorMessage;
    } else {
      errorMessage = error.message || 'Unknown error occurred';
    }

    if (authError) {
      setAuthError(authError);
      setErrorMessage(null);
    } else {
      setErrorMessage(errorMessage);
      setAuthError(null);
    }

    return { errorMessage, authError };
  };

  // Persist couchbase selections
  useEffect(() => {
    if (couchbaseBucket) sessionStorage.setItem('couchbaseBucket', couchbaseBucket);
  }, [couchbaseBucket]);

  useEffect(() => {
    if (couchbaseScope) sessionStorage.setItem('couchbaseScope', couchbaseScope);
  }, [couchbaseScope]);

  // Fetch MongoDB databases
  const fetchMongoDatabases = useCallback(async () => {
    if (!isAuthenticated) {
      setAuthError('Please login first to fetch MongoDB databases.');
      return;
    }

    setErrorMessage(null);
    setAuthError(null);
    setLoading((l) => ({ ...l, mongoDBs: true }));
   
    try {
      const headers = getAuthHeader();
      console.log('📊 Fetching MongoDB databases...');
      console.log('🔐 Using JWT Token for authentication');

      const resp = await axios.get(`${API_BASE}/databases`, { headers });
     
      if (Array.isArray(resp.data)) {
        setMongoDatabases(resp.data);
       
        // If current database no longer exists, clear it
        if (mongoDatabase && !resp.data.includes(mongoDatabase)) {
          setMongoDatabase('');
          setMongoCollections([]);
          setSelectedCollection('');
        }
      } else {
        setMongoDatabases([]);
        setMongoDatabase('');
        setMongoCollections([]);
        setSelectedCollection('');
      }
    } catch (err) {
      handleApiError(err, 'fetch MongoDB databases');
      setMongoDatabases([]);
      setMongoDatabase('');
      setMongoCollections([]);
      setSelectedCollection('');
    } finally {
      setLoading((l) => ({ ...l, mongoDBs: false }));
    }
  }, [isAuthenticated, mongoDatabase]);

  // Fetch MongoDB collections when database changes
  const fetchMongoCollections = useCallback(async () => {
    if (!isAuthenticated) {
      setAuthError('Please login first to fetch MongoDB collections.');
      return;
    }

    setErrorMessage(null);
    setAuthError(null);
    setLoading((l) => ({ ...l, mongoColls: true }));
   
    if (!mongoDatabase) {
      setMongoCollections([]);
      setSelectedCollection('');
      setLoading((l) => ({ ...l, mongoColls: false }));
      return;
    }
   
    try {
      const headers = getAuthHeader();
      console.log(`📊 Fetching collections for database: ${mongoDatabase}`);
      console.log('🔐 Using JWT Token for authentication');

      const resp = await axios.get(
        `${API_BASE}/databases/${encodeURIComponent(mongoDatabase)}/collections`,
        { headers }
      );
     
      if (Array.isArray(resp.data)) {
        setMongoCollections(resp.data);
        setSelectedCollection((prev) => (prev && resp.data.includes(prev) ? prev : resp.data[0] || ''));
      } else {
        setMongoCollections([]);
        setSelectedCollection('');
      }
    } catch (err) {
      handleApiError(err, 'fetch MongoDB collections');
      setMongoCollections([]);
      setSelectedCollection('');
    } finally {
      setLoading((l) => ({ ...l, mongoColls: false }));
    }
  }, [mongoDatabase, isAuthenticated]);

  // Fetch Couchbase buckets
  const fetchCouchbaseBuckets = useCallback(async () => {
    if (!isAuthenticated) {
      setAuthError('Please login first to fetch Couchbase buckets.');
      return;
    }

    setErrorMessage(null);
    setAuthError(null);
    setLoading((l) => ({ ...l, cbBuckets: true }));
   
    try {
      const headers = getAuthHeader();
      console.log('📊 Fetching Couchbase buckets...');
      console.log('🔐 Using JWT Token for authentication');

      const resp = await axios.get(`${API_BASE}/buckets`, { headers });
      const bucketList = Array.isArray(resp.data)
        ? resp.data
        : Array.isArray(resp.data?.buckets)
        ? resp.data.buckets
        : [];
      setCouchbaseBuckets(bucketList);
     
      // If current bucket no longer exists, clear it
      if (couchbaseBucket && !bucketList.includes(couchbaseBucket)) {
        setCouchbaseBucket('');
        setCouchbaseScopes([]);
        setCouchbaseScope('');
      } else if (!couchbaseBucket && bucketList.length) {
        setCouchbaseBucket(bucketList[0]);
      }
    } catch (err) {
      handleApiError(err, 'fetch Couchbase buckets');
      setCouchbaseBuckets([]);
      setCouchbaseBucket('');
      setCouchbaseScopes([]);
      setCouchbaseScope('');
    } finally {
      setLoading((l) => ({ ...l, cbBuckets: false }));
    }
  }, [isAuthenticated, couchbaseBucket]);

  // Fetch Couchbase scopes
  const fetchCouchbaseScopes = useCallback(async () => {
    if (!isAuthenticated) {
      setAuthError('Please login first to fetch Couchbase scopes.');
      return;
    }

    setErrorMessage(null);
    setAuthError(null);
    setLoading((l) => ({ ...l, cbScopes: true }));
   
    if (!couchbaseBucket) {
      setCouchbaseScopes([]);
      setCouchbaseScope('');
      setLoading((l) => ({ ...l, cbScopes: false }));
      return;
    }
   
    try {
      const headers = getAuthHeader();
      console.log(`📊 Fetching scopes for bucket: ${couchbaseBucket}`);
      console.log('🔐 Using JWT Token for authentication');

      // Notify backend about bucket selection
      await axios.post(
        `${API_BASE}/select-bucket?bucketName=${encodeURIComponent(couchbaseBucket)}`,
        null,
        { headers }
      );
     
      // Then fetch scopes / collections mapping
      const res = await axios.get(`${API_BASE}/couchbase-collections`, {
        params: { bucketName: couchbaseBucket },
        headers
      });
     
      if (res.data && typeof res.data === 'object') {
        const mapping = res.data;
        const scopeList = Object.keys(mapping);
        setCouchbaseScopes(scopeList);
       
        // If current scope no longer exists, clear it
        if (couchbaseScope && !scopeList.includes(couchbaseScope)) {
          setCouchbaseScope(scopeList[0] || '');
        } else if (!couchbaseScope && scopeList.length) {
          setCouchbaseScope(scopeList[0] || '');
        }
      } else {
        setCouchbaseScopes([]);
        setCouchbaseScope('');
      }
    } catch (err) {
      handleApiError(err, 'fetch Couchbase scopes');
      setCouchbaseScopes([]);
      setCouchbaseScope('');
    } finally {
      setLoading((l) => ({ ...l, cbScopes: false }));
    }
  }, [couchbaseBucket, couchbaseScope, isAuthenticated]);

  // Fetch MongoDB functions when database changes - MAIN FUNCTION
  const fetchFunctions = useCallback(async () => {
    if (!isAuthenticated) {
      setAuthError('Please login first to fetch functions.');
      return;
    }

    if (!mongoDatabase) {
      setFunctions([]);
      setSelectedFunction('');
      setSelectedFunctions([]);
      return;
    }
   
    try {
      const headers = getAuthHeader();
      console.log(`📊 Fetching functions for database: ${mongoDatabase}`);
      console.log('🔐 Using JWT Token for authentication');

      const resp = await axios.get(
        `${API_BASE}/mongo-functions?database=${encodeURIComponent(mongoDatabase)}`,
        { headers }
      );
     
      if (Array.isArray(resp.data)) {
        const funcNames = resp.data
          .map((fn) => fn.name || fn._id || '')
          .filter(Boolean);
        setFunctions(funcNames);
       
        // Preserve selected functions if they still exist
        setSelectedFunctions(prev =>
          prev.filter(fn => funcNames.includes(fn))
        );
       
        // Preserve or set selected function
        if (funcNames.includes(selectedFunction)) {
          // Keep current selection
        } else if (funcNames.length > 0) {
          setSelectedFunction(funcNames[0]);
        } else {
          setSelectedFunction('');
        }
      } else {
        setFunctions([]);
        setSelectedFunction('');
        setSelectedFunctions([]);
      }
    } catch (err) {
      handleApiError(err, 'fetch MongoDB functions');
      setFunctions([]);
      setSelectedFunction('');
      setSelectedFunctions([]);
    }
  }, [mongoDatabase, isAuthenticated, selectedFunction]);

  // Auto-refresh for MongoDB databases (every 15 seconds)
  useEffect(() => {
    if (!isAuthenticated) return;
   
    const intervalId = setInterval(() => {
      fetchMongoDatabases();
    }, 15000);
   
    return () => clearInterval(intervalId);
  }, [fetchMongoDatabases, isAuthenticated]);

  // Auto-refresh for MongoDB collections (every 15 seconds) when database is selected
  useEffect(() => {
    if (!isAuthenticated || !mongoDatabase) return;
   
    const intervalId = setInterval(() => {
      fetchMongoCollections();
    }, 15000);
   
    return () => clearInterval(intervalId);
  }, [mongoDatabase, fetchMongoCollections, isAuthenticated]);

  // Auto-refresh for Couchbase buckets (every 15 seconds)
  useEffect(() => {
    if (!isAuthenticated) return;
   
    const intervalId = setInterval(() => {
      fetchCouchbaseBuckets();
    }, 15000);
   
    return () => clearInterval(intervalId);
  }, [fetchCouchbaseBuckets, isAuthenticated]);

  // Auto-refresh for Couchbase scopes (every 15 seconds) when bucket is selected
  useEffect(() => {
    if (!isAuthenticated || !couchbaseBucket) return;
   
    const intervalId = setInterval(() => {
      fetchCouchbaseScopes();
    }, 15000);
   
    return () => clearInterval(intervalId);
  }, [couchbaseBucket, fetchCouchbaseScopes, isAuthenticated]);

  // Auto-refresh timer for functions (every 10 seconds) - SILENT BACKGROUND REFRESH
  useEffect(() => {
    if (!isAuthenticated || !mongoDatabase) return;
   
    const intervalId = setInterval(() => {
      fetchFunctions();
    }, 10000);
   
    return () => clearInterval(intervalId);
  }, [mongoDatabase, fetchFunctions, isAuthenticated]);

  // Initial load
  useEffect(() => {
    if (isAuthenticated) {
      fetchMongoDatabases();
      fetchCouchbaseBuckets();
    }
  }, [fetchMongoDatabases, fetchCouchbaseBuckets, isAuthenticated]);

  // Fetch collections when database changes
  useEffect(() => {
    if (isAuthenticated) {
      fetchMongoCollections();
    }
  }, [mongoDatabase, fetchMongoCollections, isAuthenticated]);

  // Fetch scopes when bucket changes
  useEffect(() => {
    if (isAuthenticated) {
      fetchCouchbaseScopes();
    }
  }, [couchbaseBucket, fetchCouchbaseScopes, isAuthenticated]);

  // Fetch functions when database changes
  useEffect(() => {
    if (!isAuthenticated) return;
   
    setErrorMessage(null);
    setAuthError(null);
    setLoading((l) => ({ ...l, mongoFuncs: true }));
   
    const fetchFunctionsWithLoading = async () => {
      await fetchFunctions();
      setLoading((l) => ({ ...l, mongoFuncs: false }));
    };
   
    fetchFunctionsWithLoading();
  }, [mongoDatabase, fetchFunctions, isAuthenticated]);

  const toggleFunctionSelection = (fnName) => {
    setSelectedFunctions((prev) =>
      prev.includes(fnName) ? prev.filter((f) => f !== fnName) : [...prev, fnName]
    );
  };

  const handleTransferAll = async () => {
    // First, check if user has JWT token (is logged in)
    const token = localStorage.getItem('jwtToken');
    if (!token) {
      setAuthError('Please login first to transfer functions. No authentication token found.');
      setErrorMessage(null);
      setTransferStatus('error');
      return;
    }

    setStatusMessage(null);
    setErrorMessage(null);
    setAuthError(null);
    setTransferStatus('in-progress');
    setShowProgress(true);
    localStorage.setItem('showProgressBar', 'true');

   
    if (!mongoDatabase || !couchbaseBucket) {
      setErrorMessage('MongoDB database and Couchbase bucket are required.');
      setTransferStatus('error');
      return;
    }
    if (selectedFunctions.length === 0) {
      setErrorMessage('Please select at least one function to transfer.');
      setTransferStatus('error');
      return;
    }
   
    try {
      setLoading((l) => ({ ...l, transferAll: true }));
      setStatusMessage('Transferring all selected functions...');
     
      const headers = getAuthHeader();
      console.log('🚀 Transferring all selected functions...');
      console.log('📤 API Endpoint:', `${API_BASE}/transfer-functions`);
      console.log('🔐 Using JWT Token for authentication');
      console.log('📦 Request Body:', {
        mongoDatabase,
        couchbaseBucket,
        couchbaseScope: couchbaseScope || null,
        functionNames: selectedFunctions,
      });

      const payload = {
        mongoDatabase,
        couchbaseBucket,
        couchbaseScope: couchbaseScope || null,
        functionNames: selectedFunctions,
      };
     
      const resp = await axios.post(`${API_BASE}/transfer-functions`, payload, { headers });
     
      console.log('✅ All functions transfer successful:', resp.data);
      setStatusMessage(resp.data || 'All functions transferred successfully.');
      setTransferStatus('completed');
     
    } catch (err) {
      const { errorMessage: apiError, authError: apiAuthError } = handleApiError(err, 'transfer all functions');
      setTransferStatus('error');
    } finally {
      setLoading((l) => ({ ...l, transferAll: false }));
    }
  };

  const handleTransferSingle = async () => {
    console.log('🔍 DEBUG: Single transfer STARTED');
    
    const token = localStorage.getItem('jwtToken');
    console.log('🔍 DEBUG: JWT Token:', token ? 'Found' : 'Not found');
    
    if (!token) {
      console.log('🔍 DEBUG: No JWT token found - stopping');
      setAuthError('Please login first to transfer functions. No authentication token found.');
      setErrorMessage(null);
      setTransferStatus('error');
      return;
    }
    
    console.log('🔍 DEBUG: JWT token found, proceeding...');

    setStatusMessage(null);
    setErrorMessage(null);
    setAuthError(null);
    setTransferStatus('in-progress');
    
    console.log('🔍 DEBUG: State set to in-progress');
    // setShowProgress(true);
    // localStorage.setItem('showProgressBar', 'true');
    console.log('🔍 DEBUG: Progress bar lines commented out');
    
    const cleanedFunction = (selectedFunction || '').trim();
    console.log('🔍 DEBUG: Selected function:', cleanedFunction);
    console.log('🔍 DEBUG: mongoDatabase:', mongoDatabase);
    console.log('🔍 DEBUG: couchbaseBucket:', couchbaseBucket);
    
    if (!mongoDatabase || !cleanedFunction || !couchbaseBucket) {
      console.log('🔍 DEBUG: Missing required fields - stopping');
      console.log('🔍 DEBUG: - mongoDatabase:', !!mongoDatabase);
      console.log('🔍 DEBUG: - cleanedFunction:', !!cleanedFunction);
      console.log('🔍 DEBUG: - couchbaseBucket:', !!couchbaseBucket);
      setErrorMessage('MongoDB database, function, and Couchbase bucket are required.');
      setTransferStatus('error');
      return;
    }
    
    console.log('🔍 DEBUG: All required fields present');
    
    try {
      console.log('🔍 DEBUG: Starting API call...');
      setLoading((l) => ({ ...l, transferSingle: true }));
      setStatusMessage('Transferring single function...');
      console.log('🔍 DEBUG: Loading state set to true');
     
      const headers = getAuthHeader();
      console.log('🚀 Transferring single function...');
      console.log('📤 API Endpoint:', `${API_BASE}/transfer-function`);
      console.log('🔐 Using JWT Token for authentication');
      console.log('📦 Request Body:', {
        mongoDatabase,
        functionName: cleanedFunction,
        couchbaseScope: couchbaseScope || null,
      });

      const payload = {
        mongoDatabase,
        functionName: cleanedFunction,
        couchbaseScope: couchbaseScope || null,
      };
      
      console.log('🔍 DEBUG: Making API request now...');
      const resp = await axios.post(`${API_BASE}/transfer-function`, payload, { headers });
      console.log('🔍 DEBUG: API request completed');
     
      console.log('✅ Single function transfer successful:', resp.data);
      setStatusMessage(resp.data || 'Function transferred successfully.');
      setTransferStatus('completed');
      console.log('🔍 DEBUG: Single transfer COMPLETED successfully');
     
    } catch (err) {
      console.log('🔍 DEBUG: Single transfer FAILED with error:', err);
      console.log('🔍 DEBUG: Error details:', {
        message: err.message,
        response: err.response?.data,
        status: err.response?.status
      });
      const { errorMessage: apiError, authError: apiAuthError } = handleApiError(err, 'transfer single function');
      setTransferStatus('error');
      console.log('🔍 DEBUG: Error state set');
    } finally {
      setLoading((l) => ({ ...l, transferSingle: false }));
      console.log('🔍 DEBUG: Loading state reset to false');
    }
  };

  // Authentication status display
  if (!isAuthenticated) {
    return (
      <div className="function-transfer-container">
        <div className="auth-required-message">
          <div className="auth-icon">🔐</div>
          <h3>Authentication Required</h3>
          <p>Please login first to access function transfer features.</p>
          <div className="auth-help">
            You need a valid JWT token to connect to MongoDB and Couchbase databases.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="function-transfer-container">
      {/* Authentication Error Display */}
      {authError && (
        <div className="auth-error-container">
          <span className="auth-error-text">🔐 {authError}</span>
          <div className="auth-help">
            Please make sure you are logged in and have a valid JWT token.
          </div>
        </div>
      )}

      <div className="database-panels-container">
        {/* MongoDB Panel */}
        <div className="database-panel mongo-panel">
          <div className="panel-header">
            <h3>MongoDB Source</h3>
          </div>

          <div className="form-group">
            <label>Database</label>
            <div className="select-row">
              <select
                value={mongoDatabase}
                onChange={(e) => setMongoDatabase(e.target.value)}
                disabled={loading.mongoDBs}
              >
                <option value="">-- Select database --</option>
                {mongoDatabases.map((db) => (
                  <option key={db} value={db}>
                    {db}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Collection</label>
            <select
              value={selectedCollection}
              onChange={(e) => setSelectedCollection(e.target.value)}
              disabled={mongoCollections.length === 0 || loading.mongoColls}
            >
              <option value="">-- Select collection --</option>
              {mongoCollections.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Couchbase Panel */}
        <div className="database-panel couchbase-panel">
          <div className="panel-header">
            <h3>Couchbase Target</h3>
          </div>

          <div className="form-group">
            <label>Bucket</label>
            <div className="select-row">
              <select
                value={couchbaseBucket}
                onChange={(e) => setCouchbaseBucket(e.target.value)}
                disabled={loading.cbBuckets}
              >
                <option value="">-- Select bucket --</option>
                {couchbaseBuckets.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Scope</label>
            <select
              value={couchbaseScope}
              onChange={(e) => setCouchbaseScope(e.target.value)}
              disabled={couchbaseScopes.length === 0 || loading.cbScopes}
            >
              <option value="">-- Select scope --</option>
              {couchbaseScopes.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Functions Section */}
      <div className="functions-section">
        <div className="functions-list-container">
          <h3>Available Functions</h3>
          <div className="functions-list">
            {functions.length === 0 ? (
              <div className="no-functions">No functions found</div>
            ) : (
              <>
                <div className="select-all-functions">
                  <label>
                    <input
                      type="checkbox"
                      checked={selectedFunctions.length === functions.length}
                      onChange={() => {
                        if (selectedFunctions.length === functions.length) {
                          setSelectedFunctions([]);
                        } else {
                          setSelectedFunctions([...functions]);
                        }
                      }}
                    />
                    All Functions
                  </label>
                </div>
                {functions.map((fnName) => (
                  <div key={fnName} className="function-item">
                    <label>
                      <input
                        type="checkbox"
                        checked={selectedFunctions.includes(fnName)}
                        onChange={() => toggleFunctionSelection(fnName)}
                      />
                      {fnName}
                    </label>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>

        <div className="transfer-actions">
          <div className="single-transfer">
            <label>Transfer Single Function</label>
            <div className="single-transfer-row">
              <select
                value={selectedFunction}
                onChange={(e) => setSelectedFunction(e.target.value)}
                disabled={functions.length === 0}
              >
                <option value="">-- Select function --</option>
                {functions.map((fn) => (
                  <option key={fn} value={fn}>
                    {fn}
                  </option>
                ))}
              </select>
              <button
                className="transfer-button secondary"
                onClick={handleTransferSingle}
                disabled={
                  !mongoDatabase || !selectedFunction || !couchbaseBucket || loading.transferSingle
                }
              >
                {loading.transferSingle ? 'Transferring...' : 'Transfer Single'}
              </button>
            </div>
          </div>

          <div className="bulk-transfer">
            <button
              className="transfer-button primary"
              onClick={handleTransferAll}
              disabled={
                !mongoDatabase ||
                !couchbaseBucket ||
                selectedFunctions.length === 0 ||
                loading.transferAll
              }
            >
              {loading.transferAll
                ? `Transferring (${selectedFunctions.length})...`
                : `Transfer All Selected (${selectedFunctions.length})`}
            </button>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      {showProgress && <FunctionProgressBar />}

      {/* Status Messages */}
      <div className="status-messages">
        {statusMessage && <div className="status-message success">{statusMessage}</div>}
        {errorMessage && <div className="status-message error">{errorMessage}</div>}
      </div>
    </div>
  );
}
 
 


