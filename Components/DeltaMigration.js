// // import React, { useState, useEffect, useMemo } from 'react';
// // import axios from 'axios';
// // import { useAuth0 } from '@auth0/auth0-react';
// // import './DeltaMigration.css';

// // const API_BASE = 'http://localhost:8080/api/transfer';

// // const DeltaMigration = ({ onClose }) => {
// //   const { getAccessTokenSilently } = useAuth0();
  
// //   // Time selection state
// //   const [startTime, setStartTime] = useState('');
// //   const [endTime, setEndTime] = useState('');
// //   const [timeSelected, setTimeSelected] = useState(false);

// //   // MongoDB State (source)
// //   const [databases, setDatabases] = useState([]);
// //   const [selectedDatabase, setSelectedDatabase] = useState('');
// //   const [collections, setCollections] = useState([]);
// //   const [selectedCollection, setSelectedCollection] = useState('');

// //   // Couchbase State (target)
// //   const [buckets, setBuckets] = useState([]);
// //   const [selectedBucket, setSelectedBucket] = useState('');
// //   const [scopes, setScopes] = useState([]);
// //   const [selectedScope, setSelectedScope] = useState('');
// //   const [couchCollections, setCouchCollections] = useState([]);
// //   const [selectedCouchCollection, setSelectedCouchCollection] = useState('');

// //   // Migration status
// //   const [isMigrating, setIsMigrating] = useState(false);
// //   const [progress, setProgress] = useState(0);
// //   const [status, setStatus] = useState('idle');
// //   const [error, setError] = useState(null);
// //   const [isLoading, setIsLoading] = useState(false);

// //   const getAuthHeader = async () => {
// //     const token = await getAccessTokenSilently();
// //     return { Authorization: `Bearer ${token}` };
// //   };

// //   // Handle time selection
// //   const handleTimeSelect = () => {
// //     if (!startTime || !endTime) {
// //       setError('Please select both start and end times');
// //       return;
// //     }
// //     if (new Date(startTime) >= new Date(endTime)) {
// //       setError('End time must be after start time');
// //       return;
// //     }
// //     setTimeSelected(true);
// //     setError(null);
// //     fetchSourceData();
// //     fetchTargetData();
// //   };

// //   // Fetch MongoDB source data based on selected time
// //   const fetchSourceData = async () => {
// //     try {
// //       setIsLoading(true);
// //       const headers = await getAuthHeader();
      
// //       // Call your backend API to get databases created in the selected time range
// //       const res = await axios.get(`${API_BASE}/databases-by-time`, {
// //         headers,
// //         params: {
// //           startTime: new Date(startTime).toISOString(),
// //           endTime: new Date(endTime).toISOString()
// //         }
// //       });
      
// //       if (Array.isArray(res.data)) {
// //         setDatabases(res.data);
// //         if (res.data.length > 0) {
// //           setSelectedDatabase(res.data[0]);
// //         }
// //       }
// //     } catch (e) {
// //       console.error('Failed to fetch source databases:', e);
// //       setError('Failed to load source databases');
// //     } finally {
// //       setIsLoading(false);
// //     }
// //   };

// //   // Fetch collections when database is selected
// //   useEffect(() => {
// //     const fetchCollections = async () => {
// //       if (!selectedDatabase || !timeSelected) return;
     
// //       try {
// //         const headers = await getAuthHeader();
// //         const res = await axios.get(
// //           `${API_BASE}/databases/${encodeURIComponent(selectedDatabase)}/collections`,
// //           { 
// //             headers,
// //             params: {
// //               startTime: new Date(startTime).toISOString(),
// //               endTime: new Date(endTime).toISOString()
// //             }
// //           }
// //         );
// //         if (Array.isArray(res.data)) {
// //           setCollections(res.data);
// //           if (res.data.length > 0) {
// //             setSelectedCollection(res.data[0]);
// //           }
// //         }
// //       } catch (e) {
// //         console.error('Failed to fetch collections:', e);
// //         setError('Failed to load collections');
// //       }
// //     };

// //     fetchCollections();
// //   }, [selectedDatabase, timeSelected]);

// //   // Fetch Couchbase target data
// //   const fetchTargetData = async () => {
// //     try {
// //       setIsLoading(true);
// //       const headers = await getAuthHeader();

// //       // Fetch buckets
// //       const bucketRes = await axios.get(`${API_BASE}/buckets`, { headers });
// //       const bucketList = bucketRes.data?.buckets || [];
// //       setBuckets(bucketList);
// //       if (bucketList.length > 0) {
// //         setSelectedBucket(bucketList[0]);
// //       }
// //     } catch (e) {
// //       console.error('Failed to fetch target buckets:', e);
// //       setError('Failed to load target data');
// //     } finally {
// //       setIsLoading(false);
// //     }
// //   };

// //   // Fetch scopes and collections when bucket is selected
// //   useEffect(() => {
// //     const fetchBucketData = async () => {
// //       if (!selectedBucket || !timeSelected) return;
     
// //       try {
// //         const headers = await getAuthHeader();
        
// //         // Select bucket first
// //         await axios.post(
// //           `${API_BASE}/select-bucket`,
// //           null,
// //           { headers, params: { bucketName: selectedBucket } }
// //         );
        
// //         // Fetch scopes and collections
// //         const res = await axios.get(`${API_BASE}/couchbase-collections`, {
// //           headers,
// //           params: { bucketName: selectedBucket },
// //         });
       
// //         if (res.data && typeof res.data === 'object') {
// //           const mapping = res.data;
// //           const scopeList = Object.keys(mapping);
// //           setScopes(scopeList);
         
// //           if (scopeList.length > 0) {
// //             setSelectedScope(scopeList[0]);
            
// //             // Set collections for the first scope
// //             const scopeCollections = mapping[scopeList[0]] || [];
// //             setCouchCollections(scopeCollections);
// //             if (scopeCollections.length > 0) {
// //               setSelectedCouchCollection(scopeCollections[0]);
// //             }
// //           }
// //         }
// //       } catch (e) {
// //         console.error('Failed to fetch bucket data:', e);
// //         setError('Failed to load bucket details');
// //       }
// //     };

// //     if (timeSelected) {
// //       fetchBucketData();
// //     }
// //   }, [selectedBucket, timeSelected]);

// //   // Update collections when scope changes
// //   useEffect(() => {
// //     const fetchCollectionsForScope = async () => {
// //       if (!selectedBucket || !selectedScope || !timeSelected) return;
     
// //       try {
// //         const headers = await getAuthHeader();
// //         const res = await axios.get(`${API_BASE}/couchbase-collections`, {
// //           headers,
// //           params: { 
// //             bucketName: selectedBucket,
// //             scopeName: selectedScope
// //           },
// //         });
       
