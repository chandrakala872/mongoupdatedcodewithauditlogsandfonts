// // it is correctly working only for one time migration singleand multiple all collection10lakh documnets showing correctly 
// import React, { useState, useEffect, useRef } from 'react';
// import { Client } from '@stomp/stompjs';
// import SockJS from 'sockjs-client';
// import axios from 'axios';
// import { useAuth0 } from '@auth0/auth0-react';
// import ChangeDataCapture from './changedatacapture';
// import DeltaMigration from './DeltaMigration';
// import './Migrationwebsocket.css';

// const API_BASE = 'http://localhost:8080/api/transfer';
// const WS_ENDPOINT = 'http://localhost:8080/ws-migration';

// const MigrationStarterWithProgress = ({ source = {}, target = {}, migrationBatch = [] }) => {
//   const { getAccessTokenSilently } = useAuth0();
  
//   const [progress, setProgress] = useState({
//     transferred: 0,
//     currentTotal: 0,
//     originalTotal: 0,
//     status: 'Idle',
//     operationType: 'MIGRATION',
//     changeCount: 0,
//     details: {},
//     durationMs: 0,
//     speed: 0,
//     summaryVisible: false
//   });
  
//   const [wsConnected, setWsConnected] = useState(false);
//   const [error, setError] = useState(null);
//   const [starting, setStarting] = useState(false);
//   const [stopping, setStopping] = useState(false);
//   const [notifications, setNotifications] = useState([]);
//   const [showCDC, setShowCDC] = useState(false);
//   const [showDeltaDashboard, setShowDeltaDashboard] = useState(false);
//   const [stopButtonClicked, setStopButtonClicked] = useState(false);
  
//   // Track current migration session
//   const [currentMigrationSession, setCurrentMigrationSession] = useState({
//     sessionId: null,
//     migrationId: null,
//     startTime: null
//   });

//   // ✅ Track individual collection results and overall totals
//   const [collectionResults, setCollectionResults] = useState([]);
//   const [completedCollections, setCompletedCollections] = useState(0);
//   const [overallSummary, setOverallSummary] = useState({
//     totalDocuments: 0,
//     totalTime: 0,
//     averageSpeed: 0,
//     show: false
//   });

//   const stompClientRef = useRef(null);
//   const subscriptionRef = useRef(null);

//   // Track document changes for current migration only
//   const [documentChanges, setDocumentChanges] = useState({
//     inserted: 0,
//     deleted: 0,
//     updated: 0
//   });

//   const generateSessionId = () => {
//     return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
//   };

//   const generateMigrationId = () => {
//     const timestamp = new Date().toLocaleTimeString('en-US', { 
//       hour12: false,
//       hour: '2-digit',
//       minute: '2-digit',
//       second: '2-digit'
//     });
//     return `mig_${timestamp.replace(/:/g, '')}`;
//   };

//   // ✅ AUTO-RESET when source/target changes
//   useEffect(() => {
//     console.log('🔄 AUTO-RESET - Starting fresh migration session');
//     resetForNewMigration();
//   }, [source.database, source.collection, target.bucket, target.scope, target.collection]);

//   // ✅ Check when all collections are completed
//   useEffect(() => {
//     const totalCollections = migrationBatch && migrationBatch.length > 0 ? migrationBatch.length : 1;
    
//     if (completedCollections >= totalCollections && totalCollections > 0) {
//       console.log('🎉 ALL COLLECTIONS COMPLETED! Calculating overall summary...');
      
//       // Calculate overall totals
//       const totalDocs = collectionResults.reduce((sum, result) => sum + (result.transferred || 0), 0);
//       const totalTime = collectionResults.reduce((sum, result) => sum + (result.durationMs || 0), 0);
//       const avgSpeed = totalTime > 0 ? Math.floor(totalDocs / (totalTime / 1000)) : 0;

//       console.log('=== OVERALL SUMMARY ===');
//       console.log('Total Documents:', totalDocs);
//       console.log('Total Time:', totalTime, 'ms');
//       console.log('Average Speed:', avgSpeed, 'docs/sec');
//       console.log('Collection Results:', collectionResults);

//       setOverallSummary({
//         totalDocuments: totalDocs,
//         totalTime: totalTime,
//         averageSpeed: avgSpeed,
//         show: true
//       });

//       // ✅ SET PROGRESS TO 100% WHEN ALL COLLECTIONS ARE DONE
//       setProgress(prev => ({
//         ...prev,
//         transferred: totalDocs,
//         currentTotal: totalDocs,
//         originalTotal: totalDocs,
//         status: 'COMPLETED',
//         summaryVisible: true
//       }));

//       setShowCDC(true);
//     }
//   }, [completedCollections, migrationBatch, collectionResults]);

//   const resetForNewMigration = () => {
//     console.log('🔄 RESETTING FOR NEW MIGRATION - Starting from zero');
    
//     setProgress({
//       transferred: 0,
//       currentTotal: 0,
//       originalTotal: 0,
//       status: 'Idle',
//       operationType: 'MIGRATION',
//       changeCount: 0,
//       details: {},
//       durationMs: 0,
//       speed: 0,
//       summaryVisible: false
//     });
    
//     // Reset collections tracking for new migration session
//     setCollectionResults([]);
//     setCompletedCollections(0);
//     setOverallSummary({
//       totalDocuments: 0,
//       totalTime: 0,
//       averageSpeed: 0,
//       show: false
//     });
    
//     setDocumentChanges({ inserted: 0, deleted: 0, updated: 0 });
//     setNotifications([]);
//     setShowCDC(false);
//     setShowDeltaDashboard(false);
//     setError(null);
//     setStopButtonClicked(false);
    
//     // Generate new session for this migration
//     const newSessionId = generateSessionId();
//     const newMigrationId = generateMigrationId();
    
//     setCurrentMigrationSession({
//       sessionId: newSessionId,
//       migrationId: newMigrationId,
//       startTime: null
//     });
    
//     console.log('✅ READY FOR FRESH MIGRATION - All counters at zero');
//     console.log('🆕 Session ID:', newSessionId);
//   };

//   const safeSource = {
//     database: '',
//     collection: '',
//     ...source
//   };

//   const safeTarget = {
//     bucket: '',
//     scope: '',
//     collection: '',
//     ...target
//   };

//   const formatDuration = (ms) => {
//     const seconds = Math.floor(ms / 1000);
//     return `${seconds}s`;
//   };

//   const getAuthHeader = async () => {
//     try {
//       const token = await getAccessTokenSilently();
//       return { Authorization: `Bearer ${token}` };
//     } catch (e) {
//       console.error('Failed to get token', e);
//       return {};
//     }
//   };

//   const connectStomp = async () => {
//     try {
//       const token = await getAccessTokenSilently();

//       const client = new Client({
//         webSocketFactory: () =>
//           new SockJS(WS_ENDPOINT),
//         connectHeaders:{
//           Authorization: `Bearer ${token}`
//         },
//         reconnectDelay: 5000,
//         debug: () => {},
//         onConnect: () => {
//           setWsConnected(true);
//           setError(null);

//           subscriptionRef.current = client.subscribe(
//             '/topic/migration-progress',
//             (msg) => {
//               try {
//                 const body = JSON.parse(msg.body);
//                 console.log('=== WEBSOCKET MESSAGE RECEIVED ===', body);

//                 // STRICT SESSION FILTERING - Only process current session
//                 const messageSessionId = body.details?.sessionId;
//                 const currentSessionId = currentMigrationSession.sessionId;
                
//                 if (currentSessionId && messageSessionId !== currentSessionId) {
//                   console.log('🛑 IGNORED: WebSocket message from different session');
//                   return;
//                 }

//                 if (body.operationType === 'INSERT') {
//                   setProgress(prev => ({
//                     ...prev,
//                     currentTotal: prev.currentTotal + body.changeCount,
//                     transferred: prev.transferred + body.changeCount,
//                     operationType: body.operationType,
//                     changeCount: body.changeCount,
//                     details: body.details || {}
//                   }));

//                   setDocumentChanges(prev => ({
//                     ...prev,
//                     inserted: prev.inserted + body.changeCount
//                   }));
                 
//                   addNotification({
//                     ...body,
//                     details: {
//                       ...body.details,
//                       message: `INSERTED ${body.changeCount} document(s). Current total: ${progress.currentTotal + body.changeCount}`
//                     }
//                   });
//                 }
//                 else if (body.operationType === 'DELETE') {
//                   const newCurrentTotal = Math.max(0, progress.currentTotal - body.changeCount);
//                   setProgress(prev => ({
//                     ...prev,
//                     currentTotal: newCurrentTotal,
//                     operationType: body.operationType,
//                     changeCount: body.changeCount,
//                     details: body.details || {}
//                   }));
//                   setDocumentChanges(prev => ({
//                     ...prev,
//                     deleted: prev.deleted + body.changeCount
//                   }));
                 
