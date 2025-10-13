// last updated code
 
// import React, { useState, useEffect } from 'react';
// import axios from 'axios';
// import { useAuth0 } from '@auth0/auth0-react';
// import './Conectiondb.css'; // reuse your existing styles
 
// const API_BASE = 'http://localhost:8080/api/transfer';
 
// const fileToBase64 = (file) => {
//   return new Promise((resolve, reject) => {
//     const reader = new FileReader();
//     reader.onload = () => resolve(reader.result.split(',')[1]);
//     reader.onerror = reject;
//     reader.readAsDataURL(file);
//   });
// };
 
// const MongoConnection = ({ onMongoConnected }) => {
//   const { getAccessTokenSilently } = useAuth0();
 
//   const [mongoCert, setMongoCert] = useState(null);
//   const [mongoUri, setMongoUri] = useState('');
//   const [mongoConnected, setMongoConnected] = useState(false);
//   const [mongoError, setMongoError] = useState(null);
//   const [validationErrors, setValidationErrors] = useState({});
 
//   const getAuthHeader = async () => {
//     const token = await getAccessTokenSilently();
//     return { Authorization: `Bearer ${token}` };
//   };
 
//   // Validate certificate file
//   const validateCertificate = (file) => {
//     if (!file) return "Certificate file is required";
   
//     // Check file type
//     const validExtensions = [".pem", ".crt", ".cert", ".cer", ".der"];
//     const fileExtension = file.name.substring(file.name.lastIndexOf(".")).toLowerCase();
   
//     if (!validExtensions.includes(fileExtension)) {
//       return "Invalid certificate file type. Please upload a .pem, .crt, .cert, .cer, or .der file";
//     }
   
//     // Check file size (max 1MB)
//     if (file.size > 1024 * 1024) {
//       return "Certificate file is too large. Maximum size is 1MB";
//     }
   
//     // Check if it's an image file by reading the first few bytes
//     return new Promise((resolve) => {
//       const reader = new FileReader();
//       reader.onload = (e) => {
//         const arr = new Uint8Array(e.target.result).subarray(0, 4);
//         let header = '';
//         for (let i = 0; i < arr.length; i++) {
//           header += arr[i].toString(16);
//         }
       
//         // Check for common image file signatures
//         const imageSignatures = [
//           '89504e47', // PNG
//           'ffd8ffe0', // JPEG
//           'ffd8ffe1', // JPEG
//           'ffd8ffe2', // JPEG
//           'ffd8ffe3', // JPEG
//           'ffd8ffe8', // JPEG
//           '47494638', // GIF
//           '52494646', // WEBP
//           '49492a00', // TIFF
//           '4d4d002a'  // TIFF
//         ];
       
//         if (imageSignatures.includes(header)) {
//           resolve("This appears to be an image file, not a certificate. Please upload a valid certificate file.");
//         } else {
//           resolve(""); // No error
//         }
//       };
//       reader.readAsArrayBuffer(file.slice(0, 4)); // Only read first 4 bytes
//     });
//   };
 
//   // Validate MongoDB URI
//   const validateUri = (uri) => {
//     if (!uri) return "MongoDB URI is required";
   
//     // Basic MongoDB URI validation
//     const mongoUriPattern = /^mongodb(\+srv)?:\/\/.+/;
//     if (!mongoUriPattern.test(uri)) {
//       return "Invalid MongoDB URI format. Should start with mongodb:// or mongodb+srv://";
//     }
   
//     return "";
//   };
 
//   const validateForm = async () => {
//     const errors = {};
   
//     // Validate certificate
//     const certError = await validateCertificate(mongoCert);
//     if (certError) errors.mongoCert = certError;
   
//     // Validate URI
//     const uriError = validateUri(mongoUri);
//     if (uriError) errors.mongoUri = uriError;
   
//     setValidationErrors(errors);
//     return Object.keys(errors).length === 0;
//   };
 
//   const uploadMongoCert = async () => {
//     if (!mongoCert) return;
//     const headers = await getAuthHeader();
//     const formData = new FormData();
//     formData.append('certificate', mongoCert);
//     await axios.post(`${API_BASE}/upload/mongo-certificate`, formData, { headers });
//   };
 