// //         if (res.data && typeof res.data === 'object') {
// //           const mapping = res.data;
// //           const scopeCollections = mapping[selectedScope] || [];
// //           setCouchCollections(scopeCollections);
// //           if (scopeCollections.length > 0) {
// //             setSelectedCouchCollection(scopeCollections[0]);
// //           }
// //         }
// //       } catch (e) {
// //         console.error('Failed to fetch collections for scope:', e);
// //         setError('Failed to load collections for selected scope');
// //       }
// //     };

// //     if (timeSelected) {
// //       fetchCollectionsForScope();
// //     }
// //   }, [selectedScope, timeSelected]);

// //   // Handle migration process
// //   const handleStartMigration = async () => {
// //     setError(null);
   
// //     // Validation
// //     if (!selectedDatabase) {
// //       setError('Please select a MongoDB database');
// //       return;
// //     }
// //     if (!selectedCollection) {
// //       setError('Please select a MongoDB collection');
// //       return;
// //     }
// //     if (!selectedBucket) {
// //       setError('Please select a Couchbase bucket');
// //       return;
// //     }
// //     if (!selectedScope) {
// //       setError('Please select a Couchbase scope');
// //       return;
// //     }
// //     if (!selectedCouchCollection) {
// //       setError('Please select a Couchbase collection');
// //       return;
// //     }

// //     setIsMigrating(true);
// //     setStatus('in-progress');
// //     setProgress(0);

// //     try {
// //       const payload = {
// //         mongoDatabase: selectedDatabase,
// //         mongoCollection: selectedCollection,
// //         bucketName: selectedBucket,
// //         scopeName: selectedScope,
// //         collectionName: selectedCouchCollection,
// //         startTime: new Date(startTime).toISOString(),
// //         endTime: new Date(endTime).toISOString(),
// //       };

// //       const tokenHeader = await getAuthHeader();
// //       await axios.post(`${API_BASE}/delta-transfer`, payload, {
// //         headers: {
// //           ...tokenHeader,
// //           'Content-Type': 'application/json',
// //         },
// //       });
      
// //       // Simulate progress (replace with real progress tracking)
// //       let progressValue = 0;
// //       const interval = setInterval(() => {
// //         progressValue += 5;
// //         setProgress(progressValue);
        
// //         if (progressValue >= 100) {
// //           clearInterval(interval);
// //           setIsMigrating(false);
// //           setStatus('completed');
// //         }
// //       }, 500);
      
// //     } catch (e) {
// //       console.error('Failed to start delta migration:', e);
// //       setError('Failed to start delta migration');
// //       setIsMigrating(false);
// //       setStatus('error');
// //     }
// //   };

// //   const handleBack = () => {
// //     if (timeSelected) {
// //       setTimeSelected(false);
// //       setError(null);
// //     } else {
// //       onClose();
// //     }
// //   };

// //   const formatLocalDateTime = (date) => {
// //     const d = new Date(date);
// //     d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
// //     return d.toISOString().slice(0, 16);
// //   };

// //   const now = formatLocalDateTime(new Date());

// //   return (
// //     <div className="dm-migration-container">
// //       <div className="dm-migration-header">
// //         <button className="dm-back-button" onClick={handleBack}>
// //           ← Back
// //         </button>
// //         <h2>Delta Migration</h2>
// //         <button className="dm-close-button" onClick={onClose}>×</button>
// //       </div>

// //       <div className="dm-migration-content">
// //         {error && <div className="dm-error-message">{error}</div>}
        
// //         {!timeSelected ? (
// //           /* Time Selection Panel */
// //           <div className="dm-time-selection-panel">
// //             <div className="dm-panel-header">
// //               <h3>Select Time Range</h3>
// //               <p>Choose the time range for documents to migrate</p>
// //             </div>
            
// //             <div className="dm-time-inputs">
// //               <div className="dm-form-group">
// //                 <label>Start Time</label>
// //                 <input
// //                   type="datetime-local"
// //                   value={startTime}
// //                   onChange={(e) => setStartTime(e.target.value)}
// //                   max={endTime || now}
// //                 />
// //               </div>
              
// //               <div className="dm-form-group">
// //                 <label>End Time</label>
// //                 <input
// //                   type="datetime-local"
// //                   value={endTime}
// //                   onChange={(e) => setEndTime(e.target.value)}
// //                   min={startTime}
// //                   max={now}
// //                 />
// //               </div>
// //             </div>
            
// //             <button 
// //               className="dm-confirm-time-button"
// //               onClick={handleTimeSelect}
// //               disabled={!startTime || !endTime}
// //             >
// //               Confirm Time Selection
// //             </button>
// //           </div>
// //         ) : (
// //           /* Database Selection Panels */
// //           <div className="dm-database-panels">
// //             {/* MongoDB Source Panel */}
// //             <div className="dm-database-panel dm-mongo-panel">
// //               <div className="dm-panel-header">
// //                 <h3>MongoDB Source</h3>
// //                 <p>Databases and collections created between {new Date(startTime).toLocaleString()} and {new Date(endTime).toLocaleString()}</p>
// //               </div>
             
// //               <div className="dm-form-group">
// //                 <label>Database</label>
// //                 <select
// //                   value={selectedDatabase}
// //                   onChange={(e) => setSelectedDatabase(e.target.value)}
// //                   disabled={isLoading || isMigrating}
// //                 >
// //                   {databases.map((db) => (
// //                     <option key={db} value={db}>{db}</option>
// //                   ))}
// //                 </select>
// //               </div>

// //               <div className="dm-form-group">
// //                 <label>Collection</label>
// //                 <select
// //                   value={selectedCollection}
// //                   onChange={(e) => setSelectedCollection(e.target.value)}
// //                   disabled={isLoading || isMigrating || collections.length === 0}
// //                 >
// //                   {collections.map((col) => (
// //                     <option key={col} value={col}>{col}</option>
// //                   ))}
// //                 </select>
// //                 {collections.length === 0 && (
// //                   <p className="dm-no-data-message">No collections found in selected time range</p>
// //                 )}
// //               </div>
// //             </div>

// //             {/* Couchbase Target Panel */}
// //             <div className="dm-database-panel dm-couchbase-panel">
// //               <div className="dm-panel-header">
// //                 <h3>Couchbase Target</h3>
// //                 <p>Select target bucket, scope and collection</p>
// //               </div>
             
// //               <div className="dm-form-group">
// //                 <label>Bucket</label>
// //                 <select
// //                   value={selectedBucket}
// //                   onChange={(e) => setSelectedBucket(e.target.value)}
// //                   disabled={isLoading || isMigrating}
// //                 >
// //                   {buckets.map((b) => (
// //                     <option key={b} value={b}>{b}</option>
// //                   ))}
// //                 </select>
// //               </div>

