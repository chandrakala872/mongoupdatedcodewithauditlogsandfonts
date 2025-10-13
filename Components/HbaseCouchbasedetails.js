// last updated code 

// import React, { useState, useEffect } from "react";
// import axios from "axios";
// import { useAuth0 } from "@auth0/auth0-react";

// const API_BASE = "http://localhost:8080/api";

// const HbaseCouchbasedetails = ({ onCouchConnected }) => {
//   const { getAccessTokenSilently } = useAuth0();

//   const [connectionString, setConnectionString] = useState("");
//   const [username, setUsername] = useState("");
//   const [password, setPassword] = useState("");
//   const [connected, setConnected] = useState(false);
//   const [error, setError] = useState("");
//   const [loading, setLoading] = useState(false);

//   useEffect(() => {
//     console.log("User input - Connection String:", connectionString);
//   }, [connectionString]);
//   useEffect(() => {
//     console.log("User input - Username:", username);
//   }, [username]);
//   useEffect(() => {
//     console.log("User input - Password:", password);
//   }, [password]);

//   const getAuthHeader = async () => {
//     const token = await getAccessTokenSilently();
//     return {
//       Authorization: `Bearer ${token}`,
//       'Content-Type': 'application/json'
//     };
//   };

//   const connectCouchbase = async () => {
//     try {
//       const headers = await getAuthHeader();
//       console.log("Sending to backend:", {
//         connectionString,
//         username,
//         password: "***" // Mask password
//       });

//       const response = await axios.post(
//         `${API_BASE}/couchbase/connect`,
//         {
//           connectionString,
//           username,
//           password,
//         },
//         { headers }
//       );

//       if (response.status >= 200 && response.status < 300) {
//         setConnected(true);
//         if (onCouchConnected) onCouchConnected();
//         setError("");
//         console.log("✅ Backend connection successful");
//         return true;
//       } else {
//         throw new Error(`Server returned status: ${response.status}`);
//       }
//     } catch (err) {
//       const errorMessage = err.response?.data?.message ||
//                            err.response?.statusText ||
//                            err.message ||
//                            "Failed to connect to Couchbase. Please check your credentials and try again.";
//       setError(errorMessage);
//       setConnected(false);
//       console.error("❌ Backend connection failed:", errorMessage);
//       throw err;
//     }
//   };

//   const handleConnect = async () => {
//     if (!connectionString || !username || !password) {
//       setError("Please fill all required fields.");
//       console.log("❌ Validation failed: Missing required fields");
//       return;
//     }

//     try {
//       setError("");
//       setLoading(true);
//       console.log("🔄 Attempting to connect to Couchbase...");
//       await connectCouchbase();
//     } catch (err) {
//       console.error("Connection error:", err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     setError("");
//   }, [connectionString, username, password]);

//   return (
//     <div className="couchbase-connection-container">
//       {/* <h3>Couchbase Connection</h3> */}
      
//       <div className="form-group">
//         <label htmlFor="connectionString">Connection String:</label>
//         <input
//           id="connectionString"
//           type="text"
//           placeholder="Enter Couchbase Connection String"
//           value={connectionString}
//           onChange={(e) => setConnectionString(e.target.value)}
//           disabled={connected || loading}
//         />
//       </div>
      
//       <div className="form-group">
//         <label htmlFor="username">Username:</label>
//         <input
//           id="username"
//           type="text"
//           placeholder="Enter Username"
//           value={username}
//           onChange={(e) => setUsername(e.target.value)}
//           disabled={connected || loading}
//         />
//       </div>
      
//       <div className="form-group">
//         <label htmlFor="password">Password:</label>
//         <input
//           id="password"
//           type="password"
//           placeholder="Enter Password"
//           value={password}
//           onChange={(e) => setPassword(e.target.value)}
//           disabled={connected || loading}
//         />
//       </div>
      
//       <div style={{ display: 'flex', justifyContent: 'center' }}>
//         <button
//           onClick={handleConnect}
//           disabled={connected || loading}
//           className={connected ? "connected" : "connect"}
//           style={{
//             padding: '12px 24px',
//             fontSize: '16px',
//             color: 'white',
//             border: 'none',
//             borderRadius: '6px',
//             cursor: connected || loading ? 'not-allowed' : 'pointer',
//             opacity: connected || loading ? 0.6 : 1,
//             transition: 'all 0.3s ease'
//           }}
//         >
//           {loading ? "Connecting..." : connected ? "Connected to Couchbase" : "Connect to Couchbase"}
//         </button>
//       </div>
      
//       {error && (
//         <div className="error-message">
//           Error: {error}
//         </div>
//       )}
//     </div>
//   );
// };

// export default HbaseCouchbasedetails;





// it is working with jwt but successfully messaage i want 
// import React, { useState, useEffect } from "react";
// import axios from "axios";

// const API_BASE = "http://localhost:8080/api";

// const HbaseCouchbasedetails = ({ onCouchConnected }) => {
//   const [connectionString, setConnectionString] = useState("");
//   const [username, setUsername] = useState("");
//   const [password, setPassword] = useState("");
//   const [connected, setConnected] = useState(false);
//   const [error, setError] = useState("");
//   const [loading, setLoading] = useState(false);

