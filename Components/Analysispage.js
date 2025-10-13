


// import React, { useState, useEffect } from 'react';
// import axios from 'axios';
// import { useAuth0 } from '@auth0/auth0-react';
// import { useNavigate } from 'react-router-dom';
// import './Analysispage.css';

// const API_BASE = 'http://localhost:8080/api/transfer';
// const REFRESH_INTERVAL = 5000; // Refresh every 5 seconds

// const AnalysisPage = () => {
//   const { getAccessTokenSilently } = useAuth0();
//   const navigate = useNavigate();

//   const [metadata, setMetadata] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const [lastUpdated, setLastUpdated] = useState('');

//   const getAuthHeader = async () => {
//     const token = await getAccessTokenSilently();
//     return { Authorization: `Bearer ${token}` };
//   };

//   const fetchMetadata = async () => {
//     try {
//       const headers = await getAuthHeader();
//       const response = await axios.get(`${API_BASE}/metadata/mongo`, { headers });
//       setMetadata(response.data);
//       setLastUpdated(new Date().toLocaleTimeString());
//     } catch (err) {
//       setError('Failed to fetch MongoDB metadata');
//       console.error(err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     const verifyConnections = async () => {
//       const mongoUri = sessionStorage.getItem('mongoUri');
//       const couchUri = sessionStorage.getItem('couchUri');
      
//       if (!mongoUri || !couchUri) {
//         navigate('/');
//         return;
//       }
      
//       await fetchMetadata();
//     };

//     verifyConnections();

//     // Set up auto-refresh
//     const intervalId = setInterval(fetchMetadata, REFRESH_INTERVAL);

//     // Clean up interval on component unmount
//     return () => clearInterval(intervalId);
//   }, [navigate]);

//   if (loading) {
//     return <div className="loading-container">Loading metadata...</div>;
//   }

//   if (error) {
//     return <div className="error-container">{error}</div>;
//   }

//   return (
//     <div className="analysis-container">
//       {/* <h1 className="analysis-heading">SourceDatabase Migration Analysis</h1> */}
      
//       <div className="summary-row">
//         <div className="summary-card database-card">
//           <h3 className="card-heading">Databases</h3>
//           <p className="card-value">{metadata.totalDatabases}</p>
//         </div>
        
//         <div className="summary-card collection-card">
//           <h3 className="card-heading">Collections</h3>
//           <p className="card-value">{metadata.totalCollections}</p>
//         </div>
        
//         <div className="summary-card document-card">
//           <h3 className="card-heading">Documents</h3>
//           <p className="card-value">{metadata.totalDocuments.toLocaleString()}</p>
//         </div>
//       </div>

//       <div className="data-size-container">
//         <h2 className="data-size-heading">Storage Metrics</h2>
//         <div className="summary-row">
//           <div className="summary-card logical-size-card">
//             <h3 className="card-heading">Logical Data Size</h3>
//             <p className="card-value">{metadata.logicalDataSize}</p>
//           </div>
          
//           <div className="summary-card storage-size-card">
//             <h3 className="card-heading">Storage Size</h3>
//             <p className="card-value">{metadata.storageSize}</p>
//           </div>
//         </div>
//       </div>

     
//     </div>
//   );
// };

// export default AnalysisPage;





import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './Analysispage.css';
 
const API_BASE = 'http://localhost:8080/api/transfer';
const REFRESH_INTERVAL = 5000; // Refresh every 5 seconds
 
const AnalysisPage = () => {
  const navigate = useNavigate();
 
  const [metadata, setMetadata] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState('');
 
  // Get JWT from localStorage and set cookie
  const getAuthHeader = () => {
    const token = localStorage.getItem('jwtToken');
    if (!token) throw new Error('No JWT token found. Please login first.');
 
    // Set JWT in cookie
    document.cookie = `jwtToken=${token}; path=/; secure; SameSite=Strict`;
 
    return { Authorization: `Bearer ${token}` };
  };
 
  const fetchMetadata = async () => {
    try {
      const headers = getAuthHeader();
      const response = await axios.get(`${API_BASE}/metadata/mongo`, { headers });
      setMetadata(response.data);
      setLastUpdated(new Date().toLocaleTimeString());
      setError(null);
    } catch (err) {
      console.error(err);
      setError(
        err.response?.status === 401
          ? 'Authentication failed. JWT may be invalid or expired. Please login again.'
          : 'Failed to fetch MongoDB metadata'
      );
      if (err.response?.status === 401) {
        localStorage.removeItem('jwtToken');
      }
    } finally {
      setLoading(false);
    }
  };
 
  useEffect(() => {
    const verifyConnections = async () => {
      const mongoUri = sessionStorage.getItem('mongoUri');
      const couchUri = sessionStorage.getItem('couchUri');
 
      if (!mongoUri || !couchUri) {
        navigate('/');
        return;
      }
 
      await fetchMetadata();
    };
 
    verifyConnections();
 
    const intervalId = setInterval(fetchMetadata, REFRESH_INTERVAL);
 
    return () => clearInterval(intervalId);
  }, [navigate]);
 
  if (loading) {
    return <div className="loading-container">Loading metadata...</div>;
  }
 
  if (error) {
    return <div className="error-container">{error}</div>;
  }
 
  return (
    <div className="analysis-container">
      <div className="summary-row">
        <div className="summary-card database-card">
          <h3 className="card-heading">Databases</h3>
          <p className="card-value">{metadata.totalDatabases}</p>
        </div>
 
        <div className="summary-card collection-card">
          <h3 className="card-heading">Collections</h3>
          <p className="card-value">{metadata.totalCollections}</p>
        </div>
 
        <div className="summary-card document-card">
          <h3 className="card-heading">Documents</h3>
          <p className="card-value">{metadata.totalDocuments.toLocaleString()}</p>
        </div>
      </div>
 
      <div className="data-size-container">
        <h2 className="data-size-heading">Storage Metrics</h2>
        <div className="summary-row">
          <div className="summary-card logical-size-card">
            <h3 className="card-heading">Logical Data Size</h3>
            <p className="card-value">{metadata.logicalDataSize}</p>
          </div>
 
          <div className="summary-card storage-size-card">
            <h3 className="card-heading">Storage Size</h3>
            <p className="card-value">{metadata.storageSize}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
 
export default AnalysisPage;