// //               <div className="dm-form-group">
// //                 <label>Scope</label>
// //                 <select
// //                   value={selectedScope}
// //                   onChange={(e) => setSelectedScope(e.target.value)}
// //                   disabled={isLoading || isMigrating || scopes.length === 0}
// //                 >
// //                   {scopes.map((s) => (
// //                     <option key={s} value={s}>{s}</option>
// //                   ))}
// //                 </select>
// //               </div>

// //               <div className="dm-form-group">
// //                 <label>Collection</label>
// //                 <select
// //                   value={selectedCouchCollection}
// //                   onChange={(e) => setSelectedCouchCollection(e.target.value)}
// //                   disabled={isLoading || isMigrating || couchCollections.length === 0}
// //                 >
// //                   {couchCollections.map((col) => (
// //                     <option key={col} value={col}>{col}</option>
// //                   ))}
// //                 </select>
// //               </div>
// //             </div>

// //             {/* Migration Controls */}
// //             <div className="dm-migration-controls">
// //               <button
// //                 onClick={handleStartMigration}
// //                 disabled={isMigrating || !selectedDatabase || !selectedCollection || 
// //                          !selectedBucket || !selectedScope || !selectedCouchCollection}
// //                 className="dm-migrate-button"
// //               >
// //                 {isMigrating ? 'Migrating...' : 'Start Migration'}
// //               </button>
              
// //               {isMigrating && (
// //                 <div className="dm-progress-section">
// //                   <div className="dm-progress-header">
// //                     <span>Migration Progress</span>
// //                     <span>{progress}%</span>
// //                   </div>
                  
// //                   <div className="dm-progress-bar">
// //                     <div 
// //                       className="dm-progress-fill"
// //                       style={{ width: `${progress}%` }}
// //                     ></div>
// //                   </div>
                  
// //                   <div className="dm-status-text">
// //                     {status === 'in-progress' && `Migrating data from ${startTime} to ${endTime}...`}
// //                     {status === 'completed' && 'Migration completed successfully!'}
// //                   </div>
// //                 </div>
// //               )}
// //             </div>
// //           </div>
// //         )}
// //       </div>
// //     </div>
// //   );
// // };

// // export default DeltaMigration;





// // import React, { useState, useEffect } from 'react';
// // import axios from 'axios';
// // import { useAuth0 } from '@auth0/auth0-react';
// // import './DeltaMigration.css';

// // const API_BASE = 'http://localhost:8080/api/transfer';

// // const DeltaMigration = ({ onClose }) => {
// //   const { getAccessTokenSilently } = useAuth0();
  
// //   // Time selection state
// //   const [startTime, setStartTime] = useState('');
// //   const [endTime, setEndTime] = useState('');

// //   // MongoDB State (source)
// //   const [sourceDatabases, setSourceDatabases] = useState([]);
// //   const [selectedSourceDatabase, setSelectedSourceDatabase] = useState('');
// //   const [sourceCollections, setSourceCollections] = useState([]);
// //   const [selectedSourceCollection, setSelectedSourceCollection] = useState('');

// //   // Couchbase State (target)
// //   const [targetDatabases, setTargetDatabases] = useState([]);
// //   const [selectedTargetDatabase, setSelectedTargetDatabase] = useState('');
// //   const [targetScopes, setTargetScopes] = useState([]);
// //   const [selectedTargetScope, setSelectedTargetScope] = useState('');
// //   const [targetCollections, setTargetCollections] = useState([]);
// //   const [selectedTargetCollection, setSelectedTargetCollection] = useState('');

// //   // Migration status
// //   const [isMigrating, setIsMigrating] = useState(false);
// //   const [progress, setProgress] = useState(0);
// //   const [status, setStatus] = useState('idle');
// //   const [error, setError] = useState(null);
// //   const [isLoading, setIsLoading] = useState(false);
// //   const [loadingMessage, setLoadingMessage] = useState('');

// //   const getAuthHeader = async () => {
// //     const token = await getAccessTokenSilently();
// //     return { Authorization: `Bearer ${token}` };
// //   };

// //   // Auto-fetch data when both start and end times are selected
// //   useEffect(() => {
// //     const fetchData = async () => {
// //       if (!startTime || !endTime) return;
// //       if (new Date(startTime) >= new Date(endTime)) {
// //         setError('End time must be after start time');
// //         return;
// //       }

// //       setError(null);
// //       setIsLoading(true);
// //       setLoadingMessage('Loading source and target databases...');

// //       try {
// //         const headers = await getAuthHeader();
        
// //         // Fetch both source and target databases in parallel
// //         await Promise.all([
// //           fetchSourceDatabases(headers),
// //           fetchTargetDatabases(headers)
// //         ]);

// //       } catch (error) {
// //         console.error('Failed to load data:', error);
// //         setError('Failed to load databases');
// //       } finally {
// //         setIsLoading(false);
// //         setLoadingMessage('');
// //       }
// //     };

// //     // Add a small delay to prevent excessive API calls while user is typing
// //     const timer = setTimeout(() => {
// //       fetchData();
// //     }, 500);

// //     return () => clearTimeout(timer);
// //   }, [startTime, endTime]);

// //   // Fetch MongoDB source databases
// //   const fetchSourceDatabases = async (headers) => {
// //     try {
// //       setLoadingMessage('Loading MongoDB databases...');
      
// //       const dbRes = await axios.get(`${API_BASE}/databases-by-time`, {
// //         headers,
// //         params: {
// //           startTime: new Date(startTime).toISOString(),
// //           endTime: new Date(endTime).toISOString()
// //         }
// //       });
      
// //       if (Array.isArray(dbRes.data)) {
// //         setSourceDatabases(dbRes.data);
// //         if (dbRes.data.length > 0) {
// //           const firstDb = dbRes.data[0];
// //           setSelectedSourceDatabase(firstDb);
          
// //           // Now fetch collections for the first database
// //           await fetchSourceCollections(headers, firstDb);
// //         }
// //       }
// //     } catch (error) {
// //       console.error('Failed to fetch source databases:', error);
// //       throw new Error('Failed to load MongoDB databases');
// //     }
// //   };

// //   // Fetch collections for a specific source database
// //   const fetchSourceCollections = async (headers, databaseName) => {
// //     try {
// //       setLoadingMessage(`Loading collections for ${databaseName}...`);
      
// //       const res = await axios.get(
// //         `${API_BASE}/databases/${encodeURIComponent(databaseName)}/collections`,
// //         { 
// //           headers,
// //           params: {
// //             startTime: new Date(startTime).toISOString(),
// //             endTime: new Date(endTime).toISOString()
// //           }
// //         }
// //       );
      
