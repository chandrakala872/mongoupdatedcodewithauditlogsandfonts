// // last updated code 

// import React, { useState, useEffect } from 'react';
// import axios from 'axios';
// import { useAuth0 } from '@auth0/auth0-react';
// import './HBaseConnectiondetails.css';
 
// const API_BASE = 'http://localhost:8080/api/hbase';
 
// const HBaseConnectiondetails = ({ onHBaseConnected }) => {
//   const { getAccessTokenSilently } = useAuth0();
 
//   const [formData, setFormData] = useState({
//     zookeeperQuorum: '',
//     zookeeperPort: ''
//   });
//   const [hbaseConnected, setHBaseConnected] = useState(false);
//   const [hbaseError, setHBaseError] = useState(null);
//   const [validationErrors, setValidationErrors] = useState({});
//   const [isConnecting, setIsConnecting] = useState(false);
 
//   const getAuthHeader = async () => {
//     const token = await getAccessTokenSilently();
//     return {
//       Authorization: `Bearer ${token}`,
//       'Content-Type': 'application/json'
//     };
//   };
 
//   // Handle input changes
//   const handleInputChange = (e) => {
//     const { name, value } = e.target;
//     setFormData(prev => ({
//       ...prev,
//       [name]: value
//     }));
//   };
 
//   // Validate Zookeeper Quorum (IP address or hostname)
//   const validateZookeeperQuorum = (quorum) => {
//     if (!quorum) return "Zookeeper Quorum is required";
 
//     // Basic validation for IP address or hostname
//     const ipPattern = /^(\d{1,3}\.){3}\d{1,3}$/;
//     const hostnamePattern = /^[a-zA-Z0-9][a-zA-Z0-9.-]+[a-zA-Z0-9]$/;
 
//     if (!ipPattern.test(quorum) && !hostnamePattern.test(quorum)) {
//       return "Invalid Zookeeper Quorum format. Please enter a valid IP address or hostname";
//     }
 
//     return "";
//   };
 
//   // Validate Zookeeper Port
//   const validateZookeeperPort = (port) => {
//     if (!port) return "Zookeeper Port is required";
 
//     const portNum = parseInt(port, 10);
//     if (isNaN(portNum) || portNum < 1 || portNum > 65535) {
//       return "Invalid port number. Must be between 1 and 65535";
//     }
 
//     return "";
//   };
 
//   const validateForm = () => {
//     const errors = {};
 
//     // Validate Zookeeper Quorum
//     const quorumError = validateZookeeperQuorum(formData.zookeeperQuorum);
//     if (quorumError) errors.zookeeperQuorum = quorumError;
 
//     // Validate Zookeeper Port
//     const portError = validateZookeeperPort(formData.zookeeperPort);
//     if (portError) errors.zookeeperPort = portError;
 
//     setValidationErrors(errors);
//     return Object.keys(errors).length === 0;
//   };
 
//   const connectHBase = async () => {
//     setIsConnecting(true);
//     try {
//       const headers = await getAuthHeader();
 
//       // Prepare the connection details without namespace
//       const connectionDetails = {
//         zookeeperQuorum: formData.zookeeperQuorum,
//         zookeeperPort: formData.zookeeperPort
//       };
 
//       console.log('Sending connection request:', connectionDetails);
 
//       // Make POST request to connect endpoint
//       const response = await axios.post(
//         `${API_BASE}/connect`,
//         connectionDetails,
//         { headers }
//       );
 
//       console.log('Connection response:', response.data);
 
//       setHBaseConnected(true);
 
//       // Notify parent with complete connection data
//       if (onHBaseConnected) {
//         onHBaseConnected({
//           connected: true,
//           details: formData,
//           response: response.data
//         });
//       }
 
//       return response;
//     } catch (error) {
//       console.error('Connection error:', error);
 
//       // Notify parent about connection failure
//       if (onHBaseConnected) {
//         onHBaseConnected({
//           connected: false,
//           error: error.message
//         });
//       }
 
