// last updated code 

// import React, { useState, useEffect } from 'react';
// import './HBaseMetadata.css';

// const HBaseMetadata = ({ onMetadataFetched, demoMode = false }) => {
//   const [metadata, setMetadata] = useState({
//     totalNamespaces: 0,
//     totalTables: 0
//   });
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const [retryCount, setRetryCount] = useState(0);
//   const [hasFetched, setHasFetched] = useState(false);

//   useEffect(() => {
//     if (demoMode) {
//       // Use demo data instead of making actual API call
//       setLoading(true);
//       setTimeout(() => {
//         setMetadata({
//           totalNamespaces: 5,
//           totalTables: 24
//         });
//         setLoading(false);
//         setHasFetched(true);
        
//         if (onMetadataFetched) {
//           onMetadataFetched();
//         }
//       }, 1500); // Simulate network delay
//     } else {
//       fetchHBaseMetadata();
//     }
//   }, [retryCount, demoMode]); // Retry when retryCount changes or demoMode changes

//   const fetchHBaseMetadata = async () => {
//     try {
//       setLoading(true);
//       setError(null);
      
//       // Add timeout to prevent hanging requests
//       const controller = new AbortController();
//       const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
      
//       const response = await fetch('http://localhost:8080/api/namespaces-tables/count', {
//         signal: controller.signal
//       });
      
//       clearTimeout(timeoutId);
      
//       if (!response.ok) {
//         // Handle different HTTP error codes
//         if (response.status === 500) {
//           throw new Error('Server error: Backend service is experiencing issues');
//         } else if (response.status === 404) {
//           throw new Error('Endpoint not found: Please check the API URL');
//         } else if (response.status === 403) {
//           throw new Error('Access forbidden: Check your permissions');
//         } else {
//           throw new Error(`HTTP error! status: ${response.status}`);
//         }
//       }
      
//       const data = await response.json();
//       setMetadata(data);
//       setHasFetched(true);
      
//       // Notify parent component that metadata was fetched successfully
//       if (onMetadataFetched) {
//         onMetadataFetched();
//       }
//     } catch (err) {
//       let errorMessage = 'Failed to fetch metadata';
      
//       if (err.name === 'AbortError') {
//         errorMessage = 'Request timeout: Server took too long to respond';
//       } else if (err.message.includes('Failed to fetch')) {
//         errorMessage = 'Connection failed: Cannot reach the server. Check if the backend is running.';
//       } else {
//         errorMessage = err.message;
//       }
      
//       setError(errorMessage);
//       setHasFetched(false);
//       console.error('Error fetching HBase metadata:', err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleRetry = () => {
//     setRetryCount(prev => prev + 1);
//   };

//   // Display loading state
//   if (loading) {
//     return (
//       <div className="hbase-metadata-loading">
//         <div className="loading-spinner"></div>
//         <p>{demoMode ? "Loading demo data..." : "Fetching HBase metadata..."}</p>
//         <p className="loading-subtext">
//           {demoMode ? "Displaying sample data for demonstration" : "Connecting to backend service"}
//         </p>
//       </div>
//     );
//   }

//   // Display error state
//   if (error && !demoMode) {
//     return (
//       <div className="hbase-metadata-error">
//         <div className="error-icon">⚠️</div>
//         <h3>Failed to Load Metadata</h3>
//         <p>{error}</p>
        
//         <div className="troubleshooting-tips">
//           <h4>Troubleshooting Tips:</h4>
//           <ul>
//             <li>Ensure the backend server is running on http://localhost:8080</li>
//             <li>Check if the API endpoint /api/namespaces-tables/count exists</li>
//             <li>Verify your HBase connection in Step 1 is working</li>
//             <li>Check server logs for more details</li>
//             <li>Enable demo mode to continue without a backend</li>
//           </ul>
//         </div>
        
//         <button onClick={handleRetry} className="retry-button">
//           Retry Connection
//         </button>
        
//         <p className="retry-count">Retry attempt: {retryCount + 1}</p>
//       </div>
//     );
//   }

//   // Display success state
//   return (
//     <div className="hbase-metadata-container">
//       {demoMode && (
//         <div className="demo-banner">
//           Demo Mode: Showing sample data
//         </div>
//       )}
      
//       <div className="metadata-boxes">
//         {/* Total Namespaces Box */}
//         <div className="metadata-box namespace-box">
//           <div className="box-title">Namespaces</div>
//           <div className="box-value">{metadata.totalNamespaces}</div>
//         </div>

//         {/* Total Tables Box */}
//         <div className="metadata-box table-box">
//           <div className="box-title">Tables</div>
//           <div className="box-value">{metadata.totalTables}</div>
//         </div>
//       </div>
      
//       {/* <div className="metadata-actions">
//         <button onClick={handleRetry} className="refresh-button">
//           Refresh Data
//         </button>
//       </div> */}
//     </div>
//   );
// };