// //       if (Array.isArray(res.data)) {
// //         setSourceCollections(res.data);
// //         if (res.data.length > 0) {
// //           setSelectedSourceCollection(res.data[0]);
// //         }
// //       }
// //     } catch (error) {
// //       console.error('Failed to fetch collections:', error);
// //       throw new Error('Failed to load collections');
// //     }
// //   };

// //   // Fetch Couchbase target databases (buckets)
// //   const fetchTargetDatabases = async (headers) => {
// //     try {
// //       setLoadingMessage('Loading Couchbase databases...');
      
// //       const bucketRes = await axios.get(`${API_BASE}/buckets`, { headers });
// //       const bucketList = bucketRes.data?.buckets || [];
// //       setTargetDatabases(bucketList);
      
// //       if (bucketList.length > 0) {
// //         const firstBucket = bucketList[0];
// //         setSelectedTargetDatabase(firstBucket);
        
// //         // Now fetch scopes and collections for the first bucket
// //         await fetchTargetDatabaseDetails(headers, firstBucket);
// //       }
// //     } catch (error) {
// //       console.error('Failed to fetch target databases:', error);
// //       throw new Error('Failed to load Couchbase databases');
// //     }
// //   };

// //   // Fetch scopes and collections for a target database (bucket)
// //   const fetchTargetDatabaseDetails = async (headers, bucketName) => {
// //     try {
// //       setLoadingMessage(`Loading details for ${bucketName}...`);
      
// //       // Select bucket first
// //       await axios.post(
// //         `${API_BASE}/select-bucket`,
// //         null,
// //         { headers, params: { bucketName } }
// //       );
      
// //       // Fetch scopes and collections
// //       const res = await axios.get(`${API_BASE}/couchbase-collections`, {
// //         headers,
// //         params: { bucketName },
// //       });
     
// //       if (res.data && typeof res.data === 'object') {
// //         const mapping = res.data;
// //         const scopeList = Object.keys(mapping);
// //         setTargetScopes(scopeList);
       
// //         if (scopeList.length > 0) {
// //           const firstScope = scopeList[0];
// //           setSelectedTargetScope(firstScope);
          
// //           // Set collections for the first scope
// //           const scopeCollections = mapping[firstScope] || [];
// //           setTargetCollections(scopeCollections);
// //           if (scopeCollections.length > 0) {
// //             setSelectedTargetCollection(scopeCollections[0]);
// //           }
// //         }
// //       }
// //     } catch (error) {
// //       console.error('Failed to fetch database details:', error);
// //       throw new Error('Failed to load database details');
// //     }
// //   };

// //   // Handle source database change
// //   const handleSourceDatabaseChange = async (databaseName) => {
// //     setSelectedSourceDatabase(databaseName);
// //     setSourceCollections([]);
// //     setSelectedSourceCollection('');
    
// //     try {
// //       setIsLoading(true);
// //       setLoadingMessage(`Loading collections for ${databaseName}...`);
      
// //       const headers = await getAuthHeader();
// //       await fetchSourceCollections(headers, databaseName);
      
// //     } catch (error) {
// //       console.error('Failed to fetch collections:', error);
// //       setError('Failed to load collections');
// //     } finally {
// //       setIsLoading(false);
// //       setLoadingMessage('');
// //     }
// //   };

// //   // Handle target database change
// //   const handleTargetDatabaseChange = async (bucketName) => {
// //     setSelectedTargetDatabase(bucketName);
// //     setTargetScopes([]);
// //     setSelectedTargetScope('');
// //     setTargetCollections([]);
// //     setSelectedTargetCollection('');
    
// //     try {
// //       setIsLoading(true);
// //       setLoadingMessage(`Loading details for ${bucketName}...`);
      
// //       const headers = await getAuthHeader();
// //       await fetchTargetDatabaseDetails(headers, bucketName);
      
// //     } catch (error) {
// //       console.error('Failed to fetch database details:', error);
// //       setError('Failed to load database details');
// //     } finally {
// //       setIsLoading(false);
// //       setLoadingMessage('');
// //     }
// //   };

// //   // Handle target scope change
// //   const handleTargetScopeChange = async (scopeName) => {
// //     setSelectedTargetScope(scopeName);
// //     setTargetCollections([]);
// //     setSelectedTargetCollection('');
    
// //     try {
// //       if (!selectedTargetDatabase || !scopeName) return;
      
// //       const headers = await getAuthHeader();
// //       const res = await axios.get(`${API_BASE}/couchbase-collections`, {
// //         headers,
// //         params: { 
// //           bucketName: selectedTargetDatabase,
// //           scopeName: scopeName
// //         },
// //       });
     
// //       if (res.data && typeof res.data === 'object') {
// //         const mapping = res.data;
// //         const scopeCollections = mapping[scopeName] || [];
// //         setTargetCollections(scopeCollections);
// //         if (scopeCollections.length > 0) {
// //           setSelectedTargetCollection(scopeCollections[0]);
// //         }
// //       }
// //     } catch (error) {
// //       console.error('Failed to fetch collections for scope:', error);
// //       setError('Failed to load collections for selected scope');
// //     }
// //   };

// //   // Handle migration process
// //   const handleStartMigration = async () => {
// //     setError(null);
   
// //     // Validation
// //     if (!selectedSourceDatabase) {
// //       setError('Please select a source database');
// //       return;
// //     }
// //     if (!selectedSourceCollection) {
// //       setError('Please select a source collection');
// //       return;
// //     }
// //     if (!selectedTargetDatabase) {
// //       setError('Please select a target database');
// //       return;
// //     }
// //     if (!selectedTargetScope) {
// //       setError('Please select a target scope');
// //       return;
// //     }
// //     if (!selectedTargetCollection) {
// //       setError('Please select a target collection');
// //       return;
// //     }

// //     setIsMigrating(true);
// //     setStatus('in-progress');
// //     setProgress(0);

// //     try {
// //       const payload = {
// //         mongoDatabase: selectedSourceDatabase,
// //         mongoCollection: selectedSourceCollection,
// //         bucketName: selectedTargetDatabase,
// //         scopeName: selectedTargetScope,
// //         collectionName: selectedTargetCollection,
// //         startTime: new Date(startTime).toISOString(),
// //         endTime: new Date(endTime).toISOString(),
// //       };

// //       const tokenHeader = await getAuthHeader();
// //       await axios.post(`${API_BASE}/delta-transfer`, payload, {
// //         headers: {
// //           ...tokenHeader,
// //           'Content-Type': 'application/json',
// //         },
// //       });
      