//       // Handle different types of errors
//       if (error.response) {
//         const errorMessage = error.response.data || 'Connection failed';
//         throw new Error(typeof errorMessage === 'object'
//           ? JSON.stringify(errorMessage)
//           : errorMessage
//         );
//       } else if (error.request) {
//         throw new Error('No response received from server. Please check your connection and ensure the backend is running.');
//       } else {
//         throw new Error(error.message || 'An unexpected error occurred');
//       }
//     } finally {
//       setIsConnecting(false);
//     }
//   };
 
//   const handleHBaseSetup = async () => {
//     const isValid = validateForm();
//     if (!isValid) {
//       setHBaseError("Please fix the validation errors below");
 
//       if (onHBaseConnected) {
//         onHBaseConnected({
//           connected: false,
//           error: "Validation failed"
//         });
//       }
//       return;
//     }
 
//     try {
//       setHBaseError(null);
//       const response = await connectHBase();
 
//       // Save connection details in session storage except namespace
//       sessionStorage.setItem('hbaseZookeeperQuorum', formData.zookeeperQuorum);
//       sessionStorage.setItem('hbaseZookeeperPort', formData.zookeeperPort);
 
//       console.log('HBase Details Saved:', formData);
 
//     } catch (error) {
//       setHBaseError(error.message || 'Failed to connect. Please check your HBase connection details');
//       setHBaseConnected(false);
//     }
//   };
 
//   // Clear errors on input change
//   useEffect(() => {
//     setHBaseError(null);
//     setValidationErrors({});
//   }, [formData.zookeeperQuorum, formData.zookeeperPort]);
 
//   // Load saved connection details on component mount
//   useEffect(() => {
//     const savedZookeeperQuorum = sessionStorage.getItem('hbaseZookeeperQuorum');
//     const savedZookeeperPort = sessionStorage.getItem('hbaseZookeeperPort');
 
//     if (savedZookeeperQuorum || savedZookeeperPort) {
//       setFormData({
//         zookeeperQuorum: savedZookeeperQuorum || '',
//         zookeeperPort: savedZookeeperPort || ''
//       });
//     }
//   }, []);
 
//   const getButtonClass = () => {
//     if (hbaseConnected) return 'connect-button connected';
//     if (isConnecting) return 'connect-button connecting';
//     return 'connect-button';
//   };
 
//   return (
//     <div className="hbase-connection-container">
//       {/* <h3 className="hbase-connection-title">HBase Connection</h3> */}
 
//       {/* Zookeeper Quorum Input */}
//       <div className="form-group">
//         <label htmlFor="zookeeperQuorum" className="form-label">
//           Zookeeper Quorum:
//         </label>
//         <input
//           id="zookeeperQuorum"
//           name="zookeeperQuorum"
//           type="text"
//           placeholder="Enter Zookeeper Quorum"
//           value={formData.zookeeperQuorum}
//           onChange={handleInputChange}
//           disabled={hbaseConnected || isConnecting}
//           className={`form-input ${validationErrors.zookeeperQuorum ? 'error' : ''}`}
//         />
//         {validationErrors.zookeeperQuorum && (
//           <div className="error-message">
//             {validationErrors.zookeeperQuorum}
//           </div>
//         )}
//       </div>
 
//       {/* Zookeeper Port Input */}
//       <div className="form-group">
//         <label htmlFor="zookeeperPort" className="form-label">
//           Zookeeper Port:
//         </label>
//         <input
//           id="zookeeperPort"
//           name="zookeeperPort"
//           type="text"
//           placeholder="Enter Zookeeper Port"
//           value={formData.zookeeperPort}
//           onChange={handleInputChange}
//           disabled={hbaseConnected || isConnecting}
//           className={`form-input ${validationErrors.zookeeperPort ? 'error' : ''}`}
//         />
//         {validationErrors.zookeeperPort && (
//           <div className="error-message">
//             {validationErrors.zookeeperPort}
//           </div>
//         )}
//       </div>
 
//       {/* Connect Button */}
//       <div className="button-container">
//         <button
//           onClick={handleHBaseSetup}
//           disabled={hbaseConnected || isConnecting}
//           className={getButtonClass()}
//         >
//           {isConnecting ? 'Connecting...' : hbaseConnected ? 'Connected to HBase' : 'Connect to HBase'}
//         </button>
//       </div>
 
