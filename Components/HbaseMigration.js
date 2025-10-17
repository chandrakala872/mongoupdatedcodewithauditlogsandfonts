
// // these code is working fine multiple tables and all tables only 
// import React, { useState, useEffect, useCallback } from 'react';
// import HBaseProgressbar from './HBaseProgressbar';
// import './HBaseMigration.css';

// const HBaseMigration = ({ onSettingsChange, onTableSelect }) => {
//   // HBase state
//   const [namespaces, setNamespaces] = useState([]);
//   const [tables, setTables] = useState([]);
//   const [selectedNamespace, setSelectedNamespace] = useState('');
//   const [selectedTables, setSelectedTables] = useState([]);
//   const [hbaseSearchTerm, setHbaseSearchTerm] = useState('');


//   // Couchbase state
//   const [buckets, setBuckets] = useState([]);
//   const [scopes, setScopes] = useState([]);
//   const [collections, setCollections] = useState([]);
//   const [selectedBucket, setSelectedBucket] = useState('');
//   const [selectedScope, setSelectedScope] = useState('');
//   const [selectedCollections, setSelectedCollections] = useState([]);
//   const [couchbaseSearchTerm, setCouchbaseSearchTerm] = useState('');

//   // Migration state
//   const [isLoading, setIsLoading] = useState(false);
//   const [isMigrating, setIsMigrating] = useState(false);
//   const [error, setError] = useState('');

//   // const [showProgressBar, setShowProgressBar] = useState(false);
//   const shouldShowProgressbar = isMigrating || migrationId || completedTables.length > 0;
  

//   const [migrationId, setMigrationId] = useState(null);
//   const [completedTables, setCompletedTables] = useState([]);
//   const [pendingTables, setPendingTables] = useState([]);

//   const API_BASE_URL = 'http://localhost:8080';

//   // Enhanced JWT token management
//   const getAuthHeader = () => {
//     const token = localStorage.getItem('jwtToken') || sessionStorage.getItem('jwtToken');
//     if (!token) {
//       throw new Error('No JWT token found. Please login first.');
//     }
//     return {
//       'Authorization': `Bearer ${token}`,
//       'Content-Type': 'application/json'
//     };
//   };

//   // Enhanced fetch with JWT and error handling
//   const fetchWithAuth = async (url, options = {}) => {
//     try {
//       const headers = getAuthHeader();
//       const response = await fetch(url, {
//         ...options,
//         headers: {
//           ...headers,
//           ...options.headers,
//         },
//       });

//       if (!response.ok) {
//         if (response.status === 401 || response.status === 403) {
//           throw new Error('Authentication failed. Please login again.');
//         }
//         const errorText = await response.text();
//         throw new Error(`HTTP ${response.status}: ${errorText}`);
//       }

//       return await response.json();
//     } catch (error) {
//       console.error('API request failed:', error);
//       throw error;
//     }
//   };

//   const fetchNamespaces = useCallback(async () => {
//     try {
//       const data = await fetchWithAuth(`${API_BASE_URL}/api/migration/hbase/namespaces`);
//       setNamespaces(data);
//     } catch (err) {
//       console.error('Failed to fetch namespaces:', err);
//       if (err.message.includes('JWT') || err.message.includes('token') || err.message.includes('auth')) {
//         setError('Authentication required: ' + err.message);
//       }
//     }
//   }, [API_BASE_URL]);

//   const fetchTables = useCallback(async () => {
//     if (!selectedNamespace) return;
//     try {
//       const data = await fetchWithAuth(
//         `${API_BASE_URL}/api/migration/hbase/tables/${encodeURIComponent(selectedNamespace)}`
//       );
//       setTables(data);
//     } catch (err) {
//       console.error('Failed to fetch tables:', err);
//       if (err.message.includes('JWT') || err.message.includes('token') || err.message.includes('auth')) {
//         setError('Authentication required: ' + err.message);
//       }
//     }
//   }, [API_BASE_URL, selectedNamespace]);

//   const fetchBuckets = useCallback(async () => {
//     try {
//       const data = await fetchWithAuth(`${API_BASE_URL}/api/couchbase/buckets`);
//       setBuckets(data);
//     } catch (err) {
//       console.error('Failed to fetch buckets:', err);
//       if (err.message.includes('JWT') || err.message.includes('token') || err.message.includes('auth')) {
//         setError('Authentication required: ' + err.message);
//       }
//     }
//   }, [API_BASE_URL]);

