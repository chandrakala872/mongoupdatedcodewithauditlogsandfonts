// // this is correct code 


// import React, { useState, useEffect, useRef } from 'react';
// import { Client } from '@stomp/stompjs';
// import SockJS from 'sockjs-client';
// import { useAuth0 } from '@auth0/auth0-react';

// const FunctionProgressBar = () => {
//   const { getAccessTokenSilently } = useAuth0();
//   const [percentage, setPercentage] = useState(0);
//   const stompClientRef = useRef(null);

//   useEffect(() => {
//     const connectWebSocket = async () => {
//       try {
//         const token = await getAccessTokenSilently();

//         const client = new Client({
//           webSocketFactory: () => new SockJS(`http://localhost:8080/ws-functions?token=${encodeURIComponent(token)}`),
//           reconnectDelay: 5000,
//           connectHeaders: {
//             Authorization: `Bearer ${token}`
//           },
//           debug: () => {}
//         });

//         client.onConnect = () => {
//           client.subscribe('/topic/function-progress', (message) => {
//             try {
//               const data = JSON.parse(message.body);
//               const processed = data.processed || 0;
//               const total = data.total || 1; // Avoid division by zero
//               const percent = Math.min(100, (processed / total) * 100);
//               setPercentage(percent);
//             } catch (e) {
//               console.error('Progress parse error:', e);
//             }
//           });
//         };

//         client.activate();
//         stompClientRef.current = client;
//       } catch (err) {
//         console.error('WebSocket connection failed:', err);
//       }
//     };

//     connectWebSocket();

//     return () => {
//       if (stompClientRef.current?.connected) {
//         stompClientRef.current.deactivate();
//       }
//     };
//   }, [getAccessTokenSilently]);

//   return (
//     <div style={{
//       width: '100%',
//       maxWidth: '1200px',
//       margin: '30px auto',
//       padding: '20px',
//       border: '1px solid #ddd',
//       borderRadius: '8px',
//       boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
//     }}>
//       <div style={{ marginBottom: '10px', fontWeight: 'bold' }}>
//         Migration Progress: {percentage.toFixed(1)}%
//       </div>
//       <div style={{
//         width: '100%',
//         height: '20px',
//         backgroundColor: '#f0f0f0',
//         borderRadius: '10px',
//         overflow: 'hidden'
//       }}>
//         <div style={{
//           width: `${percentage}%`,
//           height: '100%',
//           backgroundColor: '#28a745',
//           transition: 'width 0.3s ease'
//         }} />
//       </div>
//     </div>
//   );
// };

// export default FunctionProgressBar;


// this code is working for progreesbar jwt

// import React, { useState, useEffect, useRef, useCallback } from 'react';
// import { Client } from '@stomp/stompjs';
// import SockJS from 'sockjs-client';

// const FunctionProgressBar = () => {
//   const [percentage, setPercentage] = useState(0);
//   const [connected, setConnected] = useState(false);
//   const [error, setError] = useState(null);
//   const [authError, setAuthError] = useState(null);
//   const [connectionAttempts, setConnectionAttempts] = useState(0);
//   const [maxConnectionAttempts] = useState(5);
  
//   const stompClientRef = useRef(null);

//   // Check authentication status
//   const isAuthenticated = localStorage.getItem('jwtToken') !== null;

//   // Get JWT token from localStorage for authentication - EXACTLY LIKE MONGODB
//   const getJwtToken = () => {
//     const token = localStorage.getItem('jwtToken');
//     console.log('🔐 JWT Token from localStorage:', token ? 'Token found' : 'No token');
   
//     if (!token) {
//       throw new Error('No JWT token found. Please login first.');
//     }
   
//     return token;
//   };

//   const connectWebSocket = useCallback(async () => {
//     // Stop trying after maximum attempts
//     if (connectionAttempts >= maxConnectionAttempts) {
//       setError(`Failed to connect after ${maxConnectionAttempts} attempts. Please check if the backend service is running.`);
//       return;
//     }