//       {/* Error Message */}
//       {hbaseError && (
//         <div className="alert alert-error">
//           {hbaseError}
//         </div>
//       )}
 
//     </div>
//   );
// };
 
// export default HBaseConnectiondetails;




// this code is jwt working and connecting properly without successfull message 

// import React, { useState, useEffect } from 'react';
// import axios from 'axios';
// import './HBaseConnectiondetails.css';

// const API_BASE = 'http://localhost:8080/api/hbase';

// const HBaseConnectiondetails = ({ onHBaseConnected }) => {
//   const [formData, setFormData] = useState({
//     zookeeperQuorum: '192.168.3.44',
//     zookeeperPort: '2181'
//   });
//   const [hbaseConnected, setHBaseConnected] = useState(false);
//   const [hbaseError, setHBaseError] = useState(null);
//   const [validationErrors, setValidationErrors] = useState({});
//   const [isConnecting, setIsConnecting] = useState(false);

//   // Get JWT token from localStorage for authentication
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

//   // Handle input changes
//   const handleInputChange = (e) => {
//     const { name, value } = e.target;
//     setFormData(prev => ({
//       ...prev,
//       [name]: value
//     }));
//   };

//   // Validate Zookeeper Quorum (IP address or hostname)
//   const validateZookeeperQuorum = (quorum) => {
//     if (!quorum) return "Zookeeper Quorum is required";

//     // Basic validation for IP address or hostname
//     const ipPattern = /^(\d{1,3}\.){3}\d{1,3}$/;
//     const hostnamePattern = /^[a-zA-Z0-9][a-zA-Z0-9.-]+[a-zA-Z0-9]$/;

//     if (!ipPattern.test(quorum) && !hostnamePattern.test(quorum)) {
//       return "Invalid Zookeeper Quorum format. Please enter a valid IP address or hostname";
//     }

//     return "";
//   };

//   // Validate Zookeeper Port
//   const validateZookeeperPort = (port) => {
//     if (!port) return "Zookeeper Port is required";

//     const portNum = parseInt(port, 10);
//     if (isNaN(portNum) || portNum < 1 || portNum > 65535) {
//       return "Invalid port number. Must be between 1 and 65535";
//     }

//     return "";
//   };

//   const validateForm = () => {
//     const errors = {};

//     // Validate Zookeeper Quorum
//     const quorumError = validateZookeeperQuorum(formData.zookeeperQuorum);
//     if (quorumError) errors.zookeeperQuorum = quorumError;

//     // Validate Zookeeper Port
//     const portError = validateZookeeperPort(formData.zookeeperPort);
//     if (portError) errors.zookeeperPort = portError;

//     setValidationErrors(errors);
//     return Object.keys(errors).length === 0;
//   };

//   const connectHBase = async () => {
//     setIsConnecting(true);
//     setHBaseError(null);
    
//     try {
//       // Get authentication headers with JWT token
//       const headers = getAuthHeader();

//       // Prepare the connection details
//       const connectionDetails = {
//         zookeeperQuorum: formData.zookeeperQuorum,
//         zookeeperPort: formData.zookeeperPort
//       };

//       console.log('🚀 Sending HBase connection request...');
//       console.log('📤 API Endpoint:', `${API_BASE}/connect`);
//       console.log('🔐 Using JWT Token for authentication');
//       console.log('📦 Request Body:', connectionDetails);

//       // Make POST request to connect endpoint with JWT token
//       const response = await axios.post(
//         `${API_BASE}/connect`,
//         connectionDetails,
//         { 
//           headers,
//           timeout: 15000 // 15 second timeout
//         }
//       );

//       console.log('✅ HBase Connection Successful:', response.data);

//       setHBaseConnected(true);
//       setHBaseError(null);

//       // Save connection details in session storage
//       sessionStorage.setItem('hbaseZookeeperQuorum', formData.zookeeperQuorum);
//       sessionStorage.setItem('hbaseZookeeperPort', formData.zookeeperPort);

//       // Notify parent with complete connection data
//       if (onHBaseConnected) {
//         onHBaseConnected({
//           connected: true,
//           details: formData,
//           response: response.data
//         });
//       }

//       return response;

