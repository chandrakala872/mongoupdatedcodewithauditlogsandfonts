


// // mongoCouchbase connection
// import React, { useState, useEffect } from "react";
// import axios from "axios";
// import { useAuth0 } from "@auth0/auth0-react";
 
// const API_BASE = "http://localhost:8080/api/transfer";
 
// const fileToBase64 = (file) => {
//   return new Promise((resolve, reject) => {
//     const reader = new FileReader();
//     reader.onload = () => resolve(reader.result.split(",")[1]);
//     reader.onerror = reject;
//     reader.readAsDataURL(file);
//   });
// };
 
// const CouchbaseConnection1 = ({ onCouchConnected }) => {
//   const { getAccessTokenSilently } = useAuth0();
 
//   const [couchCert, setCouchCert] = useState(null);
//   const [couchUri, setCouchUri] = useState("");
//   const [username, setUsername] = useState("");
//   const [password, setPassword] = useState("");
//   const [bucketName, setBucketName] = useState("");
//   const [connected, setConnected] = useState(false);
//   const [error, setError] = useState("");
 
//   const getAuthHeader = async () => {
//     const token = await getAccessTokenSilently();
//     return { Authorization: `Bearer ${token}` };
//   };
 
//   const uploadCouchCert = async () => {
//     const headers = await getAuthHeader();
//     const formData = new FormData();
//     formData.append("certificate", couchCert);
//     await axios.post(`${API_BASE}/upload/couchbase-certificate`, formData, { headers });
//   };
 
//   const connectCouchbase = async () => {
//     const headers = await getAuthHeader();
//     await axios.post(
//       `${API_BASE}/connect-couchbase`,
//       { connectionString: couchUri, username, password, bucketName },
//       { headers }
//     );
//     setConnected(true);
//     onCouchConnected(); // notify parent
//   };
 
//   const handleConnect = async () => {
//     if (!couchCert || !couchUri || !username || !password || !bucketName) {
//       setError("⚠️ Please fill all fields and upload certificate.");
//       return;
//     }
 
//     try {
//       setError("");
//       await uploadCouchCert();
//       await connectCouchbase();
 
//       // Convert cert to base64 for storage
//       const couchCertBase64 = await fileToBase64(couchCert);
//       sessionStorage.setItem("couchUri", couchUri);
//       sessionStorage.setItem("couchCert", couchCertBase64);
//       sessionStorage.setItem("username", username);
//       sessionStorage.setItem("password", password);
//       sessionStorage.setItem("bucketName", bucketName);
//     } catch (err) {
//       setError("Failed to connect. Please check Couchbase details.");
//       setConnected(false);
//     }
//   };
 
//   // clear error on input change
//   useEffect(() => {
//     setError("");
//   }, [couchCert, couchUri, username, password, bucketName]);
 
//   return (
//   <div style={{ border: '1px solid #ccc', padding: 20, borderRadius: 8 }}>
//     {/* <h3>Connect to Couchbase</h3> */}
 
//     {/* Certificate File Input */}
//     <label htmlFor="couchCert"><strong>Choose Certificate File:</strong></label>
//     <input
//       id="couchCert"
//       type="file"
//       accept=".pem,.crt"
//       onChange={(e) => setCouchCert(e.target.files[0])}
//       disabled={connected}
//       style={{ display: 'block', marginTop: 4, marginBottom: 12 }}
//     />
 
//     {/* Couchbase Host */}
//     <label htmlFor="couchUri"><strong>Couchbase Host:</strong></label>
//     <input
//       id="couchUri"
//       type="text"
//       placeholder="e.g., couchbase://localhost"
//       value={couchUri}
//       onChange={(e) => setCouchUri(e.target.value)}
//       disabled={connected}
//       style={{ width: '100%', marginTop: 4, marginBottom: 12 }}
//     />
 