//   const fetchScopes = useCallback(async () => {
//     if (!selectedBucket) return;
//     try {
//       const data = await fetchWithAuth(
//         `${API_BASE_URL}/api/couchbase/scopes?bucket=${encodeURIComponent(selectedBucket)}`
//       );
//       setScopes(data);
//     } catch (err) {
//       console.error('Failed to fetch scopes:', err);
//       if (err.message.includes('JWT') || err.message.includes('token') || err.message.includes('auth')) {
//         setError('Authentication required: ' + err.message);
//       }
//     }
//   }, [API_BASE_URL, selectedBucket]);

//   const fetchCollections = useCallback(async () => {
//     if (!selectedBucket || !selectedScope) return;
//     try {
//       const data = await fetchWithAuth(
//         `${API_BASE_URL}/api/couchbase/collections?bucket=${encodeURIComponent(selectedBucket)}&scope=${encodeURIComponent(selectedScope)}`
//       );
//       setCollections(data);
//     } catch (err) {
//       console.error('Failed to fetch collections:', err);
//       if (err.message.includes('JWT') || err.message.includes('token') || err.message.includes('auth')) {
//         setError('Authentication required: ' + err.message);
//       }
//     }
//   }, [API_BASE_URL, selectedBucket, selectedScope]);

//   // Handle table checkbox selection
//   const handleTableCheckboxChange = (table, isChecked) => {
//     if (table === 'All') {
//       if (isChecked) {
//         setSelectedTables(['All', ...tables]);
//       } else {
//         setSelectedTables([]);
//       }
//     } else {
//       setSelectedTables((prev) => {
//         const withoutAll = prev.filter((t) => t !== 'All');
//         if (isChecked) {
//           const newSelection = [...withoutAll, table];
//           if (newSelection.length === tables.length) {
//             return ['All'];
//           }
//           return newSelection;
//         } else {
//           const newSelection = withoutAll.filter((t) => t !== table);
//           if (newSelection.length === 0) {
//             return ['All'];
//           }
//           return newSelection;
//         }
//       });
//     }
//   };

//   // Handle collection checkbox selection
//   const handleCollectionCheckboxChange = (collection, isChecked) => {
//     if (collection === 'All') {
//       if (isChecked) {
//         setSelectedCollections(['All', ...collections]);
//       } else {
//         setSelectedCollections([]);
//       }
//     } else {
//       setSelectedCollections((prev) => {
//         const withoutAll = prev.filter((c) => c !== 'All');
//         if (isChecked) {
//           const newSelection = [...withoutAll, collection];
//           if (newSelection.length === collections.length) {
//             return ['All'];
//           }
//           return newSelection;
//         } else {
//           const newSelection = withoutAll.filter((c) => c !== collection);
//           if (newSelection.length === 0) {
//             return ['All'];
//           }
//           return newSelection;
//         }
//       });
//     }
//   };

//   const isTableSelected = (table) => {
//     if (table === 'All') {
//       return selectedTables.includes('All');
//     }
//     return selectedTables.includes('All') || selectedTables.includes(table);
//   };

//   const isCollectionSelected = (collection) => {
//     if (collection === 'All') {
//       return selectedCollections.includes('All');
//     }
//     return selectedCollections.includes('All') || selectedCollections.includes(collection);
//   };

//   const getTablesToDisplay = () => {
//     return ['All', ...tables];
//   };

//   const getCollectionsToDisplay = () => {
//     return ['All', ...collections];
//   };

//   // Filter tables and collections based on search terms
//   const filteredTables = getTablesToDisplay().filter(table =>
//     table.toLowerCase().includes(hbaseSearchTerm.toLowerCase())
//   );

//   const filteredCollections = getCollectionsToDisplay().filter(collection =>
//     collection.toLowerCase().includes(couchbaseSearchTerm.toLowerCase())
//   );

//   const migrateTablesBatch = async (tablesToMigrate, collectionsToMigrate, migrationId) => {
//     const tableNames = tablesToMigrate.map(table =>
//       table.includes(':') ? table.split(':')[1] : table
//     );
//     const collectionNames = collectionsToMigrate.map(collection =>
//       collection.includes(':') ? collection.split(':')[1] : collection
//     );

//     const targetCollection = collectionNames[0];
//     if (!targetCollection) {
//       throw new Error('No valid collection selected');
//     }

//     const migrationData = {
//       hbaseNamespace: selectedNamespace,
//       hbaseTables: tableNames,
//       couchbaseBucket: selectedBucket,
//       couchbaseScope: selectedScope,
//       couchbaseCollection: targetCollection,
//       migrationId: migrationId,
//     };