//   const connectMongo = async () => {
//     const headers = await getAuthHeader();
//     await axios.post(`${API_BASE}/connect-mongo`, { uri: mongoUri }, { headers });
//     setMongoConnected(true);
//     if (onMongoConnected) onMongoConnected(); // notify parent
//   };
 
//   const handleMongoSetup = async () => {
//     // Validate form before proceeding
//     const isValid = await validateForm();
//     if (!isValid) {
//       setMongoError("Please fix the validation errors below");
//       return;
//     }
 
//     try {
//       setMongoError(null);
//       await uploadMongoCert();
//       await connectMongo();
 
//       // Convert cert to base64 and save in session storage
//       const mongoCertBase64 = await fileToBase64(mongoCert);
//       sessionStorage.setItem('mongoUri', mongoUri);
//       sessionStorage.setItem('mongoCert', mongoCertBase64);
 
//       console.log('MongoDB Details Saved:', { mongoUri, mongoCertBase64 });
//     } catch (error) {
//       setMongoError('Failed to connect. Please check your MongoDB connection details');
//       setMongoConnected(false);
//     }
//   };
 
//   // Clear errors on input change
//   useEffect(() => {
//     setMongoError(null);
//     setValidationErrors({});
//   }, [mongoUri, mongoCert]);
 
//   return (
//     <div style={{ border: '1px solid #ccc', padding: 20, borderRadius: 8 }}>
//       {/* Certificate File Input */}
//       <label htmlFor="mongoCert"><strong>Choose Certificate File:</strong></label>
//       <input
//         id="mongoCert"
//         type="file"
//         accept=".pem,.crt,.cert,.cer,.der"
//         onChange={(e) => setMongoCert(e.target.files[0])}
//         disabled={mongoConnected}
//         style={{ display: 'block', marginTop: 4, marginBottom: 4 }}
//       />
//       {validationErrors.mongoCert && (
//         <div style={{ color: 'red', fontSize: '0.8rem', marginBottom: 8 }}>
//           {validationErrors.mongoCert}
//         </div>
//       )}
 
//       {/* MongoDB URI Input */}
//       <label htmlFor="mongoUri"><strong>MongoDB URL:</strong></label>
//       <input
//         id="mongoUri"
//         type="text"
//         placeholder="mongodb://..."
//         value={mongoUri}
//         onChange={(e) => setMongoUri(e.target.value)}
//         disabled={mongoConnected}
//         style={{ width: '100%', marginTop: 4, marginBottom: 4 }}
//       />
//       {validationErrors.mongoUri && (
//         <div style={{ color: 'red', fontSize: '0.8rem', marginBottom: 8 }}>
//           {validationErrors.mongoUri}
//         </div>
//       )}
 
//       {/* Connect Button */}
//       <button onClick={handleMongoSetup} disabled={mongoConnected} style={{ marginBottom: 8 }}>
//         {mongoConnected ? 'Connected' : 'Upload & Connect'}
//       </button>
 
//       {/* Error Message */}
//       {mongoError && <div style={{ color: 'red', marginTop: 8 }}>{mongoError}</div>}
//     </div>
//   );
// };
 
// export default MongoConnection;
 
 
 
 
 
//  working with jwt
import React, { useState, useEffect } from 'react';
import axios from 'axios';
// import './MongoConnection.css';
 
const API_BASE = 'http://localhost:8080/api/transfer';
 
const fileToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(',')[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};
 