// export default HBaseMetadata;




// successfull message is not there 
import React, { useState, useEffect } from 'react';
import './HBaseMetadata.css';

const HBaseMetadata = ({ onMetadataFetched, demoMode = false }) => {
  const [metadata, setMetadata] = useState({
    totalNamespaces: 0,
    totalTables: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);
  const [hasFetched, setHasFetched] = useState(false);

  useEffect(() => {
    if (demoMode) {
      // Use demo data instead of making actual API call
      setLoading(true);
      setTimeout(() => {
        setMetadata({
          totalNamespaces: 5,
          totalTables: 24
        });
        setLoading(false);
        setHasFetched(true);
        
        if (onMetadataFetched) {
          onMetadataFetched();
        }
      }, 1500); // Simulate network delay
    } else {
      fetchHBaseMetadata();
    }
  }, [retryCount, demoMode]); // Retry when retryCount changes or demoMode changes

  // Get JWT token from localStorage
  const getAuthHeader = () => {
    const token = localStorage.getItem('jwtToken');
    if (!token) {
      throw new Error('No JWT token found. Please login first.');
    }
    return {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
  };

  const fetchHBaseMetadata = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Check if user is authenticated
      const token = localStorage.getItem('jwtToken');
      if (!token) {
        throw new Error('Please login first to fetch HBase metadata.');
      }

      const headers = getAuthHeader();
      
      // Add timeout to prevent hanging requests
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
      
      const response = await fetch('http://localhost:8080/api/namespaces-tables/count', {
        headers: headers,
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      if (!response.ok) {
        // Handle different HTTP error codes
        if (response.status === 401) {
          throw new Error('Authentication failed. Please login again.');
        } else if (response.status === 403) {
          throw new Error('Access forbidden: Check your permissions');
        } else if (response.status === 500) {
          throw new Error('Server error: Backend service is experiencing issues');
        } else if (response.status === 404) {
          throw new Error('Endpoint not found: Please check the API URL');
        } else {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
      }
      
      const data = await response.json();
      setMetadata(data);
      setHasFetched(true);
      
      // Notify parent component that metadata was fetched successfully
      if (onMetadataFetched) {
        onMetadataFetched();
      }
    } catch (err) {
      let errorMessage = 'Failed to fetch metadata';
      
      if (err.name === 'AbortError') {
        errorMessage = 'Request timeout: Server took too long to respond';
      } else if (err.message.includes('Failed to fetch')) {
        errorMessage = 'Connection failed: Cannot reach the server. Check if the backend is running.';
      } else if (err.message.includes('No JWT token') || err.message.includes('Please login')) {
        errorMessage = err.message;
        // Clear invalid token if authentication fails
        localStorage.removeItem('jwtToken');
      } else {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
      setHasFetched(false);
      console.error('Error fetching HBase metadata:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRetry = () => {
    setRetryCount(prev => prev + 1);
  };

  // Display loading state
  if (loading) {
    return (
      <div className="hbase-metadata-loading">
        <div className="loading-spinner"></div>
        <p>{demoMode ? "Loading demo data..." : "Fetching HBase metadata..."}</p>
        <p className="loading-subtext">
          {demoMode ? "Displaying sample data for demonstration" : "Connecting to backend service"}
        </p>
      </div>
    );
  }

  // Display error state
  if (error && !demoMode) {
    return (
      <div className="hbase-metadata-error">
        <div className="error-icon">⚠️</div>
        <h3>Failed to Load Metadata</h3>
        <p>{error}</p>
        
        <div className="troubleshooting-tips">
          <h4>Troubleshooting Tips:</h4>
          <ul>
            <li>Ensure the backend server is running on http://localhost:8080</li>
            <li>Check if the API endpoint /api/namespaces-tables/count exists</li>
            <li>Verify your HBase connection in Step 1 is working</li>
            <li>Check server logs for more details</li>
            <li>Enable demo mode to continue without a backend</li>
          </ul>
        </div>
        
        <button onClick={handleRetry} className="retry-button">
          Retry Connection
        </button>
        
        <p className="retry-count">Retry attempt: {retryCount + 1}</p>
      </div>
    );
  }

  // Display success state
  return (
    <div className="hbase-metadata-container">
      {demoMode && (
        <div className="demo-banner">
          Demo Mode: Showing sample data
        </div>
      )}
      
      <div className="metadata-boxes">
        {/* Total Namespaces Box */}
        <div className="metadata-box namespace-box">
          <div className="box-title">Namespaces</div>
          <div className="box-value">{metadata.totalNamespaces}</div>
        </div>

        {/* Total Tables Box */}
        <div className="metadata-box table-box">
          <div className="box-title">Tables</div>
          <div className="box-value">{metadata.totalTables}</div>
        </div>
      </div>
      
     
    </div>
  );
};

export default HBaseMetadata;




