//     const response = await fetchWithAuth(`${API_BASE_URL}/api/migration/migrate`, {
//       method: 'POST',
//       body: JSON.stringify(migrationData),
//     });
//     return response;
//   };

//   // Enhanced migration end handler for multi-table
//   const handleMigrationEnd = useCallback((status, finalStats) => {
//     if (status === 'COMPLETED' || status === 'COMPLETED_WITH_ERRORS') {
//       // Get current tables to migrate
//       const currentTablesToMigrate = selectedTables.includes('All')
//         ? tables
//         : selectedTables.filter((t) => t !== 'All');
      
//       // Mark ALL tables as completed when backend finishes
//       setCompletedTables([...currentTablesToMigrate]);
//       setPendingTables([]);
//       setIsMigrating(false);
      
//       if (onSettingsChange) {
//         onSettingsChange({ 
//           migrationStatus: 'completed', 
//           completedAt: new Date().toISOString(), 
//           finalStats,
//           completedTables: currentTablesToMigrate
//         });
//       }
//     } else if (status === 'ERROR') {
//       setError('Migration failed. Check backend logs for details.');
//       setIsMigrating(false);
//     }
//   }, [selectedTables, tables, onSettingsChange]);

//   const startMigration = async () => {
//     // Calculate tablesToMigrate here to avoid initialization issues
//     const tablesToMigrate = selectedTables.includes('All')
//       ? tables
//       : selectedTables.filter((t) => t !== 'All');

//     const collectionsToMigrate = selectedCollections.includes('All')
//       ? collections
//       : selectedCollections.filter((c) => c !== 'All');

//     if (!selectedNamespace || tablesToMigrate.length === 0 || !selectedBucket || !selectedScope || collectionsToMigrate.length === 0) {
//       setError('Please select tables and collections before starting migration');
//       return;
//     }
    
//     setIsMigrating(true);
//     setError('');
//     setShowProgressBar(true);
//     setCompletedTables([]);
//     setPendingTables([...tablesToMigrate]);

//     const thisMigrationId = `migration-${Date.now()}`;
//     setMigrationId(thisMigrationId);

//     try {
//       await migrateTablesBatch(tablesToMigrate, collectionsToMigrate, thisMigrationId);
//       if (onSettingsChange) {
//         onSettingsChange({
//           hbaseNamespace: selectedNamespace,
//           hbaseTables: tablesToMigrate,
//           couchbaseBucket: selectedBucket,
//           couchbaseScope: selectedScope,
//           couchbaseCollections: collectionsToMigrate,
//           migrationStatus: 'started',
//           migrationMode: 'batch',
//           migrationId: thisMigrationId,
//         });
//       }
//     } catch (err) {
//       setError(err.message);
//       setShowProgressBar(false);
//       setIsMigrating(false);
//     }
//   };

//   useEffect(() => {
//     fetchNamespaces();
//     fetchBuckets();

//     const interval = setInterval(() => {
//       fetchNamespaces();
//       if (selectedNamespace) fetchTables();
//       fetchBuckets();
//       if (selectedBucket) fetchScopes();
//       if (selectedBucket && selectedScope) fetchCollections();
//     }, 30000);

//     return () => clearInterval(interval);
//   }, [fetchNamespaces, fetchBuckets, selectedNamespace, selectedBucket, selectedScope]);

//   useEffect(() => {
//     if (selectedNamespace) {
//       fetchTables();
//     } else {
//       setTables([]);
//       setSelectedTables([]);
//     }
//   }, [selectedNamespace, fetchTables]);

//   useEffect(() => {
//     if (selectedBucket) {
//       fetchScopes();
//     } else {
//       setScopes([]);
//       setSelectedScope('');
//     }
//   }, [selectedBucket, fetchScopes]);

//   useEffect(() => {
//     if (selectedScope) {
//       fetchCollections();
//     } else {
//       setCollections([]);
//       setSelectedCollections([]);
//     }
//   }, [selectedScope, fetchCollections]);

//   const handleNamespaceChange = (e) => {
//     setSelectedNamespace(e.target.value);
//     setSelectedTables([]);
//   };

//   const handleScopeChange = (e) => {
//     setSelectedScope(e.target.value);
//     setSelectedCollections([]);
//   };

//   const clearError = () => setError('');