//   useEffect(() => {
//     console.log("User input - Connection String:", connectionString);
//   }, [connectionString]);
  
//   useEffect(() => {
//     console.log("User input - Username:", username);
//   }, [username]);
  
//   useEffect(() => {
//     console.log("User input - Password:", password);
//   }, [password]);

//   // Get JWT token from localStorage instead of Auth0
//   const getAuthHeader = () => {
//     const token = localStorage.getItem('jwtToken');
//     console.log('🔐 JWT Token for Couchbase:', token ? 'Token found' : 'No token');
    
//     if (!token) {
//       throw new Error('No JWT token found. Please login first.');
//     }
    
//     return {
//       Authorization: `Bearer ${token}`,
//       'Content-Type': 'application/json'
//     };
//   };

//   const connectCouchbase = async () => {
//     try {
//       const headers = getAuthHeader();
//       console.log("📤 Sending to backend:", {
//         connectionString,
//         username,
//         password: "***" // Mask password
//       });

//       const response = await axios.post(
//         `${API_BASE}/couchbase/connect`,
//         {
//           connectionString,
//           username,
//           password,
//         },
//         { headers }
//       );

//       if (response.status >= 200 && response.status < 300) {
//         setConnected(true);
//         if (onCouchConnected) onCouchConnected();
//         setError("");
//         console.log("✅ Couchbase connection successful");
//         return true;
//       } else {
//         throw new Error(`Server returned status: ${response.status}`);
//       }
//     } catch (err) {
//       console.error('❌ Couchbase connection failed:', err);
      
//       let errorMessage = "Failed to connect to Couchbase. Please check your credentials and try again.";
      
//       if (err.response) {
//         // Server responded with error status
//         if (err.response.status === 401) {
//           errorMessage = 'Authentication failed. JWT token may be invalid or expired. Please login again.';
//           localStorage.removeItem('jwtToken');
//         } else if (err.response.status === 403) {
//           errorMessage = 'Access denied. You do not have permission to connect to Couchbase.';
//         } else {
//           errorMessage = err.response?.data?.message || 
//                         err.response?.statusText || 
//                         `Server error: ${err.response.status}`;
//         }
//       } else if (err.request) {
//         errorMessage = 'No response from server. Please check if backend is running and CORS is configured.';
//       } else if (err.message.includes('No JWT token')) {
//         errorMessage = err.message;
//       } else {
//         errorMessage = err.message || "Failed to connect to Couchbase.";
//       }
      
//       setError(errorMessage);
//       setConnected(false);
//       throw err;
//     }
//   };

//   const handleConnect = async () => {
//     // First check if user is authenticated
//     const token = localStorage.getItem('jwtToken');
//     if (!token) {
//       setError("Please login first to connect to Couchbase.");
//       console.log("❌ No JWT token found");
//       return;
//     }

//     if (!connectionString || !username || !password) {
//       setError("Please fill all required fields.");
//       console.log("❌ Validation failed: Missing required fields");
//       return;
//     }

//     try {
//       setError("");
//       setLoading(true);
//       console.log("🔄 Attempting to connect to Couchbase with JWT authentication...");
//       await connectCouchbase();
//     } catch (err) {
//       console.error("Connection error:", err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     setError("");
//   }, [connectionString, username, password]);

//   return (
//     <div className="couchbase-connection-container">
//       {/* <h3>Couchbase Connection</h3> */}
      
//       <div className="form-group">
//         <label htmlFor="connectionString">Connection String:</label>
//         <input
//           id="connectionString"
//           type="text"
//           placeholder="Enter Couchbase Connection String"
//           value={connectionString}
//           onChange={(e) => setConnectionString(e.target.value)}
//           disabled={connected || loading}
//         />
//       </div>
      
//       <div className="form-group">
//         <label htmlFor="username">Username:</label>
//         <input
//           id="username"
//           type="text"
//           placeholder="Enter Username"
//           value={username}
//           onChange={(e) => setUsername(e.target.value)}
//           disabled={connected || loading}
//         />
//       </div>
      
//       <div className="form-group">
//         <label htmlFor="password">Password:</label>
//         <input
//           id="password"
//           type="password"
//           placeholder="Enter Password"
//           value={password}
//           onChange={(e) => setPassword(e.target.value)}
//           disabled={connected || loading}
//         />
//       </div>
      
//       <div style={{ display: 'flex', justifyContent: 'center' }}>
//         <button
//           onClick={handleConnect}
//           disabled={connected || loading}
//           className={connected ? "connected" : "connect"}
//           style={{
//             padding: '12px 24px',
//             fontSize: '16px',
//             color: 'white',
//             border: 'none',
//             borderRadius: '6px',
//             cursor: connected || loading ? 'not-allowed' : 'pointer',
//             opacity: connected || loading ? 0.6 : 1,
//             transition: 'all 0.3s ease'
//           }}
//         >
//           {loading ? "Connecting..." : connected ? "Connected to Couchbase" : "Connect to Couchbase"}
//         </button>
//       </div>
      