//                   addNotification({
//                     ...body,
//                     details: {
//                       ...body.details,
//                       message: `DELETED ${body.changeCount} document(s). Current total: ${newCurrentTotal}`
//                     }
//                   });
//                 }
//                 else if (body.operationType === 'UPDATE' || body.operationType === 'REPLACE') {
//                   setProgress(prev => ({
//                     ...prev,
//                     operationType: body.operationType,
//                     changeCount: body.changeCount,
//                     details: body.details || {}
//                   }));
//                   setDocumentChanges(prev => ({
//                     ...prev,
//                     updated: prev.updated + body.changeCount
//                   }));
                 
//                   addNotification({
//                     ...body,
//                     details: {
//                       ...body.details,
//                       message: `${body.operationType}D ${body.changeCount} document(s). Current total: ${progress.currentTotal}`
//                     }
//                   });
//                 }
//                 else if (body.status === 'COMPLETED') {
//                   console.log('=== COLLECTION MIGRATION COMPLETED ===', body);
                  
//                   // ✅ Store individual collection result
//                   const collectionResult = {
//                     transferred: body.transferred || progress.transferred,
//                     originalTotal: body.total || body.currentTotal || progress.originalTotal,
//                     durationMs: body.durationMs || 0,
//                     speed: body.speed || 0,
//                     collectionName: body.details?.collectionName || `Collection ${collectionResults.length + 1}`,
//                     status: 'COMPLETED'
//                   };

//                   console.log('Adding collection result:', collectionResult);

//                   // Add to collection results
//                   setCollectionResults(prev => [...prev, collectionResult]);
                  
//                   // Increment completed collections counter
//                   setCompletedCollections(prev => prev + 1);

//                   // Update progress for current collection
//                   setProgress(prev => ({
//                     ...prev,
//                     status: 'COMPLETED',
//                     transferred: body.transferred || prev.transferred,
//                     currentTotal: body.currentTotal || body.total || prev.currentTotal,
//                     originalTotal: body.total || body.currentTotal || prev.originalTotal,
//                     durationMs: body.durationMs || 0,
//                     speed: body.speed || 0,
//                     summaryVisible: true
//                   }));

//                   addNotification({
//                     operationType: 'COMPLETED',
//                     changeCount: body.transferred || progress.transferred,
//                     details: { 
//                       message: `Collection migration completed! Transferred ${body.transferred || progress.transferred} documents` 
//                     }
//                   });

//                   // Reset progress for next collection if there are more
//                   const totalCollections = migrationBatch && migrationBatch.length > 0 ? migrationBatch.length : 1;
//                   if (completedCollections + 1 < totalCollections) {
//                     setTimeout(() => {
//                       setProgress({
//                         transferred: 0,
//                         currentTotal: 0,
//                         originalTotal: 0,
//                         status: 'In Progress',
//                         operationType: 'MIGRATION',
//                         changeCount: 0,
//                         details: {},
//                         durationMs: 0,
//                         speed: 0,
//                         summaryVisible: false
//                       });
//                     }, 2000);
//                   }
//                 }
//                 else {
//                   // Regular progress update
//                   setProgress(prev => ({
//                     ...prev,
//                     transferred: body.transferred || prev.transferred,
//                     currentTotal: body.currentTotal || body.total || prev.currentTotal,
//                     originalTotal: body.total || body.currentTotal || prev.originalTotal,
//                     status: body.status || 'In Progress',
//                     operationType: body.operationType || 'MIGRATION',
//                     changeCount: body.changeCount || 0,
//                     details: body.details || {}
//                   }));
//                 }
//               } catch (e) {
//                 console.warn('Invalid progress payload', e, msg.body);
//               }
//             }
//           );
//         },
//         onStompError: (frame) => {
//           setError(`STOMP error: ${frame?.body || 'unknown'}`);
//         },
//         onWebSocketError: () => {
//           setError('WebSocket connection error');
//         },
//         onDisconnect: () => {
//           setWsConnected(false);
//         },
//       });

//       stompClientRef.current = client;
//       client.activate();
//     } catch (e) {
//       console.error('WebSocket connection failed', e);
//       setError('Failed to connect to WebSocket');
//     }
//   };

//   const addNotification = (event) => {
//     let message = event.details?.message || `Operation: ${event.operationType}`;
//     let type = event.operationType.toLowerCase();
   
//     const newNotification = {
//       id: Date.now(),
//       type: type,
//       message: message,
//       timestamp: new Date().toLocaleTimeString(),
//       count: event.changeCount || 1
//     };
   
//     setNotifications(prev => [newNotification, ...prev].slice(0, 10));
//   };

//   useEffect(() => {
//     connectStomp();
//     return () => {
//       if (subscriptionRef.current) subscriptionRef.current.unsubscribe();
//       if (stompClientRef.current) stompClientRef.current.deactivate();
//     };
//   }, [currentMigrationSession.sessionId]);

//   const startMigration = async () => {
//     console.log('=== STARTING FRESH MIGRATION FROM ZERO ===');
    
//     // ✅ AUTO-RESET before starting new migration
//     resetForNewMigration();
    
//     setStarting(true);
//     setError(null);

//     // Generate new session for this migration
//     const newSessionId = generateSessionId();
//     const newMigrationId = generateMigrationId();
    
//     console.log('🆕 Starting new migration session:', newMigrationId);
//     console.log('🔑 Session ID:', newSessionId);
    
//     setCurrentMigrationSession({
//       sessionId: newSessionId,
//       migrationId: newMigrationId,
//       startTime: new Date()
//     });
   
//     setShowCDC(false);
//     setShowDeltaDashboard(false);

//     try {
//       const headers = await getAuthHeader();
     
//       if (migrationBatch && migrationBatch.length > 0) {
//         console.log('Starting batch migration with', migrationBatch.length, 'collections');
//         for (const migration of migrationBatch) {
//           const payload = {
//             sourceDatabase: migration.source?.database || '',
//             sourceCollection: migration.source?.collection || '',
//             targetBucket: migration.target?.bucket || '',
//             targetScope: migration.target?.scope || '',
//             targetCollection: migration.target?.collection || '',
//             sessionId: newSessionId, // Send session ID to backend
//             migrationId: newMigrationId
//           };

//           console.log('Starting migration for:', payload);
//           await axios.post(`${API_BASE}/transfer`, payload, {
//             headers: {
//               ...headers,
//               'Content-Type': 'application/json',
//             },
//           });
//         }
//       } else {
//         console.log('Starting single migration');
//         const payload = {
//           sourceDatabase: safeSource.database,
//           sourceCollection: safeSource.collection,
//           targetBucket: safeTarget.bucket,
//           targetScope: safeTarget.scope,
//           targetCollection: safeTarget.collection,
//           sessionId: newSessionId, // Send session ID to backend
//           migrationId: newMigrationId
//         };

//         await axios.post(`${API_BASE}/transfer`, payload, {
//           headers: {
//             ...headers,
//             'Content-Type': 'application/json',
//           },
//         });
//       }
//     } catch (e) {
//       setError(`Failed to initiate migration: ${e.message}`);
//       console.error(e);
//     } finally {
//       setStarting(false);
//     }
//   };

//   const stopMigration = async () => {
//     setStopping(true);
//     setError(null);
//     setStopButtonClicked(true);
   
//     try {
//       const headers = await getAuthHeader();
     
//       await axios.post(`${API_BASE}/stop`, {}, {
//         headers: {
//           ...headers,
//           'Content-Type': 'application/json',
//         },
//       });
     
//       setShowCDC(false);
//       setProgress(prev => ({
//         ...prev,
//         status: 'CDC_STOPPED'
//       }));
     
//       addNotification({
//         operationType: 'CDC_STOP',
//         changeCount: 0,
//         details: { message: 'CDC operations stopped successfully' }
//       });
     
//     } catch (e) {
//       const errorMessage = e.response?.data?.message || e.message || 'Failed to stop CDC operations';
//       setError(`Failed to stop CDC: ${errorMessage}`);
//       console.error('Stop CDC error:', e);
//     } finally {
//       setStopping(false);
//     }
//   };

//   const startDeltaMigration = () => {
//     setShowDeltaDashboard(true);
//   };

//   const handleBackFromDashboard = () => {
//     setShowDeltaDashboard(false);
//   };

//   // ✅ FIXED: Always show 100% when migration is completed
//   const percent = overallSummary.show ? 100 : (progress.originalTotal > 0
//     ? Math.min(100, ((progress.transferred / progress.originalTotal) * 100).toFixed(1))
//     : 0);

//   const getCDCConnectionDetails = () => {
//     if (migrationBatch && migrationBatch.length > 0) {
//       const firstMigration = migrationBatch[0];
//       return {
//         database: firstMigration.target?.bucket || '',
//         collection: firstMigration.target?.collection || ''
//       };
//     } else {
//       return {
//         database: safeTarget.bucket,
//         collection: safeTarget.collection
//       };
//     }
//   };

//   // Debug current state
//   console.log('=== CURRENT MIGRATION STATE ===');
//   console.log('Progress:', progress);
//   console.log('Collection Results:', collectionResults);
//   console.log('Completed Collections:', completedCollections);
//   console.log('Overall Summary:', overallSummary);