// //       // Simulate progress
// //       let progressValue = 0;
// //       const interval = setInterval(() => {
// //         progressValue += 5;
// //         setProgress(progressValue);
        
// //         if (progressValue >= 100) {
// //           clearInterval(interval);
// //           setIsMigrating(false);
// //           setStatus('completed');
// //         }
// //       }, 500);
      
// //     } catch (e) {
// //       console.error('Failed to start delta migration:', e);
// //       setError('Failed to start delta migration');
// //       setIsMigrating(false);
// //       setStatus('error');
// //     }
// //   };

// //   const handleBack = () => {
// //     onClose();
// //   };

// //   const formatLocalDateTime = (date) => {
// //     const d = new Date(date);
// //     d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
// //     return d.toISOString().slice(0, 16);
// //   };

// //   const now = formatLocalDateTime(new Date());

// //   // Check if both times are selected
// //   const hasSelectedTimes = startTime && endTime;

// //   return (
// //     <div className="dm-migration-container">
// //       <div className="dm-migration-header">
// //         <button className="dm-back-button" onClick={handleBack}>
// //           ← Back
// //         </button>
// //         <h2>Delta Migration</h2>
// //         <button className="dm-close-button" onClick={onClose}>×</button>
// //       </div>

// //       <div className="dm-migration-content">
// //         {error && <div className="dm-error-message">{error}</div>}
        
// //         {/* Time Selection Section - Always visible */}
// //         <div className="dm-time-selection-panel">
// //           <div className="dm-panel-header">
// //             <h3>Select Time Range</h3>
// //             <p>Choose the time range for documents to migrate</p>
// //           </div>
          
// //           <div className="dm-time-inputs">
// //             <div className="dm-form-group">
// //               <label>Start Time</label>
// //               <input
// //                 type="datetime-local"
// //                 value={startTime}
// //                 onChange={(e) => setStartTime(e.target.value)}
// //                 max={endTime || now}
// //               />
// //             </div>
            
// //             <div className="dm-form-group">
// //               <label>End Time</label>
// //               <input
// //                 type="datetime-local"
// //                 value={endTime}
// //                 onChange={(e) => setEndTime(e.target.value)}
// //                 min={startTime}
// //                 max={now}
// //               />
// //             </div>
// //           </div>
// //         </div>

// //         {/* Database Selection Panels - Show when times are selected */}
// //         {hasSelectedTimes && (
// //           <div className="dm-database-panels">
// //             {isLoading && (
// //               <div className="dm-loading-overlay">
// //                 <div className="dm-loading-spinner"></div>
// //                 <p>{loadingMessage}</p>
// //               </div>
// //             )}
            
// //             {/* SOURCE Databases Panel (MongoDB) */}
// //             <div className="dm-database-panel dm-source-panel">
// //               <div className="dm-panel-header">
// //                 <h3>Source Databases (MongoDB)</h3>
// //                 {/* <p>Databases created between {new Date(startTime).toLocaleString()} and {new Date(endTime).toLocaleString()}</p> */}
// //               </div>
             
// //               <div className="dm-form-group">
// //                 <label>Source Database</label>
// //                 <select
// //                   value={selectedSourceDatabase}
// //                   onChange={(e) => handleSourceDatabaseChange(e.target.value)}
// //                   disabled={isLoading || isMigrating || sourceDatabases.length === 0}
// //                 >
// //                   {sourceDatabases.map((db) => (
// //                     <option key={db} value={db}>{db}</option>
// //                   ))}
// //                 </select>
// //                 {sourceDatabases.length === 0 && !isLoading && (
// //                   <p className="dm-no-data-message">No source databases found in selected time range</p>
// //                 )}
// //               </div>

// //               <div className="dm-form-group">
// //                 <label>Source Collection</label>
// //                 <select
// //                   value={selectedSourceCollection}
// //                   onChange={(e) => setSelectedSourceCollection(e.target.value)}
// //                   disabled={isLoading || isMigrating || sourceCollections.length === 0}
// //                 >
// //                   {sourceCollections.map((col) => (
// //                     <option key={col} value={col}>{col}</option>
// //                   ))}
// //                 </select>
// //                 {sourceCollections.length === 0 && !isLoading && (
// //                   <p className="dm-no-data-message">No collections found</p>
// //                 )}
// //               </div>
// //             </div>

// //             {/* TARGET Databases Panel (Couchbase) */}
// //             <div className="dm-database-panel dm-target-panel">
// //               <div className="dm-panel-header">
// //                 <h3>Target Databases (Couchbase)</h3>
// //                 <p>Select target database, scope and collection</p>
// //               </div>
             
// //               <div className="dm-form-group">
// //                 <label>Target Database</label>
// //                 <select
// //                   value={selectedTargetDatabase}
// //                   onChange={(e) => handleTargetDatabaseChange(e.target.value)}
// //                   disabled={isLoading || isMigrating || targetDatabases.length === 0}
// //                 >
// //                   {targetDatabases.map((db) => (
// //                     <option key={db} value={db}>{db}</option>
// //                   ))}
// //                 </select>
// //                 {targetDatabases.length === 0 && !isLoading && (
// //                   <p className="dm-no-data-message">No target databases available</p>
// //                 )}
// //               </div>

// //               <div className="dm-form-group">
// //                 <label>Target Scope</label>
// //                 <select
// //                   value={selectedTargetScope}
// //                   onChange={(e) => handleTargetScopeChange(e.target.value)}
// //                   disabled={isLoading || isMigrating || targetScopes.length === 0}
// //                 >
// //                   {targetScopes.map((s) => (
// //                     <option key={s} value={s}>{s}</option>
// //                   ))}
// //                 </select>
// //                 {targetScopes.length === 0 && !isLoading && (
// //                   <p className="dm-no-data-message">No scopes available</p>
// //                 )}
// //               </div>

// //               <div className="dm-form-group">
// //                 <label>Target Collection</label>
// //                 <select
// //                   value={selectedTargetCollection}
// //                   onChange={(e) => setSelectedTargetCollection(e.target.value)}
// //                   disabled={isLoading || isMigrating || targetCollections.length === 0}
// //                 >
// //                   {targetCollections.map((col) => (
// //                     <option key={col} value={col}>{col}</option>
// //                   ))}
// //                 </select>
// //                 {targetCollections.length === 0 && !isLoading && (
// //                   <p className="dm-no-data-message">No collections available</p>
// //                 )}
// //               </div>
// //             </div>

