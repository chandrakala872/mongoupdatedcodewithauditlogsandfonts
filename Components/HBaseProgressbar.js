// // these code is working with all progress and done messages 
// import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
// import SockJS from "sockjs-client";
// import { Client } from "@stomp/stompjs";

// const WS_CONFIG = {
//   brokerURL: "http://localhost:8080/ws-migration",
//   reconnectDelay: 5000,
//   heartbeatIncoming: 4000,
//   heartbeatOutgoing: 4000,
// };

// const HBaseProgressbar = ({
//   showProgress,
//   migrationStarted,
//   migrationId,
//   namespace,
//   table, // single table (backward compatibility)
//   tables = [], // multiple tables array
//   bucket,
//   scope,
//   collection,
//   selectedCollections = [],
//   onMigrationEnd,
//   completedTables = [],
//   pendingTables = [],
//   isMultiTable = false
// }) => {
//   const [progressData, setProgressData] = useState({
//     transferred: 0,
//     currentTotal: 0,
//     originalTotal: 0,
//     status: "NOT_STARTED",
//     speed: 0,
//     durationMs: 0,
//   });
//   const [connected, setConnected] = useState(false);
//   const [error, setError] = useState(null);
//   const [currentTableCompleted, setCurrentTableCompleted] = useState(false);
//   const [tableStatuses, setTableStatuses] = useState({});
//   const progressRef = useRef(progressData);
//   const clientRef = useRef(null);
//   const [authError, setAuthError] = useState(null);
//   const [connectionAttempts, setConnectionAttempts] = useState(0);

//   // Determine if we're in multi-table mode
//   const isMultiTableMode = isMultiTable || tables.length > 1;
  
//   // Get the actual tables to display
//   const displayTables = isMultiTableMode ? tables : [table].filter(Boolean);

//   const resolvedCollection = useMemo(() => {
//     if (Array.isArray(selectedCollections) && selectedCollections.length > 0) {
//       const validCollections = selectedCollections.filter(
//         (c) => c && c.trim() !== "" && c.trim().toLowerCase() !== "all"
//       );
      
//       if (validCollections.length > 0) {
//         return validCollections.map(c => c.trim()).join(', ');
//       }
//     }

//     if (collection && collection.trim() !== "" && collection.trim().toLowerCase() !== "all") {
//       return collection.trim();
//     }

//     if (collection && collection.trim().toLowerCase() === "all" && scope && bucket) {
//       return `${bucket}.${scope}.All`;
//     }

//     if (collection && collection.trim().toLowerCase() === "all") {
//       return "All Collections";
//     }

//     return selectedCollections && selectedCollections.length > 0
//       ? `Collections: ${selectedCollections.join(', ')}`
//       : (collection || "No collection specified");
//   }, [collection, selectedCollections, scope, bucket]);

//   // Initialize table statuses when migration starts
//   useEffect(() => {
//     if (migrationStarted && displayTables.length > 0) {
//       const initialStatuses = {};
//       displayTables.forEach(table => {
//         initialStatuses[table] = {
//           status: 'IN_PROGRESS',
//           message: `${table} → ${resolvedCollection} migration in progress... ⏳`,
//           isCompleted: false
//         };
//       });
//       setTableStatuses(initialStatuses);
//     }
//   }, [migrationStarted, displayTables, resolvedCollection]);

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

//   const safeNumber = useCallback((val) => {
//     if (val === null || val === undefined) return 0;
//     if (typeof val === "string") {
//       const noComma = val.replace(/,/g, "");
//       const parsed = parseInt(noComma, 10);
//       return isNaN(parsed) ? 0 : parsed;
//     }
//     if (typeof val === "number") {
//       return val;
//     }
//     return 0;
//   }, []);

//   const parseProgressMessage = useCallback(
//     (message) => {
//       try {
//         let parsedData;
//         if (typeof message === "string") {
//           try {
//             parsedData = JSON.parse(message);
//           } catch {
//             return null;
//           }
//         } else if (typeof message === "object") {
//           parsedData = message;
//         } else {
//           return null;
//         }

//         const transferred = safeNumber(
//           parsedData.transferred ||
//             parsedData.migratedCount ||
//             parsedData.processed ||
//             parsedData.successCount ||
//             parsedData.currentSuccessCount ||
//             0
//         );

//         const total = safeNumber(
//           parsedData.total ||
//             parsedData.totalCount ||
//             parsedData.currentTotal ||
//             parsedData.expected ||
//             parsedData.totalRecords ||
//             parsedData.originalTotal ||
//             0
//         );

//         let status = "UNKNOWN";
//         const statusStr = (parsedData.status || "").toUpperCase();
//         if (
//           statusStr.includes("COMPLETED") ||
//           statusStr.includes("FINISHED") ||
//           statusStr.includes("DONE")
//         ) {
//           status = "COMPLETED";
//         } else if (statusStr.includes("COMPLETED_WITH_ERRORS")) {
//           status = "COMPLETED_WITH_ERRORS";
//         } else if (
//           statusStr.includes("ACTIVE") ||
//           statusStr.includes("IN_PROGRESS") ||
//           statusStr.includes("STARTING") ||
//           statusStr.includes("PROCESSING") ||
//           statusStr.includes("RUNNING")
//         ) {
//           status = "IN_PROGRESS";
//         } else if (statusStr.includes("ERROR") || statusStr.includes("FAILED")) {
//           status = "ERROR";
//         } else if (transferred > 0 && transferred < total) {
//           status = "IN_PROGRESS";
//         } else if (transferred >= total && total > 0) {
//           status = "COMPLETED";
//         } else {
//           status = "NOT_STARTED";
//         }

//         const durationMs = safeNumber(
//           parsedData.durationMs ||
//             parsedData.timeTaken ||
//             parsedData.timeElapsed ||
//             0
//         );

//         let speed = safeNumber(parsedData.speed || parsedData.rate || 0);
//         if (speed === 0 && durationMs > 0 && transferred > 0) {
//           speed = Math.round((transferred * 1000) / durationMs);
//         }
//         return {
//           transferred,
//           currentTotal: total,
//           status,
//           speed,
//           durationMs,
//         };
//       } catch {
//         return null;
//       }
//     },
//     [safeNumber]
//   );

//   const updateProgress = useCallback(
//     (newData) => {
//       progressRef.current = newData;
//       setProgressData(newData);

//       // Update table statuses based on progress
//       if (isMultiTableMode && displayTables.length > 0) {
//         setTableStatuses(prev => {
//           const updated = { ...prev };
//           const isCompleted = newData.status === "COMPLETED" || newData.status === "COMPLETED_WITH_ERRORS";
          
//           displayTables.forEach(table => {
//             if (updated[table]) {
//               updated[table] = {
//                 ...updated[table],
//                 status: isCompleted ? 'COMPLETED' : 'IN_PROGRESS',
//                 message: isCompleted 
//                   ? `${table} → ${resolvedCollection} migration done ✅`
//                   : `${table} → ${resolvedCollection} migration in progress... ⏳`,
//                 isCompleted: isCompleted
//               };
//             }
//           });
//           return updated;
//         });

//         // Call onMigrationEnd when all tables are completed
//         if (newData.status === "COMPLETED" || newData.status === "COMPLETED_WITH_ERRORS") {
//           setCurrentTableCompleted(true);
//           if (onMigrationEnd) {
//             onMigrationEnd(newData.status, {
//               ...newData,
//               table: displayTables.join(', '), // Send all tables as completed
//               isMultiTable: true
//             });
//           }
//         }
//       } else {
//         // Single table mode (original behavior)
//         if (
//           newData.status === "COMPLETED" ||
//           newData.status === "COMPLETED_WITH_ERRORS" ||
//           (newData.currentTotal > 0 && newData.transferred >= newData.currentTotal)
//         ) {
//           setCurrentTableCompleted(true);
//           if (onMigrationEnd) {
//             onMigrationEnd(newData.status, newData);
//           }
//         }
//       }
//     },
//     [isMultiTableMode, displayTables, resolvedCollection, onMigrationEnd]
//   );

//   useEffect(() => {
//     if (!showProgress || !migrationStarted) {
//       if (clientRef.current) {
//         clientRef.current.deactivate();
//         setConnected(false);
//       }
//       return;
//     }
//     if (clientRef.current && clientRef.current.connected) {
//       return;
//     }
//     const token = getJwtToken();
//     if (!token) {
//       setError("Authentication required. Please login first.");
//       return;
//     }
//     setConnectionAttempts((prev) => prev + 1);
//     const stompClient = new Client({
//       brokerURL: WS_CONFIG.brokerURL,
//       reconnectDelay: WS_CONFIG.reconnectDelay,
//       heartbeatIncoming: WS_CONFIG.heartbeatIncoming,
//       heartbeatOutgoing: WS_CONFIG.heartbeatOutgoing,
//       webSocketFactory: () => new SockJS(WS_CONFIG.brokerURL),
//       connectHeaders: { Authorization: `Bearer ${token}` },
//       onConnect: () => {
//         setConnected(true);
//         setError(null);
//         setAuthError(null);
//         stompClient.subscribe("/topic/migration-progress", (message) => {
//           try {
//             const parsedData = parseProgressMessage(message.body);
//             if (parsedData) updateProgress(parsedData);
//           } catch {}
//         });
//         if (migrationId) {
//           setTimeout(() => {
//             try {
//               stompClient.publish({
//                 destination: "/app/identify",
//                 body: JSON.stringify({
//                   migrationId,
//                   table: isMultiTableMode ? displayTables.join(',') : (table ? `${namespace}:${table}` : "unknown"),
//                   collection: `${bucket}.${scope}.${resolvedCollection}`,
//                 }),
//               });
//             } catch {}
//           }, 1000);
//         }
//       },
//       onStompError: (frame) => {
//         const errorMessage = frame.headers?.message || "Unknown STOMP error";
//         if (/jwt|token|auth/i.test(errorMessage)) {
//           setAuthError("Authentication failed: " + errorMessage);
//         } else {
//           setError("STOMP connection error: " + errorMessage);
//         }
//         setConnected(false);
//       },
//       onWebSocketError: (error) => {
//         setError("WebSocket connection failed: " + (error.message || "Unknown error"));
//         setConnected(false);
//       },
//       onDisconnect: () => setConnected(false),
//       connectionTimeout: 5000,
//       beforeConnect: () => Promise.resolve(),
//     });
//     stompClient.activate();
//     clientRef.current = stompClient;
//     return () => {
//       if (clientRef.current) {
//         clientRef.current.deactivate();
//         clientRef.current = null;
//       }
//     };
//   }, [showProgress, migrationStarted, migrationId, namespace, table, bucket, scope, resolvedCollection, parseProgressMessage, updateProgress, getJwtToken, isMultiTableMode, displayTables]);

//   useEffect(() => {
//     if (migrationStarted && migrationId) {
//       setCurrentTableCompleted(false);
//     }
//   }, [migrationStarted, migrationId]);

//   // Render multiple table statuses
//   const renderMultiTableStatuses = () => {
//     if (!isMultiTableMode || displayTables.length === 0) return null;

//     return (
//       <div style={styles.multiTableContainer}>
//         {displayTables.map(table => (
//           <div 
//             key={table} 
//             style={
//               tableStatuses[table]?.isCompleted 
//                 ? styles.completedTableStatus 
//                 : styles.inProgressTableStatus
//             }
//           >
//             {tableStatuses[table]?.message || `${table} → ${resolvedCollection} migration pending...`}
//           </div>
//         ))}
//       </div>
//     );
//   };

//   // Render single table status (backward compatibility)
//   const renderSingleTableStatus = () => {
//     if (!table || !resolvedCollection) return null;
    
//     const isCompleted = currentTableCompleted || 
//       progressData.status === "COMPLETED" || 
//       progressData.status === "COMPLETED_WITH_ERRORS";

//     return (
//       <div style={isCompleted ? styles.completedStatus : styles.inProgressStatus}>
//         {isCompleted 
//           ? `${table} → ${resolvedCollection} migration done ✅`
//           : `${table} → ${resolvedCollection} migration in progress... ⏳`
//         }
//       </div>
//     );
//   };

//   if (!showProgress) return null;

//   const actualTransferred = progressData.transferred;
//   const actualTotal = progressData.currentTotal;
//   let percent = 0;
//   let displayTransferred = actualTransferred;
//   let displayTotal = actualTotal;
//   const isActuallyCompleted =
//     progressData.status === "COMPLETED" ||
//     progressData.status === "COMPLETED_WITH_ERRORS" ||
//     currentTableCompleted ||
//     (actualTotal > 0 && actualTransferred >= actualTotal);

//   if (isActuallyCompleted) {
//     percent = 100;
//     displayTransferred = actualTotal;
//     displayTotal = actualTotal;
//   } else if (actualTotal > 0) {
//     percent = Math.min(99, Math.round((actualTransferred / actualTotal) * 100));
//     displayTransferred = actualTransferred;
//     displayTotal = actualTotal;
//   } else {
//     percent = 0;
//     displayTransferred = 0;
//     displayTotal = 0;
//   }

//   const displayTime = progressData.durationMs > 0 ? progressData.durationMs : 0;

//   return (
//     <div style={styles.container}>
//       {authError && (
//         <div style={styles.authErrorContainer}>
//           <span style={styles.authErrorText}>🔐 {authError}</span>
//           <div style={styles.authHelp}>
//             Please make sure you are logged in and have a valid JWT token.
//           </div>
//         </div>
//       )}
//       {error && !authError && (
//         <div style={styles.errorContainer}>
//           <span style={styles.errorText}>⚠️ {error}</span>
//         </div>
//       )}
//       <div style={styles.heading}>Migration Progress</div>
      
//       <div style={styles.statusContainer}>
//         {isMultiTableMode ? renderMultiTableStatuses() : renderSingleTableStatus()}
//       </div>

//       {migrationStarted && (
//         <div style={styles.progressSection}>
//           <div style={styles.progressBarContainer}>
//             <div style={{
//               ...styles.progressBarFill,
//               width: `${percent}%`,
//               backgroundColor: "#4caf50"
//             }} />
//           </div>
//           <div style={styles.progressInfo}>
//             <strong>
//               {displayTransferred.toLocaleString()} / {displayTotal.toLocaleString()} ({percent}%)
//               {progressData.status === "COMPLETED_WITH_ERRORS" && " (Completed with errors)"}
//             </strong>
//           </div>
//         </div>
//       )}

//       {(currentTableCompleted || isActuallyCompleted) && (
//         <div style={styles.progressStats}>
//           <div style={styles.statsGrid}>
//             <div style={styles.statCard}>
//               <div style={styles.statLabel}>TOTAL DOCUMENTS</div>
//               <div style={styles.statNumber}>{displayTotal.toLocaleString()}</div>
//             </div>
//             <div style={styles.statCard}>
//               <div style={styles.statLabel}>TIME TAKEN</div>
//               <div style={styles.statNumber}>{formatDuration(displayTime)}</div>
//             </div>
//             <div style={styles.statCard}>
//               <div style={styles.statLabel}>SPEED</div>
//               <div style={styles.statNumber}>
//                 {progressData.speed > 0 ? `${progressData.speed.toLocaleString()}/s` : "--"}
//               </div>
//             </div>
//           </div>
//           {progressData.status === "COMPLETED_WITH_ERRORS" && (
//             <div style={styles.warningMessage}>
//               ⚠️ Some documents failed to migrate. Check backend logs for details.
//             </div>
//           )}
//         </div>
//       )}