//     } catch (error) {
//       console.error('❌ HBase Connection Failed:');
      
//       let errorMessage = 'Failed to connect to HBase';

//       if (error.response) {
//         // Server responded with error status
//         console.log('📡 Server Response Status:', error.response.status);
//         console.log('📡 Server Response Data:', error.response.data);
        
//         if (error.response.status === 401) {
//           errorMessage = 'Authentication failed. JWT token may be invalid or expired. Please login again.';
//           // Clear invalid token
//           localStorage.removeItem('jwtToken');
//         } else if (error.response.status === 403) {
//           errorMessage = 'Access denied. You do not have permission to connect to HBase.';
//         } else if (error.response.status === 404) {
//           errorMessage = 'API endpoint not found (404). Please check if the /api/hbase/connect endpoint exists.';
//         } else if (error.response.status === 500) {
//           errorMessage = 'Server error. Please check backend logs for more details.';
//         } else {
//           errorMessage = `Server error: ${error.response.status} - ${JSON.stringify(error.response.data)}`;
//         }
//       } else if (error.request) {
//         // No response received
//         console.log('❌ No response received from server');
//         errorMessage = 'No response from server. Please check: 1) Backend is running, 2) CORS is configured, 3) Network connectivity';
//       } else if (error.code === 'ECONNABORTED') {
//         errorMessage = 'Request timeout. HBase connection might be taking too long.';
//       } else if (error.message.includes('No JWT token')) {
//         errorMessage = error.message;
//       } else {
//         errorMessage = error.message || 'Unknown error occurred';
//       }

//       setHBaseError(errorMessage);
//       setHBaseConnected(false);

//       if (onHBaseConnected) {
//         onHBaseConnected({
//           connected: false,
//           error: errorMessage
//         });
//       }

//       throw new Error(errorMessage);
//     } finally {
//       setIsConnecting(false);
//     }
//   };

//   const handleHBaseSetup = async () => {
//     // First, check if user has JWT token (is logged in)
//     const token = localStorage.getItem('jwtToken');
//     if (!token) {
//       setHBaseError('Please login first to connect to HBase. No authentication token found.');
//       return;
//     }

//     // Validate form inputs
//     const isValid = validateForm();
//     if (!isValid) {
//       setHBaseError("Please fix the validation errors below");
//       return;
//     }

//     try {
//       setHBaseError(null);
//       await connectHBase();

//       console.log('💾 HBase connection details saved to session storage');

//     } catch (error) {
//       // Error is already handled in connectHBase
//       console.error('HBase setup failed:', error.message);
//     }
//   };

//   // Clear errors on input change
//   useEffect(() => {
//     setHBaseError(null);
//     setValidationErrors({});
//   }, [formData.zookeeperQuorum, formData.zookeeperPort]);

//   // Load saved connection details on component mount
//   useEffect(() => {
//     const savedZookeeperQuorum = sessionStorage.getItem('hbaseZookeeperQuorum');
//     const savedZookeeperPort = sessionStorage.getItem('hbaseZookeeperPort');

//     if (savedZookeeperQuorum || savedZookeeperPort) {
//       setFormData({
//         zookeeperQuorum: savedZookeeperQuorum || '',
//         zookeeperPort: savedZookeeperPort || ''
//       });
//     }
//   }, []);

//   const getButtonClass = () => {
//     if (hbaseConnected) return 'connect-button connected';
//     if (isConnecting) return 'connect-button connecting';
//     return 'connect-button';
//   };

//   // Check authentication status
//   const isAuthenticated = localStorage.getItem('jwtToken') !== null;

//   return (
//     <div className="hbase-connection-container">
//       {/* Authentication Status */}
//       <div className="connection-status">
//         {/* <div className="status-item">
//           <span className="status-label">Authentication:</span>
//           <span className={`status-value ${isAuthenticated ? 'authenticated' : 'not-authenticated'}`}>
//             {isAuthenticated ? '✅ Logged In' : '❌ Not Logged In'}
//           </span>
//         </div> */}
//         {/* <div className="status-item">
//           <span className="status-label">Backend:</span>
//           <span className="status-value online">✅ Running</span>
//         </div> */}
//       </div>