//   useEffect(() => {
//     const token = localStorage.getItem('jwtToken') || sessionStorage.getItem('jwtToken');
//     if (!token) {
//       setError('Please login to access migration features.');
//     } else {
//       fetchNamespaces();
//       fetchBuckets();
//     }
//   }, []);

//   // Calculate tablesToMigrate for rendering
//   const tablesToMigrate = selectedTables.includes('All')
//     ? tables
//     : selectedTables.filter((t) => t !== 'All');

//   const collectionsToMigrate = selectedCollections.includes('All')
//     ? collections
//     : selectedCollections.filter((c) => c !== 'All');

//   return (
//     <div className="migration-container">
//       {error && (
//         <div className="error-message">
//           {error}
//           <button onClick={clearError} className="clear-error-btn">Dismiss</button>
//         </div>
//       )}

//       <div className="migration-panels">
//         {/* Source: HBase */}
//         <div className="panel source-panel">
//           <div className="panel-header">
//             <h3>Source: HBase</h3>
//           </div>

//           <div className="form-group">
//             <label>Namespace:</label>
//             <select value={selectedNamespace} onChange={handleNamespaceChange} disabled={isLoading}>
//               <option value="">Select Namespace</option>
//               {namespaces.map(ns => (
//                 <option key={ns} value={ns}>{ns}</option>
//               ))}
//             </select>
//           </div>

//           <div className="form-group">
//             <label>Select Tables:</label>
            
//             <div className="collections-list">
//               {filteredTables.map(table => (
//                 <div key={table} className="collection-item">
//                   <label>
//                     <input
//                       type="checkbox"
//                       checked={isTableSelected(table)}
//                       onChange={e => handleTableCheckboxChange(table, e.target.checked)}
//                       disabled={isLoading || !selectedNamespace}
//                     />
//                     <span>{table === "All" ? "All Tables" : table}</span>
//                   </label>
//                 </div>
//               ))}
//             </div>
//             <div className="selection-hint">
//               {selectedTables.includes('All') ? 'All tables selected' : `${selectedTables.filter(t => t !== 'All').length} selected`}
//             </div>
//           </div>
//         </div>

//         {/* Target: Couchbase */}
//         <div className="panel target-panel">
//           <div className="panel-header">
//             <h3>Target: Couchbase</h3>
//           </div>

//           <div className="form-group">
//             <label>Bucket:</label>
//             <select value={selectedBucket} onChange={e => setSelectedBucket(e.target.value)} disabled={isLoading}>
//               <option value="">Select Bucket</option>
//               {buckets.map(bucket => (
//                 <option key={bucket} value={bucket}>{bucket}</option>
//               ))}
//             </select>
//           </div>

//           <div className="form-group">
//             <label>Scope:</label>
//             <select value={selectedScope} onChange={handleScopeChange} disabled={isLoading || !selectedBucket}>
//               <option value="">Select Scope</option>
//               {scopes.map(scope => (
//                 <option key={scope} value={scope}>{scope}</option>
//               ))}
//             </select>
//           </div>

//           <div className="form-group">
//             <label>Select Collections:</label>
            
//             <div className="collections-list">
//               {filteredCollections.map(collection => (
//                 <div key={collection} className="collection-item">
//                   <label>
//                     <input
//                       type="checkbox"
//                       checked={isCollectionSelected(collection)}
//                       onChange={e => handleCollectionCheckboxChange(collection, e.target.checked)}
//                       disabled={isLoading || !selectedScope}
//                     />
//                     <span>{collection === "All" ? "All Collections" : collection}</span>
//                   </label>
//                 </div>
//               ))}
//             </div>
//             <div className="selection-hint">
//               {selectedCollections.includes('All') ? 'All collections selected' : `${selectedCollections.filter(c => c !== 'All').length} selected`}
//             </div>
//           </div>
//         </div>
//       </div>

//       <div className="migration-controls">
//         <button
//           onClick={startMigration}
//           disabled={
//             isMigrating ||
//             !selectedNamespace ||
//             tablesToMigrate.length === 0 ||
//             !selectedBucket ||
//             !selectedScope ||
//             collectionsToMigrate.length === 0 ||
//             !(localStorage.getItem('jwtToken') || sessionStorage.getItem('jwtToken'))
//           }
//           className="migration-button"
//         >
//           Start Migration
//         </button>
//       </div>