// //             {/* Migration Controls */}
// //             <div className="dm-migration-controls">
// //               <button
// //                 onClick={handleStartMigration}
// //                 disabled={isLoading || isMigrating || !selectedSourceDatabase || !selectedSourceCollection || 
// //                          !selectedTargetDatabase || !selectedTargetScope || !selectedTargetCollection}
// //                 className="dm-migrate-button"
// //               >
// //                 {isMigrating ? 'Migrating...' : 'Start Migration'}
// //               </button>
              
// //               {isMigrating && (
// //                 <div className="dm-progress-section">
// //                   <div className="dm-progress-header">
// //                     <span>Migration Progress</span>
// //                     <span>{progress}%</span>
// //                   </div>
                  
// //                   <div className="dm-progress-bar">
// //                     <div 
// //                       className="dm-progress-fill"
// //                       style={{ width: `${progress}%` }}
// //                     ></div>
// //                   </div>
                  
// //                   <div className="dm-status-text">
// //                     {status === 'in-progress' && `Migrating data from ${startTime} to ${endTime}...`}
// //                     {status === 'completed' && 'Migration completed successfully!'}
// //                   </div>
// //                 </div>
// //               )}
// //             </div>
// //           </div>
// //         )}
// //       </div>
// //     </div>
// //   );
// // };

// // export default DeltaMigration;




// import React, { useState, useEffect } from 'react';
// import axios from 'axios';
// import { useAuth0 } from '@auth0/auth0-react';
// import PropTypes from 'prop-types';
// import './DeltaMigration.css';

// const API_BASE = 'http://localhost:8080/api/transfer';

// const DeltaMigration = ({ onClose, onNavigateToCollection }) => {
//   const { getAccessTokenSilently } = useAuth0();
  
//   // Time selection state
//   const [startTime, setStartTime] = useState('');
//   const [endTime, setEndTime] = useState('');

//   // MongoDB State (source)
//   const [sourceDatabases, setSourceDatabases] = useState([]);
//   const [selectedSourceDatabase, setSelectedSourceDatabase] = useState('');
//   const [sourceCollections, setSourceCollections] = useState([]);
//   const [selectedSourceCollection, setSelectedSourceCollection] = useState('');

//   // Couchbase State (target)
//   const [targetDatabases, setTargetDatabases] = useState([]);
//   const [selectedTargetDatabase, setSelectedTargetDatabase] = useState('');
//   const [targetScopes, setTargetScopes] = useState([]);
//   const [selectedTargetScope, setSelectedTargetScope] = useState('');
//   const [targetCollections, setTargetCollections] = useState([]);
//   const [selectedTargetCollection, setSelectedTargetCollection] = useState('');

//   // Migration status
//   const [isMigrating, setIsMigrating] = useState(false);
//   const [progress, setProgress] = useState(0);
//   const [status, setStatus] = useState('idle');
//   const [error, setError] = useState(null);
//   const [isLoading, setIsLoading] = useState(false);
//   const [loadingMessage, setLoadingMessage] = useState('');

//   const getAuthHeader = async () => {
//     const token = await getAccessTokenSilently();
//     return { Authorization: `Bearer ${token}` };
//   };

//   // Auto-fetch data when both start and end times are selected
//   useEffect(() => {
//     const fetchData = async () => {
//       if (!startTime || !endTime) return;
//       if (new Date(startTime) >= new Date(endTime)) {
//         setError('End time must be after start time');
//         return;
//       }

//       setError(null);
//       setIsLoading(true);
//       setLoadingMessage('Loading source and target databases...');

//       try {
//         const headers = await getAuthHeader();
        
//         // Fetch both source and target databases in parallel
//         await Promise.all([
//           fetchSourceDatabases(headers),
//           fetchTargetDatabases(headers)
//         ]);

//       } catch (error) {
//         console.error('Failed to load data:', error);
//         setError('Failed to load databases');
//       } finally {
//         setIsLoading(false);
//         setLoadingMessage('');
//       }
//     };

//     // Add a small delay to prevent excessive API calls while user is typing
//     const timer = setTimeout(() => {
//       fetchData();
//     }, 500);

//     return () => clearTimeout(timer);
//   }, [startTime, endTime]);

//   // Fetch MongoDB source databases
//   const fetchSourceDatabases = async (headers) => {
//     try {
//       setLoadingMessage('Loading MongoDB databases...');
      
//       const dbRes = await axios.get(`${API_BASE}/databases-by-time`, {
//         headers,
//         params: {
//           startTime: new Date(startTime).toISOString(),
//           endTime: new Date(endTime).toISOString()
//         },
//         timeout: 10000
//       });
      
//       if (Array.isArray(dbRes.data)) {
//         setSourceDatabases(dbRes.data);
//         if (dbRes.data.length > 0) {
//           const firstDb = dbRes.data[0];
//           setSelectedSourceDatabase(firstDb);
          
//           // Now fetch collections for the first database
//           await fetchSourceCollections(headers, firstDb);
//         }
//       } else {
//         throw new Error('Invalid response format');
//       }
//     } catch (error) {
//       console.error('Failed to fetch source databases:', error);
//       const errorMsg = error.response?.data?.message || error.message || 'Failed to load MongoDB databases';
//       throw new Error(errorMsg);
//     }
//   };

//   // Fetch collections for a specific source database
//   const fetchSourceCollections = async (headers, databaseName) => {
//     try {
//       setLoadingMessage(`Loading collections for ${databaseName}...`);
      
//       const res = await axios.get(
//         `${API_BASE}/databases/${encodeURIComponent(databaseName)}/collections`,
//         { 
//           headers,
//           params: {
//             startTime: new Date(startTime).toISOString(),
//             endTime: new Date(endTime).toISOString()
//           },
//           timeout: 10000
//         }
//       );
      
//       if (Array.isArray(res.data)) {
//         setSourceCollections(res.data);
//         if (res.data.length > 0) {
//           setSelectedSourceCollection(res.data[0]);
//         }
//       } else {
//         throw new Error('Invalid response format');
//       }
//     } catch (error) {
//       console.error('Failed to fetch collections:', error);
//       const errorMsg = error.response?.data?.message || error.message || 'Failed to load collections';
//       throw new Error(errorMsg);
//     }
//   };

//   // Fetch Couchbase target databases (buckets)
//   const fetchTargetDatabases = async (headers) => {
//     try {
//       setLoadingMessage('Loading Couchbase databases...');
      
//       const bucketRes = await axios.get(`${API_BASE}/buckets`, { 
//         headers,
//         timeout: 10000
//       });
//       const bucketList = bucketRes.data?.buckets || [];
//       setTargetDatabases(bucketList);
      
//       if (bucketList.length > 0) {
//         const firstBucket = bucketList[0];
//         setSelectedTargetDatabase(firstBucket);
        