//       {/* Zookeeper Quorum Input */}
//       <div className="form-group">
//         <label htmlFor="zookeeperQuorum" className="form-label">
//           Zookeeper Quorum:
//         </label>
//         <input
//           id="zookeeperQuorum"
//           name="zookeeperQuorum"
//           type="text"
//           placeholder="Enter Zookeeper Quorum (e.g., 192.168.3.44)"
//           value={formData.zookeeperQuorum}
//           onChange={handleInputChange}
//           disabled={hbaseConnected || isConnecting}
//           className={`form-input ${validationErrors.zookeeperQuorum ? 'error' : ''}`}
//         />
//         {validationErrors.zookeeperQuorum && (
//           <div className="error-message">
//             {validationErrors.zookeeperQuorum}
//           </div>
//         )}
//       </div>

//       {/* Zookeeper Port Input */}
//       <div className="form-group">
//         <label htmlFor="zookeeperPort" className="form-label">
//           Zookeeper Port:
//         </label>
//         <input
//           id="zookeeperPort"
//           name="zookeeperPort"
//           type="text"
//           placeholder="Enter Zookeeper Port (e.g., 2181)"
//           value={formData.zookeeperPort}
//           onChange={handleInputChange}
//           disabled={hbaseConnected || isConnecting}
//           className={`form-input ${validationErrors.zookeeperPort ? 'error' : ''}`}
//         />
//         {validationErrors.zookeeperPort && (
//           <div className="error-message">
//             {validationErrors.zookeeperPort}
//           </div>
//         )}
//       </div>

//       {/* Connect Button */}
//       <div className="button-container">
//         <button
//           onClick={handleHBaseSetup}
//           disabled={hbaseConnected || isConnecting || !isAuthenticated}
//           className={getButtonClass()}
//         >
//           {isConnecting ? 'Connecting...' : 
//            hbaseConnected ? 'Connected to HBase' : 
//            !isAuthenticated ? 'Please Login First' : 'Connect to HBase'}
//         </button>
//       </div>

//       {/* Error Message */}
//       {hbaseError && (
//         <div className="alert alert-error">
//           <strong>Connection Error:</strong> {hbaseError}
//         </div>
//       )}

//       {/* Success Message */}
//       {/* {hbaseConnected && (
//         <div className="alert alert-success">
//           <strong>Success!</strong> Connected to HBase using JWT authentication.
//         </div>
//       )} */}
//     </div>
//   );
// };

// export default HBaseConnectiondetails;








import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './HBaseConnectiondetails.css';

const API_BASE = 'http://localhost:8080/api/hbase';