//       {!connected && migrationStarted && !authError && (
//         <div style={styles.connectionStatus}>
//           🔄 Connecting to real-time progress updates... (Attempt {connectionAttempts})
//         </div>
//       )}
//     </div>
//   );
// };

// const styles = {
//   container: {
//     marginTop: 30,
//     padding: 20,
//     fontFamily: "Arial, sans-serif",
//     width: 1150,
//     marginLeft: "auto",
//     marginRight: "auto",
//     border: "1px solid #ddd",
//     borderRadius: 8,
//     backgroundColor: "#fafafa",
//     boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
//     textAlign: "center",
//   },
//   multiTableContainer: {
//     marginBottom: 20,
//   },
//   inProgressTableStatus: {
//     fontSize: 16,
//     padding: "8px 12px",
//     margin: "5px 0",
//     backgroundColor: "#fff3cd",
//     border: "1px solid #ffeaa7",
//     borderRadius: 6,
//     color: "#856404",
//     textAlign: "left",
//   },
//   completedTableStatus: {
//     fontSize: 16,
//     padding: "8px 12px",
//     margin: "5px 0",
//     backgroundColor: "#d1edff",
//     border: "1px solid #b3d9ff",
//     borderRadius: 6,
//     color: "#004085",
//     textAlign: "left",
//     fontWeight: "bold",
//   },
//   connectionStatus: {
//     padding: 10,
//     borderRadius: 4,
//     marginBottom: 15,
//     fontWeight: "bold",
//     textAlign: "center",
//   },
//   authErrorContainer: {
//     backgroundColor: "#fff3e0",
//     border: "1px solid #ff9800",
//     borderRadius: 4,
//     padding: 15,
//     marginBottom: 15,
//     color: "#e65100",
//   },
//   authErrorText: { fontWeight: "bold", fontSize: 16 },
//   authHelp: { fontSize: 14, marginTop: 8, color: "#bf360c" },
//   errorContainer: {
//     backgroundColor: "#ffebee",
//     border: "1px solid #f44336",
//     borderRadius: 4,
//     padding: 10,
//     marginBottom: 15,
//     color: "#c62828",
//   },
//   errorText: { fontWeight: "bold" },
//   heading: { fontSize: 24, color: "#333", marginBottom: 10 },
//   statusContainer: { marginBottom: 20, textAlign: "center" },
//   completedStatus: {
//     fontSize: 18,
//     fontWeight: "bold",
//     color: "#2e7d32",
//     padding: 10,
//     margin: "5px 0",
//     backgroundColor: "#f8f9fa",
//     borderRadius: 60,
//     display: "block",
//   },
//   inProgressStatus: {
//     fontSize: 18,
//     padding: 10,
//     margin: "5px 0",
//     backgroundColor: "#f8f9fa",
//     borderRadius: 6,
//     display: "block",
//   },
//   progressSection: { marginBottom: 25 },
//   progressBarContainer: {
//     width: "100%",
//     backgroundColor: "#e0e0e0",
//     borderRadius: 90,
//     marginBottom: 10,
//     height: 35,
//     overflow: "hidden",
//     position: "relative",
//   },
//   progressBarFill: {
//     height: "100%",
//     borderRadius: 90,
//     transition: "width 0.5s ease-in-out",
//     display: "flex",
//     alignItems: "center",
//     justifyContent: "center",
//     color: "white",
//     fontSize: 14,
//     fontWeight: "bold",
//     minWidth: 60,
//   },
//   progressInfo: {
//     fontSize: 18,
//     color: "#333",
//     fontFamily: "sans-serif",
//     textAlign: "center",
//     marginBottom: 10,
//   },
//   progressStats: {
//     marginTop: 20,
//     padding: 25,
//     backgroundColor: "#f8f9fa",
//     borderRadius: 8,
//     border: "2px solid #4caf50",
//   },
//   statsGrid: {
//     display: "grid",
//     gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
//     gap: 15,
//     marginBottom: 20,
//   },
//   statCard: {
//     padding: 20,
//     borderRadius: 8,
//     backgroundColor: "white",
//     boxShadow: "0 2px 5px rgba(0,0,0,0.1)",
//     textAlign: "center",
//     border: "1px solid #e0e0e0",
//   },
//   statLabel: {
//     fontSize: 14,
//     color: "#666",
//     marginBottom: 8,
//     fontWeight: "bold",
//     textTransform: "uppercase",
//   },
//   statNumber: {
//     fontSize: 20,
//     fontWeight: "bold",
//     color: "#333",
//     fontFamily: "sans-serif",
//   },
//   warningMessage: {
//     marginTop: 15,
//     padding: 12,
//     backgroundColor: "#fff3e0",
//     border: "1px solid #ff9800",
//     borderRadius: 6,
//     color: "#e65100",
//     fontWeight: "bold",
//   },
// };

// const formatDuration = (ms) => {
//   if (!ms || ms === 0) return "0s";
//   const seconds = Math.round(ms / 1000);
//   return `${seconds}s`;
// };

// export default HBaseProgressbar;






// these code is working good for all functionalities  progreess bar without startingonly green color it is showing 
// import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
// import SockJS from "sockjs-client";
// import { Client } from "@stomp/stompjs";

// const WS_CONFIG = {
//   brokerURL: "http://localhost:8080/ws-migration",
//   reconnectDelay: 5000,
//   heartbeatIncoming: 4000,
//   heartbeatOutgoing: 4000,
// };

// const HBaseProgressbar = ({
//   showProgress,
//   migrationStarted,
//   migrationId,
//   namespace,
//   table,
//   tables = [],
//   bucket,
//   scope,
//   collection,
//   selectedCollections = [],
//   onMigrationEnd,
//   completedTables = [],
//   pendingTables = [],
//   isMultiTable = false
// }) => {
//   const [progressData, setProgressData] = useState({
//     transferred: 0,
//     currentTotal: 0,
//     originalTotal: 0,
//     status: "NOT_STARTED",
//     speed: 0,
//     durationMs: 0,
//   });
//   const [connected, setConnected] = useState(false);
//   const [error, setError] = useState(null);
//   const [currentTableCompleted, setCurrentTableCompleted] = useState(false);
//   const [tableStatuses, setTableStatuses] = useState({});
//   const progressRef = useRef(progressData);
//   const clientRef = useRef(null);
//   const [authError, setAuthError] = useState(null);
//   const [connectionAttempts, setConnectionAttempts] = useState(0);

//   const isMultiTableMode = isMultiTable || tables.length > 1;
//   const displayTables = isMultiTableMode ? tables : [table].filter(Boolean);

//   const resolvedCollection = useMemo(() => {
//     if (Array.isArray(selectedCollections) && selectedCollections.length > 0) {
//       const validCollections = selectedCollections.filter(
//         (c) => c && c.trim() !== "" && c.trim().toLowerCase() !== "all"
//       );
//       if (validCollections.length > 0) {
//         return validCollections.map(c => c.trim()).join(', ');
//       }
//     }

//     if (collection && collection.trim() !== "" && collection.trim().toLowerCase() !== "all") {
//       return collection.trim();
//     }

//     if (collection && collection.trim().toLowerCase() === "all" && scope && bucket) {
//       return `${bucket}.${scope}.All`;
//     }

//     if (collection && collection.trim().toLowerCase() === "all") {
//       return "All Collections";
//     }

//     return selectedCollections && selectedCollections.length > 0
//       ? `Collections: ${selectedCollections.join(', ')}`
//       : (collection || "No collection specified");
//   }, [collection, selectedCollections, scope, bucket]);

//   useEffect(() => {
//     if (migrationStarted && displayTables.length > 0) {
//       const initialStatuses = {};
//       displayTables.forEach(table => {
//         initialStatuses[table] = {
//           status: 'IN_PROGRESS',
//           message: `${table} → ${resolvedCollection} migration in progress... ⏳`,
//           isCompleted: false
//         };
//       });
//       setTableStatuses(initialStatuses);
//     }
//   }, [migrationStarted, displayTables, resolvedCollection]);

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

//   const safeNumber = useCallback((val) => {
//     if (val === null || val === undefined) return 0;
//     if (typeof val === "string") {
//       const noComma = val.replace(/,/g, "");
//       const parsed = parseInt(noComma, 10);
//       return isNaN(parsed) ? 0 : parsed;
//     }
//     if (typeof val === "number") {
//       return val;
//     }
//     return 0;
//   }, []);

//   const parseProgressMessage = useCallback(
//     (message) => {
//       try {
//         let parsedData;
//         if (typeof message === "string") {
//           try {
//             parsedData = JSON.parse(message);
//           } catch {
//             return null;
//           }
//         } else if (typeof message === "object") {
//           parsedData = message;
//         } else {
//           return null;
//         }

//         const transferred = safeNumber(
//           parsedData.transferred ||
//             parsedData.migratedCount ||
//             parsedData.processed ||
//             parsedData.successCount ||
//             parsedData.currentSuccessCount ||
//             0
//         );

//         const total = safeNumber(
//           parsedData.total ||
//             parsedData.totalCount ||
//             parsedData.currentTotal ||
//             parsedData.expected ||
//             parsedData.totalRecords ||
//             parsedData.originalTotal ||
//             0
//         );

//         let status = "UNKNOWN";
//         const statusStr = (parsedData.status || "").toUpperCase();
//         if (
//           statusStr.includes("COMPLETED") ||
//           statusStr.includes("FINISHED") ||
//           statusStr.includes("DONE")
//         ) {
//           status = "COMPLETED";
//         } else if (statusStr.includes("COMPLETED_WITH_ERRORS")) {
//           status = "COMPLETED_WITH_ERRORS";
//         } else if (
//           statusStr.includes("ACTIVE") ||
//           statusStr.includes("IN_PROGRESS") ||
//           statusStr.includes("STARTING") ||
//           statusStr.includes("PROCESSING") ||
//           statusStr.includes("RUNNING")
//         ) {
//           status = "IN_PROGRESS";
//         } else if (statusStr.includes("ERROR") || statusStr.includes("FAILED")) {
//           status = "ERROR";
//         } else if (transferred > 0 && transferred < total) {
//           status = "IN_PROGRESS";
//         } else if (transferred >= total && total > 0) {
//           status = "COMPLETED";
//         } else {
//           status = "NOT_STARTED";
//         }

//         const durationMs = safeNumber(
//           parsedData.durationMs ||
//             parsedData.timeTaken ||
//             parsedData.timeElapsed ||
//             0
//         );

//         let speed = safeNumber(parsedData.speed || parsedData.rate || 0);
//         if (speed === 0 && durationMs > 0 && transferred > 0) {
//           speed = Math.round((transferred * 1000) / durationMs);
//         }
//         return {
//           transferred,
//           currentTotal: total,
//           status,
//           speed,
//           durationMs,
//         };
//       } catch {
//         return null;
//       }
//     },
//     [safeNumber]
//   );

//   const updateProgress = useCallback(
//     (newData) => {
//       progressRef.current = newData;
//       setProgressData(newData);

//       if (isMultiTableMode && displayTables.length > 0) {
//         setTableStatuses(prev => {
//           const updated = { ...prev };
//           const isCompleted = newData.status === "COMPLETED" || newData.status === "COMPLETED_WITH_ERRORS";
          
//           displayTables.forEach(table => {
//             if (updated[table]) {
//               updated[table] = {
//                 ...updated[table],
//                 status: isCompleted ? 'COMPLETED' : 'IN_PROGRESS',
//                 message: isCompleted 
//                   ? `${table} → ${resolvedCollection} migration done ✅`
//                   : `${table} → ${resolvedCollection} migration in progress... ⏳`,
//                 isCompleted: isCompleted
//               };
//             }
//           });
//           return updated;
//         });

//         if (newData.status === "COMPLETED" || newData.status === "COMPLETED_WITH_ERRORS") {
//           setCurrentTableCompleted(true);
//           if (onMigrationEnd) {
//             onMigrationEnd(newData.status, {
//               ...newData,
//               table: displayTables.join(', '),
//               isMultiTable: true
//             });
//           }
//         }
//       } else {
//         if (
//           newData.status === "COMPLETED" ||
//           newData.status === "COMPLETED_WITH_ERRORS" ||
//           (newData.currentTotal > 0 && newData.transferred >= newData.currentTotal)
//         ) {
//           setCurrentTableCompleted(true);
//           if (onMigrationEnd) {
//             onMigrationEnd(newData.status, newData);
//           }
//         }
//       }
//     },
//     [isMultiTableMode, displayTables, resolvedCollection, onMigrationEnd]
//   );

//   useEffect(() => {
//     if (!showProgress || !migrationStarted) {
//       if (clientRef.current) {
//         clientRef.current.deactivate();
//         setConnected(false);
//       }
//       return;
//     }
//     if (clientRef.current && clientRef.current.connected) {
//       return;
//     }
//     const token = getJwtToken();
//     if (!token) {
//       setError("Authentication required. Please login first.");
//       return;
//     }
//     setConnectionAttempts((prev) => prev + 1);
//     const stompClient = new Client({
//       brokerURL: WS_CONFIG.brokerURL,
//       reconnectDelay: WS_CONFIG.reconnectDelay,
//       heartbeatIncoming: WS_CONFIG.heartbeatIncoming,
//       heartbeatOutgoing: WS_CONFIG.heartbeatOutgoing,
//       webSocketFactory: () => new SockJS(WS_CONFIG.brokerURL),
//       connectHeaders: { Authorization: `Bearer ${token}` },
//       onConnect: () => {
//         setConnected(true);
//         setError(null);
//         setAuthError(null);
//         stompClient.subscribe("/topic/migration-progress", (message) => {
//           try {
//             const parsedData = parseProgressMessage(message.body);
//             if (parsedData) updateProgress(parsedData);
//           } catch {}
//         });
//         if (migrationId) {
//           setTimeout(() => {
//             try {
//               stompClient.publish({
//                 destination: "/app/identify",
//                 body: JSON.stringify({
//                   migrationId,
//                   table: isMultiTableMode ? displayTables.join(',') : (table ? `${namespace}:${table}` : "unknown"),
//                   collection: `${bucket}.${scope}.${resolvedCollection}`,
//                 }),
//               });
//             } catch {}
//           }, 1000);
//         }
//       },
//       onStompError: (frame) => {
//         const errorMessage = frame.headers?.message || "Unknown STOMP error";
//         if (/jwt|token|auth/i.test(errorMessage)) {
//           setAuthError("Authentication failed: " + errorMessage);
//         } else {
//           setError("STOMP connection error: " + errorMessage);
//         }
//         setConnected(false);
//       },
//       onWebSocketError: (error) => {
//         setError("WebSocket connection failed: " + (error.message || "Unknown error"));
//         setConnected(false);
//       },
//       onDisconnect: () => setConnected(false),
//       connectionTimeout: 5000,
//       beforeConnect: () => Promise.resolve(),
//     });
//     stompClient.activate();
//     clientRef.current = stompClient;
//     return () => {
//       if (clientRef.current) {
//         clientRef.current.deactivate();
//         clientRef.current = null;
//       }
//     };
//   }, [showProgress, migrationStarted, migrationId, namespace, table, bucket, scope, resolvedCollection, parseProgressMessage, updateProgress, getJwtToken, isMultiTableMode, displayTables]);

//   useEffect(() => {
//     if (migrationStarted && migrationId) {
//       setCurrentTableCompleted(false);
//     }
//   }, [migrationStarted, migrationId]);