//       {error && (
//         <div className="error-message">
//           Error: {error}
//         </div>
//       )}
//     </div>
//   );
// };

// export default HbaseCouchbasedetails;





import React, { useState, useEffect } from "react";
import axios from "axios";

const API_BASE = "http://localhost:8080/api";

const HbaseCouchbasedetails = ({ onCouchConnected }) => {
  const [connectionString, setConnectionString] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    console.log("User input - Connection String:", connectionString);
  }, [connectionString]);
  
  useEffect(() => {
    console.log("User input - Username:", username);
  }, [username]);
  
  useEffect(() => {
    console.log("User input - Password:", password);
  }, [password]);

  // Get JWT token from localStorage instead of Auth0
  const getAuthHeader = () => {
    const token = localStorage.getItem('jwtToken');
    console.log('🔐 JWT Token for Couchbase:', token ? 'Token found' : 'No token');
    
    if (!token) {
      throw new Error('No JWT token found. Please login first.');
    }
    
    return {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
  };

  const connectCouchbase = async () => {
    try {
      const headers = getAuthHeader();
      console.log("📤 Sending to backend:", {
        connectionString,
        username,
        password: "***" // Mask password
      });

      const response = await axios.post(
        `${API_BASE}/couchbase/connect`,
        {
          connectionString,
          username,
          password,
        },
        { headers }
      );

      if (response.status >= 200 && response.status < 300) {
        setConnected(true);
        setSuccessMessage("✅ Successfully connected to Couchbase");
        if (onCouchConnected) onCouchConnected();
        setError("");
        console.log("✅ Couchbase connection successful");
        return true;
      } else {
        throw new Error(`Server returned status: ${response.status}`);
      }
    } catch (err) {
      console.error('❌ Couchbase connection failed:', err);
      setSuccessMessage(""); // Clear success message on error
      
      let errorMessage = "Failed to connect to Couchbase. Please check your credentials and try again.";
      
      if (err.response) {
        // Server responded with error status
        if (err.response.status === 401) {
          errorMessage = 'Authentication failed. JWT token may be invalid or expired. Please login again.';
          localStorage.removeItem('jwtToken');
        } else if (err.response.status === 403) {
          errorMessage = 'Access denied. You do not have permission to connect to Couchbase.';
        } else {
          errorMessage = err.response?.data?.message || 
                        err.response?.statusText || 
                        `Server error: ${err.response.status}`;
        }
      } else if (err.request) {
        errorMessage = 'No response from server. Please check if backend is running and CORS is configured.';
      } else if (err.message.includes('No JWT token')) {
        errorMessage = err.message;
      } else {
        errorMessage = err.message || "Failed to connect to Couchbase.";
      }
      
      setError(errorMessage);
      setConnected(false);
      throw err;
    }
  };

  const handleConnect = async () => {
    // First check if user is authenticated
    const token = localStorage.getItem('jwtToken');
    if (!token) {
      setError("Please login first to connect to Couchbase.");
      setSuccessMessage(""); // Clear success message
      console.log("❌ No JWT token found");
      return;
    }

    if (!connectionString || !username || !password) {
      setError("Please fill all required fields.");
      setSuccessMessage(""); // Clear success message
      console.log("❌ Validation failed: Missing required fields");
      return;
    }

    try {
      setError("");
      setSuccessMessage(""); // Clear previous success message
      setLoading(true);
      console.log("🔄 Attempting to connect to Couchbase with JWT authentication...");
      await connectCouchbase();
    } catch (err) {
      console.error("Connection error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setError("");
    // Don't clear success message here as we want it to persist
  }, [connectionString, username, password]);

  return (
    <div className="couchbase-connection-container" style={{ width: '100%' }}>
      
      <div className="form-group">
        <label htmlFor="connectionString">Connection String:</label>
        <input
          id="connectionString"
          type="text"
          placeholder="Enter Couchbase Connection String"
          value={connectionString}
          onChange={(e) => setConnectionString(e.target.value)}
          disabled={connected || loading}
        />
      </div>
      
      <div className="form-group">
        <label htmlFor="username">Username:</label>
        <input
          id="username"
          type="text"
          placeholder="Enter Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          disabled={connected || loading}
        />
      </div>
      
      <div className="form-group">
        <label htmlFor="password">Password:</label>
        <input
          id="password"
          type="password"
          placeholder="Enter Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          disabled={connected || loading}
        />
      </div>
      
      <div className="button-container">
        <button
          onClick={handleConnect}
          disabled={connected || loading}
          className={connected ? "connect-button connected" : loading ? "connect-button connecting" : "connect-button"}
        >
          {loading ? "Connecting..." : connected ? "Connected to Couchbase" : "Connect to Couchbase"}
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="alert alert-error">
          <strong>Connection Error:</strong> {error}
        </div>
      )}

      {/* Success Message */}
      {successMessage && (
        <div className="alert alert-success" style={{ 
          color: 'green', 
          marginTop: '10px',
          padding: '10px',
          borderRadius: '4px',
          fontWeight: 'bold'
        }}>
          {successMessage}
        </div>
      )}
    </div>
  );
};

export default HbaseCouchbasedetails;