//         // Now fetch scopes and collections for the first bucket
//         await fetchTargetDatabaseDetails(headers, firstBucket);
//       }
//     } catch (error) {
//       console.error('Failed to fetch target databases:', error);
//       const errorMsg = error.response?.data?.message || error.message || 'Failed to load Couchbase databases';
//       throw new Error(errorMsg);
//     }
//   };

//   // Fetch scopes and collections for a target database (bucket)
//   const fetchTargetDatabaseDetails = async (headers, bucketName) => {
//     try {
//       setLoadingMessage(`Loading details for ${bucketName}...`);
      
//       // Select bucket first
//       await axios.post(
//         `${API_BASE}/select-bucket`,
//         null,
//         { 
//           headers, 
//           params: { bucketName },
//           timeout: 10000
//         }
//       );
      
//       // Fetch scopes and collections
//       const res = await axios.get(`${API_BASE}/couchbase-collections`, {
//         headers,
//         params: { bucketName },
//         timeout: 10000
//       });
     
//       if (res.data && typeof res.data === 'object') {
//         const mapping = res.data;
//         const scopeList = Object.keys(mapping);
//         setTargetScopes(scopeList);
       
//         if (scopeList.length > 0) {
//           const firstScope = scopeList[0];
//           setSelectedTargetScope(firstScope);
          
//           // Set collections for the first scope
//           const scopeCollections = mapping[firstScope] || [];
//           setTargetCollections(scopeCollections);
//           if (scopeCollections.length > 0) {
//             setSelectedTargetCollection(scopeCollections[0]);
//           }
//         }
//       } else {
//         throw new Error('Invalid response format');
//       }
//     } catch (error) {
//       console.error('Failed to fetch database details:', error);
//       const errorMsg = error.response?.data?.message || error.message || 'Failed to load database details';
//       throw new Error(errorMsg);
//     }
//   };

//   // Handle source database change
//   const handleSourceDatabaseChange = async (databaseName) => {
//     setSelectedSourceDatabase(databaseName);
//     setSourceCollections([]);
//     setSelectedSourceCollection('');
    
//     try {
//       setIsLoading(true);
//       setLoadingMessage(`Loading collections for ${databaseName}...`);
      
//       const headers = await getAuthHeader();
//       await fetchSourceCollections(headers, databaseName);
      
//     } catch (error) {
//       console.error('Failed to fetch collections:', error);
//       setError('Failed to load collections');
//     } finally {
//       setIsLoading(false);
//       setLoadingMessage('');
//     }
//   };

//   // Handle target database change
//   const handleTargetDatabaseChange = async (bucketName) => {
//     setSelectedTargetDatabase(bucketName);
//     setTargetScopes([]);
//     setSelectedTargetScope('');
//     setTargetCollections([]);
//     setSelectedTargetCollection('');
    
//     try {
//       setIsLoading(true);
//       setLoadingMessage(`Loading details for ${bucketName}...`);
      
//       const headers = await getAuthHeader();
//       await fetchTargetDatabaseDetails(headers, bucketName);
      
//     } catch (error) {
//       console.error('Failed to fetch database details:', error);
//       setError('Failed to load database details');
//     } finally {
//       setIsLoading(false);
//       setLoadingMessage('');
//     }
//   };

//   // Handle target scope change
//   const handleTargetScopeChange = async (scopeName) => {
//     setSelectedTargetScope(scopeName);
//     setTargetCollections([]);
//     setSelectedTargetCollection('');
    
//     try {
//       if (!selectedTargetDatabase || !scopeName) return;
      
//       const headers = await getAuthHeader();
//       const res = await axios.get(`${API_BASE}/couchbase-collections`, {
//         headers,
//         params: { 
//           bucketName: selectedTargetDatabase,
//           scopeName: scopeName
//         },
//         timeout: 10000
//       });
     
//       if (res.data && typeof res.data === 'object') {
//         const mapping = res.data;
//         const scopeCollections = mapping[scopeName] || [];
//         setTargetCollections(scopeCollections);
//         if (scopeCollections.length > 0) {
//           setSelectedTargetCollection(scopeCollections[0]);
//         }
//       } else {
//         throw new Error('Invalid response format');
//       }
//     } catch (error) {
//       console.error('Failed to fetch collections for scope:', error);
//       setError('Failed to load collections for selected scope');
//     }
//   };

//   // Handle migration process
//   const handleStartMigration = async () => {
//     setError(null);
   
//     // Validation
//     if (!selectedSourceDatabase) {
//       setError('Please select a source database');
//       return;
//     }
//     if (!selectedSourceCollection) {
//       setError('Please select a source collection');
//       return;
//     }
//     if (!selectedTargetDatabase) {
//       setError('Please select a target database');
//       return;
//     }
//     if (!selectedTargetScope) {
//       setError('Please select a target scope');
//       return;
//     }
//     if (!selectedTargetCollection) {
//       setError('Please select a target collection');
//       return;
//     }

//     setIsMigrating(true);
//     setStatus('in-progress');
//     setProgress(0);

//     // Store interval ID for cleanup
//     let intervalId = null;

//     try {
//       const payload = {
//         mongoDatabase: selectedSourceDatabase,
//         mongoCollection: selectedSourceCollection,
//         bucketName: selectedTargetDatabase,
//         scopeName: selectedTargetScope,
//         collectionName: selectedTargetCollection,
//         startTime: new Date(startTime).toISOString(),
//         endTime: new Date(endTime).toISOString(),
//       };

//       const tokenHeader = await getAuthHeader();
//       await axios.post(`${API_BASE}/delta-transfer`, payload, {
//         headers: {
//           ...tokenHeader,
//           'Content-Type': 'application/json',
//         },
//         timeout: 30000
//       });
      
//       // Simulate progress
//       let progressValue = 0;
//       intervalId = setInterval(() => {
//         progressValue += 5;
//         setProgress(progressValue);
        
//         if (progressValue >= 100) {
//           clearInterval(intervalId);
//           setIsMigrating(false);
//           setStatus('completed');
//         }
//       }, 500);
      
//     } catch (e) {
//       console.error('Failed to start delta migration:', e);
//       // Clear interval on error
//       if (intervalId) clearInterval(intervalId);
//       setError(e.response?.data?.message || e.message || 'Failed to start delta migration');
//       setIsMigrating(false);
//       setStatus('error');
//     }
//   };

//   const handleBack = () => {
//     // Check if we have a specific navigation function to go to Collection.js
//     if (typeof onNavigateToCollection === 'function') {
//       onNavigateToCollection();
//     } 
//     // Fallback to the general onClose function
//     else if (typeof onClose === 'function') {
//       onClose();
//     } else {
//       console.error('No navigation function available');
//       // Final fallback
//       window.history.back();
//     }
//   };