//   return (
//     <div className="migration-progress-container">
//       {showDeltaDashboard ? (
//         <DeltaMigration
//           migrationProgress={progress}
//           onBack={handleBackFromDashboard}
//           connectionDetails={getCDCConnectionDetails()}
//         />
//       ) : (
//         <>
//           <div className="progress-header">
//             {/* Migration ID display */}
//             {/* {currentMigrationSession.migrationId && (
//               <div style={{ fontSize: '12px', color: '#666', marginBottom: '10px', textAlign: 'center' }}>
//                 Migration ID: <strong>{currentMigrationSession.migrationId}</strong>
//                 {migrationBatch.length > 0 && (
//                   <span> | Completed: {completedCollections} of {migrationBatch.length} collections</span>
//                 )}
//               </div>
//             )} */}
//           </div>

//           <div className="progress-content">
//             <div className="progress-bar-container">
//               <div className="progress-bar">
//                 <div
//                   className="progress-bar-fill"
//                   style={{ width: `${percent}%` }}
//                 ></div>
//               </div>
//               <div className="progress-text" style={{ textAlign: 'center' }}>
//                 <strong>
//                   {/* ✅ FIXED: Show total documents when overall summary is displayed */}
//                   {overallSummary.show 
//                     ? `${overallSummary.totalDocuments.toLocaleString()} / ${overallSummary.totalDocuments.toLocaleString()} (100%)`
//                     : `${progress.transferred.toLocaleString()} / ${progress.originalTotal.toLocaleString()} (${percent}%)`
//                   }
//                 </strong>
//               </div>
//             </div>

//             {/* Show current collection summary */}
//             {progress.summaryVisible && progress.status === 'COMPLETED' && !overallSummary.show && (
//               <div className="migration-summary">
//                 <h3>Collection Migration Completed!</h3>
//                 <div className="summary-stats">
//                   <div className="summary-item highlight">
//                     <span className="summary-label">Documents Transferred:</span>
//                     <span className="summary-value">{progress.transferred.toLocaleString()}</span>
//                   </div>
//                   <div className="summary-item highlight">
//                     <span className="summary-label">Time Taken:</span>
//                     <span className="summary-value">
//                       {formatDuration(progress.durationMs)}
//                     </span>
//                   </div>
//                   <div className="summary-item highlight">
//                     <span className="summary-label">Speed:</span>
//                     <span className="summary-value">
//                       {Math.floor(progress.speed).toLocaleString()} docs/sec
//                     </span>
//                   </div>
//                 </div>
//               </div>
//             )}

//             {/* ✅ Show OVERALL summary when all collections are done */}
//             {overallSummary.show && (
//               <div className="migration-summary overall-summary">
//                 {/* <h3>🎉 All Collections Migration Completed!</h3> */}
//                 <div className="summary-stats">
//                   <div className="summary-item highlight">
//                     <span className="summary-label">Total Documents Transferred:</span>
//                     <span className="summary-value">{overallSummary.totalDocuments.toLocaleString()}</span>
//                   </div>
//                   <div className="summary-item highlight">
//                     <span className="summary-label">Total Time Taken:</span>
//                     <span className="summary-value">
//                       {formatDuration(overallSummary.totalTime)}
//                     </span>
//                   </div>
//                   <div className="summary-item highlight">
//                     <span className="summary-label">Average Speed:</span>
//                     <span className="summary-value">
//                       {Math.floor(overallSummary.averageSpeed).toLocaleString()} docs/sec
//                     </span>
//                   </div>
//                   {/* <div className="summary-item">
//                     <span className="summary-label">Collections Migrated:</span>
//                     <span className="summary-value">{collectionResults.length}</span>
//                   </div> */}
//                 </div>
//               </div>
//             )}

//             {error && (
//               <div className="error-message">
//                 <strong>Error:</strong> {error}
//               </div>
//             )}
//           </div>

//           {/* <div className="button-container"> */}
//             {/* <button
//               className="start-migration-button"
//               onClick={startMigration}
//               disabled={starting || progress.status === 'In Progress'}
//             >
//               {starting ? 'Starting Migration...' : 
//                progress.status === 'In Progress' ? 'Migration Running...' : 'Start New Migration'}
//             </button> */}
//           {/* </div> */}

//           {/* Show Stop CDC Operations button only after all migrations completed */}
//           {overallSummary.show && (
//             <div className="button-container">
//               {/* <button
//                 className="stop-cdc-button"
//                 onClick={stopMigration}
//                 disabled={stopButtonClicked || stopping}
//                 style={{
//                   opacity: stopButtonClicked ? 0.6 : 1,
//                   cursor: stopButtonClicked ? "not-allowed" : "pointer",
//                 }}
//               >
//                 {stopping
//                   ? 'Stopping CDC...'
//                   : stopButtonClicked
//                   ? 'Delta Migration Stopped'
//                   : 'Stop CDC Delta Operations'}
//               </button> */}
//             </div>
//           )}

//           {/* {showCDC && progress.status !== 'CDC_STOPPED' && !showDeltaDashboard && (
//             <div className="cdc-container">
//               <ChangeDataCapture
//                 connectionDetails={getCDCConnectionDetails()}
//                 isActive={progress.status !== 'CDC_STOPPED'}
//               />
//             </div>
//           )} */}
//         </>
//       )}
//     </div>
//   );
// };

// MigrationStarterWithProgress.defaultProps = {
//   source: {},
//   target: {},
//   migrationBatch: []
// };

// export default MigrationStarterWithProgress;







// import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
// import { Client } from '@stomp/stompjs';
// import SockJS from 'sockjs-client';
// import axios from 'axios';
// import ChangeDataCapture from './changedatacapture';
// import DeltaMigration from './DeltaMigration';
// import './Migrationwebsocket.css';

// const API_BASE = 'http://localhost:8080/api/transfer';
// const WS_ENDPOINT = 'http://localhost:8080/ws-migration';

// const WS_CONFIG = {
//   brokerURL: WS_ENDPOINT,
//   reconnectDelay: 5000,
//   heartbeatIncoming: 4000,
//   heartbeatOutgoing: 4000,
// };

// const MigrationStarterWithProgress = ({ source = {}, target = {}, migrationBatch = [] }) => {
//   const [progress, setProgress] = useState({
//     transferred: 0,
//     currentTotal: 0,
//     originalTotal: 0,
//     status: 'NOT_STARTED',
//     operationType: 'MIGRATION',
//     changeCount: 0,
//     details: {},
//     durationMs: 0,
//     speed: 0,
//     summaryVisible: false
//   });
  
//   const [wsConnected, setWsConnected] = useState(false);
//   const [error, setError] = useState(null);
//   const [starting, setStarting] = useState(false);
//   const [stopping, setStopping] = useState(false);
//   const [notifications, setNotifications] = useState([]);
//   const [showCDC, setShowCDC] = useState(false);
//   const [showDeltaDashboard, setShowDeltaDashboard] = useState(false);
//   const [stopButtonClicked, setStopButtonClicked] = useState(false);
//   const [authError, setAuthError] = useState(null);
//   const [connectionAttempts, setConnectionAttempts] = useState(0);
//   const [maxConnectionAttempts] = useState(5);
  
//   // Track current migration session
//   const [currentMigrationSession, setCurrentMigrationSession] = useState({
//     sessionId: null,
//     migrationId: null,
//     startTime: null
//   });

//   // ✅ Track individual collection results and overall totals
//   const [collectionResults, setCollectionResults] = useState([]);
//   const [completedCollections, setCompletedCollections] = useState(0);
//   const [overallSummary, setOverallSummary] = useState({
//     totalDocuments: 0,
//     totalTime: 0,
//     averageSpeed: 0,
//     show: false
//   });

//   const stompClientRef = useRef(null);
//   const subscriptionRef = useRef(null);

//   // Track document changes for current migration only
//   const [documentChanges, setDocumentChanges] = useState({
//     inserted: 0,
//     deleted: 0,
//     updated: 0
//   });

//   // Memoized values
//   const safeSource = useMemo(() => ({
//     database: '',
//     collection: '',
//     ...source
//   }), [source]);

//   const safeTarget = useMemo(() => ({
//     bucket: '',
//     scope: '',
//     collection: '',
//     ...target
//   }), [target]);

//   const totalCollections = useMemo(() => 
//     migrationBatch && migrationBatch.length > 0 ? migrationBatch.length : 1,
//     [migrationBatch]
//   );

//   // Stable callback for JWT token retrieval
//   const getJwtToken = useCallback(() => {
//     try {
//       const token =
//         localStorage.getItem("jwtToken") ||
//         localStorage.getItem("token") ||
//         sessionStorage.getItem("jwtToken") ||
//         sessionStorage.getItem("token");
//       if (!token) {
//         setAuthError("Authentication required. Please login first.");
//         return null;
//       }
//       return token;
//     } catch {
//       setAuthError("Failed to retrieve authentication token");
//       return null;
//     }
//   }, []);

//   const getAuthHeader = useCallback(async () => {
//     try {
//       const token = getJwtToken();
//       if (!token) {
//         throw new Error('No authentication token found');
//       }
//       return { Authorization: `Bearer ${token}` };
//     } catch (e) {
//       console.error('Failed to get token', e);
//       return {};
//     }
//   }, [getJwtToken]);