//     if (stompClientRef.current && stompClientRef.current.connected) {
//       return;
//     }

//     // Check authentication first
//     if (!isAuthenticated) {
//       setAuthError('Please login first to connect to progress updates.');
//       setError(null);
//       return;
//     }

//     try {
//       const token = getJwtToken();
//       console.log('🔄 Function Progress WebSocket connection attempt', connectionAttempts + 1);
//       console.log('🔐 Using JWT Token for authentication');

//       const client = new Client({
//         webSocketFactory: () => new SockJS('http://localhost:8080/ws-functions'),
//         reconnectDelay: 5000,
//         heartbeatIncoming: 4000,
//         heartbeatOutgoing: 4000,
//         connectHeaders: {
//           Authorization: `Bearer ${token}`
//         },
//         debug: (str) => {
//           console.log('🔌 Function Progress WebSocket:', str);
//         }
//       });

//       client.onConnect = () => {
//         console.log('✅ Function Progress WebSocket connected successfully');
//         setConnected(true);
//         setError(null);
//         setAuthError(null);

//         client.subscribe('/topic/function-progress', (message) => {
//           try {
//             console.log('📨 Function Progress Message:', message.body);
//             const data = JSON.parse(message.body);
//             const processed = data.processed || 0;
//             const total = data.total || 1; // Avoid division by zero
//             const percent = Math.min(100, (processed / total) * 100);
            
//             console.log('📊 Progress Update:', {
//               processed,
//               total,
//               percentage: percent
//             });
            
//             setPercentage(percent);
//           } catch (e) {
//             console.error('❌ Progress parse error:', e, message.body);
//           }
//         });

//         console.log('✅ Subscribed to /topic/function-progress');
//       };

//       client.onStompError = (frame) => {
//         const errorMessage = frame.headers?.message || "Unknown STOMP error";
//         console.error('❌ Function Progress STOMP Error:', errorMessage);
        
//         if (/jwt|token|auth/i.test(errorMessage)) {
//           setAuthError("Authentication failed: " + errorMessage);
//           localStorage.removeItem('jwtToken');
//         } else {
//           setError("STOMP connection error: " + errorMessage);
//         }
//         setConnected(false);
//       };

//       client.onWebSocketError = (error) => {
//         console.error('❌ Function Progress WebSocket Error:', error);
//         setError("WebSocket connection failed: " + (error.message || "Unknown error"));
//         setConnected(false);
//       };

//       client.onDisconnect = () => {
//         console.log('🔌 Function Progress WebSocket disconnected');
//         setConnected(false);
//       };

//       client.activate();
//       stompClientRef.current = client;
      
//     } catch (error) {
//       console.error('❌ Function Progress WebSocket connection failed:', error);
      
//       let errorMessage = 'Failed to connect to WebSocket';
//       let authErrorMessage = null;
      
//       if (error.message.includes('No JWT token')) {
//         errorMessage = error.message;
//         authErrorMessage = errorMessage;
//         setAuthError(authErrorMessage);
//         setError(null);
//       } else {
//         setError(errorMessage);
//         setAuthError(null);
//       }
//     }
//   }, [connectionAttempts, maxConnectionAttempts, isAuthenticated]);

//   useEffect(() => {
//     connectWebSocket();

//     return () => {
//       if (stompClientRef.current?.connected) {
//         console.log('🧹 Cleaning up Function Progress WebSocket connection');
//         stompClientRef.current.deactivate();
//       }
//     };
//   }, [connectWebSocket]);

//   // Separate effect for connection attempts
//   useEffect(() => {
//     if (!connected && isAuthenticated) {
//       const timer = setTimeout(() => {
//         setConnectionAttempts(prev => prev + 1);
//       }, 5000);
      
//       return () => clearTimeout(timer);
//     }
//   }, [connected, isAuthenticated]);