//   const renderMultiTableStatuses = () => {
//     if (!isMultiTableMode || displayTables.length === 0) return null;

//     return (
//       <div style={styles.multiTableContainer}>
//         {displayTables.map(table => (
//           <div 
//             key={table} 
//             style={styles.tableStatusText}
//           >
//             {tableStatuses[table]?.message || `${table} → ${resolvedCollection} migration pending...`}
//           </div>
//         ))}
//       </div>
//     );
//   };

//   const renderSingleTableStatus = () => {
//     if (!table || !resolvedCollection) return null;
    
//     const isCompleted = currentTableCompleted || 
//       progressData.status === "COMPLETED" || 
//       progressData.status === "COMPLETED_WITH_ERRORS";

//     return (
//       <div style={styles.tableStatusText}>
//         {isCompleted 
//           ? `${table} → ${resolvedCollection} migration done ✅`
//           : `${table} → ${resolvedCollection} migration in progress... ⏳`
//         }
//       </div>
//     );
//   };

//   if (!showProgress) return null;

//   const actualTransferred = progressData.transferred;
//   const actualTotal = progressData.currentTotal;
//   let percent = 0;
//   let displayTransferred = actualTransferred;
//   let displayTotal = actualTotal;
//   const isActuallyCompleted =
//     progressData.status === "COMPLETED" ||
//     progressData.status === "COMPLETED_WITH_ERRORS" ||
//     currentTableCompleted ||
//     (actualTotal > 0 && actualTransferred >= actualTotal);

//   if (isActuallyCompleted) {
//     percent = 100;
//     displayTransferred = actualTotal;
//     displayTotal = actualTotal;
//   } else if (actualTotal > 0) {
//     percent = Math.min(99, Math.round((actualTransferred / actualTotal) * 100));
//     displayTransferred = actualTransferred;
//     displayTotal = actualTotal;
//   } else {
//     percent = 0;
//     displayTransferred = 0;
//     displayTotal = 0;
//   }

//   const displayTime = progressData.durationMs > 0 ? progressData.durationMs : 0;

//   return (
//     <div style={styles.container}>
//       {authError && (
//         <div style={styles.authErrorContainer}>
//           <span style={styles.authErrorText}>🔐 {authError}</span>
//           <div style={styles.authHelp}>
//             Please make sure you are logged in and have a valid JWT token.
//           </div>
//         </div>
//       )}
//       {error && !authError && (
//         <div style={styles.errorContainer}>
//           <span style={styles.errorText}>⚠️ {error}</span>
//         </div>
//       )}
//       <div style={styles.heading}>Migration Progress</div>
      
//       <div style={styles.statusContainer}>
//         {isMultiTableMode ? renderMultiTableStatuses() : renderSingleTableStatus()}
//       </div>

//       {migrationStarted && (
//         <div style={styles.progressSection}>
//           <div style={styles.progressBarContainer}>
//             <div style={{
//               ...styles.progressBarFill,
//               width: `${percent}%`,
//               backgroundColor: "#4caf50"
//             }} />
//           </div>
//           <div style={styles.progressInfo}>
//             <strong>
//               {displayTransferred.toLocaleString()} / {displayTotal.toLocaleString()} ({percent}%)
//               {progressData.status === "COMPLETED_WITH_ERRORS" && " (Completed with errors)"}
//             </strong>
//           </div>
//         </div>
//       )}

    

//       {(currentTableCompleted || isActuallyCompleted) && (
//         <div style={styles.progressStats}>
//           <div style={styles.statsGrid}>
//             <div style={styles.statCard}>
//               <div style={styles.statLabel}>TOTAL DOCUMENTS</div>
//               <div style={styles.statNumber}>{displayTotal.toLocaleString()}</div>
//             </div>
//             <div style={styles.statCard}>
//               <div style={styles.statLabel}>TIME TAKEN</div>
//               <div style={styles.statNumber}>{formatDuration(displayTime)}</div>
//             </div>
//             <div style={styles.statCard}>
//               <div style={styles.statLabel}>SPEED</div>
//               <div style={styles.statNumber}>
//                 {progressData.speed > 0 ? `${progressData.speed.toLocaleString()}/s` : "--"}
//               </div>
//             </div>
//           </div>
//           {progressData.status === "COMPLETED_WITH_ERRORS" && (
//             <div style={styles.warningMessage}>
//               ⚠️ Some documents failed to migrate. Check backend logs for details.
//             </div>
//           )}
//         </div>
//       )}

//       {!connected && migrationStarted && !authError && (
//         <div style={styles.connectionStatus}>
//           🔄 Connecting to real-time progress updates... (Attempt {connectionAttempts})
//         </div>
//       )}
//     </div>
//   );
// };

// const styles = {
//   container: {
//     marginTop: 30,
//     padding: 20,
//     fontFamily: "Arial, sans-serif",
//     width: 1150,
//     marginLeft: "auto",
//     marginRight: "auto",
//     border: "1px solid #ddd",
//     borderRadius: 8,
//     backgroundColor: "#fafafa",
//     boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
//     textAlign: "center",
//   },
//   multiTableContainer: {
//     marginBottom: 20,
//   },
//   tableStatusText: {
//     fontSize: 16,
//     padding: "5px 0",
//     margin: "3px 0",
//     textAlign: "center",
//     color: "#333",
//   },
//   connectionStatus: {
//     padding: 10,
//     borderRadius: 4,
//     marginBottom: 15,
//     fontWeight: "bold",
//     textAlign: "center",
//   },
//   authErrorContainer: {
//     backgroundColor: "#fff3e0",
//     border: "1px solid #ff9800",
//     borderRadius: 4,
//     padding: 15,
//     marginBottom: 15,
//     color: "#e65100",
//   },
//   authErrorText: { fontWeight: "bold", fontSize: 16 },
//   authHelp: { fontSize: 14, marginTop: 8, color: "#bf360c" },
//   errorContainer: {
//     backgroundColor: "#ffebee",
//     border: "1px solid #f44336",
//     borderRadius: 4,
//     padding: 10,
//     marginBottom: 15,
//     color: "#c62828",
//   },
//   errorText: { fontWeight: "bold" },
//   heading: { fontSize: 24, color: "#333", marginBottom: 10 },
//   statusContainer: { marginBottom: 20, textAlign: "center" },
//   progressSection: { marginBottom: 25 },
//   progressBarContainer: {
//     width: "100%",
//     backgroundColor: "#e0e0e0",
//     borderRadius: 90,
//     marginBottom: 10,
//     height: 35,
//     overflow: "hidden",
//     position: "relative",
//   },
//   progressBarFill: {
//     height: "100%",
//     borderRadius: 90,
//     transition: "width 0.5s ease-in-out",
//     display: "flex",
//     alignItems: "center",
//     justifyContent: "center",
//     color: "white",
//     fontSize: 14,
//     fontWeight: "bold",
//     minWidth: 60,
//   },
//   progressInfo: {
//     fontSize: 18,
//     color: "#333",
//     fontFamily: "sans-serif",
//     textAlign: "center",
//     marginBottom: 10,
//   },
//   progressStats: {
//     marginTop: 20,
//     padding: 25,
//     backgroundColor: "#f8f9fa",
//     borderRadius: 8,
//     // border: "2px solid #000000",
//   },
//   statsGrid: {
//     display: "grid",
//     gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
//     gap: 15,
//     marginBottom: 20,
//   },
//   statCard: {
//     padding: 20,
//     borderRadius: 8,
//     backgroundColor: "white",
//     boxShadow: "0 2px 5px rgba(0,0,0,0.1)",
//     textAlign: "center",
//     border: "1px solid #e0e0e0",
//   },
//   statLabel: {
//     fontSize: 14,
//     color: "#666",
//     marginBottom: 8,
//     fontWeight: "bold",
//     textTransform: "uppercase",
//   },
//   statNumber: {
//     fontSize: 20,
//     fontWeight: "bold",
//     color: "#333",
//     fontFamily: "sans-serif",
//   },
//   warningMessage: {
//     marginTop: 15,
//     padding: 12,
//     backgroundColor: "#fff3e0",
//     border: "1px solid #ff9800",
//     borderRadius: 6,
//     color: "#e65100",
//     fontWeight: "bold",
//   },
//   preparingText: {
//   position: "absolute",
//   top: "50%",
//   left: "50%",
//   transform: "translate(-50%, -50%)",
//   color: "#666",
//   fontSize: "14px",
//   fontWeight: "bold",
//   zIndex: 1,
// },
// };

// const formatDuration = (ms) => {
//   if (!ms || ms === 0) return "0s";
//   const seconds = Math.round(ms / 1000);
//   return `${seconds}s`;
// };

// export default HBaseProgressbar;





// this code is working for multiple and all tables migration correct ui also progressand done messages

// import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
// import SockJS from "sockjs-client";
// import { Client } from "@stomp/stompjs";

// const WS_CONFIG = {
//   brokerURL: "http://localhost:8080/ws-migration",
//   reconnectDelay: 5000,
//   heartbeatIncoming: 4000,
//   heartbeatOutgoing: 4000,
// };

// const HBaseProgressbar = ({
//   showProgress,
//   migrationStarted,
//   migrationId,
//   namespace,
//   table,
//   tables = [],
//   bucket,
//   scope,
//   collection,
//   selectedCollections = [],
//   onMigrationEnd,
//   completedTables = [],
//   pendingTables = [],
//   isMultiTable = false
// }) => {
//   const [progressData, setProgressData] = useState({
//     transferred: 0,
//     currentTotal: 0,
//     originalTotal: 0,
//     status: "NOT_STARTED",
//     speed: 0,
//     durationMs: 0,
//   });
//   const [connected, setConnected] = useState(false);
//   const [error, setError] = useState(null);
//   const [currentTableCompleted, setCurrentTableCompleted] = useState(false);
//   const [tableStatuses, setTableStatuses] = useState({});
//   const progressRef = useRef(progressData);
//   const clientRef = useRef(null);
//   const [authError, setAuthError] = useState(null);
//   const [connectionAttempts, setConnectionAttempts] = useState(0);
//   const [maxConnectionAttempts] = useState(5); // Limit connection attempts

//   // Memoize all callbacks and values to prevent unnecessary re-renders
//   const isMultiTableMode = useMemo(() => isMultiTable || tables.length > 1, [isMultiTable, tables]);
//   const displayTables = useMemo(() => isMultiTableMode ? tables : [table].filter(Boolean), [isMultiTableMode, tables, table]);

//   const resolvedCollection = useMemo(() => {
//     if (Array.isArray(selectedCollections) && selectedCollections.length > 0) {
//       const validCollections = selectedCollections.filter(
//         (c) => c && c.trim() !== "" && c.trim().toLowerCase() !== "all"
//       );
//       if (validCollections.length > 0) {
//         return validCollections.map(c => c.trim()).join(', ');
//       }
//     }

//     if (collection && collection.trim() !== "" && collection.trim().toLowerCase() !== "all") {
//       return collection.trim();
//     }

//     if (collection && collection.trim().toLowerCase() === "all" && scope && bucket) {
//       return `${bucket}.${scope}.All`;
//     }

//     if (collection && collection.trim().toLowerCase() === "all") {
//       return "All Collections";
//     }

//     return selectedCollections && selectedCollections.length > 0
//       ? `Collections: ${selectedCollections.join(', ')}`
//       : (collection || "No collection specified");
//   }, [collection, selectedCollections, scope, bucket]);

//   // Stable callback for progress updates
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

//   const safeNumber = useCallback((val) => {
//     if (val === null || val === undefined) return 0;
//     if (typeof val === "string") {
//       const noComma = val.replace(/,/g, "");
//       const parsed = parseInt(noComma, 10);
//       return isNaN(parsed) ? 0 : parsed;
//     }
//     if (typeof val === "number") {
//       return val;
//     }
//     return 0;
//   }, []);

//   const parseProgressMessage = useCallback(
//     (message) => {
//       try {
//         let parsedData;
//         if (typeof message === "string") {
//           try {
//             parsedData = JSON.parse(message);
//           } catch {
//             return null;
//           }
//         } else if (typeof message === "object") {
//           parsedData = message;
//         } else {
//           return null;
//         }

//         const transferred = safeNumber(
//           parsedData.transferred ||
//             parsedData.migratedCount ||
//             parsedData.processed ||
//             parsedData.successCount ||
//             parsedData.currentSuccessCount ||
//             0
//         );

//         const total = safeNumber(
//           parsedData.total ||
//             parsedData.totalCount ||
//             parsedData.currentTotal ||
//             parsedData.expected ||
//             parsedData.totalRecords ||
//             parsedData.originalTotal ||
//             0
//         );

//         let status = "UNKNOWN";
//         const statusStr = (parsedData.status || "").toUpperCase();
//         if (
//           statusStr.includes("COMPLETED") ||
//           statusStr.includes("FINISHED") ||
//           statusStr.includes("DONE")
//         ) {
//           status = "COMPLETED";
//         } else if (statusStr.includes("COMPLETED_WITH_ERRORS")) {
//           status = "COMPLETED_WITH_ERRORS";
//         } else if (
//           statusStr.includes("ACTIVE") ||
//           statusStr.includes("IN_PROGRESS") ||
//           statusStr.includes("STARTING") ||
//           statusStr.includes("PROCESSING") ||
//           statusStr.includes("RUNNING")
//         ) {
//           status = "IN_PROGRESS";
//         } else if (statusStr.includes("ERROR") || statusStr.includes("FAILED")) {
//           status = "ERROR";
//         } else if (transferred > 0 && transferred < total) {
//           status = "IN_PROGRESS";
//         } else if (transferred >= total && total > 0) {
//           status = "COMPLETED";
//         } else {
//           status = "NOT_STARTED";
//         }

//         const durationMs = safeNumber(
//           parsedData.durationMs ||
//             parsedData.timeTaken ||
//             parsedData.timeElapsed ||
//             0
//         );

//         let speed = safeNumber(parsedData.speed || parsedData.rate || 0);
//         if (speed === 0 && durationMs > 0 && transferred > 0) {
//           speed = Math.round((transferred * 1000) / durationMs);
//         }
//         return {
//           transferred,
//           currentTotal: total,
//           status,
//           speed,
//           durationMs,
//         };
//       } catch {
//         return null;
//       }
//     },
//     [safeNumber]
//   );

//   // Stable updateProgress callback
//   const updateProgress = useCallback(
//     (newData) => {
//       progressRef.current = newData;
//       setProgressData(newData);

//       if (isMultiTableMode && displayTables.length > 0) {
//         setTableStatuses(prev => {
//           const updated = { ...prev };
//           const isCompleted = newData.status === "COMPLETED" || newData.status === "COMPLETED_WITH_ERRORS";
          
//           displayTables.forEach(table => {
//             if (updated[table]) {
//               updated[table] = {
//                 ...updated[table],
//                 status: isCompleted ? 'COMPLETED' : 'IN_PROGRESS',
//                 message: isCompleted 
//                   ? `${table} → ${resolvedCollection} migration done ✅`
//                   : `${table} → ${resolvedCollection} migration in progress... ⏳`,
//                 isCompleted: isCompleted
//               };
//             }
//           });
//           return updated;
//         });