//   const generateSessionId = useCallback(() => {
//     return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
//   }, []);

//   const generateMigrationId = useCallback(() => {
//     const timestamp = new Date().toLocaleTimeString('en-US', { 
//       hour12: false,
//       hour: '2-digit',
//       minute: '2-digit',
//       second: '2-digit'
//     });
//     return `mig_${timestamp.replace(/:/g, '')}`;
//   }, []);

//   const formatDuration = useCallback((ms) => {
//     const seconds = Math.floor(ms / 1000);
//     return `${seconds}s`;
//   }, []);

//   // ✅ AUTO-RESET when source/target changes
//   useEffect(() => {
//     console.log('🔄 AUTO-RESET - Starting fresh migration session');
//     resetForNewMigration();
//   }, [source.database, source.collection, target.bucket, target.scope, target.collection]);

//   // ✅ Check when all collections are completed
//   useEffect(() => {
//     if (completedCollections >= totalCollections && totalCollections > 0) {
//       console.log('🎉 ALL COLLECTIONS COMPLETED! Calculating overall summary...');
      
//       // Calculate overall totals
//       const totalDocs = collectionResults.reduce((sum, result) => sum + (result.transferred || 0), 0);
//       const totalTime = collectionResults.reduce((sum, result) => sum + (result.durationMs || 0), 0);
//       const avgSpeed = totalTime > 0 ? Math.floor(totalDocs / (totalTime / 1000)) : 0;

//       console.log('=== OVERALL SUMMARY ===');
//       console.log('Total Documents:', totalDocs);
//       console.log('Total Time:', totalTime, 'ms');
//       console.log('Average Speed:', avgSpeed, 'docs/sec');
//       console.log('Collection Results:', collectionResults);

//       setOverallSummary({
//         totalDocuments: totalDocs,
//         totalTime: totalTime,
//         averageSpeed: avgSpeed,
//         show: true
//       });

//       // ✅ SET PROGRESS TO 100% WHEN ALL COLLECTIONS ARE DONE
//       setProgress(prev => ({
//         ...prev,
//         transferred: totalDocs,
//         currentTotal: totalDocs,
//         originalTotal: totalDocs,
//         status: 'COMPLETED',
//         summaryVisible: true
//       }));

//       setShowCDC(true);
//     }
//   }, [completedCollections, totalCollections, collectionResults]);

//   const resetForNewMigration = useCallback(() => {
//     console.log('🔄 RESETTING FOR NEW MIGRATION - Starting from zero');
    
//     setProgress({
//       transferred: 0,
//       currentTotal: 0,
//       originalTotal: 0,
//       status: 'NOT_STARTED',
//       operationType: 'MIGRATION',
//       changeCount: 0,
//       details: {},
//       durationMs: 0,
//       speed: 0,
//       summaryVisible: false
//     });
    
//     // Reset collections tracking for new migration session
//     setCollectionResults([]);
//     setCompletedCollections(0);
//     setOverallSummary({
//       totalDocuments: 0,
//       totalTime: 0,
//       averageSpeed: 0,
//       show: false
//     });
    
//     setDocumentChanges({ inserted: 0, deleted: 0, updated: 0 });
//     setNotifications([]);
//     setShowCDC(false);
//     setShowDeltaDashboard(false);
//     setError(null);
//     setStopButtonClicked(false);
//     setAuthError(null);
//     setConnectionAttempts(0);
    
//     // Generate new session for this migration
//     const newSessionId = generateSessionId();
//     const newMigrationId = generateMigrationId();
    
//     setCurrentMigrationSession({
//       sessionId: newSessionId,
//       migrationId: newMigrationId,
//       startTime: null
//     });
    
//     console.log('✅ READY FOR FRESH MIGRATION - All counters at zero');
//     console.log('🆕 Session ID:', newSessionId);
//   }, [generateSessionId, generateMigrationId]);

//   const addNotification = useCallback((event) => {
//     let message = event.details?.message || `Operation: ${event.operationType}`;
//     let type = event.operationType.toLowerCase();
   
//     const newNotification = {
//       id: Date.now(),
//       type: type,
//       message: message,
//       timestamp: new Date().toLocaleTimeString(),
//       count: event.changeCount || 1
//     };
   
//     setNotifications(prev => [newNotification, ...prev].slice(0, 10));
//   }, []);

//   // WebSocket connection with JWT authentication
//   const connectStomp = useCallback(async () => {
//     // Stop trying after maximum attempts
//     if (connectionAttempts >= maxConnectionAttempts) {
//       setError(`Failed to connect after ${maxConnectionAttempts} attempts. Please check if the backend service is running.`);
//       return;
//     }

//     if (stompClientRef.current && stompClientRef.current.connected) {
//       return;
//     }

//     const token = getJwtToken();
//     if (!token) {
//       setError("Authentication required. Please login first.");
//       return;
//     }

//     console.log(`🔄 MongoDB WebSocket connection attempt ${connectionAttempts + 1}`);

//     try {
//       const client = new Client({
//         brokerURL: WS_CONFIG.brokerURL,
//         reconnectDelay: WS_CONFIG.reconnectDelay,
//         heartbeatIncoming: WS_CONFIG.heartbeatIncoming,
//         heartbeatOutgoing: WS_CONFIG.heartbeatOutgoing,
//         webSocketFactory: () => new SockJS(WS_CONFIG.brokerURL),
//         connectHeaders: { 
//           Authorization: `Bearer ${token}` 
//         },
        
//         onConnect: () => {
//           console.log("✅ MongoDB WebSocket connected successfully");
//           setWsConnected(true);
//           setError(null);
//           setAuthError(null);

//           subscriptionRef.current = client.subscribe(
//             '/topic/migration-progress',
//             (msg) => {
//               try {
//                 const body = JSON.parse(msg.body);
//                 console.log('=== MONGODB WEBSOCKET MESSAGE RECEIVED ===', body);

//                 // STRICT SESSION FILTERING - Only process current session
//                 const messageSessionId = body.details?.sessionId;
//                 const currentSessionId = currentMigrationSession.sessionId;
                
//                 if (currentSessionId && messageSessionId !== currentSessionId) {
//                   console.log('🛑 IGNORED: WebSocket message from different session');
//                   return;
//                 }

//                 if (body.operationType === 'INSERT') {
//                   setProgress(prev => ({
//                     ...prev,
//                     currentTotal: prev.currentTotal + body.changeCount,
//                     transferred: prev.transferred + body.changeCount,
//                     operationType: body.operationType,
//                     changeCount: body.changeCount,
//                     details: body.details || {}
//                   }));

//                   setDocumentChanges(prev => ({
//                     ...prev,
//                     inserted: prev.inserted + body.changeCount
//                   }));
                 
//                   addNotification({
//                     ...body,
//                     details: {
//                       ...body.details,
//                       message: `INSERTED ${body.changeCount} document(s). Current total: ${progress.currentTotal + body.changeCount}`
//                     }
//                   });
//                 }
//                 else if (body.operationType === 'DELETE') {
//                   const newCurrentTotal = Math.max(0, progress.currentTotal - body.changeCount);
//                   setProgress(prev => ({
//                     ...prev,
//                     currentTotal: newCurrentTotal,
//                     operationType: body.operationType,
//                     changeCount: body.changeCount,
//                     details: body.details || {}
//                   }));
//                   setDocumentChanges(prev => ({
//                     ...prev,
//                     deleted: prev.deleted + body.changeCount
//                   }));
                 
//                   addNotification({
//                     ...body,
//                     details: {
//                       ...body.details,
//                       message: `DELETED ${body.changeCount} document(s). Current total: ${newCurrentTotal}`
//                     }
//                   });
//                 }
//                 else if (body.operationType === 'UPDATE' || body.operationType === 'REPLACE') {
//                   setProgress(prev => ({
//                     ...prev,
//                     operationType: body.operationType,
//                     changeCount: body.changeCount,
//                     details: body.details || {}
//                   }));
//                   setDocumentChanges(prev => ({
//                     ...prev,
//                     updated: prev.updated + body.changeCount
//                   }));
                 
//                   addNotification({
//                     ...body,
//                     details: {
//                       ...body.details,
//                       message: `${body.operationType}D ${body.changeCount} document(s). Current total: ${progress.currentTotal}`
//                     }
//                   });
//                 }
//                 else if (body.status === 'COMPLETED') {
//                   console.log('=== COLLECTION MIGRATION COMPLETED ===', body);
                  
//                   // ✅ Store individual collection result
//                   const collectionResult = {
//                     transferred: body.transferred || progress.transferred,
//                     originalTotal: body.total || body.currentTotal || progress.originalTotal,
//                     durationMs: body.durationMs || 0,
//                     speed: body.speed || 0,
//                     collectionName: body.details?.collectionName || `Collection ${collectionResults.length + 1}`,
//                     status: 'COMPLETED'
//                   };

//                   console.log('Adding collection result:', collectionResult);

