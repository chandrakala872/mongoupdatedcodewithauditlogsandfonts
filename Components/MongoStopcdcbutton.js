// import React, { useState } from 'react';
// import axios from 'axios';
// import { useAuth0 } from '@auth0/auth0-react';
// import './MongoStopcdcbutton.css';

// const StopCDCButton = ({ 
//   apiBase = 'http://localhost:8080/api/transfer',
//   onStopSuccess,
//   onStopError,
//   initialStopped = false,
//   showStatusMessages = true
// }) => {
//   const { getAccessTokenSilently, isAuthenticated } = useAuth0();
//   const [stopping, setStopping] = useState(false);
//   const [stopped, setStopped] = useState(initialStopped);
//   const [error, setError] = useState(null);

//   const getAuthHeader = async () => {
//     try {
//       if (!isAuthenticated) {
//         console.warn('User not authenticated, making request without token');
//         return {};
//       }
      
//       const token = await getAccessTokenSilently();
//       return { Authorization: `Bearer ${token}` };
//     } catch (e) {
//       console.error('Failed to get token', e);
//       return {};
//     }
//   };

//   const handleStopCDC = async () => {
//     setStopping(true);
//     setError(null);

//     try {
//       const headers = await getAuthHeader();
      
//       const response = await axios.post(`${apiBase}/stop`, {}, {
//         headers: {
//           ...headers,
//           'Content-Type': 'application/json',
//         },
//         timeout: 10000,
//       });

//       // Successful stop
//       setStopped(true);
//       setStopping(false);
      
//       if (onStopSuccess) {
//         onStopSuccess(response.data);
//       }

//     } catch (e) {
//       const errorMessage = e.response?.data?.message || 
//                            e.response?.data?.error || 
//                            e.message || 
//                            'Failed to stop CDC operations';
//       setError(errorMessage);
//       setStopping(false);
      
//       if (onStopError) {
//         onStopError(errorMessage, e);
//       }
      
//       console.error('Stop CDC error:', e);
//     }
//   };

//   const handleReset = () => {
//     setStopped(false);
//     setError(null);
//   };

//   const handleRetry = () => {
//     handleStopCDC();
//   };

//   return (
//     <div className="stop-cdc-button-container">
//       <button
//         className={`stop-cdc-button ${stopped ? 'stopped' : ''} ${stopping ? 'stopping' : ''}`}
//         onClick={stopped ? handleReset : handleStopCDC}
//         disabled={stopping}
//         title={stopped ? 'CDC operations already stopped' : 'Stop ongoing CDC operations'}
//       >
//         {stopping ? (
//           <>
//             <span className="button-spinner">⏳</span>
//             Stopping CDC...
//           </>
//         ) : stopped ? (
//           <>
//             <span className="button-icon">✅</span>
//             CDC Stopped
//           </>
//         ) : (
//           <>
//             <span className="button-icon">⏹️</span>
//             Stop CDC Operations and Migration
//           </>
//         )}
//       </button>

//       {showStatusMessages && (
//         <>
//           {/* {stopping && (
//             <div className="stopping-message">
//               Stopping CDC operations, please wait...
//             </div>
//           )} */}

//           {/* {error && (
//             <div className="error-message">
//               <strong>Error:</strong> {error}
//               <button 
//                 className="retry-button"
//                 onClick={handleRetry}
//                 disabled={stopping}
//               >
//                 Retry
//               </button>
//             </div>
//           )} */}

//           {/* {stopped && (
//             <div className="success-message">
//               CDC operations stopped successfully
//               <button 
//                 className="reset-button"
//                 onClick={handleReset}
//               >
//                 Reset
//               </button>
//             </div>
//           )} */}
//         </>
//       )}
//     </div>
//   );
// };

// StopCDCButton.defaultProps = {
//   apiBase: 'http://localhost:8080/api/transfer',
//   initialStopped: false,
//   onStopSuccess: () => {},
//   onStopError: () => {},
//   showStatusMessages: true
// };

// export default StopCDCButton;






import React, { useState } from 'react';
import axios from 'axios';
import './MongoStopcdcbutton.css';