//         if (newData.status === "COMPLETED" || newData.status === "COMPLETED_WITH_ERRORS") {
//           setCurrentTableCompleted(true);
//           if (onMigrationEnd) {
//             onMigrationEnd(newData.status, {
//               ...newData,
//               table: displayTables.join(', '),
//               isMultiTable: true
//             });
//           }
//         }
//       } else {
//         if (
//           newData.status === "COMPLETED" ||
//           newData.status === "COMPLETED_WITH_ERRORS" ||
//           (newData.currentTotal > 0 && newData.transferred >= newData.currentTotal)
//         ) {
//           setCurrentTableCompleted(true);
//           if (onMigrationEnd) {
//             onMigrationEnd(newData.status, newData);
//           }
//         }
//       }
//     },
//     [isMultiTableMode, displayTables, resolvedCollection, onMigrationEnd]
//   );

//   // Initialize table statuses - separate effect
//   useEffect(() => {
//     if (migrationStarted && displayTables.length > 0) {
//       const initialStatuses = {};
//       displayTables.forEach(table => {
//         initialStatuses[table] = {
//           status: 'IN_PROGRESS',
//           message: `${table} → ${resolvedCollection} migration in progress... ⏳`,
//           isCompleted: false
//         };
//       });
//       setTableStatuses(initialStatuses);
//     }
//   }, [migrationStarted, displayTables, resolvedCollection]);

//   // Fixed WebSocket connection with stable dependencies
//   useEffect(() => {
//     if (!showProgress || !migrationStarted) {
//       if (clientRef.current) {
//         clientRef.current.deactivate();
//         setConnected(false);
//       }
//       return;
//     }

//     // Stop trying after maximum attempts
//     if (connectionAttempts >= maxConnectionAttempts) {
//       setError(`Failed to connect after ${maxConnectionAttempts} attempts. Please check if the backend service is running.`);
//       return;
//     }

//     if (clientRef.current && clientRef.current.connected) {
//       return;
//     }

//     const token = getJwtToken();
//     if (!token) {
//       setError("Authentication required. Please login first.");
//       return;
//     }

//     console.log(`🔄 WebSocket connection attempt ${connectionAttempts + 1}`);

//     const stompClient = new Client({
//       brokerURL: WS_CONFIG.brokerURL,
//       reconnectDelay: WS_CONFIG.reconnectDelay,
//       heartbeatIncoming: WS_CONFIG.heartbeatIncoming,
//       heartbeatOutgoing: WS_CONFIG.heartbeatOutgoing,
//       webSocketFactory: () => new SockJS(WS_CONFIG.brokerURL),
//       connectHeaders: { Authorization: `Bearer ${token}` },
      
//       onConnect: () => {
//         console.log("✅ WebSocket connected successfully");
//         setConnected(true);
//         setError(null);
//         setAuthError(null);
        
//         stompClient.subscribe("/topic/migration-progress", (message) => {
//           try {
//             const parsedData = parseProgressMessage(message.body);
//             if (parsedData) updateProgress(parsedData);
//           } catch {}
//         });

//         if (migrationId) {
//           setTimeout(() => {
//             try {
//               let tableIdentifier;
              
//               if (isMultiTableMode && displayTables.length > 0) {
//                 tableIdentifier = displayTables.join(',');
//               } else if (table) {
//                 tableIdentifier = table.includes(':') ? table : `${namespace}:${table}`;
//               } else {
//                 return;
//               }
              
//               stompClient.publish({
//                 destination: "/app/identify",
//                 body: JSON.stringify({
//                   migrationId,
//                   table: tableIdentifier,
//                   collection: `${bucket}.${scope}.${resolvedCollection}`,
//                 }),
//               });
//             } catch {}
//           }, 1000);
//         }
//       },
      
//       onStompError: (frame) => {
//         const errorMessage = frame.headers?.message || "Unknown STOMP error";
//         if (/jwt|token|auth/i.test(errorMessage)) {
//           setAuthError("Authentication failed: " + errorMessage);
//         } else {
//           setError("STOMP connection error: " + errorMessage);
//         }
//         setConnected(false);
//       },
      
//       onWebSocketError: (error) => {
//         setError("WebSocket connection failed: " + (error.message || "Unknown error"));
//         setConnected(false);
//       },
      
//       onDisconnect: () => {
//         setConnected(false);
//       },
//     });

//     stompClient.activate();
//     clientRef.current = stompClient;

//     return () => {
//       if (clientRef.current) {
//         clientRef.current.deactivate();
//         clientRef.current = null;
//       }
//     };
//   }, [
//     showProgress, 
//     migrationStarted, 
//     migrationId, 
//     connectionAttempts, 
//     maxConnectionAttempts,
//     getJwtToken,
//     parseProgressMessage,
//     updateProgress,
//     isMultiTableMode,
//     displayTables,
//     table,
//     namespace,
//     bucket,
//     scope,
//     resolvedCollection
//   ]);

//   // Separate effect for connection attempts
//   useEffect(() => {
//     if (migrationStarted && !connected) {
//       const timer = setTimeout(() => {
//         setConnectionAttempts(prev => prev + 1);
//       }, 5000);
      
//       return () => clearTimeout(timer);
//     }
//   }, [migrationStarted, connected, connectionAttempts]);

//   useEffect(() => {
//     if (migrationStarted && migrationId) {
//       setCurrentTableCompleted(false);
//     }
//   }, [migrationStarted, migrationId]);

//   // Rest of the component remains the same...
//   const renderMultiTableStatuses = () => {
//     if (!isMultiTableMode || displayTables.length === 0) return null;

//     return (
//       <div style={styles.multiTableContainer}>
//         {displayTables.map(table => (
//           <div 
//             key={table} 
//             style={styles.tableStatusText}
//           >
//             {tableStatuses[table]?.message || `${table} → ${resolvedCollection} migration pending...`}
//           </div>
//         ))}
//       </div>
//     );
//   };

//   const renderSingleTableStatus = () => {
//     if (!table || !resolvedCollection) return null;
    
//     const isCompleted = currentTableCompleted || 
//       progressData.status === "COMPLETED" || 
//       progressData.status === "COMPLETED_WITH_ERRORS";

//     return (
//       <div style={styles.tableStatusText}>
//         {isCompleted 
//           ? `${table} → ${resolvedCollection} migration done ✅`
//           : `${table} → ${resolvedCollection} migration in progress... ⏳`
//         }
//       </div>
//     );
//   };

//   if (!showProgress) return null;

//   const actualTransferred = progressData.transferred;
//   const actualTotal = progressData.currentTotal;
//   let percent = 0;
//   let displayTransferred = actualTransferred;
//   let displayTotal = actualTotal;
//   const isActuallyCompleted =
//     progressData.status === "COMPLETED" ||
//     progressData.status === "COMPLETED_WITH_ERRORS" ||
//     currentTableCompleted ||
//     (actualTotal > 0 && actualTransferred >= actualTotal);

//   if (isActuallyCompleted) {
//     percent = 100;
//     displayTransferred = actualTotal;
//     displayTotal = actualTotal;
//   } else if (actualTotal > 0) {
//     percent = Math.min(99, Math.round((actualTransferred / actualTotal) * 100));
//     displayTransferred = actualTransferred;
//     displayTotal = actualTotal;
//   } else {
//     percent = 0;
//     displayTransferred = 0;
//     displayTotal = 0;
//   }

//   const displayTime = progressData.durationMs > 0 ? progressData.durationMs : 0;

//   return (
//     <div style={styles.container}>
//       {authError && (
//         <div style={styles.authErrorContainer}>
//           <span style={styles.authErrorText}>🔐 {authError}</span>
//           <div style={styles.authHelp}>
//             Please make sure you are logged in and have a valid JWT token.
//           </div>
//         </div>
//       )}
//       {error && !authError && (
//         <div style={styles.errorContainer}>
//           <span style={styles.errorText}>⚠️ {error}</span>
//         </div>
//       )}
//       <div style={styles.heading}>Migration Progress</div>
      
//       <div style={styles.statusContainer}>
//         {isMultiTableMode ? renderMultiTableStatuses() : renderSingleTableStatus()}
//       </div>

//       {migrationStarted && (
//         <div style={styles.progressSection}>
//           <div style={styles.progressBarContainer}>
//             <div style={{
//               ...styles.progressBarFill,
//               width: `${percent}%`,
//               backgroundColor: progressData.transferred > 0 ? "#4caf50" : "#e0e0e0"
//             }} />
//             {progressData.transferred === 0 && (
//               <div style={styles.preparingText}>
//                 Preparing migration...
//               </div>
//             )}
//           </div>
//           <div style={styles.progressInfo}>
//             <strong>
//               {displayTransferred.toLocaleString()} / {displayTotal.toLocaleString()} ({percent}%)
//               {progressData.status === "COMPLETED_WITH_ERRORS" && " (Completed with errors)"}
//             </strong>
//           </div>
//         </div>
//       )}

//       {(currentTableCompleted || isActuallyCompleted) && (
//         <div style={styles.progressStats}>
//           <div style={styles.statsGrid}>
//             <div style={styles.statCard}>
//               <div style={styles.statLabel}>TOTAL DOCUMENTS</div>
//               <div style={styles.statNumber}>{displayTotal.toLocaleString()}</div>
//             </div>
//             <div style={styles.statCard}>
//               <div style={styles.statLabel}>TIME TAKEN</div>
//               <div style={styles.statNumber}>{formatDuration(displayTime)}</div>
//             </div>
//             <div style={styles.statCard}>
//               <div style={styles.statLabel}>SPEED</div>
//               <div style={styles.statNumber}>
//                 {progressData.speed > 0 ? `${progressData.speed.toLocaleString()}/s` : "--"}
//               </div>
//             </div>
//           </div>
//           {progressData.status === "COMPLETED_WITH_ERRORS" && (
//             <div style={styles.warningMessage}>
//               ⚠️ Some documents failed to migrate. Check backend logs for details.
//             </div>
//           )}
//         </div>
//       )}

//       {!connected && migrationStarted && !authError && (
//         <div style={styles.connectionStatus}>
//           🔄 Connecting to real-time progress updates... (Attempt {connectionAttempts})
//         </div>
//       )}
//     </div>
//   );
// };

// // Styles remain the same...
// const styles = {
//   container: {
//     marginTop: 30,
//     padding: 20,
//     fontFamily: "Arial, sans-serif",
//     width: 1150,
//     marginLeft: "auto",
//     marginRight: "auto",
//     border: "1px solid #ddd",
//     borderRadius: 8,
//     backgroundColor: "#fafafa",
//     boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
//     textAlign: "center",
//   },
//   multiTableContainer: {
//     marginBottom: 20,
//   },
//   tableStatusText: {
//     fontSize: 16,
//     padding: "5px 0",
//     margin: "3px 0",
//     textAlign: "center",
//     color: "#333",
//   },
//   connectionStatus: {
//     padding: 10,
//     borderRadius: 4,
//     marginBottom: 15,
//     fontWeight: "bold",
//     textAlign: "center",
//   },
//   authErrorContainer: {
//     backgroundColor: "#fff3e0",
//     border: "1px solid #ff9800",
//     borderRadius: 4,
//     padding: 15,
//     marginBottom: 15,
//     color: "#e65100",
//   },
//   authErrorText: { fontWeight: "bold", fontSize: 16 },
//   authHelp: { fontSize: 14, marginTop: 8, color: "#bf360c" },
//   errorContainer: {
//     backgroundColor: "#ffebee",
//     border: "1px solid #f44336",
//     borderRadius: 4,
//     padding: 10,
//     marginBottom: 15,
//     color: "#c62828",
//   },
//   errorText: { fontWeight: "bold" },
//   heading: { fontSize: 24, color: "#333", marginBottom: 10 },
//   statusContainer: { marginBottom: 20, textAlign: "center" },
//   progressSection: { marginBottom: 25 },
//   progressBarContainer: {
//     width: "100%",
//     backgroundColor: "#e0e0e0",
//     borderRadius: 90,
//     marginBottom: 10,
//     height: 35,
//     overflow: "hidden",
//     position: "relative",
//   },
//   progressBarFill: {
//     height: "100%",
//     borderRadius: 90,
//     transition: "width 0.5s ease-in-out",
//     display: "flex",
//     alignItems: "center",
//     justifyContent: "center",
//     color: "white",
//     fontSize: 14,
//     fontWeight: "bold",
//     minWidth: 60,
//   },
//   preparingText: {
//     position: "absolute",
//     top: "50%",
//     left: "50%",
//     transform: "translate(-50%, -50%)",
//     color: "#666",
//     fontSize: "14px",
//     fontWeight: "bold",
//     zIndex: 1,
//   },
//   progressInfo: {
//     fontSize: 18,
//     color: "#333",
//     fontFamily: "sans-serif",
//     textAlign: "center",
//     marginBottom: 10,
//   },
//   progressStats: {
//     marginTop: 20,
//     padding: 25,
//     backgroundColor: "#f8f9fa",
//     borderRadius: 8,
//   },
//   statsGrid: {
//     display: "grid",
//     gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
//     gap: 15,
//     marginBottom: 20,
//   },
//   statCard: {
//     padding: 20,
//     borderRadius: 8,
//     backgroundColor: "white",
//     boxShadow: "0 2px 5px rgba(0,0,0,0.1)",
//     textAlign: "center",
//     border: "1px solid #e0e0e0",
//   },
//   statLabel: {
//     fontSize: 14,
//     color: "#666",
//     marginBottom: 8,
//     fontWeight: "bold",
//     textTransform: "uppercase",
//   },
//   statNumber: {
//     fontSize: 20,
//     fontWeight: "bold",
//     color: "#333",
//     fontFamily: "sans-serif",
//   },
//   warningMessage: {
//     marginTop: 15,
//     padding: 12,
//     backgroundColor: "#fff3e0",
//     border: "1px solid #ff9800",
//     borderRadius: 6,
//     color: "#e65100",
//     fontWeight: "bold",
//   },
// };

// const formatDuration = (ms) => {
//   if (!ms || ms === 0) return "0s";
//   const seconds = Math.round(ms / 1000);
//   return `${seconds}s`;
// };

// export default HBaseProgressbar;




// working with multiple and all tables 




// import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
// import SockJS from "sockjs-client";
// import { Client } from "@stomp/stompjs";

// const WS_CONFIG = {
//   brokerURL: "http://localhost:8080/ws-migration",
//   reconnectDelay: 5000,
//   heartbeatIncoming: 4000,
//   heartbeatOutgoing: 4000,
// };

// const HBaseProgressbar = ({
//   showProgress,
//   migrationStarted,
//   migrationId,
//   namespace,
//   table,
//   tables = [],
//   bucket,
//   scope,
//   collection,
//   selectedCollections = [],
//   onMigrationEnd,
//   completedTables = [],
//   pendingTables = [],
//   isMultiTable = false
// }) => {
//   const [progressData, setProgressData] = useState({
//     transferred: 0,
//     currentTotal: 0,
//     originalTotal: 0,
//     status: "NOT_STARTED",
//     speed: 0,
//     durationMs: 0,
//   });
//   const [connected, setConnected] = useState(false);
//   const [error, setError] = useState(null);
//   const [currentTableCompleted, setCurrentTableCompleted] = useState(false);
//   const [tableStatuses, setTableStatuses] = useState({});
//   const progressRef = useRef(progressData);
//   const clientRef = useRef(null);
//   const [authError, setAuthError] = useState(null);
//   const [connectionAttempts, setConnectionAttempts] = useState(0);
//   const [maxConnectionAttempts] = useState(5);

//   // Memoize all callbacks and values to prevent unnecessary re-renders
//   const isMultiTableMode = useMemo(() => isMultiTable || tables.length > 1, [isMultiTable, tables]);
//   const displayTables = useMemo(() => isMultiTableMode ? tables : [table].filter(Boolean), [isMultiTableMode, tables, table]);