//                   // Add to collection results
//                   setCollectionResults(prev => [...prev, collectionResult]);
                  
//                   // Increment completed collections counter
//                   setCompletedCollections(prev => prev + 1);

//                   // Update progress for current collection
//                   setProgress(prev => ({
//                     ...prev,
//                     status: 'COMPLETED',
//                     transferred: body.transferred || prev.transferred,
//                     currentTotal: body.currentTotal || body.total || prev.currentTotal,
//                     originalTotal: body.total || body.currentTotal || prev.originalTotal,
//                     durationMs: body.durationMs || 0,
//                     speed: body.speed || 0,
//                     summaryVisible: true
//                   }));

//                   addNotification({
//                     operationType: 'COMPLETED',
//                     changeCount: body.transferred || progress.transferred,
//                     details: { 
//                       message: `Collection migration completed! Transferred ${body.transferred || progress.transferred} documents` 
//                     }
//                   });

//                   // Reset progress for next collection if there are more
//                   if (completedCollections + 1 < totalCollections) {
//                     setTimeout(() => {
//                       setProgress({
//                         transferred: 0,
//                         currentTotal: 0,
//                         originalTotal: 0,
//                         status: 'IN_PROGRESS',
//                         operationType: 'MIGRATION',
//                         changeCount: 0,
//                         details: {},
//                         durationMs: 0,
//                         speed: 0,
//                         summaryVisible: false
//                       });
//                     }, 2000);
//                   }
//                 }
//                 else {
//                   // Regular progress update
//                   setProgress(prev => ({
//                     ...prev,
//                     transferred: body.transferred || prev.transferred,
//                     currentTotal: body.currentTotal || body.total || prev.currentTotal,
//                     originalTotal: body.total || body.currentTotal || prev.originalTotal,
//                     status: body.status || 'IN_PROGRESS',
//                     operationType: body.operationType || 'MIGRATION',
//                     changeCount: body.changeCount || 0,
//                     details: body.details || {}
//                   }));
//                 }
//               } catch (e) {
//                 console.warn('Invalid progress payload', e, msg.body);
//               }
//             }
//           );
//         },
        
//         onStompError: (frame) => {
//           const errorMessage = frame.headers?.message || "Unknown STOMP error";
//           if (/jwt|token|auth/i.test(errorMessage)) {
//             setAuthError("Authentication failed: " + errorMessage);
//           } else {
//             setError("STOMP connection error: " + errorMessage);
//           }
//           setWsConnected(false);
//         },
        
//         onWebSocketError: (error) => {
//           setError("WebSocket connection failed: " + (error.message || "Unknown error"));
//           setWsConnected(false);
//         },
        
//         onDisconnect: () => {
//           setWsConnected(false);
//         },
//       });

//       stompClientRef.current = client;
//       client.activate();
//     } catch (e) {
//       console.error('WebSocket connection failed', e);
//       setError('Failed to connect to WebSocket');
//     }
//   }, [
//     connectionAttempts, 
//     maxConnectionAttempts, 
//     getJwtToken, 
//     currentMigrationSession.sessionId, 
//     collectionResults.length, 
//     completedCollections, 
//     totalCollections, 
//     addNotification, 
//     progress.currentTotal, 
//     progress.transferred, 
//     progress.originalTotal
//   ]);

//   useEffect(() => {
//     connectStomp();
//     return () => {
//       if (subscriptionRef.current) subscriptionRef.current.unsubscribe();
//       if (stompClientRef.current) stompClientRef.current.deactivate();
//     };
//   }, [connectStomp]);

//   // Separate effect for connection attempts
//   useEffect(() => {
//     if (!wsConnected) {
//       const timer = setTimeout(() => {
//         setConnectionAttempts(prev => prev + 1);
//       }, 5000);
      
//       return () => clearTimeout(timer);
//     }
//   }, [wsConnected]);

//   const startMigration = async () => {
//     console.log('=== STARTING FRESH MIGRATION FROM ZERO ===');
    
//     // ✅ AUTO-RESET before starting new migration
//     resetForNewMigration();
    
//     setStarting(true);
//     setError(null);
//     setAuthError(null);

//     // Generate new session for this migration
//     const newSessionId = generateSessionId();
//     const newMigrationId = generateMigrationId();
    
//     console.log('🆕 Starting new migration session:', newMigrationId);
//     console.log('🔑 Session ID:', newSessionId);
    
//     setCurrentMigrationSession({
//       sessionId: newSessionId,
//       migrationId: newMigrationId,
//       startTime: new Date()
//     });
   
//     setShowCDC(false);
//     setShowDeltaDashboard(false);

//     try {
//       const headers = await getAuthHeader();
     
//       if (migrationBatch && migrationBatch.length > 0) {
//         console.log('Starting batch migration with', migrationBatch.length, 'collections');
//         for (const migration of migrationBatch) {
//           const payload = {
//             sourceDatabase: migration.source?.database || '',
//             sourceCollection: migration.source?.collection || '',
//             targetBucket: migration.target?.bucket || '',
//             targetScope: migration.target?.scope || '',
//             targetCollection: migration.target?.collection || '',
//             sessionId: newSessionId, // Send session ID to backend
//             migrationId: newMigrationId
//           };

//           console.log('Starting migration for:', payload);
//           await axios.post(`${API_BASE}/transfer`, payload, {
//             headers: {
//               ...headers,
//               'Content-Type': 'application/json',
//             },
//           });
//         }
//       } else {
//         console.log('Starting single migration');
//         const payload = {
//           sourceDatabase: safeSource.database,
//           sourceCollection: safeSource.collection,
//           targetBucket: safeTarget.bucket,
//           targetScope: safeTarget.scope,
//           targetCollection: safeTarget.collection,
//           sessionId: newSessionId, // Send session ID to backend
//           migrationId: newMigrationId
//         };

//         await axios.post(`${API_BASE}/transfer`, payload, {
//           headers: {
//             ...headers,
//             'Content-Type': 'application/json',
//           },
//         });
//       }
//     } catch (e) {
//       setError(`Failed to initiate migration: ${e.message}`);
//       console.error(e);
//     } finally {
//       setStarting(false);
//     }
//   };

//   const stopMigration = async () => {
//     setStopping(true);
//     setError(null);
//     setStopButtonClicked(true);
   
//     try {
//       const headers = await getAuthHeader();
     
//       await axios.post(`${API_BASE}/stop`, {}, {
//         headers: {
//           ...headers,
//           'Content-Type': 'application/json',
//         },
//       });
     
//       setShowCDC(false);
//       setProgress(prev => ({
//         ...prev,
//         status: 'CDC_STOPPED'
//       }));
     
//       addNotification({
//         operationType: 'CDC_STOP',
//         changeCount: 0,
//         details: { message: 'CDC operations stopped successfully' }
//       });
     
//     } catch (e) {
//       const errorMessage = e.response?.data?.message || e.message || 'Failed to stop CDC operations';
//       setError(`Failed to stop CDC: ${errorMessage}`);
//       console.error('Stop CDC error:', e);
//     } finally {
//       setStopping(false);
//     }
//   };

//   const startDeltaMigration = () => {
//     setShowDeltaDashboard(true);
//   };

//   const handleBackFromDashboard = () => {
//     setShowDeltaDashboard(false);
//   };

//   // ✅ FIXED: Always show 100% when migration is completed
//   const percent = overallSummary.show ? 100 : (progress.originalTotal > 0
//     ? Math.min(100, ((progress.transferred / progress.originalTotal) * 100).toFixed(1))
//     : 0);

//   const getCDCConnectionDetails = () => {
//     if (migrationBatch && migrationBatch.length > 0) {
//       const firstMigration = migrationBatch[0];
//       return {
//         database: firstMigration.target?.bucket || '',
//         collection: firstMigration.target?.collection || ''
//       };
//     } else {
//       return {
//         database: safeTarget.bucket,
//         collection: safeTarget.collection
//       };
//     }
//   };

//   // Debug current state
//   console.log('=== CURRENT MIGRATION STATE ===');
//   console.log('Progress:', progress);
//   console.log('Collection Results:', collectionResults);
//   console.log('Completed Collections:', completedCollections);
//   console.log('Overall Summary:', overallSummary);

//   return (
//     <div className="migration-progress-container">
//       {showDeltaDashboard ? (
//         <DeltaMigration
//           migrationProgress={progress}
//           onBack={handleBackFromDashboard}
//           connectionDetails={getCDCConnectionDetails()}
//         />
//       ) : (
//         <>
//           <div className="progress-header">
//             {/* Authentication Error Display */}
//             {authError && (
//               <div className="auth-error-container">
//                 <span className="auth-error-text">🔐 {authError}</span>
//                 <div className="auth-help">
//                   Please make sure you are logged in and have a valid JWT token.
//                 </div>
//               </div>
//             )}
            
//             {/* Connection Status */}
//             {!wsConnected && progress.status === 'IN_PROGRESS' && !authError && (
//               <div className="connection-status">
//                 🔄 Connecting to real-time progress updates... (Attempt {connectionAttempts})
//               </div>
//             )}
//           </div>