const MongoConnection = ({ onMongoConnected }) => {
  const [mongoCert, setMongoCert] = useState(null);
  const [mongoUri, setMongoUri] = useState('');
  const [mongoConnected, setMongoConnected] = useState(false);
  const [mongoError, setMongoError] = useState(null);
  const [validationErrors, setValidationErrors] = useState({});
  const [isConnecting, setIsConnecting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
 
  // Get JWT token from localStorage for authentication - EXACTLY LIKE HBASE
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
 
  // Validate certificate file
  const validateCertificate = (file) => {
    if (!file) return "Certificate file is required";
   
    const validExtensions = [".pem", ".crt", ".cert", ".cer", ".der"];
    const fileExtension = file.name.substring(file.name.lastIndexOf(".")).toLowerCase();
   
    if (!validExtensions.includes(fileExtension)) {
      return "Invalid certificate file type. Please upload a .pem, .crt, .cert, .cer, or .der file";
    }
   
    if (file.size > 1024 * 1024) {
      return "Certificate file is too large. Maximum size is 1MB";
    }
   
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const arr = new Uint8Array(e.target.result).subarray(0, 4);
        let header = '';
        for (let i = 0; i < arr.length; i++) {
          header += arr[i].toString(16);
        }
       
        const imageSignatures = [
          '89504e47', 'ffd8ffe0', 'ffd8ffe1', 'ffd8ffe2', 'ffd8ffe3',
          'ffd8ffe8', '47494638', '52494646', '49492a00', '4d4d002a'
        ];
       
        if (imageSignatures.includes(header)) {
          resolve("This appears to be an image file, not a certificate. Please upload a valid certificate file.");
        } else {
          resolve("");
        }
      };
      reader.readAsArrayBuffer(file.slice(0, 4));
    });
  };
 
  // Validate MongoDB URI
  const validateUri = (uri) => {
    if (!uri) return "MongoDB URI is required";
   
    const mongoUriPattern = /^mongodb(\+srv)?:\/\/.+/;
    if (!mongoUriPattern.test(uri)) {
      return "Invalid MongoDB URI format. Should start with mongodb:// or mongodb+srv://";
    }
   
    return "";
  };
 
  const validateForm = async () => {
    const errors = {};
   
    const certError = await validateCertificate(mongoCert);
    if (certError) errors.mongoCert = certError;
   
    const uriError = validateUri(mongoUri);
    if (uriError) errors.mongoUri = uriError;
   
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };
 
  const uploadMongoCert = async () => {
    if (!mongoCert) return;
 
    try {
      const headers = getMultipartAuthHeader();
      const formData = new FormData();
      formData.append('certificate', mongoCert);
 
      console.log('📤 Uploading MongoDB certificate...');
      console.log('🔐 Using JWT Token for authentication');
 
      const response = await axios.post(
        `${API_BASE}/upload/mongo-certificate`,
        formData,
        {
          headers,
          timeout: 10000
        }
      );
 
      console.log('✅ Certificate upload successful:', response.data);
      return response;
 
    } catch (error) {
      console.error('❌ Certificate upload failed:', error);
      throw error;
    }
  };
 
  const connectMongo = async () => {
    try {
      const headers = getAuthHeader();
     
      const connectionDetails = {
        uri: mongoUri
      };
 
      console.log('🚀 Sending MongoDB connection request...');
      console.log('📤 API Endpoint:', `${API_BASE}/connect-mongo`);
      console.log('🔐 Using JWT Token for authentication');
      console.log('📦 Request Body:', connectionDetails);
 
      const response = await axios.post(
        `${API_BASE}/connect-mongo`,
        connectionDetails,
        {
          headers,
          timeout: 15000
        }
      );
 
      console.log('✅ MongoDB Connection Successful:', response.data);
      return response;
 
    } catch (error) {
      console.error('❌ MongoDB Connection Failed:', error);
      throw error;
    }
  };
 
  const handleMongoSetup = async () => {
    // First, check if user has JWT token (is logged in)
    const token = localStorage.getItem('jwtToken');
    if (!token) {
      setMongoError('Please login first to connect to MongoDB. No authentication token found.');
      setSuccessMessage("");
      return;
    }
 
    // Validate form inputs
    const isValid = await validateForm();
    if (!isValid) {
      setMongoError("Please fix the validation errors below");
      setSuccessMessage("");
      return;
    }
 
    setIsConnecting(true);
    setMongoError(null);
    setSuccessMessage("");
 
    try {
      // Upload certificate first
      await uploadMongoCert();
     
      // Then connect to MongoDB
      await connectMongo();
 
      setMongoConnected(true);
      setMongoError(null);
      setSuccessMessage("✅ Successfully connected to MongoDB");
 
      // Convert cert to base64 and save in session storage
      const mongoCertBase64 = await fileToBase64(mongoCert);
      sessionStorage.setItem('mongoUri', mongoUri);
      sessionStorage.setItem('mongoCert', mongoCertBase64);
 
      console.log('💾 MongoDB connection details saved to session storage');
 
      // Notify parent
      if (onMongoConnected) {
        onMongoConnected({
          connected: true,
          details: { mongoUri },
          response: { message: "MongoDB connected successfully" }
        });
      }
 
    } catch (error) {
      console.error('❌ MongoDB setup failed:', error);
      setSuccessMessage("");
     
      let errorMessage = 'Failed to connect to MongoDB';
 
      if (error.response) {
        console.log('📡 Server Response Status:', error.response.status);
        console.log('📡 Server Response Data:', error.response.data);
       
        if (error.response.status === 401) {
          errorMessage = 'Authentication failed. JWT token may be invalid or expired. Please login again.';
          localStorage.removeItem('jwtToken');
        } else if (error.response.status === 403) {
          errorMessage = 'Access denied. You do not have permission to connect to MongoDB.';
        } else if (error.response.status === 404) {
          errorMessage = 'API endpoint not found (404). Please check if the MongoDB endpoints exist.';
        } else if (error.response.status === 500) {
          errorMessage = 'Server error. Please check backend logs for more details.';
        } else {
          errorMessage = `Server error: ${error.response.status} - ${JSON.stringify(error.response.data)}`;
        }
      } else if (error.request) {
        console.log('❌ No response received from server');
        errorMessage = 'No response from server. Please check: 1) Backend is running, 2) CORS is configured, 3) Network connectivity';
      } else if (error.code === 'ECONNABORTED') {
        errorMessage = 'Request timeout. MongoDB connection might be taking too long.';
      } else if (error.message.includes('No JWT token')) {
        errorMessage = error.message;
      } else {
        errorMessage = error.message || 'Unknown error occurred';
      }
 
      setMongoError(errorMessage);
      setMongoConnected(false);
 
      if (onMongoConnected) {
        onMongoConnected({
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
    setMongoError(null);
    setValidationErrors({});
    setSuccessMessage("");
  }, [mongoUri, mongoCert]);
 
  // Load saved connection details on component mount
  useEffect(() => {
    const savedMongoUri = sessionStorage.getItem('mongoUri');
    if (savedMongoUri) {
      setMongoUri(savedMongoUri);
    }
  }, []);
 
  // Check authentication status
  const isAuthenticated = localStorage.getItem('jwtToken') !== null;
 
  return (
    <div className="mongo-connection-container">
      {/* Certificate File Input */}
      <div className="form-group">
        <label htmlFor="mongoCert" className="form-label">
          Choose Certificate File:
        </label>
        <input
          id="mongoCert"
          type="file"
          accept=".pem,.crt,.cert,.cer,.der"
          onChange={(e) => setMongoCert(e.target.files[0])}
          disabled={mongoConnected || isConnecting}
          className={`form-input ${validationErrors.mongoCert ? 'error' : ''}`}
        />
        {validationErrors.mongoCert && (
          <div className="error-message">
            {validationErrors.mongoCert}
          </div>
        )}
      </div>
 
      {/* MongoDB URI Input */}
      <div className="form-group">
        <label htmlFor="mongoUri" className="form-label">
          MongoDB URL:
        </label>
        <input
          id="mongoUri"
          type="text"
          placeholder="mongodb://..."
          value={mongoUri}
          onChange={(e) => setMongoUri(e.target.value)}
          disabled={mongoConnected || isConnecting}
          className={`form-input ${validationErrors.mongoUri ? 'error' : ''}`}
        />
        {validationErrors.mongoUri && (
          <div className="error-message">
            {validationErrors.mongoUri}
          </div>
        )}
      </div>
 
      {/* Connect Button */}
      <div className="button-container">
        <button
          onClick={handleMongoSetup}
          disabled={mongoConnected || isConnecting || !isAuthenticated}
          className={`connect-button ${mongoConnected ? 'connected' : ''} ${isConnecting ? 'connecting' : ''}`}
        >
          {isConnecting ? 'Connecting...' :
           mongoConnected ? 'Connected to MongoDB' :
           !isAuthenticated ? 'Please Login First' : 'Upload & Connect to MongoDB'}
        </button>
      </div>
 
      {/* Error Message */}
      {mongoError && (
        <div className="alert alert-error">
          <strong>Connection Error:</strong> {mongoError}
        </div>
      )}
 
      {/* Success Message */}
      {successMessage && (
        <div className="alert alert-success">
          {successMessage}
        </div>
      )}
    </div>
  );
};
 
export default MongoConnection;
 
 
 
 
 
 
 
 