//     {/* Username */}
//     <label htmlFor="username"><strong>Username:</strong></label>
//     <input
//       id="username"
//       type="text"
//       placeholder="Enter Username"
//       value={username}
//       onChange={(e) => setUsername(e.target.value)}
//       disabled={connected}
//       style={{ width: '100%', marginTop: 4, marginBottom: 12 }}
//     />
 
//     {/* Password */}
//     <label htmlFor="password"><strong>Password:</strong></label>
//     <input
//       id="password"
//       type="password"
//       placeholder="Enter Password"
//       value={password}
//       onChange={(e) => setPassword(e.target.value)}
//       disabled={connected}
//       style={{ width: '100%', marginTop: 4, marginBottom: 12 }}
//     />
 
//     {/* Bucket Name */}
//     <label htmlFor="bucketName">Bucket Name:</label>
 
//     <input
//       id="bucketName"
//       type="text"
//       placeholder="Enter Bucket Name"
//       value={bucketName}
//       onChange={(e) => setBucketName(e.target.value)}
//       disabled={connected}
//       style={{ width: '100%', marginTop: 4, marginBottom: 8 }}
//     />
 
//     {/* Connect Button */}
//     <button onClick={handleConnect} disabled={connected} style={{ marginBottom: 8 }}>
//       {connected ? 'Connected' : 'Upload & Connect'}
//     </button>
 
//     {/* Error Message */}
//     {error && <div style={{ color: 'red', marginTop: 8 }}>{error}</div>}
//   </div>
// );
// };
 
// export default CouchbaseConnection1;








// mongoCouchbase connection with jwt
// import React, { useState, useEffect } from "react";
// import axios from "axios";

// const API_BASE = "http://localhost:8080/api/transfer";

// const fileToBase64 = (file) => {
//   return new Promise((resolve, reject) => {
//     const reader = new FileReader();
//     reader.onload = () => resolve(reader.result.split(",")[1]);
//     reader.onerror = reject;
//     reader.readAsDataURL(file);
//   });
// };

// const CouchbaseConnection1 = ({ onCouchConnected }) => {
//   const [couchCert, setCouchCert] = useState(null);
//   const [couchUri, setCouchUri] = useState("");
//   const [username, setUsername] = useState("");
//   const [password, setPassword] = useState("");
//   const [bucketName, setBucketName] = useState("");
//   const [connected, setConnected] = useState(false);
//   const [error, setError] = useState("");
//   const [isConnecting, setIsConnecting] = useState(false);
//   const [successMessage, setSuccessMessage] = useState("");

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

//   // Get multipart headers for file upload - EXACTLY LIKE MONGODB
//   const getMultipartAuthHeader = () => {
//     const token = localStorage.getItem('jwtToken');
    
//     if (!token) {
//       throw new Error('No JWT token found. Please login first.');
//     }
    
//     return {
//       Authorization: `Bearer ${token}`,
//       'Content-Type': 'multipart/form-data'
//     };
//   };

//   const uploadCouchCert = async () => {
//     const headers = getMultipartAuthHeader();
//     const formData = new FormData();
//     formData.append("certificate", couchCert);
    
//     console.log('📤 Uploading Couchbase certificate...');
//     console.log('🔐 Using JWT Token for authentication');
    
//     await axios.post(`${API_BASE}/upload/couchbase-certificate`, formData, { 
//       headers,
//       timeout: 10000 
//     });
//   };

//   const connectCouchbase = async () => {
//     const headers = getAuthHeader();
    
//     console.log('🚀 Sending Couchbase connection request...');
//     console.log('📤 API Endpoint:', `${API_BASE}/connect-couchbase`);
//     console.log('🔐 Using JWT Token for authentication');
//     console.log('📦 Request Body:', { connectionString: couchUri, username, password: '***', bucketName });
    
//     await axios.post(
//       `${API_BASE}/connect-couchbase`,
//       { connectionString: couchUri, username, password, bucketName },
//       { 
//         headers,
//         timeout: 15000 
//       }
//     );
//   };