//   const formatLocalDateTime = (date) => {
//     const d = new Date(date);
//     d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
//     return d.toISOString().slice(0, 16);
//   };

//   const now = formatLocalDateTime(new Date());

//   // Check if both times are selected
//   const hasSelectedTimes = startTime && endTime;

//   return (
//     <div className="dm-migration-container">
//       <div className="dm-migration-header">
//         <button className="dm-back-button" onClick={handleBack}>
//           ← Back to Collections
//         </button>
//         <h2>Delta Migration</h2>
//         <button className="dm-close-button" onClick={handleBack}>×</button>
//       </div>

//       <div className="dm-migration-content">
//         {error && <div className="dm-error-message">{error}</div>}
        
//         {/* Time Selection Section - Always visible */}
//         <div className="dm-time-selection-panel">
//           <div className="dm-panel-header">
//             <h3>Select Time Range</h3>
//             <p>Choose the time range for documents to migrate</p>
//           </div>
          
//           <div className="dm-time-inputs">
//             <div className="dm-form-group">
//               <label>Start Time</label>
//               <input
//                 type="datetime-local"
//                 value={startTime}
//                 onChange={(e) => setStartTime(e.target.value)}
//                 max={endTime || now}
//               />
//             </div>
            
//             <div className="dm-form-group">
//               <label>End Time</label>
//               <input
//                 type="datetime-local"
//                 value={endTime}
//                 onChange={(e) => setEndTime(e.target.value)}
//                 min={startTime}
//                 max={now}
//               />
//             </div>
//           </div>
//         </div>

//         {/* Database Selection Panels - Show when times are selected */}
//         {hasSelectedTimes && (
//           <div className="dm-database-panels">
//             {isLoading && (
//               <div className="dm-loading-overlay">
//                 <div className="dm-loading-spinner"></div>
//                 <p>{loadingMessage}</p>
//               </div>
//             )}
            
//             {/* SOURCE Databases Panel (MongoDB) */}
//             <div className="dm-database-panel dm-source-panel">
//               <div className="dm-panel-header">
//                 <h3>Source Databases (MongoDB)</h3>
//               </div>
             
//               <div className="dm-form-group">
//                 <label>Source Database</label>
//                 <select
//                   value={selectedSourceDatabase}
//                   onChange={(e) => handleSourceDatabaseChange(e.target.value)}
//                   disabled={isLoading || isMigrating || sourceDatabases.length === 0}
//                 >
//                   {sourceDatabases.map((db) => (
//                     <option key={db} value={db}>{db}</option>
//                   ))}
//                 </select>
//                 {sourceDatabases.length === 0 && !isLoading && (
//                   <p className="dm-no-data-message">No source databases found in selected time range</p>
//                 )}
//               </div>

//               <div className="dm-form-group">
//                 <label>Source Collection</label>
//                 <select
//                   value={selectedSourceCollection}
//                   onChange={(e) => setSelectedSourceCollection(e.target.value)}
//                   disabled={isLoading || isMigrating || sourceCollections.length === 0}
//                 >
//                   {sourceCollections.map((col) => (
//                     <option key={col} value={col}>{col}</option>
//                   ))}
//                 </select>
//                 {sourceCollections.length === 0 && !isLoading && (
//                   <p className="dm-no-data-message">No collections found</p>
//                 )}
//               </div>
//             </div>

//             {/* TARGET Databases Panel (Couchbase) */}
//             <div className="dm-database-panel dm-target-panel">
//               <div className="dm-panel-header">
//                 <h3>Target Databases (Couchbase)</h3>
//                 <p>Select target database, scope and collection</p>
//               </div>
             
//               <div className="dm-form-group">
//                 <label>Target Database</label>
//                 <select
//                   value={selectedTargetDatabase}
//                   onChange={(e) => handleTargetDatabaseChange(e.target.value)}
//                   disabled={isLoading || isMigrating || targetDatabases.length === 0}
//                 >
//                   {targetDatabases.map((db) => (
//                     <option key={db} value={db}>{db}</option>
//                   ))}
//                 </select>
//                 {targetDatabases.length === 0 && !isLoading && (
//                   <p className="dm-no-data-message">No target databases available</p>
//                 )}
//               </div>

//               <div className="dm-form-group">
//                 <label>Target Scope</label>
//                 <select
//                   value={selectedTargetScope}
//                   onChange={(e) => handleTargetScopeChange(e.target.value)}
//                   disabled={isLoading || isMigrating || targetScopes.length === 0}
//                 >
//                   {targetScopes.map((s) => (
//                     <option key={s} value={s}>{s}</option>
//                   ))}
//                 </select>
//                 {targetScopes.length === 0 && !isLoading && (
//                   <p className="dm-no-data-message">No scopes available</p>
//                 )}
//               </div>

//               <div className="dm-form-group">
//                 <label>Target Collection</label>
//                 <select
//                   value={selectedTargetCollection}
//                   onChange={(e) => setSelectedTargetCollection(e.target.value)}
//                   disabled={isLoading || isMigrating || targetCollections.length === 0}
//                 >
//                   {targetCollections.map((col) => (
//                     <option key={col} value={col}>{col}</option>
//                   ))}
//                 </select>
//                 {targetCollections.length === 0 && !isLoading && (
//                   <p className="dm-no-data-message">No collections available</p>
//                 )}
//               </div>
//             </div>

//             {/* Migration Controls */}
//             <div className="dm-migration-controls">
//               <button
//                 onClick={handleStartMigration}
//                 disabled={isLoading || isMigrating || !selectedSourceDatabase || !selectedSourceCollection || 
//                          !selectedTargetDatabase || !selectedTargetScope || !selectedTargetCollection}
//                 className="dm-migrate-button"
//               >
//                 {isMigrating ? 'Migrating...' : 'Start Migration'}
//               </button>
              
//               {isMigrating && (
//                 <div className="dm-progress-section">
//                   <div className="dm-progress-header">
//                     <span>Migration Progress</span>
//                     <span>{progress}%</span>
//                   </div>
                  
//                   <div className="dm-progress-bar">
//                     <div 
//                       className="dm-progress-fill"
//                       style={{ width: `${progress}%` }}
//                     ></div>
//                   </div>
                  
//                   <div className="dm-status-text">
//                     {status === 'in-progress' && `Migrating data from ${startTime} to ${endTime}...`}
//                     {status === 'completed' && 'Migration completed successfully!'}
//                   </div>
//                 </div>
//               )}
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// DeltaMigration.propTypes = {
//   onClose: PropTypes.func,
//   onNavigateToCollection: PropTypes.func.isRequired
// };

// export default DeltaMigration;