//   const resolvedCollection = useMemo(() => {
//     if (Array.isArray(selectedCollections) && selectedCollections.length > 0) {
//       const validCollections = selectedCollections.filter(
//         (c) => c && c.trim() !== "" && c.trim().toLowerCase() !== "all"
//       );
//       if (validCollections.length > 0) {
//         return validCollections.map(c => c.trim()).join(', ');
//       }
//     }

//     if (collection && collection.trim() !== "" && collection.trim().toLowerCase() !== "all") {
//       return collection.trim();
//     }

//     if (collection && collection.trim().toLowerCase() === "all" && scope && bucket) {
//       return `${bucket}.${scope}.All`;
//     }

//     if (collection && collection.trim().toLowerCase() === "all") {
//       return "All Collections";
//     }

//     return selectedCollections && selectedCollections.length > 0
//       ? `Collections: ${selectedCollections.join(', ')}`
//       : (collection || "No collection specified");
//   }, [collection, selectedCollections, scope, bucket]);

//   // Stable callback for progress updates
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

//   const safeNumber = useCallback((val) => {
//     if (val === null || val === undefined) return 0;
//     if (typeof val === "string") {
//       const noComma = val.replace(/,/g, "");
//       const parsed = parseInt(noComma, 10);
//       return isNaN(parsed) ? 0 : parsed;
//     }
//     if (typeof val === "number") {
//       return val;
//     }
//     return 0;
//   }, []);

//   const parseProgressMessage = useCallback(
//     (message) => {
//       try {
//         let parsedData;
//         if (typeof message === "string") {
//           try {
//             parsedData = JSON.parse(message);
//           } catch {
//             return null;
//           }
//         } else if (typeof message === "object") {
//           parsedData = message;
//         } else {
//           return null;
//         }

//         const transferred = safeNumber(
//           parsedData.transferred ||
//             parsedData.migratedCount ||
//             parsedData.processed ||
//             parsedData.successCount ||
//             parsedData.currentSuccessCount ||
//             0
//         );

//         const total = safeNumber(
//           parsedData.total ||
//             parsedData.totalCount ||
//             parsedData.currentTotal ||
//             parsedData.expected ||
//             parsedData.totalRecords ||
//             parsedData.originalTotal ||
//             0
//         );

//         let status = "UNKNOWN";
//         const statusStr = (parsedData.status || "").toUpperCase();
//         if (
//           statusStr.includes("COMPLETED") ||
//           statusStr.includes("FINISHED") ||
//           statusStr.includes("DONE")
//         ) {
//           status = "COMPLETED";
//         } else if (statusStr.includes("COMPLETED_WITH_ERRORS")) {
//           status = "COMPLETED_WITH_ERRORS";
//         } else if (
//           statusStr.includes("ACTIVE") ||
//           statusStr.includes("IN_PROGRESS") ||
//           statusStr.includes("STARTING") ||
//           statusStr.includes("PROCESSING") ||
//           statusStr.includes("RUNNING")
//         ) {
//           status = "IN_PROGRESS";
//         } else if (statusStr.includes("ERROR") || statusStr.includes("FAILED")) {
//           status = "ERROR";
//         } else if (transferred > 0 && transferred < total) {
//           status = "IN_PROGRESS";
//         } else if (transferred >= total && total > 0) {
//           status = "COMPLETED";
//         } else {
//           status = "NOT_STARTED";
//         }

//         const durationMs = safeNumber(
//           parsedData.durationMs ||
//             parsedData.timeTaken ||
//             parsedData.timeElapsed ||
//             0
//         );

//         let speed = safeNumber(parsedData.speed || parsedData.rate || 0);
//         if (speed === 0 && durationMs > 0 && transferred > 0) {
//           speed = Math.round((transferred * 1000) / durationMs);
//         }
//         return {
//           transferred,
//           currentTotal: total,
//           status,
//           speed,
//           durationMs,
//         };
//       } catch {
//         return null;
//       }
//     },
//     [safeNumber]
//   );

//   // FIXED: Enhanced updateProgress callback
//   const updateProgress = useCallback(
//     (newData) => {
//       progressRef.current = newData;
//       setProgressData(newData);

//       const isCompleted = newData.status === "COMPLETED" || newData.status === "COMPLETED_WITH_ERRORS";

//       if (isMultiTableMode && displayTables.length > 0) {
//         setTableStatuses(prev => {
//           const updated = { ...prev };
          
//           // Update ALL tables status based on completion
//           displayTables.forEach(tableName => {
//             if (!updated[tableName]) {
//               // Initialize if not exists
//               updated[tableName] = {
//                 status: 'IN_PROGRESS',
//                 message: `${tableName} → ${resolvedCollection} migration in progress... ⏳`,
//                 isCompleted: false
//               };
//             }
            
//             // Update based on completion status
//             if (isCompleted) {
//               updated[tableName] = {
//                 status: 'COMPLETED',
//                 message: `${tableName} → ${resolvedCollection} migration done ✅`,
//                 isCompleted: true
//               };
//             } else {
//               // Keep as in progress during migration
//               updated[tableName] = {
//                 status: 'IN_PROGRESS',
//                 message: `${tableName} → ${resolvedCollection} migration in progress... ⏳`,
//                 isCompleted: false
//               };
//             }
//           });
//           return updated;
//         });

//         if (isCompleted) {
//           setCurrentTableCompleted(true);
//           if (onMigrationEnd) {
//             onMigrationEnd(newData.status, {
//               ...newData,
//               table: displayTables.join(', '),
//               isMultiTable: true
//             });
//           }
//         }
//       } else {
//         // Single table mode
//         if (isCompleted || (newData.currentTotal > 0 && newData.transferred >= newData.currentTotal)) {
//           setCurrentTableCompleted(true);
//           if (onMigrationEnd) {
//             onMigrationEnd(newData.status, newData);
//           }
//         }
//       }
//     },
//     [isMultiTableMode, displayTables, resolvedCollection, onMigrationEnd]
//   );

//   // FIXED: Initialize table statuses properly
//   useEffect(() => {
//     if (migrationStarted && displayTables.length > 0) {
//       const initialStatuses = {};
//       displayTables.forEach(tableName => {
//         initialStatuses[tableName] = {
//           status: 'IN_PROGRESS',
//           message: `${tableName} → ${resolvedCollection} migration in progress... ⏳`,
//           isCompleted: false
//         };
//       });
//       setTableStatuses(initialStatuses);
//       setCurrentTableCompleted(false);
//     }
//   }, [migrationStarted, displayTables, resolvedCollection]);

//   // WebSocket connection (keep your existing connection code)
//   useEffect(() => {
//     if (!showProgress || !migrationStarted) {
//       if (clientRef.current) {
//         clientRef.current.deactivate();
//         setConnected(false);
//       }
//       return;
//     }

//     if (connectionAttempts >= maxConnectionAttempts) {
//       setError(`Failed to connect after ${maxConnectionAttempts} attempts. Please check if the backend service is running.`);
//       return;
//     }

//     if (clientRef.current && clientRef.current.connected) {
//       return;
//     }

//     const token = getJwtToken();
//     if (!token) {
//       setError("Authentication required. Please login first.");
//       return;
//     }

//     console.log(`🔄 WebSocket connection attempt ${connectionAttempts + 1}`);

//     const stompClient = new Client({
//       brokerURL: WS_CONFIG.brokerURL,
//       reconnectDelay: WS_CONFIG.reconnectDelay,
//       heartbeatIncoming: WS_CONFIG.heartbeatIncoming,
//       heartbeatOutgoing: WS_CONFIG.heartbeatOutgoing,
//       webSocketFactory: () => new SockJS(WS_CONFIG.brokerURL),
//       connectHeaders: { Authorization: `Bearer ${token}` },
      
//       onConnect: () => {
//         console.log("✅ WebSocket connected successfully");
//         setConnected(true);
//         setError(null);
//         setAuthError(null);
        
//         stompClient.subscribe("/topic/migration-progress", (message) => {
//           try {
//             const parsedData = parseProgressMessage(message.body);
//             if (parsedData) updateProgress(parsedData);
//           } catch {}
//         });

//         if (migrationId) {
//           setTimeout(() => {
//             try {
//               let tableIdentifier;
              
//               if (isMultiTableMode && displayTables.length > 0) {
//                 tableIdentifier = displayTables.join(',');
//               } else if (table) {
//                 tableIdentifier = table.includes(':') ? table : `${namespace}:${table}`;
//               } else {
//                 return;
//               }
              
//               stompClient.publish({
//                 destination: "/app/identify",
//                 body: JSON.stringify({
//                   migrationId,
//                   table: tableIdentifier,
//                   collection: `${bucket}.${scope}.${resolvedCollection}`,
//                 }),
//               });
//             } catch {}
//           }, 1000);
//         }
//       },
      
//       onStompError: (frame) => {
//         const errorMessage = frame.headers?.message || "Unknown STOMP error";
//         if (/jwt|token|auth/i.test(errorMessage)) {
//           setAuthError("Authentication failed: " + errorMessage);
//         } else {
//           setError("STOMP connection error: " + errorMessage);
//         }
//         setConnected(false);
//       },
      
//       onWebSocketError: (error) => {
//         setError("WebSocket connection failed: " + (error.message || "Unknown error"));
//         setConnected(false);
//       },
      
//       onDisconnect: () => {
//         setConnected(false);
//       },
//     });

//     stompClient.activate();
//     clientRef.current = stompClient;

//     return () => {
//       if (clientRef.current) {
//         clientRef.current.deactivate();
//         clientRef.current = null;
//       }
//     };
//   }, [
//     showProgress, 
//     migrationStarted, 
//     migrationId, 
//     connectionAttempts, 
//     maxConnectionAttempts,
//     getJwtToken,
//     parseProgressMessage,
//     updateProgress,
//     isMultiTableMode,
//     displayTables,
//     table,
//     namespace,
//     bucket,
//     scope,
//     resolvedCollection
//   ]);

//   // Separate effect for connection attempts
//   useEffect(() => {
//     if (migrationStarted && !connected) {
//       const timer = setTimeout(() => {
//         setConnectionAttempts(prev => prev + 1);
//       }, 5000);
      
//       return () => clearTimeout(timer);
//     }
//   }, [migrationStarted, connected, connectionAttempts]);

//   useEffect(() => {
//     if (migrationStarted && migrationId) {
//       setCurrentTableCompleted(false);
//     }
//   }, [migrationStarted, migrationId]);

//   // FIXED: Enhanced multi-table status rendering
//   const renderMultiTableStatuses = () => {
//     if (!isMultiTableMode || displayTables.length === 0) return null;

//     return (
//       <div style={styles.multiTableContainer}>
//         {displayTables.map(tableName => (
//           <div 
//             key={tableName} 
//             style={{
//               ...styles.tableStatusText,
//               color: tableStatuses[tableName]?.status === 'COMPLETED' ? '#000000' : '000000',
//               fontWeight: tableStatuses[tableName]?.status === 'IN_PROGRESS' ? 'bold' : 'normal'
//             }}
//           >
//             {tableStatuses[tableName]?.message || `${tableName} → ${resolvedCollection} migration in progress... ⏳`}
//           </div>
//         ))}
//       </div>
//     );
//   };

//   const renderSingleTableStatus = () => {
//     if (!table || !resolvedCollection) return null;
    
//     const isCompleted = currentTableCompleted || 
//       progressData.status === "COMPLETED" || 
//       progressData.status === "COMPLETED_WITH_ERRORS";

//     return (
//       <div style={{
//         ...styles.tableStatusText,
//         color: isCompleted ? '#000000' : '#000000',
//         fontWeight: isCompleted ? 'normal' : 'bold'
//       }}>
//         {isCompleted 
//           ? `${table} → ${resolvedCollection} migration done ✅`
//           : `${table} → ${resolvedCollection} migration in progress... ⏳`
//         }
//       </div>
//     );
//   };

//   if (!showProgress) return null;

//   const actualTransferred = progressData.transferred;
//   const actualTotal = progressData.currentTotal;
//   let percent = 0;
//   let displayTransferred = actualTransferred;
//   let displayTotal = actualTotal;
//   const isActuallyCompleted =
//     progressData.status === "COMPLETED" ||
//     progressData.status === "COMPLETED_WITH_ERRORS" ||
//     currentTableCompleted ||
//     (actualTotal > 0 && actualTransferred >= actualTotal);

//   if (isActuallyCompleted) {
//     percent = 100;
//     displayTransferred = actualTotal;
//     displayTotal = actualTotal;
//   } else if (actualTotal > 0) {
//     percent = Math.min(99, Math.round((actualTransferred / actualTotal) * 100));
//     displayTransferred = actualTransferred;
//     displayTotal = actualTotal;
//   } else {
//     percent = 0;
//     displayTransferred = 0;
//     displayTotal = 0;
//   }

//   const displayTime = progressData.durationMs > 0 ? progressData.durationMs : 0;

//   return (
//     <div style={styles.container}>
//       {authError && (
//         <div style={styles.authErrorContainer}>
//           <span style={styles.authErrorText}>🔐 {authError}</span>
//           <div style={styles.authHelp}>
//             Please make sure you are logged in and have a valid JWT token.
//           </div>
//         </div>
//       )}
//       {error && !authError && (
//         <div style={styles.errorContainer}>
//           <span style={styles.errorText}>⚠️ {error}</span>
//         </div>
//       )}
//       <div style={styles.heading}>Migration Progress</div>
      
//       <div style={styles.statusContainer}>
//         {isMultiTableMode ? renderMultiTableStatuses() : renderSingleTableStatus()}
//       </div>

//       {migrationStarted && (
//         <div style={styles.progressSection}>
//           <div style={styles.progressBarContainer}>
//             <div style={{
//               ...styles.progressBarFill,
//               width: `${percent}%`,
//               backgroundColor: progressData.transferred > 0 ? "#4caf50" : "#e0e0e0"
//             }} />
//             {progressData.transferred === 0 && (
//               <div style={styles.preparingText}>
//                 Preparing migration...
//               </div>
//             )}
//           </div>
//           <div style={styles.progressInfo}>
//             <strong>
//               {displayTransferred.toLocaleString()} / {displayTotal.toLocaleString()} ({percent}%)
//               {progressData.status === "COMPLETED_WITH_ERRORS" && " (Completed with errors)"}
//             </strong>
//           </div>
//         </div>
//       )}

//       {/* Show summary stats ONLY when progress reaches 100% */}
//       {isActuallyCompleted && (
//         <div style={styles.progressStats}>
//           <div style={styles.statsGrid}>
//             <div style={styles.statCard}>
//               <div style={styles.statLabel}>TOTAL DOCUMENTS</div>
//               <div style={styles.statNumber}>{displayTotal.toLocaleString()}</div>
//             </div>
//             <div style={styles.statCard}>
//               <div style={styles.statLabel}>TIME TAKEN</div>
//               <div style={styles.statNumber}>{formatDuration(displayTime)}</div>
//             </div>
//             <div style={styles.statCard}>
//               <div style={styles.statLabel}>SPEED</div>
//               <div style={styles.statNumber}>
//                 {progressData.speed > 0 ? `${progressData.speed.toLocaleString()}/s` : "--"}
//               </div>
//             </div>
//           </div>
//           {progressData.status === "COMPLETED_WITH_ERRORS" && (
//             <div style={styles.warningMessage}>
//               ⚠️ Some documents failed to migrate. Check backend logs for details.
//             </div>
//           )}
//         </div>
//       )}