//   // Show authentication required message
//   if (!isAuthenticated) {
//     return (
//       <div style={{
//         width: '100%',
//         maxWidth: '1200px',
//         margin: '30px auto',
//         padding: '20px',
//         border: '1px solid #ff9800',
//         borderRadius: '8px',
//         backgroundColor: '#fff3e0',
//         boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
//       }}>
//         <div style={{ 
//           display: 'flex', 
//           alignItems: 'center', 
//           marginBottom: '10px',
//           color: '#e65100'
//         }}>
//           <span style={{ marginRight: '10px', fontSize: '18px' }}>🔐</span>
//           <strong>Authentication Required</strong>
//         </div>
//         <div style={{ color: '#bf360c', fontSize: '14px' }}>
//           Please login to view function transfer progress.
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div style={{
//       width: '100%',
//       maxWidth: '1200px',
//       margin: '30px auto',
//       padding: '20px',
//       border: '1px solid #ddd',
//       borderRadius: '8px',
//       backgroundColor: '#fafafa',
//       boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
//     }}>
//       {/* Authentication Error Display */}
//       {authError && (
//         <div style={{
//           backgroundColor: '#fff3e0',
//           border: '1px solid #ff9800',
//           borderRadius: '4px',
//           padding: '12px',
//           marginBottom: '15px',
//           color: '#e65100'
//         }}>
//           <div style={{ fontWeight: 'bold', marginBottom: '5px' }}>
//             🔐 Authentication Error
//           </div>
//           <div style={{ fontSize: '14px' }}>{authError}</div>
//         </div>
//       )}

//       {/* Connection Error Display */}
//       {error && !authError && (
//         <div style={{
//           backgroundColor: '#ffebee',
//           border: '1px solid #f44336',
//           borderRadius: '4px',
//           padding: '12px',
//           marginBottom: '15px',
//           color: '#c62828'
//         }}>
//           <div style={{ fontWeight: 'bold', marginBottom: '5px' }}>
//             ⚠️ Connection Error
//           </div>
//           <div style={{ fontSize: '14px' }}>{error}</div>
//           {connectionAttempts > 0 && (
//             <div style={{ fontSize: '12px', marginTop: '5px' }}>
//               Connection attempts: {connectionAttempts}
//             </div>
//           )}
//         </div>
//       )}

//       {/* Connection Status */}
//       {!connected && !authError && isAuthenticated && (
//         <div style={{
//           backgroundColor: '#e3f2fd',
//           border: '1px solid #2196f3',
//           borderRadius: '4px',
//           padding: '10px',
//           marginBottom: '15px',
//           color: '#1565c0',
//           textAlign: 'center'
//         }}>
//           🔄 Connecting to real-time progress updates... (Attempt {connectionAttempts + 1})
//         </div>
//       )}

//       {/* Progress Bar */}
//       <div style={{ marginBottom: '10px', fontWeight: 'bold' }}>
//         Function Transfer Progress: {percentage.toFixed(1)}%
//         {connected && <span style={{ color: '#4caf50', marginLeft: '10px' }}>● Live</span>}
//       </div>
      
//       <div style={{
//         width: '100%',
//         height: '20px',
//         backgroundColor: '#e0e0e0',
//         borderRadius: '10px',
//         overflow: 'hidden',
//         position: 'relative'
//       }}>
//         <div style={{
//           width: `${percentage}%`,
//           height: '100%',
//           backgroundColor: percentage === 100 ? '#4caf50' : '#2196f3',
//           transition: 'width 0.3s ease, background-color 0.3s ease',
//           display: 'flex',
//           alignItems: 'center',
//           justifyContent: 'center',
//           color: 'white',
//           fontSize: '12px',
//           fontWeight: 'bold'
//         }}>
//           {percentage > 20 ? `${percentage.toFixed(1)}%` : ''}
//         </div>
        
//         {/* Preparing text when no progress */}
//         {percentage === 0 && (
//           <div style={{
//             position: 'absolute',
//             top: '50%',
//             left: '50%',
//             transform: 'translate(-50%, -50%)',
//             color: '#666',
//             fontSize: '12px',
//             fontWeight: 'bold'
//           }}>
//             Waiting for progress updates...
//           </div>
//         )}
//       </div>

//       {/* Progress Status */}
//       <div style={{
//         marginTop: '10px',
//         fontSize: '12px',
//         color: '#666',
//         textAlign: 'center'
//       }}>
//         {percentage === 0 && 'Ready to receive progress updates'}
//         {percentage > 0 && percentage < 100 && 'Transfer in progress...'}
//         {percentage === 100 && '✅ Transfer completed!'}
//       </div>
//     </div>
//   );
// };

// export default FunctionProgressBar;







// this is googd


// import React, { useState, useEffect, useRef, useCallback } from 'react';
// import { Client } from '@stomp/stompjs';
// import SockJS from 'sockjs-client';

// const FunctionProgressBar = () => {
//   const [percentage, setPercentage] = useState(0);
//   const [connected, setConnected] = useState(false);
//   const [error, setError] = useState(null);
//   const [authError, setAuthError] = useState(null);
//   const [showProgressBar, setShowProgressBar] = useState(false);
  
//   const stompClientRef = useRef(null);

//   // Check authentication status
//   const isAuthenticated = localStorage.getItem('jwtToken') !== null;

//   // Get JWT token from localStorage for authentication
//   const getJwtToken = () => {
//     const token = localStorage.getItem('jwtToken');
//     if (!token) {
//       throw new Error('No JWT token found. Please login first.');
//     }
//     return token;
//   };

//   // Function to handle progress updates
//   const handleProgressUpdate = useCallback((data) => {
//     const processed = data.processed || 0;
//     const total = data.total || 1;
//     const percent = Math.min(100, (processed / total) * 100);
    
//     setPercentage(percent);
    
//     // Once progress bar is shown, it stays forever
//     setShowProgressBar(true);
//   }, []);

//   const connectWebSocket = useCallback(async () => {
//     if (stompClientRef.current && stompClientRef.current.connected) {
//       return;
//     }

//     // Check authentication first
//     if (!isAuthenticated) {
//       setAuthError('Please login first to connect to progress updates.');
//       setError(null);
//       return;
//     }

//     try {
//       const token = getJwtToken();

//       const client = new Client({
//         webSocketFactory: () => new SockJS('http://localhost:8080/ws-functions'),
//         reconnectDelay: 5000,
//         heartbeatIncoming: 4000,
//         heartbeatOutgoing: 4000,
//         connectHeaders: {
//           Authorization: `Bearer ${token}`
//         }
//       });

//       client.onConnect = () => {
//         setConnected(true);
//         setError(null);
//         setAuthError(null);

//         client.subscribe('/topic/function-progress', (message) => {
//           try {
//             const data = JSON.parse(message.body);
//             handleProgressUpdate(data);
//           } catch (e) {
//             console.error('Progress parse error:', e);
//           }
//         });
//       };

//       client.onStompError = (frame) => {
//         const errorMessage = frame.headers?.message || "Unknown STOMP error";
//         if (/jwt|token|auth/i.test(errorMessage)) {
//           setAuthError("Authentication failed: " + errorMessage);
//           localStorage.removeItem('jwtToken');
//         } else {
//           setError("STOMP connection error: " + errorMessage);
//         }
//         setConnected(false);
//       };

//       client.onWebSocketError = (error) => {
//         setError("WebSocket connection failed: " + (error.message || "Unknown error"));
//         setConnected(false);
//       };

//       client.onDisconnect = () => {
//         setConnected(false);
//       };

//       client.activate();
//       stompClientRef.current = client;
      
//     } catch (error) {
//       if (error.message.includes('No JWT token')) {
//         setAuthError(error.message);
//         setError(null);
//       } else {
//         setError('Failed to connect to WebSocket');
//         setAuthError(null);
//       }
//     }
//   }, [isAuthenticated, handleProgressUpdate]);

//   useEffect(() => {
//     connectWebSocket();

//     return () => {
//       if (stompClientRef.current?.connected) {
//         stompClientRef.current.deactivate();
//       }
//     };
//   }, [connectWebSocket]);

//   // Show authentication required message
//   if (!isAuthenticated) {
//     return (
//       <div style={{
//         width: '100%',
//         maxWidth: '1200px',
//         margin: '30px auto',
//         padding: '20px',
//         border: '1px solid #ff9800',
//         borderRadius: '8px',
//         backgroundColor: '#fff3e0',
//         boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
//       }}>
//         <div style={{ 
//           display: 'flex', 
//           alignItems: 'center', 
//           marginBottom: '10px',
//           color: '#e65100'
//         }}>
//           <span style={{ marginRight: '10px', fontSize: '18px' }}>🔐</span>
//           <strong>Authentication Required</strong>
//         </div>
//         <div style={{ color: '#bf360c', fontSize: '14px' }}>
//           Please login to view function transfer progress.
//         </div>
//       </div>
//     );
//   }

//   // If progress bar should not be shown yet
//   if (!showProgressBar) {
//     return null; // Don't render anything until progress starts
//   }

//   // Once showProgressBar is true, it stays true forever - progress bar is permanent
//   return (
//     <div style={{
//       width: '100%',
//       maxWidth: '1200px',
//       margin: '30px auto',
//       padding: '20px',
//       border: '1px solid #ddd',
//       borderRadius: '8px',
//       backgroundColor: '#fafafa',
//       boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
//     }}>
//       {/* Authentication Error Display */}
//       {authError && (
//         <div style={{
//           backgroundColor: '#fff3e0',
//           border: '1px solid #ff9800',
//           borderRadius: '4px',
//           padding: '12px',
//           marginBottom: '15px',
//           color: '#e65100'
//         }}>
//           <div style={{ fontWeight: 'bold', marginBottom: '5px' }}>
//             🔐 Authentication Error
//           </div>
//           <div style={{ fontSize: '14px' }}>{authError}</div>
//         </div>
//       )}

//       {/* Connection Error Display */}
//       {error && !authError && (
//         <div style={{
//           backgroundColor: '#ffebee',
//           border: '1px solid #f44336',
//           borderRadius: '4px',
//           padding: '12px',
//           marginBottom: '15px',
//           color: '#c62828'
//         }}>
//           <div style={{ fontWeight: 'bold', marginBottom: '5px' }}>
//             ⚠️ Connection Error
//           </div>
//           <div style={{ fontSize: '14px' }}>{error}</div>
//         </div>
//       )}

//       {/* Progress Bar - ALWAYS VISIBLE once showProgressBar is true */}
//       <div style={{ marginBottom: '10px', fontWeight: 'bold' }}>
//         Function Transfer Progress: {percentage.toFixed(1)}%
//         {connected && <span style={{ color: '#4caf50', marginLeft: '10px' }}></span>}
//       </div>
      
//       <div style={{
//         width: '100%',
//         height: '40px',
//         backgroundColor: '#e0e0e0',
//         borderRadius: '20px',
//         overflow: 'hidden',
//         position: 'relative'
//       }}>
//         <div style={{
//           width: `${percentage}%`,
//           height: '100%',
//           backgroundColor: percentage === 100 ? '#4caf50' : '',
//           transition: 'width 0.3s ease, background-color 0.3s ease',
//           display: 'flex',
//           alignItems: 'center',
//           justifyContent: 'center',
//           color: 'white',
//           fontSize: '12px',
//           fontWeight: 'bold'
//         }}>
//           {percentage > 20 ? `${percentage.toFixed(1)}%` : ''}
//         </div>
        
//         {percentage === 0 && (
//           <div style={{
//             position: 'absolute',
//             top: '50%',
//             left: '50%',
//             transform: 'translate(-50%, -50%)',
//             color: '#666',
//             fontSize: '12px',
//             fontWeight: 'bold'
//           }}>
//             Waiting for progress updates...
//           </div>
//         )}
//       </div>

//       <div style={{
//         marginTop: '10px',
//         fontSize: '12px',
//         color: '#666',
//         textAlign: 'center'
//       }}>
//         {percentage === 0 && 'Ready to receive progress updates'}
//         {percentage > 0 && percentage < 100 && 'Transfer in progress...'}
//         {/* {percentage === 100 && '✅ Transfer completed!'} */}
//       </div>
//     </div>
//   );
// };

// export default FunctionProgressBar; 



import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
 
const FunctionProgressBar = () => {
  const [percentage, setPercentage] = useState(() => {
  const saved = localStorage.getItem('progressPercentage');
  return saved ? parseFloat(saved) : 0;
});
 
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState(null);
  const [authError, setAuthError] = useState(null);
  const [showProgressBar, setShowProgressBar] = useState(() => {
  return localStorage.getItem('showProgressBar') === 'true';
});
 
 
  const stompClientRef = useRef(null);
 
  // Check authentication status
  const isAuthenticated = localStorage.getItem('jwtToken') !== null;
 
  // Get JWT token from localStorage for authentication
  const getJwtToken = () => {
    const token = localStorage.getItem('jwtToken');
    if (!token) {
      throw new Error('No JWT token found. Please login first.');
    }
    return token;
  };
 
  // Function to handle progress updates
  const handleProgressUpdate = useCallback((data) => {
  const processed = data.processed || 0;
  const total = data.total || 1;
  const percent = Math.min(100, (processed / total) * 100);
 
  setPercentage(percent);
  localStorage.setItem('progressPercentage', percent);
 
  setShowProgressBar(true);
  localStorage.setItem('showProgressBar', 'true');
}, []);
 
 
  const connectWebSocket = useCallback(async () => {
    if (stompClientRef.current && stompClientRef.current.connected) {
      return;
    }
 
    // Check authentication first
    if (!isAuthenticated) {
      setAuthError('Please login first to connect to progress updates.');
      setError(null);
      return;
    }
 
    try {
      const token = getJwtToken();
 
      const client = new Client({
        webSocketFactory: () => new SockJS('http://localhost:8080/ws-functions'),
        reconnectDelay: 5000,
        heartbeatIncoming: 4000,
        heartbeatOutgoing: 4000,
        connectHeaders: {
          Authorization: `Bearer ${token}`
        }
      });
 
      client.onConnect = () => {
        setConnected(true);
        setError(null);
        setAuthError(null);
 
        client.subscribe('/topic/function-progress', (message) => {
          try {
            const data = JSON.parse(message.body);
            handleProgressUpdate(data);
          } catch (e) {
            console.error('Progress parse error:', e);
          }
        });
      };
 
      client.onStompError = (frame) => {
        const errorMessage = frame.headers?.message || "Unknown STOMP error";
        if (/jwt|token|auth/i.test(errorMessage)) {
          setAuthError("Authentication failed: " + errorMessage);
          localStorage.removeItem('jwtToken');
        } else {
          setError("STOMP connection error: " + errorMessage);
        }
        setConnected(false);
      };
 
      client.onWebSocketError = (error) => {
        setError("WebSocket connection failed: " + (error.message || "Unknown error"));
        setConnected(false);
      };
 
      client.onDisconnect = () => {
        setConnected(false);
      };
 
      client.activate();
      stompClientRef.current = client;
     
    } catch (error) {
      if (error.message.includes('No JWT token')) {
        setAuthError(error.message);
        setError(null);
      } else {
        setError('Failed to connect to WebSocket');
        setAuthError(null);
      }
    }
  }, [isAuthenticated, handleProgressUpdate]);
 
  useEffect(() => {
    connectWebSocket();
 
    return () => {
      if (stompClientRef.current?.connected) {
        stompClientRef.current.deactivate();
      }
    };
  }, [connectWebSocket]);
 
  // Show authentication required message
  if (!isAuthenticated) {
    return (
      <div style={{
        width: '100%',
        maxWidth: '1200px',
        margin: '30px auto',
        padding: '20px',
        border: '1px solid #ff9800',
        borderRadius: '8px',
        backgroundColor: '#fff3e0',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          marginBottom: '10px',
          color: '#e65100'
        }}>
          <span style={{ marginRight: '10px', fontSize: '18px' }}>🔐</span>
          <strong>Authentication Required</strong>
        </div>
        <div style={{ color: '#bf360c', fontSize: '14px' }}>
          Please login to view function transfer progress.
        </div>
      </div>
    );
  }
 
  // If progress bar should not be shown yet
  if (!showProgressBar) {
    return null; // Don't render anything until progress starts
  }
 
  // Once showProgressBar is true, it stays true forever - progress bar is permanent
  return (
    <div style={{
      width: '100%',
      maxWidth: '1200px',
      margin: '30px auto',
      padding: '20px',
      border: '1px solid #ddd',
      borderRadius: '8px',
      backgroundColor: '#fafafa',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
    }}>
      {/* Authentication Error Display */}
      {authError && (
        <div style={{
          backgroundColor: '#fff3e0',
          border: '1px solid #ff9800',
          borderRadius: '4px',
          padding: '12px',
          marginBottom: '15px',
          color: '#e65100'
        }}>
          <div style={{ fontWeight: 'bold', marginBottom: '5px' }}>
            🔐 Authentication Error
          </div>
          <div style={{ fontSize: '14px' }}>{authError}</div>
        </div>
      )}
 
      {/* Connection Error Display */}
      {error && !authError && (
        <div style={{
          backgroundColor: '#ffebee',
          border: '1px solid #f44336',
          borderRadius: '4px',
          padding: '12px',
          marginBottom: '15px',
          color: '#c62828'
        }}>
          <div style={{ fontWeight: 'bold', marginBottom: '5px' }}>
            ⚠️ Connection Error
          </div>
          <div style={{ fontSize: '14px' }}>{error}</div>
        </div>
      )}
 
      {/* Progress Bar - ALWAYS VISIBLE once showProgressBar is true */}
      <div style={{ marginBottom: '10px', fontWeight: 'bold' }}>
        Function Transfer Progress: {percentage.toFixed(1)}%
        {connected && <span style={{ color: '#4caf50', marginLeft: '10px' }}></span>}
      </div>
     
      <div style={{
        width: '100%',
        height: '40px',
        backgroundColor: '#e0e0e0',
        borderRadius: '20px',
        overflow: 'hidden',
        position: 'relative'
      }}>
        <div style={{
          width: `${percentage}%`,
          height: '100%',
          backgroundColor: percentage === 100 ? '#4caf50' : '',
          transition: 'width 0.3s ease, background-color 0.3s ease',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          fontSize: '12px',
          fontWeight: 'bold'
        }}>
          {/* {percentage > 20 ? `${percentage.toFixed(1)}%` : ''} */}
        </div>
       
        {percentage === 0 && (
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            color: '#666',
            fontSize: '12px',
            fontWeight: 'bold'
          }}>
            Waiting for progress updates...
          </div>
        )}
      </div>
 
      <div style={{
        marginTop: '10px',
        fontSize: '12px',
        color: '#666',
        textAlign: 'center'
      }}>
        {percentage === 0 && 'Ready to receive progress updates'}
        {percentage > 0 && percentage < 100 && 'Transfer in progress...'}
        {/* {percentage === 100 && '✅ Transfer completed!'} */}
      </div>
    </div>
  );
};
 
export default FunctionProgressBar;