const StopCDCButton = ({ 
  apiBase = 'http://localhost:8080/api/transfer',
  onStopSuccess,
  onStopError,
  initialStopped = false,
  showStatusMessages = true
}) => {
  const [stopping, setStopping] = useState(false);
  const [stopped, setStopped] = useState(initialStopped);
  const [error, setError] = useState(null);
  const [authError, setAuthError] = useState(null);

  // Get JWT token from localStorage for authentication - EXACTLY LIKE MONGODB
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

  // Check authentication status
  const isAuthenticated = localStorage.getItem('jwtToken') !== null;

  const handleStopCDC = async () => {
    // First, check if user has JWT token (is logged in)
    const token = localStorage.getItem('jwtToken');
    if (!token) {
      setAuthError('Please login first to stop CDC operations. No authentication token found.');
      setError(null);
      return;
    }

    setStopping(true);
    setError(null);
    setAuthError(null);

    try {
      const headers = getAuthHeader();
      
      console.log('🛑 Sending CDC stop request...');
      console.log('📤 API Endpoint:', `${apiBase}/stop`);
      console.log('🔐 Using JWT Token for authentication');

      const response = await axios.post(`${apiBase}/stop`, {}, {
        headers: headers,
        timeout: 10000,
      });

      console.log('✅ CDC Stop Successful:', response.data);

      // Successful stop
      setStopped(true);
      setStopping(false);
      
      if (onStopSuccess) {
        onStopSuccess(response.data);
      }

    } catch (e) {
      console.error('❌ CDC Stop Failed:', e);
      
      let errorMessage = 'Failed to stop CDC operations';
      
      if (e.response) {
        console.log('📡 Server Response Status:', e.response.status);
        console.log('📡 Server Response Data:', e.response.data);
       
        if (e.response.status === 401) {
          errorMessage = 'Authentication failed. JWT token may be invalid or expired. Please login again.';
          localStorage.removeItem('jwtToken');
          setAuthError(errorMessage);
        } else if (e.response.status === 403) {
          errorMessage = 'Access denied. You do not have permission to stop CDC operations.';
          setAuthError(errorMessage);
        } else if (e.response.status === 404) {
          errorMessage = 'API endpoint not found (404). Please check if the CDC stop endpoint exists.';
          setError(errorMessage);
        } else if (e.response.status === 500) {
          errorMessage = 'Server error. Please check backend logs for more details.';
          setError(errorMessage);
        } else {
          errorMessage = e.response?.data?.message || 
                         e.response?.data?.error || 
                         `Server error: ${e.response.status} - ${JSON.stringify(e.response.data)}`;
          setError(errorMessage);
        }
      } else if (e.request) {
        console.log('❌ No response received from server');
        errorMessage = 'No response from server. Please check: 1) Backend is running, 2) CORS is configured, 3) Network connectivity';
        setError(errorMessage);
      } else if (e.code === 'ECONNABORTED') {
        errorMessage = 'Request timeout. CDC stop operation might be taking too long.';
        setError(errorMessage);
      } else if (e.message.includes('No JWT token')) {
        errorMessage = e.message;
        setAuthError(errorMessage);
      } else {
        errorMessage = e.message || 'Unknown error occurred';
        setError(errorMessage);
      }
      
      setStopping(false);
      
      if (onStopError) {
        onStopError(errorMessage, e);
      }
    }
  };

  const handleReset = () => {
    setStopped(false);
    setError(null);
    setAuthError(null);
  };

  const handleRetry = () => {
    handleStopCDC();
  };

  return (
    <div className="stop-cdc-button-container">
      {/* Authentication Error Display */}
      {authError && (
        <div className="auth-error-container">
          <span className="auth-error-text">🔐 {authError}</span>
          <div className="auth-help">
            Please make sure you are logged in and have a valid JWT token.
          </div>
        </div>
      )}

      <button
        className={`stop-cdc-button ${stopped ? 'stopped' : ''} ${stopping ? 'stopping' : ''} ${!isAuthenticated ? 'disabled' : ''}`}
        onClick={stopped ? handleReset : handleStopCDC}
        disabled={stopping || !isAuthenticated}
        title={!isAuthenticated ? 'Please login first' : stopped ? 'CDC operations already stopped' : 'Stop ongoing CDC operations'}
      >
        {!isAuthenticated ? (
          <>
            <span className="button-icon">🔒</span>
            Please Login First
          </>
        ) : stopping ? (
          <>
            <span className="button-spinner">⏳</span>
            Stopping CDC...
          </>
        ) : stopped ? (
          <>
            <span className="button-icon">✅</span>
            CDC Stopped
          </>
        ) : (
          <>
            <span className="button-icon">⏹️</span>
            Stop CDC Operations and Migration
          </>
        )}
      </button>

      {showStatusMessages && (
        <>
          {/* {stopping && (
            <div className="stopping-message">
              Stopping CDC operations, please wait...
            </div>
          )} */}

          {/* {error && !authError && (
            <div className="error-message">
              <strong>Error:</strong> {error}
              <button 
                className="retry-button"
                onClick={handleRetry}
                disabled={stopping || !isAuthenticated}
              >
                Retry
              </button>
            </div>
          )} */}

          {/* {stopped && (
            <div className="success-message">
              CDC operations stopped successfully
              <button 
                className="reset-button"
                onClick={handleReset}
              >
                Reset
              </button>
            </div>
          )} */}
        </>
      )}
    </div>
  );
};

StopCDCButton.defaultProps = {
  apiBase: 'http://localhost:8080/api/transfer',
  initialStopped: false,
  onStopSuccess: () => {},
  onStopError: () => {},
  showStatusMessages: true
};

export default StopCDCButton;