//           <div className="progress-content">
//             <div className="progress-bar-container">
//               <div className="progress-bar">
//                 <div
//                   className="progress-bar-fill"
//                   style={{ width: `${percent}%` }}
//                 ></div>
//               </div>
//               <div className="progress-text" style={{ textAlign: 'center' }}>
//                 <strong>
//                   {/* ✅ FIXED: Show total documents when overall summary is displayed */}
//                   {overallSummary.show 
//                     ? `${overallSummary.totalDocuments.toLocaleString()} / ${overallSummary.totalDocuments.toLocaleString()} (100%)`
//                     : `${progress.transferred.toLocaleString()} / ${progress.originalTotal.toLocaleString()} (${percent}%)`
//                   }
//                 </strong>
//               </div>
//             </div>

//             {/* Show current collection summary */}
//             {progress.summaryVisible && progress.status === 'COMPLETED' && !overallSummary.show && (
//               <div className="migration-summary">
//                 <h3>Collection Migration Completed!</h3>
//                 <div className="summary-stats">
//                   <div className="summary-item highlight">
//                     <span className="summary-label">Documents Transferred:</span>
//                     <span className="summary-value">{progress.transferred.toLocaleString()}</span>
//                   </div>
//                   <div className="summary-item highlight">
//                     <span className="summary-label">Time Taken:</span>
//                     <span className="summary-value">
//                       {formatDuration(progress.durationMs)}
//                     </span>
//                   </div>
//                   <div className="summary-item highlight">
//                     <span className="summary-label">Speed:</span>
//                     <span className="summary-value">
//                       {Math.floor(progress.speed).toLocaleString()} docs/sec
//                     </span>
//                   </div>
//                 </div>
//               </div>
//             )}

//             {/* ✅ Show OVERALL summary when all collections are done */}
//             {overallSummary.show && (
//               <div className="migration-summary overall-summary">
//                 <div className="summary-stats">
//                   <div className="summary-item highlight">
//                     <span className="summary-label">Total Documents Transferred:</span>
//                     <span className="summary-value">{overallSummary.totalDocuments.toLocaleString()}</span>
//                   </div>
//                   <div className="summary-item highlight">
//                     <span className="summary-label">Total Time Taken:</span>
//                     <span className="summary-value">
//                       {formatDuration(overallSummary.totalTime)}
//                     </span>
//                   </div>
//                   <div className="summary-item highlight">
//                     <span className="summary-label">Average Speed:</span>
//                     <span className="summary-value">
//                       {Math.floor(overallSummary.averageSpeed).toLocaleString()} docs/sec
//                     </span>
//                   </div>
//                 </div>
//               </div>
//             )}

//             {error && !authError && (
//               <div className="error-message">
//                 <strong>Error:</strong> {error}
//               </div>
//             )}
//           </div>

//           {/* Your existing button containers and CDC components remain the same */}
//           {/* ... */}
//         </>
//       )}
//     </div>
//   );
// };

// MigrationStarterWithProgress.defaultProps = {
//   source: {},
//   target: {},
//   migrationBatch: []
// };

// export default MigrationStarterWithProgress;



import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import axios from 'axios';
import ChangeDataCapture from './changedatacapture';
import DeltaMigration from './DeltaMigration';
import './Migrationwebsocket.css';

const API_BASE = 'http://localhost:8080/api/transfer';
const WS_ENDPOINT = 'http://localhost:8080/ws-migration';

const WS_CONFIG = {
  brokerURL: WS_ENDPOINT,
  reconnectDelay: 5000,
  heartbeatIncoming: 4000,
  heartbeatOutgoing: 4000,
};

