// import React, { useState } from 'react';
// import axios from 'axios';
// import './HBaseStopcdc.css';

// const StopCDCButton = ({ 
//   apiUrl = '',
//   onStopSuccess,
//   onStopError,
//   initialStopped = false,
//   showStatusMessages = true
// }) => {
//   const [stopping, setStopping] = useState(false);
//   const [stopped, setStopped] = useState(initialStopped);
//   const [error, setError] = useState(null);

//   const handleStopCDC = async () => {
//     setStopping(true);
//     setError(null);

//     try {
//       console.log('Making POST request to:', apiUrl);
      
//       // Simple POST request without headers or body
//       const response = await axios.post(apiUrl);
      
//       // Successful stop
//       setStopped(true);
//       setStopping(false);
      
//       if (onStopSuccess) {
//         onStopSuccess(response.data);
//       }

//       console.log('CDC stopped successfully:', response.data);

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
//             Migration and CDC Stopped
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
//           {stopping && (
//             <div className="status-message stopping-message">
//               Stopping CDC operations, please wait...
//             </div>
//           )}

//           {error && (
//             <div className="status-message error-message">
//               <strong>Error:</strong> {error}
//               <button 
//                 className="retry-button"
//                 onClick={handleRetry}
//                 disabled={stopping}
//               >
//                 Retry
//               </button>
//             </div>
//           )}

//           {/* {stopped && (
//             <div className="status-message success-message">
//               CDC operations stopped successfully. No new inserts, updates, or deletes will be processed.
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

// // Set the direct API URL as default
// StopCDCButton.defaultProps = {
//   apiUrl: 'http://localhost:8080/api/migration/cdc/stop',
//   initialStopped: false,
//   onStopSuccess: () => {},
//   onStopError: () => {},
//   showStatusMessages: true
// };

// export default StopCDCButton;








import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './HBaseStopcdc.css';

const StopCDCButton = ({ 
  apiUrl = '',
  onStopSuccess,
  onStopError,
  initialStopped = false,
  showStatusMessages = true
}) => {
  const [stopping, setStopping] = useState(false);
  const [stopped, setStopped] = useState(initialStopped);
  const [error, setError] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Check authentication status on component mount
  useEffect(() => {
    checkAuthentication();
  }, []);

  // Function to check if user is authenticated
  const checkAuthentication = () => {
    const token = localStorage.getItem('jwtToken');
    const authenticated = !!token;
    setIsAuthenticated(authenticated);
    console.log('🔐 Authentication check:', authenticated ? 'User is authenticated' : 'No JWT token found');
    return authenticated;
  };

  // Get JWT token from localStorage
  const getAuthHeader = () => {
    const token = localStorage.getItem('jwtToken');
    console.log('🔐 JWT Token for CDC Stop:', token ? 'Token found' : 'No token');
    
    if (!token) {
      throw new Error('No JWT token found. Please login first.');
    }
    
    return {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
  };

  const handleStopCDC = async () => {
    // First check if user is authenticated
    const token = localStorage.getItem('jwtToken');
    if (!token) {
      setError("Please login first to stop CDC operations.");
      console.log("❌ No JWT token found");
      return;
    }

    setStopping(true);
    setError(null);

    try {
      console.log('🔄 Making authenticated POST request to:', apiUrl);
      
      // Get authentication headers
      const headers = getAuthHeader();
      
      // Make authenticated POST request
      const response = await axios.post(apiUrl, {}, { headers });
      
      // Successful stop
      setStopped(true);
      setStopping(false);
      
      if (onStopSuccess) {
        onStopSuccess(response.data);
      }

      console.log('✅ CDC stopped successfully:', response.data);

    } catch (e) {
      let errorMessage = 'Failed to stop CDC operations';
      
      if (e.response) {
        // Server responded with error status
        if (e.response.status === 401) {
          errorMessage = 'Authentication failed. JWT token may be invalid or expired. Please login again.';
          localStorage.removeItem('jwtToken');
          setIsAuthenticated(false);
        } else if (e.response.status === 403) {
          errorMessage = 'Access denied. You do not have permission to stop CDC operations.';
        } else {
          errorMessage = e.response?.data?.message || 
                        e.response?.data?.error || 
                        e.response?.statusText || 
                        `Server error: ${e.response.status}`;
        }
      } else if (e.request) {
        errorMessage = 'No response from server. Please check if backend is running and CORS is configured.';
      } else if (e.message.includes('No JWT token')) {
        errorMessage = e.message;
      } else {
        errorMessage = e.message || 'Failed to stop CDC operations';
      }
      
      setError(errorMessage);
      setStopping(false);
      
      if (onStopError) {
        onStopError(errorMessage, e);
      }
      
      console.error('❌ Stop CDC error:', e);
    }
  };

  const handleReset = () => {
    setStopped(false);
    setError(null);
  };

  const handleRetry = () => {
    handleStopCDC();
  };

  const handleLoginRedirect = () => {
    // Redirect to login page or show login modal
    window.location.href = '/login'; // Adjust based on your routing
  };

  // If not authenticated, show login prompt
  if (!isAuthenticated) {
    return (
      <div className="stop-cdc-button-container">
        <div className="auth-required-message">
          <div className="auth-warning">
            🔐 Authentication Required
          </div>
          <p>You need to be logged in to stop CDC operations.</p>
          <button 
            className="login-redirect-button"
            onClick={handleLoginRedirect}
          >
            Login Now
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="stop-cdc-button-container">
      <button
        className={`stop-cdc-button ${stopped ? 'stopped' : ''} ${stopping ? 'stopping' : ''}`}
        onClick={stopped ? handleReset : handleStopCDC}
        disabled={stopping}
        title={stopped ? 'CDC operations already stopped' : 'Stop ongoing CDC operations'}
      >
        {stopping ? (
          <>
            <span className="button-spinner">⏳</span>
            Stopping CDC...
          </>
        ) : stopped ? (
          <>
            <span className="button-icon">✅</span>
            Migration and CDC Stopped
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
          {stopping && (
            <div className="status-message stopping-message">
              Stopping CDC operations, please wait...
            </div>
          )}

          {error && (
            <div className="status-message error-message">
              <strong>Error:</strong> {error}
              {error.includes('Authentication') || error.includes('login') ? (
                <button 
                  className="login-redirect-button"
                  onClick={handleLoginRedirect}
                >
                  Login Again
                </button>
              ) : (
                <button 
                  className="retry-button"
                  onClick={handleRetry}
                  disabled={stopping}
                >
                  Retry
                </button>
              )}
            </div>
          )}

          {/* {stopped && (
            <div className="status-message success-message">
              CDC operations stopped successfully. No new inserts, updates, or deletes will be processed.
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

// Set the direct API URL as default
StopCDCButton.defaultProps = {
  apiUrl: 'http://localhost:8080/api/migration/cdc/stop',
  initialStopped: false,
  onStopSuccess: () => {},
  onStopError: () => {},
  showStatusMessages: true
};

export default StopCDCButton;