//   const handleConnect = async () => {
//     // First, check if user has JWT token (is logged in)
//     const token = localStorage.getItem('jwtToken');
//     if (!token) {
//       setError('Please login first to connect to Couchbase. No authentication token found.');
//       setSuccessMessage("");
//       return;
//     }

//     if (!couchCert || !couchUri || !username || !password || !bucketName) {
//       setError("⚠️ Please fill all fields and upload certificate.");
//       setSuccessMessage("");
//       return;
//     }

//     setIsConnecting(true);
//     setError("");
//     setSuccessMessage("");

//     try {
//       await uploadCouchCert();
//       await connectCouchbase();

//       setConnected(true);
//       setError(null);
//       setSuccessMessage("✅ Successfully connected to Couchbase");

//       // Convert cert to base64 for storage
//       const couchCertBase64 = await fileToBase64(couchCert);
//       sessionStorage.setItem("couchUri", couchUri);
//       sessionStorage.setItem("couchCert", couchCertBase64);
//       sessionStorage.setItem("username", username);
//       sessionStorage.setItem("password", password);
//       sessionStorage.setItem("bucketName", bucketName);

//       console.log('💾 Couchbase connection details saved to session storage');

//       // Notify parent
//       if (onCouchConnected) {
//         onCouchConnected({
//           connected: true,
//           details: { couchUri, username, bucketName },
//           response: { message: "Couchbase connected successfully" }
//         });
//       }

//     } catch (err) {
//       console.error('❌ Couchbase setup failed:', err);
//       setSuccessMessage("");
      
//       let errorMessage = 'Failed to connect to Couchbase';
      
//       if (err.response) {
//         console.log('📡 Server Response Status:', err.response.status);
//         console.log('📡 Server Response Data:', err.response.data);
        
//         if (err.response.status === 401) {
//           errorMessage = 'Authentication failed. JWT token may be invalid or expired. Please login again.';
//           localStorage.removeItem('jwtToken');
//         } else if (err.response.status === 403) {
//           errorMessage = 'Access denied. You do not have permission to connect to Couchbase.';
//         } else if (err.response.status === 404) {
//           errorMessage = 'API endpoint not found (404). Please check if the Couchbase endpoints exist.';
//         } else if (err.response.status === 500) {
//           errorMessage = 'Server error. Please check backend logs for more details.';
//         } else {
//           errorMessage = `Server error: ${err.response.status} - ${JSON.stringify(err.response.data)}`;
//         }
//       } else if (err.request) {
//         console.log('❌ No response received from server');
//         errorMessage = 'No response from server. Please check: 1) Backend is running, 2) CORS is configured, 3) Network connectivity';
//       } else if (err.code === 'ECONNABORTED') {
//         errorMessage = 'Request timeout. Couchbase connection might be taking too long.';
//       } else if (err.message.includes('No JWT token')) {
//         errorMessage = err.message;
//       } else {
//         errorMessage = err.message || 'Unknown error occurred';
//       }
      
//       setError(errorMessage);
//       setConnected(false);

//       if (onCouchConnected) {
//         onCouchConnected({
//           connected: false,
//           error: errorMessage
//         });
//       }
//     } finally {
//       setIsConnecting(false);
//     }
//   };

//   // Clear errors on input change
//   useEffect(() => {
//     setError("");
//     setSuccessMessage("");
//   }, [couchCert, couchUri, username, password, bucketName]);

//   // Check authentication status
//   const isAuthenticated = localStorage.getItem('jwtToken') !== null;

//   return (
//     <div style={{ border: '1px solid #ccc', padding: 20, borderRadius: 8 }}>
//       {/* <h3>Connect to Couchbase</h3> */}

//       {/* Certificate File Input */}
//       <label htmlFor="couchCert"><strong>Choose Certificate File:</strong></label>
//       <input
//         id="couchCert"
//         type="file"
//         accept=".pem,.crt"
//         onChange={(e) => setCouchCert(e.target.files[0])}
//         disabled={connected || isConnecting}
//         style={{ display: 'block', marginTop: 4, marginBottom: 12 }}
//       />