//       {!connected && migrationStarted && !authError && (
//         <div style={styles.connectionStatus}>
//           🔄 Connecting to real-time progress updates... (Attempt {connectionAttempts})
//         </div>
//       )}
//     </div>
//   );
// };

// // Keep your existing styles and formatDuration function the same
// const styles = {
//   container: {
//     marginTop: 30,
//     padding: 20,
//     fontFamily: "Arial, sans-serif",
//     width: 1150,
//     marginLeft: "auto",
//     marginRight: "auto",
//     border: "1px solid #ddd",
//     borderRadius: 8,
//     backgroundColor: "#fafafa",
//     boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
//     textAlign: "center",
//   },
//   multiTableContainer: {
//     marginBottom: 20,
//   },
//   tableStatusText: {
//     fontSize: 16,
//     padding: "5px 0",
//     margin: "3px 0",
//     textAlign: "center",
//     transition: "all 0.3s ease",
//       color: "#000000", // Default to black
//   },
//   connectionStatus: {
//     padding: 10,
//     borderRadius: 4,
//     marginBottom: 15,
//     fontWeight: "bold",
//     textAlign: "center",
//   },
//   authErrorContainer: {
//     backgroundColor: "#fff3e0",
//     border: "1px solid #ff9800",
//     borderRadius: 4,
//     padding: 15,
//     marginBottom: 15,
//     color: "#e65100",
//   },
//   authErrorText: { fontWeight: "bold", fontSize: 16 },
//   authHelp: { fontSize: 14, marginTop: 8, color: "#bf360c" },
//   errorContainer: {
//     backgroundColor: "#ffebee",
//     border: "1px solid #f44336",
//     borderRadius: 4,
//     padding: 10,
//     marginBottom: 15,
//     color: "#c62828",
//   },
//   errorText: { fontWeight: "bold" },
//   heading: { fontSize: 24, color: "#333", marginBottom: 10 },
//   statusContainer: { marginBottom: 20, textAlign: "center" },
//   progressSection: { marginBottom: 25 },
//   progressBarContainer: {
//     width: "100%",
//     backgroundColor: "#e0e0e0",
//     borderRadius: 90,
//     marginBottom: 10,
//     height: 35,
//     overflow: "hidden",
//     position: "relative",
//   },
//   progressBarFill: {
//     height: "100%",
//     borderRadius: 90,
//     transition: "width 0.5s ease-in-out",
//     display: "flex",
//     alignItems: "center",
//     justifyContent: "center",
//     color: "white",
//     fontSize: 14,
//     fontWeight: "bold",
//     minWidth: 60,
//   },
//   preparingText: {
//     position: "absolute",
//     top: "50%",
//     left: "50%",
//     transform: "translate(-50%, -50%)",
//     color: "#666",
//     fontSize: "14px",
//     fontWeight: "bold",
//     zIndex: 1,
//   },
//   progressInfo: {
//     fontSize: 18,
//     color: "#333",
//     fontFamily: "sans-serif",
//     textAlign: "center",
//     marginBottom: 10,
//   },
//   progressStats: {
//     marginTop: 20,
//     padding: 25,
//     backgroundColor: "#f8f9fa",
//     borderRadius: 8,
//   },
//   statsGrid: {
//     display: "grid",
//     gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
//     gap: 15,
//     marginBottom: 20,
//   },
//   statCard: {
//     padding: 20,
//     borderRadius: 8,
//     backgroundColor: "white",
//     boxShadow: "0 2px 5px rgba(0,0,0,0.1)",
//     textAlign: "center",
//     border: "1px solid #e0e0e0",
//   },
//   statLabel: {
//     fontSize: 14,
//     color: "#666",
//     marginBottom: 8,
//     fontWeight: "bold",
//     textTransform: "uppercase",
//   },
//   statNumber: {
//     fontSize: 20,
//     fontWeight: "bold",
//     color: "#333",
//     fontFamily: "sans-serif",
//   },
//   warningMessage: {
//     marginTop: 15,
//     padding: 12,
//     backgroundColor: "#fff3e0",
//     border: "1px solid #ff9800",
//     borderRadius: 6,
//     color: "#e65100",
//     fontWeight: "bold",
//   },
// };

// const formatDuration = (ms) => {
//   if (!ms || ms === 0) return "0s";
//   const seconds = Math.round(ms / 1000);
//   return `${seconds}s`;
// };

// export default HBaseProgressbar;


// saturday

// import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
// import SockJS from "sockjs-client";
// import { Client } from "@stomp/stompjs";

// const WS_CONFIG = {
//   brokerURL: "http://localhost:8080/ws-migration",
//   reconnectDelay: 5000,
//   heartbeatIncoming: 4000,
//   heartbeatOutgoing: 4000,
// };

// const HBaseProgressbar = ({
//   showProgress,
//   migrationStarted,
//   migrationId,
//   namespace,
//   table,
//   tables = [],
//   bucket,
//   scope,
//   collection,
//   selectedCollections = [],
//   onMigrationEnd,
//   completedTables = [],
//   pendingTables = [],
//   isMultiTable = false
// }) => {
//   const [progressData, setProgressData] = useState({
//     transferred: 0,
//     currentTotal: 0,
//     originalTotal: 0,
//     status: "NOT_STARTED",
//     speed: 0,
//     durationMs: 0,
//   });
//   const [connected, setConnected] = useState(false);
//   const [error, setError] = useState(null);
//   const [currentTableCompleted, setCurrentTableCompleted] = useState(false);
//   const [tableStatuses, setTableStatuses] = useState({});
//   const progressRef = useRef(progressData);
//   const clientRef = useRef(null);
//   const [authError, setAuthError] = useState(null);
//   const [connectionAttempts, setConnectionAttempts] = useState(0);
//   const [maxConnectionAttempts] = useState(5);

//   // Memoize all callbacks and values to prevent unnecessary re-renders
//   const isMultiTableMode = useMemo(() => isMultiTable || tables.length > 1, [isMultiTable, tables]);
//   const displayTables = useMemo(() => isMultiTableMode ? tables : [table].filter(Boolean), [isMultiTableMode, tables, table]);

//   const resolvedCollection = useMemo(() => {
//     if (Array.isArray(selectedCollections) && selectedCollections.length > 0) {
//       const validCollections = selectedCollections.filter(
//         (c) => c && c.trim() !== "" && c.trim().toLowerCase() !== "all"
//       );
//       if (validCollections.length > 0) {
//         return validCollections.map(c => c.trim()).join(', ');
//       }
//     }

//     if (collection && collection.trim() !== "" && collection.trim().toLowerCase() !== "all") {
//       return collection.trim();
//     }

//     if (collection && collection.trim().toLowerCase() === "all" && scope && bucket) {
//       return `${bucket}.${scope}.All`;
//     }

//     if (collection && collection.trim().toLowerCase() === "all") {
//       return "All Collections";
//     }

//     return selectedCollections && selectedCollections.length > 0
//       ? `Collections: ${selectedCollections.join(', ')}`
//       : (collection || "No collection specified");
//   }, [collection, selectedCollections, scope, bucket]);

//   // Stable callback for progress updates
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

//   const safeNumber = useCallback((val) => {
//     if (val === null || val === undefined) return 0;
//     if (typeof val === "string") {
//       const noComma = val.replace(/,/g, "");
//       const parsed = parseInt(noComma, 10);
//       return isNaN(parsed) ? 0 : parsed;
//     }
//     if (typeof val === "number") {
//       return val;
//     }
//     return 0;
//   }, []);

//   const parseProgressMessage = useCallback(
//     (message) => {
//       try {
//         let parsedData;
//         if (typeof message === "string") {
//           try {
//             parsedData = JSON.parse(message);
//           } catch {
//             return null;
//           }
//         } else if (typeof message === "object") {
//           parsedData = message;
//         } else {
//           return null;
//         }

//         const transferred = safeNumber(
//           parsedData.transferred ||
//             parsedData.migratedCount ||
//             parsedData.processed ||
//             parsedData.successCount ||
//             parsedData.currentSuccessCount ||
//             0
//         );

//         const total = safeNumber(
//           parsedData.total ||
//             parsedData.totalCount ||
//             parsedData.currentTotal ||
//             parsedData.expected ||
//             parsedData.totalRecords ||
//             parsedData.originalTotal ||
//             0
//         );

//         let status = "UNKNOWN";
//         const statusStr = (parsedData.status || "").toUpperCase();
//         if (
//           statusStr.includes("COMPLETED") ||
//           statusStr.includes("FINISHED") ||
//           statusStr.includes("DONE")
//         ) {
//           status = "COMPLETED";
//         } else if (statusStr.includes("COMPLETED_WITH_ERRORS")) {
//           status = "COMPLETED_WITH_ERRORS";
//         } else if (
//           statusStr.includes("ACTIVE") ||
//           statusStr.includes("IN_PROGRESS") ||
//           statusStr.includes("STARTING") ||
//           statusStr.includes("PROCESSING") ||
//           statusStr.includes("RUNNING")
//         ) {
//           status = "IN_PROGRESS";
//         } else if (statusStr.includes("ERROR") || statusStr.includes("FAILED")) {
//           status = "ERROR";
//         } else if (transferred > 0 && transferred < total) {
//           status = "IN_PROGRESS";
//         } else if (transferred >= total && total > 0) {
//           status = "COMPLETED";
//         } else {
//           status = "NOT_STARTED";
//         }

//         const durationMs = safeNumber(
//           parsedData.durationMs ||
//             parsedData.timeTaken ||
//             parsedData.timeElapsed ||
//             0
//         );

//         let speed = safeNumber(parsedData.speed || parsedData.rate || 0);
//         if (speed === 0 && durationMs > 0 && transferred > 0) {
//           speed = Math.round((transferred * 1000) / durationMs);
//         }
//         return {
//           transferred,
//           currentTotal: total,
//           status,
//           speed,
//           durationMs,
//         };
//       } catch {
//         return null;
//       }
//     },
//     [safeNumber]
//   );

//   // FIXED: Enhanced updateProgress callback
//   const updateProgress = useCallback(
//     (newData) => {
//       progressRef.current = newData;
//       setProgressData(newData);

//       const isCompleted = newData.status === "COMPLETED" || newData.status === "COMPLETED_WITH_ERRORS";

//       if (isMultiTableMode && displayTables.length > 0) {
//         setTableStatuses(prev => {
//           const updated = { ...prev };
          
//           // Update ALL tables status based on completion
//           displayTables.forEach(tableName => {
//             if (!updated[tableName]) {
//               // Initialize if not exists
//               updated[tableName] = {
//                 status: 'IN_PROGRESS',
//                 message: `${tableName} → ${resolvedCollection} migration in progress... ⏳`,
//                 isCompleted: false
//               };
//             }
            
//             // Update based on completion status
//             if (isCompleted) {
//               updated[tableName] = {
//                 status: 'COMPLETED',
//                 message: `${tableName} → ${resolvedCollection} migration done ✅`,
//                 isCompleted: true
//               };
//             } else {
//               // Keep as in progress during migration
//               updated[tableName] = {
//                 status: 'IN_PROGRESS',
//                 message: `${tableName} → ${resolvedCollection} migration in progress... ⏳`,
//                 isCompleted: false
//               };
//             }
//           });
//           return updated;
//         });

//         if (isCompleted) {
//           setCurrentTableCompleted(true);
//           if (onMigrationEnd) {
//             onMigrationEnd(newData.status, {
//               ...newData,
//               table: displayTables.join(', '),
//               isMultiTable: true
//             });
//           }
//         }
//       } else {
//         // Single table mode
//         if (isCompleted || (newData.currentTotal > 0 && newData.transferred >= newData.currentTotal)) {
//           setCurrentTableCompleted(true);
//           if (onMigrationEnd) {
//             onMigrationEnd(newData.status, newData);
//           }
//         }
//       }
//     },
//     [isMultiTableMode, displayTables, resolvedCollection, onMigrationEnd]
//   );

//   // FIXED: Initialize table statuses properly
//   useEffect(() => {
//     if (migrationStarted && displayTables.length > 0) {
//       const initialStatuses = {};
//       displayTables.forEach(tableName => {
//         initialStatuses[tableName] = {
//           status: 'IN_PROGRESS',
//           message: `${tableName} → ${resolvedCollection} migration in progress... ⏳`,
//           isCompleted: false
//         };
//       });
//       setTableStatuses(initialStatuses);
//       setCurrentTableCompleted(false);
//     }
//   }, [migrationStarted, displayTables, resolvedCollection]);

//   // WebSocket connection (keep your existing connection code)
//   useEffect(() => {
//     if (!showProgress || !migrationStarted) {
//       if (clientRef.current) {
//         clientRef.current.deactivate();
//         setConnected(false);
//       }
//       return;
//     }

//     if (connectionAttempts >= maxConnectionAttempts) {
//       setError(`Failed to connect after ${maxConnectionAttempts} attempts. Please check if the backend service is running.`);
//       return;
//     }

//     if (clientRef.current && clientRef.current.connected) {
//       return;
//     }

//     const token = getJwtToken();
//     if (!token) {
//       setError("Authentication required. Please login first.");
//       return;
//     }

//     console.log(`🔄 WebSocket connection attempt ${connectionAttempts + 1}`);

//     const stompClient = new Client({
//       brokerURL: WS_CONFIG.brokerURL,
//       reconnectDelay: WS_CONFIG.reconnectDelay,
//       heartbeatIncoming: WS_CONFIG.heartbeatIncoming,
//       heartbeatOutgoing: WS_CONFIG.heartbeatOutgoing,
//       webSocketFactory: () => new SockJS(WS_CONFIG.brokerURL),
//       connectHeaders: { Authorization: `Bearer ${token}` },
      
//       onConnect: () => {
//         console.log("✅ WebSocket connected successfully");
//         setConnected(true);
//         setError(null);
//         setAuthError(null);
        
//         stompClient.subscribe("/topic/migration-progress", (message) => {
//           try {
//             const parsedData = parseProgressMessage(message.body);
//             if (parsedData) updateProgress(parsedData);
//           } catch {}
//         });

//         if (migrationId) {
//           setTimeout(() => {
//             try {
//               let tableIdentifier;
              
//               if (isMultiTableMode && displayTables.length > 0) {
//                 tableIdentifier = displayTables.join(',');
//               } else if (table) {
//                 tableIdentifier = table.includes(':') ? table : `${namespace}:${table}`;
//               } else {
//                 return;
//               }
              
//               stompClient.publish({
//                 destination: "/app/identify",
//                 body: JSON.stringify({
//                   migrationId,
//                   table: tableIdentifier,
//                   collection: `${bucket}.${scope}.${resolvedCollection}`,
//                 }),
//               });
//             } catch {}
//           }, 1000);
//         }
//       },
      
//       onStompError: (frame) => {
//         const errorMessage = frame.headers?.message || "Unknown STOMP error";
//         if (/jwt|token|auth/i.test(errorMessage)) {
//           setAuthError("Authentication failed: " + errorMessage);
//         } else {
//           setError("STOMP connection error: " + errorMessage);
//         }
//         setConnected(false);
//       },
      
//       onWebSocketError: (error) => {
//         setError("WebSocket connection failed: " + (error.message || "Unknown error"));
//         setConnected(false);
//       },
      
//       onDisconnect: () => {
//         setConnected(false);
//       },
//     });