const MigrationStarterWithProgress = ({ source = {}, target = {}, migrationBatch = [] }) => {
  const [progress, setProgress] = useState({
    transferred: 0,
    currentTotal: 0,
    originalTotal: 0,
    status: 'NOT_STARTED',
    operationType: 'MIGRATION',
    changeCount: 0,
    details: {},
    durationMs: 0,
    speed: 0,
    summaryVisible: false
  });
  
  const [wsConnected, setWsConnected] = useState(false);
  const [error, setError] = useState(null);
  const [starting, setStarting] = useState(false);
  const [stopping, setStopping] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [showCDC, setShowCDC] = useState(false);
  const [showDeltaDashboard, setShowDeltaDashboard] = useState(false);
  const [stopButtonClicked, setStopButtonClicked] = useState(false);
  const [authError, setAuthError] = useState(null);
  const [connectionAttempts, setConnectionAttempts] = useState(0);
  const [maxConnectionAttempts] = useState(5);
  
  // Track current migration session
  const [currentMigrationSession, setCurrentMigrationSession] = useState({
    sessionId: null,
    migrationId: null,
    startTime: null
  });

  // ✅ Track individual collection results and overall totals
  const [collectionResults, setCollectionResults] = useState([]);
  const [completedCollections, setCompletedCollections] = useState(0);
  const [overallSummary, setOverallSummary] = useState({
    totalDocuments: 0,
    totalTime: 0,
    averageSpeed: 0,
    show: false
  });

  const stompClientRef = useRef(null);
  const subscriptionRef = useRef(null);

  // Use refs for values that change but are used in WebSocket callbacks
  const progressRef = useRef(progress);
  const currentSessionRef = useRef(currentMigrationSession);
  const collectionResultsRef = useRef(collectionResults);
  const completedCollectionsRef = useRef(completedCollections);

  // Update refs when state changes
  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);

  useEffect(() => {
    currentSessionRef.current = currentMigrationSession;
  }, [currentMigrationSession]);

  useEffect(() => {
    collectionResultsRef.current = collectionResults;
  }, [collectionResults]);

  useEffect(() => {
    completedCollectionsRef.current = completedCollections;
  }, [completedCollections]);

  // Memoized values
  const safeSource = useMemo(() => ({
    database: '',
    collection: '',
    ...source
  }), [source]);

  const safeTarget = useMemo(() => ({
    bucket: '',
    scope: '',
    collection: '',
    ...target
  }), [target]);

  const totalCollections = useMemo(() => 
    migrationBatch && migrationBatch.length > 0 ? migrationBatch.length : 1,
    [migrationBatch]
  );

  // Stable callback for JWT token retrieval
  const getJwtToken = useCallback(() => {
    try {
      const token =
        localStorage.getItem("jwtToken") ||
        localStorage.getItem("token") ||
        sessionStorage.getItem("jwtToken") ||
        sessionStorage.getItem("token");
      if (!token) {
        setAuthError("Authentication required. Please login first.");
        return null;
      }
      return token;
    } catch {
      setAuthError("Failed to retrieve authentication token");
      return null;
    }
  }, []);

  const getAuthHeader = useCallback(async () => {
    try {
      const token = getJwtToken();
      if (!token) {
        throw new Error('No authentication token found');
      }
      return { Authorization: `Bearer ${token}` };
    } catch (e) {
      console.error('Failed to get token', e);
      return {};
    }
  }, [getJwtToken]);

  const generateSessionId = useCallback(() => {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }, []);

  const generateMigrationId = useCallback(() => {
    const timestamp = new Date().toLocaleTimeString('en-US', { 
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
    return `mig_${timestamp.replace(/:/g, '')}`;
  }, []);

  const formatDuration = useCallback((ms) => {
    const seconds = Math.floor(ms / 1000);
    return `${seconds}s`;
  }, []);

  // ✅ AUTO-RESET when source/target changes
  useEffect(() => {
    console.log('🔄 AUTO-RESET - Starting fresh migration session');
    resetForNewMigration();
  }, [source.database, source.collection, target.bucket, target.scope, target.collection]);

  // ✅ Check when all collections are completed
  useEffect(() => {
    if (completedCollections >= totalCollections && totalCollections > 0) {
      console.log('🎉 ALL COLLECTIONS COMPLETED! Calculating overall summary...');
      
      // Calculate overall totals
      const totalDocs = collectionResults.reduce((sum, result) => sum + (result.transferred || 0), 0);
      const totalTime = collectionResults.reduce((sum, result) => sum + (result.durationMs || 0), 0);
      const avgSpeed = totalTime > 0 ? Math.floor(totalDocs / (totalTime / 1000)) : 0;

      console.log('=== OVERALL SUMMARY ===');
      console.log('Total Documents:', totalDocs);
      console.log('Total Time:', totalTime, 'ms');
      console.log('Average Speed:', avgSpeed, 'docs/sec');
      console.log('Collection Results:', collectionResults);

      setOverallSummary({
        totalDocuments: totalDocs,
        totalTime: totalTime,
        averageSpeed: avgSpeed,
        show: true
      });

      // ✅ SET PROGRESS TO 100% WHEN ALL COLLECTIONS ARE DONE
      setProgress(prev => ({
        ...prev,
        transferred: totalDocs,
        currentTotal: totalDocs,
        originalTotal: totalDocs,
        status: 'COMPLETED',
        summaryVisible: true
      }));

      setShowCDC(true);
    }
  }, [completedCollections, totalCollections, collectionResults]);

  const resetForNewMigration = useCallback(() => {
    console.log('🔄 RESETTING FOR NEW MIGRATION - Starting from zero');
    
    setProgress({
      transferred: 0,
      currentTotal: 0,
      originalTotal: 0,
      status: 'NOT_STARTED',
      operationType: 'MIGRATION',
      changeCount: 0,
      details: {},
      durationMs: 0,
      speed: 0,
      summaryVisible: false
    });
    
    // Reset collections tracking for new migration session
    setCollectionResults([]);
    setCompletedCollections(0);
    setOverallSummary({
      totalDocuments: 0,
      totalTime: 0,
      averageSpeed: 0,
      show: false
    });
    
    setNotifications([]);
    setShowCDC(false);
    setShowDeltaDashboard(false);
    setError(null);
    setStopButtonClicked(false);
    setAuthError(null);
    setConnectionAttempts(0);
    
    // Generate new session for this migration
    const newSessionId = generateSessionId();
    const newMigrationId = generateMigrationId();
    
    setCurrentMigrationSession({
      sessionId: newSessionId,
      migrationId: newMigrationId,
      startTime: null
    });
    
    console.log('✅ READY FOR FRESH MIGRATION - All counters at zero');
    console.log('🆕 Session ID:', newSessionId);
  }, [generateSessionId, generateMigrationId]);

  const addNotification = useCallback((event) => {
    let message = event.details?.message || `Operation: ${event.operationType}`;
    let type = event.operationType.toLowerCase();
   
    const newNotification = {
      id: Date.now(),
      type: type,
      message: message,
      timestamp: new Date().toLocaleTimeString(),
      count: event.changeCount || 1
    };
   
    setNotifications(prev => [newNotification, ...prev].slice(0, 10));
  }, []);

  // WebSocket connection with JWT authentication - FIXED VERSION
  const connectStomp = useCallback(async () => {
    // Stop trying after maximum attempts
    if (connectionAttempts >= maxConnectionAttempts) {
      setError(`Failed to connect after ${maxConnectionAttempts} attempts. Please check if the backend service is running.`);
      return;
    }

    if (stompClientRef.current && stompClientRef.current.connected) {
      return;
    }

    const token = getJwtToken();
    if (!token) {
      setError("Authentication required. Please login first.");
      return;
    }

    console.log(`🔄 MongoDB WebSocket connection attempt ${connectionAttempts + 1}`);

    try {
      const client = new Client({
        brokerURL: WS_CONFIG.brokerURL,
        reconnectDelay: WS_CONFIG.reconnectDelay,
        heartbeatIncoming: WS_CONFIG.heartbeatIncoming,
        heartbeatOutgoing: WS_CONFIG.heartbeatOutgoing,
        webSocketFactory: () => new SockJS(WS_CONFIG.brokerURL),
        connectHeaders: { 
          Authorization: `Bearer ${token}` 
        },
        
        onConnect: () => {
          console.log("✅ MongoDB WebSocket connected successfully");
          setWsConnected(true);
          setError(null);
          setAuthError(null);

          subscriptionRef.current = client.subscribe(
            '/topic/migration-progress',
            (msg) => {
              try {
                const body = JSON.parse(msg.body);
                console.log('=== MONGODB WEBSOCKET MESSAGE RECEIVED ===', body);

                // Use refs to get current values (avoid stale closures)
                const currentProgress = progressRef.current;
                const currentSession = currentSessionRef.current;
                const currentCollectionResults = collectionResultsRef.current;
                const currentCompletedCollections = completedCollectionsRef.current;

                // STRICT SESSION FILTERING - Only process current session
                const messageSessionId = body.details?.sessionId;
                const currentSessionId = currentSession.sessionId;
                
                if (currentSessionId && messageSessionId && messageSessionId !== currentSessionId) {
                  console.log('🛑 IGNORED: WebSocket message from different session');
                  return;
                }

                // If no session ID in message, accept it (backward compatibility)
                if (currentSessionId && !messageSessionId) {
                  console.log('⚠️  Accepting message without session ID (backward compatibility)');
                }

                if (body.operationType === 'INSERT') {
                  setProgress(prev => ({
                    ...prev,
                    currentTotal: prev.currentTotal + body.changeCount,
                    transferred: prev.transferred + body.changeCount,
                    operationType: body.operationType,
                    changeCount: body.changeCount,
                    details: body.details || {}
                  }));

                  addNotification({
                    ...body,
                    details: {
                      ...body.details,
                      message: `INSERTED ${body.changeCount} document(s)`
                    }
                  });
                }
                else if (body.operationType === 'DELETE') {
                  setProgress(prev => ({
                    ...prev,
                    currentTotal: Math.max(0, prev.currentTotal - body.changeCount),
                    operationType: body.operationType,
                    changeCount: body.changeCount,
                    details: body.details || {}
                  }));

                  addNotification({
                    ...body,
                    details: {
                      ...body.details,
                      message: `DELETED ${body.changeCount} document(s)`
                    }
                  });
                }
                else if (body.operationType === 'UPDATE' || body.operationType === 'REPLACE') {
                  setProgress(prev => ({
                    ...prev,
                    operationType: body.operationType,
                    changeCount: body.changeCount,
                    details: body.details || {}
                  }));

                  addNotification({
                    ...body,
                    details: {
                      ...body.details,
                      message: `${body.operationType}D ${body.changeCount} document(s)`
                    }
                  });
                }
                else if (body.status === 'COMPLETED') {
                  console.log('=== COLLECTION MIGRATION COMPLETED ===', body);
                  
                  // ✅ Store individual collection result
                  const collectionResult = {
                    transferred: body.transferred || currentProgress.transferred,
                    originalTotal: body.total || body.currentTotal || currentProgress.originalTotal,
                    durationMs: body.durationMs || 0,
                    speed: body.speed || 0,
                    collectionName: body.details?.collectionName || `Collection ${currentCollectionResults.length + 1}`,
                    status: 'COMPLETED'
                  };

                  console.log('Adding collection result:', collectionResult);

                  // Add to collection results
                  setCollectionResults(prev => [...prev, collectionResult]);
                  
                  // Increment completed collections counter
                  setCompletedCollections(prev => prev + 1);

                  // Update progress for current collection
                  setProgress(prev => ({
                    ...prev,
                    status: 'COMPLETED',
                    transferred: body.transferred || prev.transferred,
                    currentTotal: body.currentTotal || body.total || prev.currentTotal,
                    originalTotal: body.total || body.currentTotal || prev.originalTotal,
                    durationMs: body.durationMs || 0,
                    speed: body.speed || 0,
                    summaryVisible: true
                  }));

                  addNotification({
                    operationType: 'COMPLETED',
                    changeCount: body.transferred || currentProgress.transferred,
                    details: { 
                      message: `Collection migration completed! Transferred ${body.transferred || currentProgress.transferred} documents` 
                    }
                  });

                  // Reset progress for next collection if there are more
                  if (currentCompletedCollections + 1 < totalCollections) {
                    setTimeout(() => {
                      setProgress({
                        transferred: 0,
                        currentTotal: 0,
                        originalTotal: 0,
                        status: 'IN_PROGRESS',
                        operationType: 'MIGRATION',
                        changeCount: 0,
                        details: {},
                        durationMs: 0,
                        speed: 0,
                        summaryVisible: false
                      });
                    }, 2000);
                  }
                }
                else {
                  // Regular progress update - FIXED: Use functional updates
                  setProgress(prev => {
                    const newTransferred = body.transferred !== undefined ? body.transferred : prev.transferred;
                    const newCurrentTotal = body.currentTotal !== undefined ? body.currentTotal : 
                                          body.total !== undefined ? body.total : prev.currentTotal;
                    const newOriginalTotal = body.total !== undefined ? body.total : 
                                           body.currentTotal !== undefined ? body.currentTotal : prev.originalTotal;
                    
                    console.log('📈 Progress Update:', {
                      transferred: newTransferred,
                      currentTotal: newCurrentTotal,
                      originalTotal: newOriginalTotal,
                      status: body.status
                    });

                    return {
                      ...prev,
                      transferred: newTransferred,
                      currentTotal: newCurrentTotal,
                      originalTotal: newOriginalTotal,
                      status: body.status || 'IN_PROGRESS',
                      operationType: body.operationType || 'MIGRATION',
                      changeCount: body.changeCount || 0,
                      details: body.details || {}
                    };
                  });
                }
              } catch (e) {
                console.warn('Invalid progress payload', e, msg.body);
              }
            }
          );
        },
        
        onStompError: (frame) => {
          const errorMessage = frame.headers?.message || "Unknown STOMP error";
          if (/jwt|token|auth/i.test(errorMessage)) {
            setAuthError("Authentication failed: " + errorMessage);
          } else {
            setError("STOMP connection error: " + errorMessage);
          }
          setWsConnected(false);
        },
        
        onWebSocketError: (error) => {
          setError("WebSocket connection failed: " + (error.message || "Unknown error"));
          setWsConnected(false);
        },
        
        onDisconnect: () => {
          setWsConnected(false);
        },
      });

      stompClientRef.current = client;
      client.activate();
    } catch (e) {
      console.error('WebSocket connection failed', e);
      setError('Failed to connect to WebSocket');
    }
  }, [
    connectionAttempts, 
    maxConnectionAttempts, 
    getJwtToken, 
    totalCollections,
    addNotification
  ]);

  useEffect(() => {
    connectStomp();
    return () => {
      if (subscriptionRef.current) subscriptionRef.current.unsubscribe();
      if (stompClientRef.current) stompClientRef.current.deactivate();
    };
  }, [connectStomp]);

  // Separate effect for connection attempts
  useEffect(() => {
    if (!wsConnected) {
      const timer = setTimeout(() => {
        setConnectionAttempts(prev => prev + 1);
      }, 5000);
      
      return () => clearTimeout(timer);
    }
  }, [wsConnected]);

  const startMigration = async () => {
    console.log('=== STARTING FRESH MIGRATION FROM ZERO ===');
    
    // ✅ AUTO-RESET before starting new migration
    resetForNewMigration();
    
    setStarting(true);
    setError(null);
    setAuthError(null);

    // Generate new session for this migration
    const newSessionId = generateSessionId();
    const newMigrationId = generateMigrationId();
    
    console.log('🆕 Starting new migration session:', newMigrationId);
    console.log('🔑 Session ID:', newSessionId);
    
    setCurrentMigrationSession({
      sessionId: newSessionId,
      migrationId: newMigrationId,
      startTime: new Date()
    });
   
    setShowCDC(false);
    setShowDeltaDashboard(false);

    try {
      const headers = await getAuthHeader();
     
      if (migrationBatch && migrationBatch.length > 0) {
        console.log('Starting batch migration with', migrationBatch.length, 'collections');
        for (const migration of migrationBatch) {
          const payload = {
            sourceDatabase: migration.source?.database || '',
            sourceCollection: migration.source?.collection || '',
            targetBucket: migration.target?.bucket || '',
            targetScope: migration.target?.scope || '',
            targetCollection: migration.target?.collection || '',
            sessionId: newSessionId, // Send session ID to backend
            migrationId: newMigrationId
          };

          console.log('Starting migration for:', payload);
          await axios.post(`${API_BASE}/transfer`, payload, {
            headers: {
              ...headers,
              'Content-Type': 'application/json',
            },
          });
        }
      } else {
        console.log('Starting single migration');
        const payload = {
          sourceDatabase: safeSource.database,
          sourceCollection: safeSource.collection,
          targetBucket: safeTarget.bucket,
          targetScope: safeTarget.scope,
          targetCollection: safeTarget.collection,
          sessionId: newSessionId, // Send session ID to backend
          migrationId: newMigrationId
        };

        await axios.post(`${API_BASE}/transfer`, payload, {
          headers: {
            ...headers,
            'Content-Type': 'application/json',
          },
        });
      }
    } catch (e) {
      setError(`Failed to initiate migration: ${e.message}`);
      console.error(e);
    } finally {
      setStarting(false);
    }
  };

  const stopMigration = async () => {
    setStopping(true);
    setError(null);
    setStopButtonClicked(true);
   
    try {
      const headers = await getAuthHeader();
     
      await axios.post(`${API_BASE}/stop`, {}, {
        headers: {
          ...headers,
          'Content-Type': 'application/json',
        },
      });
     
      setShowCDC(false);
      setProgress(prev => ({
        ...prev,
        status: 'CDC_STOPPED'
      }));
     
      addNotification({
        operationType: 'CDC_STOP',
        changeCount: 0,
        details: { message: 'CDC operations stopped successfully' }
      });
     
    } catch (e) {
      const errorMessage = e.response?.data?.message || e.message || 'Failed to stop CDC operations';
      setError(`Failed to stop CDC: ${errorMessage}`);
      console.error('Stop CDC error:', e);
    } finally {
      setStopping(false);
    }
  };

  const startDeltaMigration = () => {
    setShowDeltaDashboard(true);
  };

  const handleBackFromDashboard = () => {
    setShowDeltaDashboard(false);
  };

  // ✅ FIXED: Always show 100% when migration is completed
  const percent = overallSummary.show ? 100 : (progress.originalTotal > 0
    ? Math.min(100, ((progress.transferred / progress.originalTotal) * 100).toFixed(1))
    : 0);

  const getCDCConnectionDetails = () => {
    if (migrationBatch && migrationBatch.length > 0) {
      const firstMigration = migrationBatch[0];
      return {
        database: firstMigration.target?.bucket || '',
        collection: firstMigration.target?.collection || ''
      };
    } else {
      return {
        database: safeTarget.bucket,
        collection: safeTarget.collection
      };
    }
  };

  // Debug current state
  console.log('=== CURRENT MIGRATION STATE ===');
  console.log('Progress:', progress);
  console.log('Collection Results:', collectionResults);
  console.log('Completed Collections:', completedCollections);
  console.log('Overall Summary:', overallSummary);
  console.log('📊 UI Progress Percentage:', percent + '%');

  return (
    <div className="migration-progress-container">
      {showDeltaDashboard ? (
        <DeltaMigration
          migrationProgress={progress}
          onBack={handleBackFromDashboard}
          connectionDetails={getCDCConnectionDetails()}
        />
      ) : (
        <>
          <div className="progress-header">
            {/* Authentication Error Display */}
            {authError && (
              <div className="auth-error-container">
                <span className="auth-error-text">🔐 {authError}</span>
                <div className="auth-help">
                  Please make sure you are logged in and have a valid JWT token.
                </div>
              </div>
            )}
            
            {/* Connection Status */}
            {!wsConnected && progress.status === 'IN_PROGRESS' && !authError && (
              <div className="connection-status">
                🔄 Connecting to real-time progress updates... (Attempt {connectionAttempts})
              </div>
            )}
          </div>

          <div className="progress-content">
            <div className="progress-bar-container">
              <div className="progress-bar">
                <div
                  className="progress-bar-fill"
                  style={{ width: `${percent}%` }}
                ></div>
              </div>
              <div className="progress-text" style={{ textAlign: 'center' }}>
                <strong>
                  {/* ✅ FIXED: Show total documents when overall summary is displayed */}
                  {overallSummary.show 
                    ? `${overallSummary.totalDocuments.toLocaleString()} / ${overallSummary.totalDocuments.toLocaleString()} (100%)`
                    : progress.originalTotal > 0
                    ? `${progress.transferred.toLocaleString()} / ${progress.originalTotal.toLocaleString()} (${percent}%)`
                    : 'Preparing migration...'
                  }
                </strong>
              </div>
            </div>

            {/* Show current collection summary */}
            {progress.summaryVisible && progress.status === 'COMPLETED' && !overallSummary.show && (
              <div className="migration-summary">
                <h3>Collection Migration Completed!</h3>
                <div className="summary-stats">
                  <div className="summary-item highlight">
                    <span className="summary-label">Documents Transferred:</span>
                    <span className="summary-value">{progress.transferred.toLocaleString()}</span>
                  </div>
                  <div className="summary-item highlight">
                    <span className="summary-label">Time Taken:</span>
                    <span className="summary-value">
                      {formatDuration(progress.durationMs)}
                    </span>
                  </div>
                  <div className="summary-item highlight">
                    <span className="summary-label">Speed:</span>
                    <span className="summary-value">
                      {Math.floor(progress.speed).toLocaleString()} docs/sec
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* ✅ Show OVERALL summary when all collections are done */}
            {overallSummary.show && (
              <div className="migration-summary overall-summary">
                {/* <h3>🎉 All Collections Migration Completed!</h3> */}
                <div className="summary-stats">
                  <div className="summary-item highlight">
                    <span className="summary-label">Total Documents Transferred:</span>
                    <span className="summary-value">{overallSummary.totalDocuments.toLocaleString()}</span>
                  </div>
                  <div className="summary-item highlight">
                    <span className="summary-label">Total Time Taken:</span>
                    <span className="summary-value">
                      {formatDuration(overallSummary.totalTime)}
                    </span>
                  </div>
                  <div className="summary-item highlight">
                    <span className="summary-label">Average Speed:</span>
                    <span className="summary-value">
                      {Math.floor(overallSummary.averageSpeed).toLocaleString()} docs/sec
                    </span>
                  </div>
                  {/* <div className="summary-item">
                    <span className="summary-label">Collections Migrated:</span>
                    <span className="summary-value">{collectionResults.length}</span>
                  </div> */}
                </div>
              </div>
            )}

            {error && !authError && (
              <div className="error-message">
                <strong>Error:</strong> {error}
              </div>
            )}
          </div>

          {/* Show CDC after migration completion */}
          {/* {showCDC && progress.status !== 'CDC_STOPPED' && !showDeltaDashboard && (
            <div className="cdc-container">
              <ChangeDataCapture
                connectionDetails={getCDCConnectionDetails()}
                isActive={progress.status !== 'CDC_STOPPED'}
              />
            </div>
          )} */}
        </>
      )}
    </div>
  );
};

MigrationStarterWithProgress.defaultProps = {
  source: {},
  target: {},
  migrationBatch: []
};

export default MigrationStarterWithProgress;