const HBaseConnectiondetails = ({ onHBaseConnected }) => {
  const [formData, setFormData] = useState({
    zookeeperQuorum: '192.168.3.44',
    zookeeperPort: '2181'
  });
  const [hbaseConnected, setHBaseConnected] = useState(false);
  const [hbaseError, setHBaseError] = useState(null);
  const [validationErrors, setValidationErrors] = useState({});
  const [isConnecting, setIsConnecting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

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

  // Handle input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Validate Zookeeper Quorum (IP address or hostname)
  const validateZookeeperQuorum = (quorum) => {
    if (!quorum) return "Zookeeper Quorum is required";

    // Basic validation for IP address or hostname
    const ipPattern = /^(\d{1,3}\.){3}\d{1,3}$/;
    const hostnamePattern = /^[a-zA-Z0-9][a-zA-Z0-9.-]+[a-zA-Z0-9]$/;

    if (!ipPattern.test(quorum) && !hostnamePattern.test(quorum)) {
      return "Invalid Zookeeper Quorum format. Please enter a valid IP address or hostname";
    }

    return "";
  };

  // Validate Zookeeper Port
  const validateZookeeperPort = (port) => {
    if (!port) return "Zookeeper Port is required";

    const portNum = parseInt(port, 10);
    if (isNaN(portNum) || portNum < 1 || portNum > 65535) {
      return "Invalid port number. Must be between 1 and 65535";
    }

    return "";
  };

  const validateForm = () => {
    const errors = {};

    // Validate Zookeeper Quorum
    const quorumError = validateZookeeperQuorum(formData.zookeeperQuorum);
    if (quorumError) errors.zookeeperQuorum = quorumError;

    // Validate Zookeeper Port
    const portError = validateZookeeperPort(formData.zookeeperPort);
    if (portError) errors.zookeeperPort = portError;

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const connectHBase = async () => {
    setIsConnecting(true);
    setHBaseError(null);
    setSuccessMessage(""); // Clear previous success message
    
    try {
      // Get authentication headers with JWT token
      const headers = getAuthHeader();

      // Prepare the connection details
      const connectionDetails = {
        zookeeperQuorum: formData.zookeeperQuorum,
        zookeeperPort: formData.zookeeperPort
      };

      console.log('🚀 Sending HBase connection request...');
      console.log('📤 API Endpoint:', `${API_BASE}/connect`);
      console.log('🔐 Using JWT Token for authentication');
      console.log('📦 Request Body:', connectionDetails);

      // Make POST request to connect endpoint with JWT token
      const response = await axios.post(
        `${API_BASE}/connect`,
        connectionDetails,
        { 
          headers,
          timeout: 15000 // 15 second timeout
        }
      );

      console.log('✅ HBase Connection Successful:', response.data);

      setHBaseConnected(true);
      setHBaseError(null);
      setSuccessMessage("✅ Successfully connected to HBase");

      // Save connection details in session storage
      sessionStorage.setItem('hbaseZookeeperQuorum', formData.zookeeperQuorum);
      sessionStorage.setItem('hbaseZookeeperPort', formData.zookeeperPort);

      // Notify parent with complete connection data
      if (onHBaseConnected) {
        onHBaseConnected({
          connected: true,
          details: formData,
          response: response.data
        });
      }

      return response;

    } catch (error) {
      console.error('❌ HBase Connection Failed:');
      setSuccessMessage(""); // Clear success message on error
      
      let errorMessage = 'Failed to connect to HBase';

      if (error.response) {
        // Server responded with error status
        console.log('📡 Server Response Status:', error.response.status);
        console.log('📡 Server Response Data:', error.response.data);
        
        if (error.response.status === 401) {
          errorMessage = 'Authentication failed. JWT token may be invalid or expired. Please login again.';
          // Clear invalid token
          localStorage.removeItem('jwtToken');
        } else if (error.response.status === 403) {
          errorMessage = 'Access denied. You do not have permission to connect to HBase.';
        } else if (error.response.status === 404) {
          errorMessage = 'API endpoint not found (404). Please check if the /api/hbase/connect endpoint exists.';
        } else if (error.response.status === 500) {
          errorMessage = 'Server error. Please check backend logs for more details.';
        } else {
          errorMessage = `Server error: ${error.response.status} - ${JSON.stringify(error.response.data)}`;
        }
      } else if (error.request) {
        // No response received
        console.log('❌ No response received from server');
        errorMessage = 'No response from server. Please check: 1) Backend is running, 2) CORS is configured, 3) Network connectivity';
      } else if (error.code === 'ECONNABORTED') {
        errorMessage = 'Request timeout. HBase connection might be taking too long.';
      } else if (error.message.includes('No JWT token')) {
        errorMessage = error.message;
      } else {
        errorMessage = error.message || 'Unknown error occurred';
      }

      setHBaseError(errorMessage);
      setHBaseConnected(false);

      if (onHBaseConnected) {
        onHBaseConnected({
          connected: false,
          error: errorMessage
        });
      }

      throw new Error(errorMessage);
    } finally {
      setIsConnecting(false);
    }
  };

  const handleHBaseSetup = async () => {
    // First, check if user has JWT token (is logged in)
    const token = localStorage.getItem('jwtToken');
    if (!token) {
      setHBaseError('Please login first to connect to HBase. No authentication token found.');
      setSuccessMessage(""); // Clear success message
      return;
    }

    // Validate form inputs
    const isValid = validateForm();
    if (!isValid) {
      setHBaseError("Please fix the validation errors below");
      setSuccessMessage(""); // Clear success message
      return;
    }

    try {
      setHBaseError(null);
      await connectHBase();

      console.log('💾 HBase connection details saved to session storage');

    } catch (error) {
      // Error is already handled in connectHBase
      console.error('HBase setup failed:', error.message);
    }
  };

  // Clear errors on input change
  useEffect(() => {
    setHBaseError(null);
    setValidationErrors({});
    setSuccessMessage(""); // Clear success message when inputs change
  }, [formData.zookeeperQuorum, formData.zookeeperPort]);

  // Load saved connection details on component mount
  useEffect(() => {
    const savedZookeeperQuorum = sessionStorage.getItem('hbaseZookeeperQuorum');
    const savedZookeeperPort = sessionStorage.getItem('hbaseZookeeperPort');

    if (savedZookeeperQuorum || savedZookeeperPort) {
      setFormData({
        zookeeperQuorum: savedZookeeperQuorum || '',
        zookeeperPort: savedZookeeperPort || ''
      });
    }
  }, []);

  const getButtonClass = () => {
    if (hbaseConnected) return 'connect-button connected';
    if (isConnecting) return 'connect-button connecting';
    return 'connect-button';
  };

  // Check authentication status
  const isAuthenticated = localStorage.getItem('jwtToken') !== null;

  return (
    <div className="hbase-connection-container">
      {/* Authentication Status */}
      <div className="connection-status">
        {/* <div className="status-item">
          <span className="status-label">Authentication:</span>
          <span className={`status-value ${isAuthenticated ? 'authenticated' : 'not-authenticated'}`}>
            {isAuthenticated ? '✅ Logged In' : '❌ Not Logged In'}
          </span>
        </div> */}
        {/* <div className="status-item">
          <span className="status-label">Backend:</span>
          <span className="status-value online">✅ Running</span>
        </div> */}
      </div>

      {/* Zookeeper Quorum Input */}
      <div className="form-group">
        <label htmlFor="zookeeperQuorum" className="form-label">
          Zookeeper Quorum:
        </label>
        <input
          id="zookeeperQuorum"
          name="zookeeperQuorum"
          type="text"
          placeholder="Enter Zookeeper Quorum (e.g., 192.168.3.44)"
          value={formData.zookeeperQuorum}
          onChange={handleInputChange}
          disabled={hbaseConnected || isConnecting}
          className={`form-input ${validationErrors.zookeeperQuorum ? 'error' : ''}`}
        />
        {validationErrors.zookeeperQuorum && (
          <div className="error-message">
            {validationErrors.zookeeperQuorum}
          </div>
        )}
      </div>

      {/* Zookeeper Port Input */}
      <div className="form-group">
        <label htmlFor="zookeeperPort" className="form-label">
          Zookeeper Port:
        </label>
        <input
          id="zookeeperPort"
          name="zookeeperPort"
          type="text"
          placeholder="Enter Zookeeper Port (e.g., 2181)"
          value={formData.zookeeperPort}
          onChange={handleInputChange}
          disabled={hbaseConnected || isConnecting}
          className={`form-input ${validationErrors.zookeeperPort ? 'error' : ''}`}
        />
        {validationErrors.zookeeperPort && (
          <div className="error-message">
            {validationErrors.zookeeperPort}
          </div>
        )}
      </div>

      {/* Connect Button */}
      <div className="button-container">
        <button
          onClick={handleHBaseSetup}
          disabled={hbaseConnected || isConnecting || !isAuthenticated}
          className={getButtonClass()}
        >
          {isConnecting ? 'Connecting...' : 
           hbaseConnected ? 'Connected to HBase' : 
           !isAuthenticated ? 'Please Login First' : 'Connect to HBase'}
        </button>
      </div>

      {/* Error Message */}
      {hbaseError && (
        <div className="alert alert-error">
          <strong>Connection Error:</strong> {hbaseError}
        </div>
      )}

      {/* Success Message - UNCOMMENTED */}
      {successMessage && (
        <div className="alert alert-success" style={{ 
          color: 'green', 
          marginTop: '10px',
          padding: '10px',
          borderRadius: '4px',
          // backgroundColor: '#e6ffe6',
          // border: '1px solid #00cc00',
          fontWeight: 'bold'
        }}>
          <strong></strong> {successMessage}
        </div>
      )}
    </div>
  );
};

export default HBaseConnectiondetails;