//       {/* {showProgressBar && ( */}
//         {shouldShowProgressbar && (
//         <HBaseProgressbar
//           // showProgress={showProgressBar}
//           showProgress={true}
//           migrationStarted={isMigrating}
//           migrationId={migrationId}
//           namespace={selectedNamespace}
//           table={tablesToMigrate.length === 1 ? tablesToMigrate[0] : ''} // Add this line
//           tables={tablesToMigrate}
//           bucket={selectedBucket}
//           scope={selectedScope}
//           collection={selectedCollections[0] || ''}
//           selectedCollections={collectionsToMigrate}
//           onMigrationEnd={handleMigrationEnd}
//           completedTables={completedTables}
//           pendingTables={pendingTables}
//           isMultiTable={tablesToMigrate.length > 1}
//         />
//       )}
//     </div>
//   );
// };

// export default HBaseMigration;







import React, { useState, useEffect, useCallback } from 'react';
import HBaseProgressbar from './HBaseProgressbar';
import './HBaseMigration.css';

const HBaseMigration = ({ onSettingsChange, onTableSelect }) => {
  // HBase state
  const [namespaces, setNamespaces] = useState([]);
  const [tables, setTables] = useState([]);
  const [selectedNamespace, setSelectedNamespace] = useState('');
  const [selectedTables, setSelectedTables] = useState([]);
  const [hbaseSearchTerm, setHbaseSearchTerm] = useState('');

  // Couchbase state
  const [buckets, setBuckets] = useState([]);
  const [scopes, setScopes] = useState([]);
  const [collections, setCollections] = useState([]);
  const [selectedBucket, setSelectedBucket] = useState('');
  const [selectedScope, setSelectedScope] = useState('');
  const [selectedCollections, setSelectedCollections] = useState([]);
  const [couchbaseSearchTerm, setCouchbaseSearchTerm] = useState('');

  // Migration state
  const [isLoading, setIsLoading] = useState(false);
  const [isMigrating, setIsMigrating] = useState(false);
  const [error, setError] = useState('');
  const [migrationId, setMigrationId] = useState(null);
  const [completedTables, setCompletedTables] = useState([]);
  const [pendingTables, setPendingTables] = useState([]);

  const API_BASE_URL = 'http://localhost:8080';

  // Enhanced JWT token management
  const getAuthHeader = () => {
    const token = localStorage.getItem('jwtToken') || sessionStorage.getItem('jwtToken');
    if (!token) {
      throw new Error('No JWT token found. Please login first.');
    }
    return {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
  };

  // Enhanced fetch with JWT and error handling
  const fetchWithAuth = async (url, options = {}) => {
    try {
      const headers = getAuthHeader();
      const response = await fetch(url, {
        ...options,
        headers: {
          ...headers,
          ...options.headers,
        },
      });

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          throw new Error('Authentication failed. Please login again.');
        }
        const errorText = await response.text();
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  };

  const fetchNamespaces = useCallback(async () => {
    try {
      const data = await fetchWithAuth(`${API_BASE_URL}/api/migration/hbase/namespaces`);
      setNamespaces(data);
    } catch (err) {
      console.error('Failed to fetch namespaces:', err);
      if (err.message.includes('JWT') || err.message.includes('token') || err.message.includes('auth')) {
        setError('Authentication required: ' + err.message);
      }
    }
  }, [API_BASE_URL]);

  const fetchTables = useCallback(async () => {
    if (!selectedNamespace) return;
    try {
      const data = await fetchWithAuth(
        `${API_BASE_URL}/api/migration/hbase/tables/${encodeURIComponent(selectedNamespace)}`
      );
      setTables(data);
    } catch (err) {
      console.error('Failed to fetch tables:', err);
      if (err.message.includes('JWT') || err.message.includes('token') || err.message.includes('auth')) {
        setError('Authentication required: ' + err.message);
      }
    }
  }, [API_BASE_URL, selectedNamespace]);

  const fetchBuckets = useCallback(async () => {
    try {
      const data = await fetchWithAuth(`${API_BASE_URL}/api/couchbase/buckets`);
      setBuckets(data);
    } catch (err) {
      console.error('Failed to fetch buckets:', err);
      if (err.message.includes('JWT') || err.message.includes('token') || err.message.includes('auth')) {
        setError('Authentication required: ' + err.message);
      }
    }
  }, [API_BASE_URL]);

  const fetchScopes = useCallback(async () => {
    if (!selectedBucket) return;
    try {
      const data = await fetchWithAuth(
        `${API_BASE_URL}/api/couchbase/scopes?bucket=${encodeURIComponent(selectedBucket)}`
      );
      setScopes(data);
    } catch (err) {
      console.error('Failed to fetch scopes:', err);
      if (err.message.includes('JWT') || err.message.includes('token') || err.message.includes('auth')) {
        setError('Authentication required: ' + err.message);
      }
    }
  }, [API_BASE_URL, selectedBucket]);

  const fetchCollections = useCallback(async () => {
    if (!selectedBucket || !selectedScope) return;
    try {
      const data = await fetchWithAuth(
        `${API_BASE_URL}/api/couchbase/collections?bucket=${encodeURIComponent(selectedBucket)}&scope=${encodeURIComponent(selectedScope)}`
      );
      setCollections(data);
    } catch (err) {
      console.error('Failed to fetch collections:', err);
      if (err.message.includes('JWT') || err.message.includes('token') || err.message.includes('auth')) {
        setError('Authentication required: ' + err.message);
      }
    }
  }, [API_BASE_URL, selectedBucket, selectedScope]);

  // Handle table checkbox selection
  const handleTableCheckboxChange = (table, isChecked) => {
    if (table === 'All') {
      if (isChecked) {
        setSelectedTables(['All', ...tables]);
      } else {
        setSelectedTables([]);
      }
    } else {
      setSelectedTables((prev) => {
        const withoutAll = prev.filter((t) => t !== 'All');
        if (isChecked) {
          const newSelection = [...withoutAll, table];
          if (newSelection.length === tables.length) {
            return ['All'];
          }
          return newSelection;
        } else {
          const newSelection = withoutAll.filter((t) => t !== table);
          if (newSelection.length === 0) {
            return ['All'];
          }
          return newSelection;
        }
      });
    }
  };

  // Handle collection checkbox selection
  const handleCollectionCheckboxChange = (collection, isChecked) => {
    if (collection === 'All') {
      if (isChecked) {
        setSelectedCollections(['All', ...collections]);
      } else {
        setSelectedCollections([]);
      }
    } else {
      setSelectedCollections((prev) => {
        const withoutAll = prev.filter((c) => c !== 'All');
        if (isChecked) {
          const newSelection = [...withoutAll, collection];
          if (newSelection.length === collections.length) {
            return ['All'];
          }
          return newSelection;
        } else {
          const newSelection = withoutAll.filter((c) => c !== collection);
          if (newSelection.length === 0) {
            return ['All'];
          }
          return newSelection;
        }
      });
    }
  };

  const isTableSelected = (table) => {
    if (table === 'All') {
      return selectedTables.includes('All');
    }
    return selectedTables.includes('All') || selectedTables.includes(table);
  };

  const isCollectionSelected = (collection) => {
    if (collection === 'All') {
      return selectedCollections.includes('All');
    }
    return selectedCollections.includes('All') || selectedCollections.includes(collection);
  };

  const getTablesToDisplay = () => {
    return ['All', ...tables];
  };

  const getCollectionsToDisplay = () => {
    return ['All', ...collections];
  };

  // Filter tables and collections based on search terms
  const filteredTables = getTablesToDisplay().filter(table =>
    table.toLowerCase().includes(hbaseSearchTerm.toLowerCase())
  );

  const filteredCollections = getCollectionsToDisplay().filter(collection =>
    collection.toLowerCase().includes(couchbaseSearchTerm.toLowerCase())
  );

  const migrateTablesBatch = async (tablesToMigrate, collectionsToMigrate, migrationId) => {
    const tableNames = tablesToMigrate.map(table =>
      table.includes(':') ? table.split(':')[1] : table
    );
    
    // FIX: Handle "All" collections properly
    let collectionNames;
    if (collectionsToMigrate.includes('All')) {
      collectionNames = ['All'];
    } else {
      collectionNames = collectionsToMigrate.map(collection =>
        collection.includes(':') ? collection.split(':')[1] : collection
      );
    }

    const targetCollection = collectionNames[0];
    if (!targetCollection) {
      throw new Error('No valid collection selected');
    }

    const migrationData = {
      hbaseNamespace: selectedNamespace,
      hbaseTables: tableNames,
      couchbaseBucket: selectedBucket,
      couchbaseScope: selectedScope,
      couchbaseCollection: targetCollection,
      migrationId: migrationId,
    };

    console.log('Migration Data:', migrationData); // Debug log

    const response = await fetchWithAuth(`${API_BASE_URL}/api/migration/migrate`, {
      method: 'POST',
      body: JSON.stringify(migrationData),
    });
    return response;
  };

  // Enhanced migration end handler for multi-table
  const handleMigrationEnd = useCallback((status, finalStats) => {
    if (status === 'COMPLETED' || status === 'COMPLETED_WITH_ERRORS') {
      // Get current tables to migrate
      const currentTablesToMigrate = selectedTables.includes('All')
        ? tables
        : selectedTables.filter((t) => t !== 'All');
      
      // Mark ALL tables as completed when backend finishes
      setCompletedTables([...currentTablesToMigrate]);
      setPendingTables([]);
      setIsMigrating(false);
      
      if (onSettingsChange) {
        onSettingsChange({ 
          migrationStatus: 'completed', 
          completedAt: new Date().toISOString(), 
          finalStats,
          completedTables: currentTablesToMigrate
        });
      }
    } else if (status === 'ERROR') {
      setError('Migration failed. Check backend logs for details.');
      setIsMigrating(false);
    }
  }, [selectedTables, tables, onSettingsChange]);

  const startMigration = async () => {
    // Calculate tablesToMigrate here to avoid initialization issues
    const tablesToMigrate = selectedTables.includes('All')
      ? tables
      : selectedTables.filter((t) => t !== 'All');

    const collectionsToMigrate = selectedCollections.includes('All')
      ? collections
      : selectedCollections.filter((c) => c !== 'All');

    if (!selectedNamespace || tablesToMigrate.length === 0 || !selectedBucket || !selectedScope || collectionsToMigrate.length === 0) {
      setError('Please select tables and collections before starting migration');
      return;
    }
    
    console.log('Starting migration with:', { // Debug log
      tablesToMigrate,
      collectionsToMigrate,
      selectedNamespace,
      selectedBucket,
      selectedScope
    });
    
    setIsMigrating(true);
    setError('');
    setCompletedTables([]);
    setPendingTables([...tablesToMigrate]);

    const thisMigrationId = `migration-${Date.now()}`;
    setMigrationId(thisMigrationId);

    try {
      await migrateTablesBatch(tablesToMigrate, collectionsToMigrate, thisMigrationId);
      if (onSettingsChange) {
        onSettingsChange({
          hbaseNamespace: selectedNamespace,
          hbaseTables: tablesToMigrate,
          couchbaseBucket: selectedBucket,
          couchbaseScope: selectedScope,
          couchbaseCollections: collectionsToMigrate,
          migrationStatus: 'started',
          migrationMode: 'batch',
          migrationId: thisMigrationId,
        });
      }
    } catch (err) {
      setError(err.message);
      setIsMigrating(false);
    }
  };

  useEffect(() => {
    fetchNamespaces();
    fetchBuckets();

    const interval = setInterval(() => {
      fetchNamespaces();
      if (selectedNamespace) fetchTables();
      fetchBuckets();
      if (selectedBucket) fetchScopes();
      if (selectedBucket && selectedScope) fetchCollections();
    }, 30000);

    return () => clearInterval(interval);
  }, [fetchNamespaces, fetchBuckets, selectedNamespace, selectedBucket, selectedScope]);

  useEffect(() => {
    if (selectedNamespace) {
      fetchTables();
    } else {
      setTables([]);
      setSelectedTables([]);
    }
  }, [selectedNamespace, fetchTables]);

  useEffect(() => {
    if (selectedBucket) {
      fetchScopes();
    } else {
      setScopes([]);
      setSelectedScope('');
    }
  }, [selectedBucket, fetchScopes]);

  useEffect(() => {
    if (selectedScope) {
      fetchCollections();
    } else {
      setCollections([]);
      setSelectedCollections([]);
    }
  }, [selectedScope, fetchCollections]);

  const handleNamespaceChange = (e) => {
    setSelectedNamespace(e.target.value);
    setSelectedTables([]);
  };

  const handleScopeChange = (e) => {
    setSelectedScope(e.target.value);
    setSelectedCollections([]);
  };

  const clearError = () => setError('');

  useEffect(() => {
    const token = localStorage.getItem('jwtToken') || sessionStorage.getItem('jwtToken');
    if (!token) {
      setError('Please login to access migration features.');
    } else {
      fetchNamespaces();
      fetchBuckets();
    }
  }, []);

  // Calculate tablesToMigrate for rendering
  const tablesToMigrate = selectedTables.includes('All')
    ? tables
    : selectedTables.filter((t) => t !== 'All');

  const collectionsToMigrate = selectedCollections.includes('All')
    ? collections
    : selectedCollections.filter((c) => c !== 'All');

  // FIXED: Better condition for showing progressbar
  const shouldShowProgressbar = isMigrating || migrationId || completedTables.length > 0 || pendingTables.length > 0;

  console.log('Progressbar Debug:', { // Debug log
    isMigrating,
    migrationId,
    completedTables,
    pendingTables,
    shouldShowProgressbar
  });

  return (
    <div className="migration-container">
      {error && (
        <div className="error-message">
          {error}
          <button onClick={clearError} className="clear-error-btn">Dismiss</button>
        </div>
      )}

      <div className="migration-panels">
        {/* Source: HBase */}
        <div className="panel source-panel">
          <div className="panel-header">
            <h3>Source: HBase</h3>
          </div>

          <div className="form-group">
            <label>Namespace:</label>
            <select value={selectedNamespace} onChange={handleNamespaceChange} disabled={isLoading}>
              <option value="">Select Namespace</option>
              {namespaces.map(ns => (
                <option key={ns} value={ns}>{ns}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Select Tables:</label>
            
            <div className="collections-list">
              {filteredTables.map(table => (
                <div key={table} className="collection-item">
                  <label>
                    <input
                      type="checkbox"
                      checked={isTableSelected(table)}
                      onChange={e => handleTableCheckboxChange(table, e.target.checked)}
                      disabled={isLoading || !selectedNamespace}
                    />
                    {/* changed */}
                     <span >{table === "All" ? "All Tables" : table}</span>
                    {/* <span>{table === "All" ? "All Tables" : table}</span> */}
                  </label>
                </div>
              ))}
            </div>
            <div className="selection-hint">
              {selectedTables.includes('All') ? 'All tables selected' : `${selectedTables.filter(t => t !== 'All').length} selected`}
            </div>
          </div>
        </div>

        {/* Target: Couchbase */}
        <div className="panel target-panel">
          <div className="panel-header">
            <h3>Target: Couchbase</h3>
          </div>

          <div className="form-group">
            <label>Bucket:</label>
            <select value={selectedBucket} onChange={e => setSelectedBucket(e.target.value)} disabled={isLoading}>
              <option value="">Select Bucket</option>
              {buckets.map(bucket => (
                <option key={bucket} value={bucket}>{bucket}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Scope:</label>
            <select value={selectedScope} onChange={handleScopeChange} disabled={isLoading || !selectedBucket}>
              <option value="">Select Scope</option>
              {scopes.map(scope => (
                <option key={scope} value={scope}>{scope}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Select Collections:</label>
            
            <div className="collections-list">
              {filteredCollections.map(collection => (
                <div key={collection} className="collection-item">
                  <label>
                    <input
                      type="checkbox"
                      checked={isCollectionSelected(collection)}
                      onChange={e => handleCollectionCheckboxChange(collection, e.target.checked)}
                      disabled={isLoading || !selectedScope}
                    />
                     {/* <span style={{ color: 'black' }}>{table === "All" ? "All Tables" : table}</span> */}
                    <span     >{collection === "All" ? "All Collections" : collection}</span>
                  </label>
                </div>
              ))}
            </div>
            <div className="selection-hint">
              {selectedCollections.includes('All') ? 'All collections selected' : `${selectedCollections.filter(c => c !== 'All').length} selected`}
            </div>
          </div>
        </div>
      </div>

      <div className="migration-controls">
        <button
          onClick={startMigration}
          disabled={
            isMigrating ||
            !selectedNamespace ||
            tablesToMigrate.length === 0 ||
            !selectedBucket ||
            !selectedScope ||
            collectionsToMigrate.length === 0 ||
            !(localStorage.getItem('jwtToken') || sessionStorage.getItem('jwtToken'))
          }
          className="migration-button"
        >
          {isMigrating ? 'Migrating...' : 'Start Migration'}
        </button>
      </div>

      {shouldShowProgressbar && (
        <HBaseProgressbar
          showProgress={true}
          migrationStarted={isMigrating}
          migrationId={migrationId}
          namespace={selectedNamespace}
          table={tablesToMigrate.length === 1 ? tablesToMigrate[0] : ''}
          tables={tablesToMigrate}
          bucket={selectedBucket}
          scope={selectedScope}
          collection={selectedCollections.includes('All') ? 'All' : (selectedCollections[0] || '')}
          selectedCollections={collectionsToMigrate}
          onMigrationEnd={handleMigrationEnd}
          completedTables={completedTables}
          pendingTables={pendingTables}
          isMultiTable={tablesToMigrate.length > 1}
        />
      )}
    </div>
  );
};

export default HBaseMigration;