//     stompClient.activate();
//     clientRef.current = stompClient;

//     return () => {
//       if (clientRef.current) {
//         clientRef.current.deactivate();
//         clientRef.current = null;
//       }
//     };
//   }, [
//     showProgress, 
//     migrationStarted, 
//     migrationId, 
//     connectionAttempts, 
//     maxConnectionAttempts,
//     getJwtToken,
//     parseProgressMessage,
//     updateProgress,
//     isMultiTableMode,
//     displayTables,
//     table,
//     namespace,
//     bucket,
//     scope,
//     resolvedCollection
//   ]);

//   // Separate effect for connection attempts
//   useEffect(() => {
//     if (migrationStarted && !connected) {
//       const timer = setTimeout(() => {
//         setConnectionAttempts(prev => prev + 1);
//       }, 5000);
      
//       return () => clearTimeout(timer);
//     }
//   }, [migrationStarted, connected, connectionAttempts]);

//   useEffect(() => {
//     if (migrationStarted && migrationId) {
//       setCurrentTableCompleted(false);
//     }
//   }, [migrationStarted, migrationId]);

//   // FIXED: Enhanced multi-table status rendering
//   const renderMultiTableStatuses = () => {
//     if (!isMultiTableMode || displayTables.length === 0) return null;

//     return (
//       <div style={styles.multiTableContainer}>
//         {displayTables.map(tableName => (
//           <div 
//             key={tableName} 
//             style={{
//               ...styles.tableStatusText,
//               color: tableStatuses[tableName]?.status === 'COMPLETED' ? '#000000' : '#000000',
//               // fontWeight: tableStatuses[tableName]?.status === 'IN_PROGRESS' ? 'bold' : 'normal'
//               fontWeight: 'normal' // Set both to normal
//             }}
//           >
//             {tableStatuses[tableName]?.message || `${tableName} → ${resolvedCollection} migration in progress... ⏳`}
//           </div>
//         ))}
//       </div>
//     );
//   };

//   const renderSingleTableStatus = () => {
//     if (!table || !resolvedCollection) return null;
    
//     const isCompleted = currentTableCompleted || 
//       progressData.status === "COMPLETED" || 
//       progressData.status === "COMPLETED_WITH_ERRORS";

//     return (
//       <div style={{
//         ...styles.tableStatusText,
//         color: isCompleted ? '#000000' : '#000000',
//         // fontWeight: isCompleted ? 'normal' : 'bold'
//         fontWeight: 'normal' // Set both to normal
//       }}>
//         {isCompleted 
//           ? `${table} → ${resolvedCollection} migration done ✅`
//           : `${table} → ${resolvedCollection} migration in progress... ⏳`
//         }
//       </div>
//     );
//   };

//   // CHANGED: Only hide if showProgress is false AND migration hasn't started
//   if (!showProgress && !migrationStarted) return null;

//   const actualTransferred = progressData.transferred;
//   const actualTotal = progressData.currentTotal;
//   let percent = 0;
//   let displayTransferred = actualTransferred;
//   let displayTotal = actualTotal;
//   const isActuallyCompleted =
//     progressData.status === "COMPLETED" ||
//     progressData.status === "COMPLETED_WITH_ERRORS" ||
//     currentTableCompleted ||
//     (actualTotal > 0 && actualTransferred >= actualTotal);

//   if (isActuallyCompleted) {
//     percent = 100;
//     displayTransferred = actualTotal;
//     displayTotal = actualTotal;
//   } else if (actualTotal > 0) {
//     percent = Math.min(99, Math.round((actualTransferred / actualTotal) * 100));
//     displayTransferred = actualTransferred;
//     displayTotal = actualTotal;
//   } else {
//     percent = 0;
//     displayTransferred = 0;
//     displayTotal = 0;
//   }

//   const displayTime = progressData.durationMs > 0 ? progressData.durationMs : 0;

//   return (
//     <div style={styles.container}>
//       {authError && (
//         <div style={styles.authErrorContainer}>
//           <span style={styles.authErrorText}>🔐 {authError}</span>
//           <div style={styles.authHelp}>
//             Please make sure you are logged in and have a valid JWT token.
//           </div>
//         </div>
//       )}
//       {error && !authError && (
//         <div style={styles.errorContainer}>
//           <span style={styles.errorText}>⚠️ {error}</span>
//         </div>
//       )}
//       <div style={styles.heading}>Migration Progress</div>
      
//       <div style={styles.statusContainer}>
//         {isMultiTableMode ? renderMultiTableStatuses() : renderSingleTableStatus()}
//       </div>

//       {/* CHANGED: Show progress bar during migration AND after completion */}
//       {(migrationStarted || isActuallyCompleted) && (
//         <div style={styles.progressSection}>
//           <div style={styles.progressBarContainer}>
//             <div style={{
//               ...styles.progressBarFill,
//               width: `${percent}%`,
//               backgroundColor: progressData.transferred > 0 ? "#4caf50" : "#e0e0e0"
//             }} />
//             {progressData.transferred === 0 && (
//               <div style={styles.preparingText}>
//                 {/* Preparing migration... */}
//               </div>
//             )}
//           </div>
//           <div style={styles.progressInfo}>
//             <strong>
//               {displayTransferred.toLocaleString()} / {displayTotal.toLocaleString()} ({percent}%)
//               {progressData.status === "COMPLETED_WITH_ERRORS" && " (Completed with errors)"}
//             </strong>
//           </div>
//         </div>
//       )}

//       {/* Show summary stats ONLY when progress reaches 100% */}
//       {isActuallyCompleted && (
//         <div style={styles.progressStats}>
//           <div style={styles.statsGrid}>
//             <div style={styles.statCard}>
//               <div style={styles.statLabel}>TOTAL DOCUMENTS</div>
//               <div style={styles.statNumber}>{displayTotal.toLocaleString()}</div>
//             </div>
//             <div style={styles.statCard}>
//               <div style={styles.statLabel}>TIME TAKEN</div>
//               <div style={styles.statNumber}>{formatDuration(displayTime)}</div>
//             </div>
//             <div style={styles.statCard}>
//               <div style={styles.statLabel}>SPEED</div>
//               <div style={styles.statNumber}>
//                 {progressData.speed > 0 ? `${progressData.speed.toLocaleString()}/s` : "--"}
//               </div>
//             </div>
//           </div>
//           {progressData.status === "COMPLETED_WITH_ERRORS" && (
//             <div style={styles.warningMessage}>
//               ⚠️ Some documents failed to migrate. Check backend logs for details.
//             </div>
//           )}
//         </div>
//       )}

//       {!connected && migrationStarted && !authError && (
//         <div style={styles.connectionStatus}>
//           {/* 🔄 Connecting to real-time progress updates... (Attempt {connectionAttempts}) */}
//         </div>
//       )}
//     </div>
//   );
// };

// // Keep your existing styles and formatDuration function the same
// const styles = {
//   container: {
//     marginTop: 30,
//     padding: 20,
//     fontFamily: "Arial, sans-serif",
//     width: 1150,
//     marginLeft: "auto",
//     marginRight: "auto",
//     border: "1px solid #ddd",
//     borderRadius: 8,
//     backgroundColor: "#fafafa",
//     boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
//     textAlign: "center",
//   },
//   multiTableContainer: {
//     marginBottom: 20,
//   },
//   tableStatusText: {
//     fontSize: 16,
//     padding: "5px 0",
//     margin: "3px 0",
//     textAlign: "center",
//     transition: "all 0.3s ease",
//       color: "#000000", // Default to black
//   },
//   connectionStatus: {
//     padding: 10,
//     borderRadius: 4,
//     marginBottom: 15,
//     fontWeight: "bold",
//     textAlign: "center",
//   },
//   authErrorContainer: {
//     backgroundColor: "#fff3e0",
//     border: "1px solid #ff9800",
//     borderRadius: 4,
//     padding: 15,
//     marginBottom: 15,
//     color: "#e65100",
//   },
//   authErrorText: { fontWeight: "bold", fontSize: 16 },
//   authHelp: { fontSize: 14, marginTop: 8, color: "#bf360c" },
//   errorContainer: {
//     backgroundColor: "#ffebee",
//     border: "1px solid #f44336",
//     borderRadius: 4,
//     padding: 10,
//     marginBottom: 15,
//     color: "#c62828",
//   },
//   errorText: { fontWeight: "bold" },
//   heading: { fontSize: 24, color: "#333", marginBottom: 10 },
//   statusContainer: { marginBottom: 20, textAlign: "center" },
//   progressSection: { marginBottom: 25 },
//   progressBarContainer: {
//     width: "100%",
//     backgroundColor: "#e0e0e0",
//     borderRadius: 90,
//     marginBottom: 10,
//     height: 35,
//     overflow: "hidden",
//     position: "relative",
//   },
//   progressBarFill: {
//     height: "100%",
//     borderRadius: 90,
//     transition: "width 0.5s ease-in-out",
//     display: "flex",
//     alignItems: "center",
//     justifyContent: "center",
//     color: "white",
//     fontSize: 14,
//     fontWeight: "bold",
//     minWidth: 60,
//   },
//   preparingText: {
//     position: "absolute",
//     top: "50%",
//     left: "50%",
//     transform: "translate(-50%, -50%)",
//     color: "#666",
//     fontSize: "14px",
//     fontWeight: "bold",
//     zIndex: 1,
//   },
//   progressInfo: {
//     fontSize: 18,
//     color: "#333",
//     fontFamily: "sans-serif",
//     textAlign: "center",
//     marginBottom: 10,
//   },
//   progressStats: {
//     marginTop: 20,
//     padding: 25,
//     backgroundColor: "#f8f9fa",
//     borderRadius: 8,
//   },
//   statsGrid: {
//     display: "grid",
//     gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
//     gap: 15,
//     marginBottom: 20,
//   },
//   statCard: {
//     padding: 20,
//     borderRadius: 8,
//     backgroundColor: "white",
//     boxShadow: "0 2px 5px rgba(0,0,0,0.1)",
//     textAlign: "center",
//     border: "1px solid #e0e0e0",
//   },
//   statLabel: {
//     fontSize: 14,
//     color: "#666",
//     marginBottom: 8,
//     fontWeight: "bold",
//     textTransform: "uppercase",
//   },
//   statNumber: {
//     fontSize: 20,
//     fontWeight: "bold",
//     color: "#333",
//     fontFamily: "sans-serif",
//   },
//   warningMessage: {
//     marginTop: 15,
//     padding: 12,
//     backgroundColor: "#fff3e0",
//     border: "1px solid #ff9800",
//     borderRadius: 6,
//     color: "#e65100",
//     fontWeight: "bold",
//   },
// };

// const formatDuration = (ms) => {
//   if (!ms || ms === 0) return "0s";
//   const seconds = Math.round(ms / 1000);
//   return `${seconds}s`;
// };

// export default HBaseProgressbar;






// saturday //
// *******************************************************

import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";

const WS_CONFIG = {
  brokerURL: "http://localhost:8080/ws-migration",
  reconnectDelay: 5000,
  heartbeatIncoming: 4000,
  heartbeatOutgoing: 4000,
};