//       {/* Couchbase Host */}
//       <label htmlFor="couchUri"><strong>Couchbase Host:</strong></label>
//       <input
//         id="couchUri"
//         type="text"
//         placeholder="e.g., couchbase://localhost"
//         value={couchUri}
//         onChange={(e) => setCouchUri(e.target.value)}
//         disabled={connected || isConnecting}
//         style={{ width: '100%', marginTop: 4, marginBottom: 12 }}
//       />

//       {/* Username */}
//       <label htmlFor="username"><strong>Username:</strong></label>
//       <input
//         id="username"
//         type="text"
//         placeholder="Enter Username"
//         value={username}
//         onChange={(e) => setUsername(e.target.value)}
//         disabled={connected || isConnecting}
//         style={{ width: '100%', marginTop: 4, marginBottom: 12 }}
//       />

//       {/* Password */}
//       <label htmlFor="password"><strong>Password:</strong></label>
//       <input
//         id="password"
//         type="password"
//         placeholder="Enter Password"
//         value={password}
//         onChange={(e) => setPassword(e.target.value)}
//         disabled={connected || isConnecting}
//         style={{ width: '100%', marginTop: 4, marginBottom: 12 }}
//       />

//       {/* Bucket Name */}
//       <label htmlFor="bucketName">Bucket Name:</label>

//       <input
//         id="bucketName"
//         type="text"
//         placeholder="Enter Bucket Name"
//         value={bucketName}
//         onChange={(e) => setBucketName(e.target.value)}
//         disabled={connected || isConnecting}
//         style={{ width: '100%', marginTop: 4, marginBottom: 8 }}
//       />

//       {/* Connect Button */}
//       <button 
//         onClick={handleConnect} 
//         disabled={connected || isConnecting || !isAuthenticated} 
//         style={{ marginBottom: 8 }}
//       >
//         {isConnecting ? 'Connecting...' : 
//          connected ? 'Connected to Couchbase' : 
//          !isAuthenticated ? 'Please Login First' : 'Upload & Connect to Couchbase'}
//       </button>

//       {/* Error Message */}
//       {error && (
//         <div style={{ color: 'red', marginTop: 8 }}>
//           <strong>Connection Error:</strong> {error}
//         </div>
//       )}

//       {/* Success Message - EXACTLY LIKE MONGODB */}
//       {successMessage && (
//         <div style={{ 
//           color: 'green', 
//           marginTop: 8,
//           padding: '10px',
//           // backgroundColor: '#f0fff0',
//           // border: '1px solid #d4edda',
//           borderRadius: '4px'
//         }}>
//           {successMessage}
//         </div>
//       )}
//     </div>
//   );
// };

// export default CouchbaseConnection1;








// these component is working with the stylings also 

import React, { useState, useEffect } from "react";
import axios from "axios";
import "./CouchbaseConnection1.css"; // Import the CSS file

const API_BASE = "http://localhost:8080/api/transfer";

const fileToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(",")[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

const CouchbaseConnection1 = ({ onCouchConnected }) => {
  const [couchCert, setCouchCert] = useState(null);
  const [couchUri, setCouchUri] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [bucketName, setBucketName] = useState("");
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState("");
  const [isConnecting, setIsConnecting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [validationErrors, setValidationErrors] = useState({});

  // Get JWT token from localStorage for authentication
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

  // Get multipart headers for file upload
  const getMultipartAuthHeader = () => {
    const token = localStorage.getItem('jwtToken');
    
    if (!token) {
      throw new Error('No JWT token found. Please login first.');
    }
    
    return {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'multipart/form-data'
    };
  };

  // Validate form inputs
  const validateForm = () => {
    const errors = {};
    
    if (!couchCert) errors.couchCert = "Certificate file is required";
    if (!couchUri) errors.couchUri = "Couchbase host is required";
    if (!username) errors.username = "Username is required";
    if (!password) errors.password = "Password is required";
    if (!bucketName) errors.bucketName = "Bucket name is required";
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const uploadCouchCert = async () => {
    const headers = getMultipartAuthHeader();
    const formData = new FormData();
    formData.append("certificate", couchCert);
    
    console.log('📤 Uploading Couchbase certificate...');
    console.log('🔐 Using JWT Token for authentication');
    
    await axios.post(`${API_BASE}/upload/couchbase-certificate`, formData, { 
      headers,
      timeout: 10000 
    });
  };

  const connectCouchbase = async () => {
    const headers = getAuthHeader();
    
    console.log('🚀 Sending Couchbase connection request...');
    console.log('📤 API Endpoint:', `${API_BASE}/connect-couchbase`);
    console.log('🔐 Using JWT Token for authentication');
    console.log('📦 Request Body:', { connectionString: couchUri, username, password: '***', bucketName });
    
    await axios.post(
      `${API_BASE}/connect-couchbase`,
      { connectionString: couchUri, username, password, bucketName },
      { 
        headers,
        timeout: 15000 
      }
    );
  };

  const handleConnect = async () => {
    // First, check if user has JWT token (is logged in)
    const token = localStorage.getItem('jwtToken');
    if (!token) {
      setError('Please login first to connect to Couchbase. No authentication token found.');
      setSuccessMessage("");
      return;
    }

    // Validate form inputs
    const isValid = validateForm();
    if (!isValid) {
      setError("⚠️ Please fix the validation errors below");
      setSuccessMessage("");
      return;
    }

    setIsConnecting(true);
    setError("");
    setSuccessMessage("");

    try {
      await uploadCouchCert();
      await connectCouchbase();

      setConnected(true);
      setError(null);
      setSuccessMessage("✅ Successfully connected to Couchbase");

      // Convert cert to base64 for storage
      const couchCertBase64 = await fileToBase64(couchCert);
      sessionStorage.setItem("couchUri", couchUri);
      sessionStorage.setItem("couchCert", couchCertBase64);
      sessionStorage.setItem("username", username);
      sessionStorage.setItem("password", password);
      sessionStorage.setItem("bucketName", bucketName);

      console.log('💾 Couchbase connection details saved to session storage');

      // Notify parent
      if (onCouchConnected) {
        onCouchConnected({
          connected: true,
          details: { couchUri, username, bucketName },
          response: { message: "Couchbase connected successfully" }
        });
      }

    } catch (err) {
      console.error('❌ Couchbase setup failed:', err);
      setSuccessMessage("");
      
      let errorMessage = 'Failed to connect to Couchbase';
      
      if (err.response) {
        console.log('📡 Server Response Status:', err.response.status);
        console.log('📡 Server Response Data:', err.response.data);
        
        if (err.response.status === 401) {
          errorMessage = 'Authentication failed. JWT token may be invalid or expired. Please login again.';
          localStorage.removeItem('jwtToken');
        } else if (err.response.status === 403) {
          errorMessage = 'Access denied. You do not have permission to connect to Couchbase.';
        } else if (err.response.status === 404) {
          errorMessage = 'API endpoint not found (404). Please check if the Couchbase endpoints exist.';
        } else if (err.response.status === 500) {
          errorMessage = 'Server error. Please check backend logs for more details.';
        } else {
          errorMessage = `Server error: ${err.response.status} - ${JSON.stringify(err.response.data)}`;
        }
      } else if (err.request) {
        console.log('❌ No response received from server');
        errorMessage = 'No response from server. Please check: 1) Backend is running, 2) CORS is configured, 3) Network connectivity';
      } else if (err.code === 'ECONNABORTED') {
        errorMessage = 'Request timeout. Couchbase connection might be taking too long.';
      } else if (err.message.includes('No JWT token')) {
        errorMessage = err.message;
      } else {
        errorMessage = err.message || 'Unknown error occurred';
      }
      
      setError(errorMessage);
      setConnected(false);

      if (onCouchConnected) {
        onCouchConnected({
          connected: false,
          error: errorMessage
        });
      }
    } finally {
      setIsConnecting(false);
    }
  };

  // Clear errors on input change
  useEffect(() => {
    setError("");
    setValidationErrors({});
    setSuccessMessage("");
  }, [couchCert, couchUri, username, password, bucketName]);

  // Check authentication status
  const isAuthenticated = localStorage.getItem('jwtToken') !== null;

  return (
    <div className="couchbase-connection-container">
      {/* <h3 className="couchbase-connection-title">Couchbase Connection</h3> */}

      {/* Certificate File Input */}
      <div className="couchbase-form-group">
        <label htmlFor="couchCert" className="couchbase-form-label">
          Choose Certificate File:
        </label>
        <input
          id="couchCert"
          type="file"
          accept=".pem,.crt"
          onChange={(e) => setCouchCert(e.target.files[0])}
          disabled={connected || isConnecting}
          className="couchbase-form-input"
        />
        {validationErrors.couchCert && (
          <div className="couchbase-error-message">
            {validationErrors.couchCert}
          </div>
        )}
      </div>

      {/* Couchbase Host */}
      <div className="couchbase-form-group">
        <label htmlFor="couchUri" className="couchbase-form-label">
          Couchbase Host:
        </label>
        <input
          id="couchUri"
          type="text"
          placeholder="e.g., couchbase://localhost"
          value={couchUri}
          onChange={(e) => setCouchUri(e.target.value)}
          disabled={connected || isConnecting}
          className="couchbase-form-input"
        />
        {validationErrors.couchUri && (
          <div className="couchbase-error-message">
            {validationErrors.couchUri}
          </div>
        )}
      </div>

      {/* Username */}
      <div className="couchbase-form-group">
        <label htmlFor="username" className="couchbase-form-label">
          Username:
        </label>
        <input
          id="username"
          type="text"
          placeholder="Enter Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          disabled={connected || isConnecting}
          className="couchbase-form-input"
        />
        {validationErrors.username && (
          <div className="couchbase-error-message">
            {validationErrors.username}
          </div>
        )}
      </div>

      {/* Password */}
      <div className="couchbase-form-group">
        <label htmlFor="password" className="couchbase-form-label">
          Password:
        </label>
        <input
          id="password"
          type="password"
          placeholder="Enter Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          disabled={connected || isConnecting}
          className="couchbase-form-input"
        />
        {validationErrors.password && (
          <div className="couchbase-error-message">
            {validationErrors.password}
          </div>
        )}
      </div>

      {/* Bucket Name */}
      <div className="couchbase-form-group">
        <label htmlFor="bucketName" className="couchbase-form-label">
          Bucket Name:
        </label>
        <input
          id="bucketName"
          type="text"
          placeholder="Enter Bucket Name"
          value={bucketName}
          onChange={(e) => setBucketName(e.target.value)}
          disabled={connected || isConnecting}
          className="couchbase-form-input"
        />
        {validationErrors.bucketName && (
          <div className="couchbase-error-message">
            {validationErrors.bucketName}
          </div>
        )}
      </div>

      {/* Connect Button */}
      <div className="couchbase-button-container">
        <button
          onClick={handleConnect}
          disabled={connected || isConnecting || !isAuthenticated}
          className={`couchbase-connect-button ${
            connected ? 'connected' : ''
          } ${isConnecting ? 'connecting' : ''}`}
        >
          {isConnecting ? 'Connecting...' : 
           connected ? 'Connected to Couchbase' : 
           !isAuthenticated ? 'Please Login First' : 'Upload & Connect to Couchbase'}
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="couchbase-error-message">
          <strong>Connection Error:</strong> {error}
        </div>
      )}

      {/* Success Message */}
      {successMessage && (
        <div className="couchbase-success-message">
          {successMessage}
        </div>
      )}
    </div>
  );
};

export default CouchbaseConnection1;