const HBaseProgressbar = ({
  showProgress,
  migrationStarted,
  migrationId,
  namespace,
  table,
  tables = [],
  bucket,
  scope,
  collection,
  selectedCollections = [],
  onMigrationEnd,
  completedTables = [],
  pendingTables = [],
  isMultiTable = false
}) => {
  const [progressData, setProgressData] = useState({
    transferred: 0,
    currentTotal: 0,
    originalTotal: 0,
    status: "NOT_STARTED",
    speed: 0,
    durationMs: 0,
  });
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState(null);
  const [currentTableCompleted, setCurrentTableCompleted] = useState(false);
  const [tableStatuses, setTableStatuses] = useState({});
  const progressRef = useRef(progressData);
  const clientRef = useRef(null);
  const [authError, setAuthError] = useState(null);
  const [connectionAttempts, setConnectionAttempts] = useState(0);
  const [maxConnectionAttempts] = useState(5);

  // Memoize all callbacks and values to prevent unnecessary re-renders
  const isMultiTableMode = useMemo(() => isMultiTable || tables.length > 1, [isMultiTable, tables]);
  const displayTables = useMemo(() => isMultiTableMode ? tables : [table].filter(Boolean), [isMultiTableMode, tables, table]);

  const resolvedCollection = useMemo(() => {
    if (Array.isArray(selectedCollections) && selectedCollections.length > 0) {
      const validCollections = selectedCollections.filter(
        (c) => c && c.trim() !== "" && c.trim().toLowerCase() !== "all"
      );
      if (validCollections.length > 0) {
        return validCollections.map(c => c.trim()).join(', ');
      }
    }

    if (collection && collection.trim() !== "" && collection.trim().toLowerCase() !== "all") {
      return collection.trim();
    }

    if (collection && collection.trim().toLowerCase() === "all" && scope && bucket) {
      return `${bucket}.${scope}.All`;
    }

    if (collection && collection.trim().toLowerCase() === "all") {
      return "All Collections";
    }

    return selectedCollections && selectedCollections.length > 0
      ? `Collections: ${selectedCollections.join(', ')}`
      : (collection || "No collection specified");
  }, [collection, selectedCollections, scope, bucket]);

  // Reset all progress state when migration starts
  useEffect(() => {
    if (migrationStarted) {
      console.log("🔄 Resetting progress state for new migration");
      setProgressData({
        transferred: 0,
        currentTotal: 0,
        originalTotal: 0,
        status: "NOT_STARTED",
        speed: 0,
        durationMs: 0,
      });
      setCurrentTableCompleted(false);
      setTableStatuses({});
      setError(null);
      setAuthError(null);
      setConnectionAttempts(0);
      progressRef.current = {
        transferred: 0,
        currentTotal: 0,
        originalTotal: 0,
        status: "NOT_STARTED",
        speed: 0,
        durationMs: 0,
      };
    }
  }, [migrationStarted]);

  // Stable callback for progress updates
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

  const safeNumber = useCallback((val) => {
    if (val === null || val === undefined) return 0;
    if (typeof val === "string") {
      const noComma = val.replace(/,/g, "");
      const parsed = parseInt(noComma, 10);
      return isNaN(parsed) ? 0 : parsed;
    }
    if (typeof val === "number") {
      return val;
    }
    return 0;
  }, []);

  const parseProgressMessage = useCallback(
    (message) => {
      try {
        let parsedData;
        if (typeof message === "string") {
          try {
            parsedData = JSON.parse(message);
          } catch {
            return null;
          }
        } else if (typeof message === "object") {
          parsedData = message;
        } else {
          return null;
        }

        const transferred = safeNumber(
          parsedData.transferred ||
            parsedData.migratedCount ||
            parsedData.processed ||
            parsedData.successCount ||
            parsedData.currentSuccessCount ||
            0
        );

        const total = safeNumber(
          parsedData.total ||
            parsedData.totalCount ||
            parsedData.currentTotal ||
            parsedData.expected ||
            parsedData.totalRecords ||
            parsedData.originalTotal ||
            0
        );

        let status = "UNKNOWN";
        const statusStr = (parsedData.status || "").toUpperCase();
        if (
          statusStr.includes("COMPLETED") ||
          statusStr.includes("FINISHED") ||
          statusStr.includes("DONE")
        ) {
          status = "COMPLETED";
        } else if (statusStr.includes("COMPLETED_WITH_ERRORS")) {
          status = "COMPLETED_WITH_ERRORS";
        } else if (
          statusStr.includes("ACTIVE") ||
          statusStr.includes("IN_PROGRESS") ||
          statusStr.includes("STARTING") ||
          statusStr.includes("PROCESSING") ||
          statusStr.includes("RUNNING")
        ) {
          status = "IN_PROGRESS";
        } else if (statusStr.includes("ERROR") || statusStr.includes("FAILED")) {
          status = "ERROR";
        } else if (transferred > 0 && transferred < total) {
          status = "IN_PROGRESS";
        } else if (transferred >= total && total > 0) {
          status = "COMPLETED";
        } else {
          status = "NOT_STARTED";
        }

        const durationMs = safeNumber(
          parsedData.durationMs ||
            parsedData.timeTaken ||
            parsedData.timeElapsed ||
            0
        );

        let speed = safeNumber(parsedData.speed || parsedData.rate || 0);
        if (speed === 0 && durationMs > 0 && transferred > 0) {
          speed = Math.round((transferred * 1000) / durationMs);
        }
        return {
          transferred,
          currentTotal: total,
          status,
          speed,
          durationMs,
        };
      } catch {
        return null;
      }
    },
    [safeNumber]
  );

  // FIXED: Enhanced updateProgress callback
  const updateProgress = useCallback(
    (newData) => {
      progressRef.current = newData;
      setProgressData(newData);

      const isCompleted = newData.status === "COMPLETED" || newData.status === "COMPLETED_WITH_ERRORS";

      if (isMultiTableMode && displayTables.length > 0) {
        setTableStatuses(prev => {
          const updated = { ...prev };
          
          // Update ALL tables status based on completion
          displayTables.forEach(tableName => {
            if (!updated[tableName]) {
              // Initialize if not exists
              updated[tableName] = {
                status: 'IN_PROGRESS',
                message: `${tableName} → ${resolvedCollection} migration in progress... ⏳`,
                isCompleted: false
              };
            }
            
            // Update based on completion status
            if (isCompleted) {
              updated[tableName] = {
                status: 'COMPLETED',
                message: `${tableName} → ${resolvedCollection} migration done ✅`,
                isCompleted: true
              };
            } else {
              // Keep as in progress during migration
              updated[tableName] = {
                status: 'IN_PROGRESS',
                message: `${tableName} → ${resolvedCollection} migration in progress... ⏳`,
                isCompleted: false
              };
            }
          });
          return updated;
        });

        if (isCompleted) {
          setCurrentTableCompleted(true);
          if (onMigrationEnd) {
            onMigrationEnd(newData.status, {
              ...newData,
              table: displayTables.join(', '),
              isMultiTable: true
            });
          }
        }
      } else {
        // Single table mode
        if (isCompleted || (newData.currentTotal > 0 && newData.transferred >= newData.currentTotal)) {
          setCurrentTableCompleted(true);
          if (onMigrationEnd) {
            onMigrationEnd(newData.status, newData);
          }
        }
      }
    },
    [isMultiTableMode, displayTables, resolvedCollection, onMigrationEnd]
  );

  // FIXED: Initialize table statuses properly
  useEffect(() => {
    if (migrationStarted && displayTables.length > 0) {
      const initialStatuses = {};
      displayTables.forEach(tableName => {
        initialStatuses[tableName] = {
          status: 'IN_PROGRESS',
          message: `${tableName} → ${resolvedCollection} migration in progress... ⏳`,
          isCompleted: false
        };
      });
      setTableStatuses(initialStatuses);
      setCurrentTableCompleted(false);
    }
  }, [migrationStarted, displayTables, resolvedCollection]);

  // WebSocket connection (keep your existing connection code)
  useEffect(() => {
    if (!showProgress || !migrationStarted) {
      if (clientRef.current) {
        clientRef.current.deactivate();
        setConnected(false);
      }
      return;
    }

    if (connectionAttempts >= maxConnectionAttempts) {
      setError(`Failed to connect after ${maxConnectionAttempts} attempts. Please check if the backend service is running.`);
      return;
    }

    if (clientRef.current && clientRef.current.connected) {
      return;
    }

    const token = getJwtToken();
    if (!token) {
      setError("Authentication required. Please login first.");
      return;
    }

    console.log(`🔄 WebSocket connection attempt ${connectionAttempts + 1}`);

    const stompClient = new Client({
      brokerURL: WS_CONFIG.brokerURL,
      reconnectDelay: WS_CONFIG.reconnectDelay,
      heartbeatIncoming: WS_CONFIG.heartbeatIncoming,
      heartbeatOutgoing: WS_CONFIG.heartbeatOutgoing,
      webSocketFactory: () => new SockJS(WS_CONFIG.brokerURL),
      connectHeaders: { Authorization: `Bearer ${token}` },
      
      onConnect: () => {
        console.log("✅ WebSocket connected successfully");
        setConnected(true);
        setError(null);
        setAuthError(null);
        
        stompClient.subscribe("/topic/migration-progress", (message) => {
          try {
            const parsedData = parseProgressMessage(message.body);
            if (parsedData) updateProgress(parsedData);
          } catch {}
        });

        if (migrationId) {
          setTimeout(() => {
            try {
              let tableIdentifier;
              
              if (isMultiTableMode && displayTables.length > 0) {
                tableIdentifier = displayTables.join(',');
              } else if (table) {
                tableIdentifier = table.includes(':') ? table : `${namespace}:${table}`;
              } else {
                return;
              }
              
              stompClient.publish({
                destination: "/app/identify",
                body: JSON.stringify({
                  migrationId,
                  table: tableIdentifier,
                  collection: `${bucket}.${scope}.${resolvedCollection}`,
                }),
              });
            } catch {}
          }, 1000);
        }
      },
      
      onStompError: (frame) => {
        const errorMessage = frame.headers?.message || "Unknown STOMP error";
        if (/jwt|token|auth/i.test(errorMessage)) {
          setAuthError("Authentication failed: " + errorMessage);
        } else {
          setError("STOMP connection error: " + errorMessage);
        }
        setConnected(false);
      },
      
      onWebSocketError: (error) => {
        setError("WebSocket connection failed: " + (error.message || "Unknown error"));
        setConnected(false);
      },
      
      onDisconnect: () => {
        setConnected(false);
      },
    });

    stompClient.activate();
    clientRef.current = stompClient;

    return () => {
      if (clientRef.current) {
        clientRef.current.deactivate();
        clientRef.current = null;
      }
    };
  }, [
    showProgress, 
    migrationStarted, 
    migrationId, 
    connectionAttempts, 
    maxConnectionAttempts,
    getJwtToken,
    parseProgressMessage,
    updateProgress,
    isMultiTableMode,
    displayTables,
    table,
    namespace,
    bucket,
    scope,
    resolvedCollection
  ]);

  // Separate effect for connection attempts
  useEffect(() => {
    if (migrationStarted && !connected) {
      const timer = setTimeout(() => {
        setConnectionAttempts(prev => prev + 1);
      }, 5000);
      
      return () => clearTimeout(timer);
    }
  }, [migrationStarted, connected, connectionAttempts]);

  // FIXED: Enhanced multi-table status rendering
  const renderMultiTableStatuses = () => {
    if (!isMultiTableMode || displayTables.length === 0) return null;

    return (
      <div style={styles.multiTableContainer}>
        {displayTables.map(tableName => (
          <div 
            key={tableName} 
            style={{
              ...styles.tableStatusText,
              color: tableStatuses[tableName]?.status === 'COMPLETED' ? '#000000' : '#000000',
              fontWeight: 'normal'
            }}
          >
            {tableStatuses[tableName]?.message || `${tableName} → ${resolvedCollection} migration in progress... ⏳`}
          </div>
        ))}
      </div>
    );
  };

  const renderSingleTableStatus = () => {
    if (!table || !resolvedCollection) return null;
    
    const isCompleted = currentTableCompleted || 
      progressData.status === "COMPLETED" || 
      progressData.status === "COMPLETED_WITH_ERRORS";

    return (
      <div style={{
        ...styles.tableStatusText,
        color: isCompleted ? '#000000' : '#000000',
        fontWeight: 'normal'
      }}>
        {isCompleted 
          ? `${table} → ${resolvedCollection} migration done ✅`
          : `${table} → ${resolvedCollection} migration in progress... ⏳`
        }
      </div>
    );
  };

  // CHANGED: Only hide if showProgress is false AND migration hasn't started
  if (!showProgress && !migrationStarted) return null;

  const actualTransferred = progressData.transferred;
  const actualTotal = progressData.currentTotal;
  let percent = 0;
  let displayTransferred = actualTransferred;
  let displayTotal = actualTotal;
  const isActuallyCompleted =
    progressData.status === "COMPLETED" ||
    progressData.status === "COMPLETED_WITH_ERRORS" ||
    currentTableCompleted ||
    (actualTotal > 0 && actualTransferred >= actualTotal);

  if (isActuallyCompleted) {
    percent = 100;
    displayTransferred = actualTotal;
    displayTotal = actualTotal;
  } else if (actualTotal > 0) {
    percent = Math.min(99, Math.round((actualTransferred / actualTotal) * 100));
    displayTransferred = actualTransferred;
    displayTotal = actualTotal;
  } else {
    percent = 0;
    displayTransferred = 0;
    displayTotal = 0;
  }

  const displayTime = progressData.durationMs > 0 ? progressData.durationMs : 0;

  return (
    <div style={styles.container}>
      {authError && (
        <div style={styles.authErrorContainer}>
          <span style={styles.authErrorText}>🔐 {authError}</span>
          <div style={styles.authHelp}>
            Please make sure you are logged in and have a valid JWT token.
          </div>
        </div>
      )}
      {error && !authError && (
        <div style={styles.errorContainer}>
          <span style={styles.errorText}>⚠️ {error}</span>
        </div>
      )}
      <div style={styles.heading}>Migration Progress</div>
      
      <div style={styles.statusContainer}>
        {isMultiTableMode ? renderMultiTableStatuses() : renderSingleTableStatus()}
      </div>

      {/* CHANGED: Show progress bar during migration AND after completion */}
      {(migrationStarted || isActuallyCompleted) && (
        <div style={styles.progressSection}>
          <div style={styles.progressBarContainer}>
            <div style={{
              ...styles.progressBarFill,
              width: `${percent}%`,
              backgroundColor: progressData.transferred > 0 ? "#4caf50" : "#e0e0e0"
            }} />
            {progressData.transferred === 0 && (
              <div style={styles.preparingText}>
                {/* Preparing migration... */}
              </div>
            )}
          </div>
          <div style={styles.progressInfo}>
            <strong>
              {displayTransferred.toLocaleString()} / {displayTotal.toLocaleString()} ({percent}%)
              {progressData.status === "COMPLETED_WITH_ERRORS" && " (Completed with errors)"}
            </strong>
          </div>
        </div>
      )}

      {/* Show summary stats ONLY when progress reaches 100% */}
      {isActuallyCompleted && (
        <div style={styles.progressStats}>
          <div style={styles.statsGrid}>
            <div style={styles.statCard}>
              <div style={styles.statLabel}>TOTAL DOCUMENTS</div>
              <div style={styles.statNumber}>{displayTotal.toLocaleString()}</div>
            </div>
            <div style={styles.statCard}>
              <div style={styles.statLabel}>TIME TAKEN</div>
              <div style={styles.statNumber}>{formatDuration(displayTime)}</div>
            </div>
            <div style={styles.statCard}>
              <div style={styles.statLabel}>SPEED</div>
              <div style={styles.statNumber}>
                {progressData.speed > 0 ? `${progressData.speed.toLocaleString()}/s` : "--"}
              </div>
            </div>
          </div>
          {progressData.status === "COMPLETED_WITH_ERRORS" && (
            <div style={styles.warningMessage}>
              ⚠️ Some documents failed to migrate. Check backend logs for details.
            </div>
          )}
        </div>
      )}

      {!connected && migrationStarted && !authError && (
        <div style={styles.connectionStatus}>
          {/* 🔄 Connecting to real-time progress updates... (Attempt {connectionAttempts}) */}
        </div>
      )}
    </div>
  );
};

// Keep your existing styles and formatDuration function the same
const styles = {
  container: {
    marginTop: 30,
    padding: 20,
    fontFamily: "Arial, sans-serif",
    width: 1150,
    marginLeft: "auto",
    marginRight: "auto",
    border: "1px solid #ddd",
    borderRadius: 8,
    backgroundColor: "#fafafa",
    boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
    textAlign: "center",
  },
  multiTableContainer: {
    marginBottom: 20,
  },
  tableStatusText: {
    fontSize: 16,
    padding: "5px 0",
    margin: "3px 0",
    textAlign: "center",
    transition: "all 0.3s ease",
    color: "#000000",
  },
  connectionStatus: {
    padding: 10,
    borderRadius: 4,
    marginBottom: 15,
    fontWeight: "bold",
    textAlign: "center",
  },
  authErrorContainer: {
    backgroundColor: "#fff3e0",
    border: "1px solid #ff9800",
    borderRadius: 4,
    padding: 15,
    marginBottom: 15,
    color: "#e65100",
  },
  authErrorText: { fontWeight: "bold", fontSize: 16 },
  authHelp: { fontSize: 14, marginTop: 8, color: "#bf360c" },
  errorContainer: {
    backgroundColor: "#ffebee",
    border: "1px solid #f44336",
    borderRadius: 4,
    padding: 10,
    marginBottom: 15,
    color: "#c62828",
  },
  errorText: { fontWeight: "bold" },
  heading: { fontSize: 24, color: "#333", marginBottom: 10 },
  statusContainer: { marginBottom: 20, textAlign: "center" },
  progressSection: { marginBottom: 25 },
  progressBarContainer: {
    width: "100%",
    backgroundColor: "#e0e0e0",
    borderRadius: 90,
    marginBottom: 10,
    height: 35,
    overflow: "hidden",
    position: "relative",
  },
  progressBarFill: {
    height: "100%",
    borderRadius: 90,
    transition: "width 0.5s ease-in-out",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "white",
    fontSize: 14,
    fontWeight: "bold",
    minWidth: 60,
  },
  preparingText: {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    color: "#666",
    fontSize: "14px",
    fontWeight: "bold",
    zIndex: 1,
  },
  progressInfo: {
    fontSize: 18,
    color: "#333",
    fontFamily: "sans-serif",
    textAlign: "center",
    marginBottom: 10,
  },
  progressStats: {
    marginTop: 20,
    padding: 25,
    backgroundColor: "#f8f9fa",
    borderRadius: 8,
  },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
    gap: 15,
    marginBottom: 20,
  },
  statCard: {
    padding: 20,
    borderRadius: 8,
    backgroundColor: "white",
    boxShadow: "0 2px 5px rgba(0,0,0,0.1)",
    textAlign: "center",
    border: "1px solid #e0e0e0",
  },
  statLabel: {
    fontSize: 14,
    color: "#666",
    marginBottom: 8,
    fontWeight: "bold",
    textTransform: "uppercase",
  },
  statNumber: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
    fontFamily: "sans-serif",
  },
  warningMessage: {
    marginTop: 15,
    padding: 12,
    backgroundColor: "#fff3e0",
    border: "1px solid #ff9800",
    borderRadius: 6,
    color: "#e65100",
    fontWeight: "bold",
  },
};

const formatDuration = (ms) => {
  if (!ms || ms === 0) return "0s";
  const seconds = Math.round(ms / 1000);
  return `${seconds}s`;
};

export default HBaseProgressbar;




// *********************************************************







