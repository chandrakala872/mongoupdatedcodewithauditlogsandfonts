// import React, { useEffect, useState, useRef } from 'react';
// import SockJS from 'sockjs-client';
// import { Client } from '@stomp/stompjs';
// import './GemfireProgress.css';
 
// const GemfireProgress = ({ migrationId, regionName, onMigrationEnd, migrationStarted }) => {
//   const [progress, setProgress] = useState(0);
//   const [status, setStatus] = useState('');
//   const [recordsProcessed, setRecordsProcessed] = useState(0);
//   const [totalRecords, setTotalRecords] = useState(0);
//   const [speed, setSpeed] = useState(0);
//   const [startTime, setStartTime] = useState(null);
//   const [timeTaken, setTimeTaken] = useState(0);
 
//   const stompClientRef = useRef(null);
//   const completionNotifiedRef = useRef(false);
//   const lastNonZeroSpeed = useRef(0);
 
//   useEffect(() => {
//     if (!migrationStarted) return;
 
//     const socket = new SockJS('http://localhost:8080/ws');
//     const client = new Client({
//       webSocketFactory: () => socket,
//       reconnectDelay: 5000,
//       heartbeatIncoming: 4000,
//       heartbeatOutgoing: 4000,
 
//       onConnect: () => {
//         client.subscribe('/topic/geode-progress', (msg) => {
//           try {
//             const data = JSON.parse(msg.body);
//             const total = data.total || 0;
//             const transferred = data.transferred || 0;
//             const progressPercent = total > 0 ? Math.round((transferred / total) * 100) : 0;
//             const currentStatus = data.status || '';
 
//             if (data.speed && data.speed > 0) lastNonZeroSpeed.current = data.speed;
 
//             if (!startTime && currentStatus === 'STARTED') setStartTime(Date.now());
 
//             let elapsed = 0;
//             if (startTime) elapsed = (Date.now() - startTime) / 1000;
 
//             // Update live progress
//             setProgress(progressPercent);
//             setStatus(currentStatus);
//             setRecordsProcessed(transferred);
//             setTotalRecords(total);
//             setSpeed(data.speed || lastNonZeroSpeed.current);
//             setTimeTaken(elapsed);
 
//             // Notify parent when migration completes or fails
//             if ((currentStatus === 'COMPLETED' || currentStatus === 'FAILED') && !completionNotifiedRef.current) {
//               completionNotifiedRef.current = true;
//               if (onMigrationEnd) onMigrationEnd(currentStatus === 'COMPLETED' ? 'completed' : 'failed');
//             }
//           } catch (err) {
//             console.error('Error parsing WebSocket message:', err, msg.body);
//           }
//         });
//       },
//       onStompError: (frame) => console.error('STOMP error:', frame.headers['message']),
//       onDisconnect: () => console.log('WebSocket disconnected'),
//     });
 
//     client.activate();
//     stompClientRef.current = client;
 
//     return () => {
//       if (stompClientRef.current) stompClientRef.current.deactivate();
//     };
//   }, [migrationId, migrationStarted, startTime, onMigrationEnd]);
 
//   return (
//     <div className="gemfire-progress-container">
//       <h3>Migration Progress</h3>
 
//       {/* Progress bar always visible */}
//       <div className="progress-bar-container">
//         <div className="progress-bar">
//           <div
//             className="progress-fill"
//             style={{
//               width: `${progress}%`,
//               backgroundColor: '#2196f3',
//               transition: 'width 0.3s ease-in-out'
//             }}
//           />
//         </div>
//         <div className="progress-text">{progress}%</div>
//       </div>
 
//       {/* Show stats when migration is completed or in progress */}
//       {(status === 'COMPLETED' || progress > 0) && (
//         <div className="progress-stats">
//           <div className="stat-box">
//             <div className="stat-label">DOCUMENTS TRANSFERRED</div>
//             <div className="stat-value">
//               {recordsProcessed.toLocaleString()} / {totalRecords.toLocaleString()}
//             </div>
//           </div>
//           <div className="stat-box">
//             <div className="stat-label">TIME TAKEN</div>
//             <div className="stat-value">{timeTaken.toFixed(2)} sec</div>
//           </div>
//           <div className="stat-box">
//             <div className="stat-label">SPEED</div>
//             <div className="stat-value">{speed.toFixed(2)} docs/sec</div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };
 
// export default GemfireProgress;
import React, { useEffect, useState, useRef } from 'react';
import SockJS from 'sockjs-client';
import { Client } from '@stomp/stompjs';
import './GemfireProgress.css';
 
const GemfireProgress = ({ migrationId, regionName, onMigrationEnd, migrationStarted }) => {
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('');
  const [recordsProcessed, setRecordsProcessed] = useState(0);
  const [totalRecords, setTotalRecords] = useState(0);
  const [speed, setSpeed] = useState(0);
  const [startTime, setStartTime] = useState(null);
  const [timeTaken, setTimeTaken] = useState(0);
 
  const stompClientRef = useRef(null);
  const completionNotifiedRef = useRef(false);
  const lastNonZeroSpeed = useRef(0);
 
  useEffect(() => {
    if (!migrationStarted) return;
 
    const socket = new SockJS('http://localhost:8080/ws');
    const client = new Client({
      webSocketFactory: () => socket,
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
 
      onConnect: () => {
        client.subscribe('/topic/geode-progress', (msg) => {
          try {
            const data = JSON.parse(msg.body);
            const total = data.total || 0;
            const transferred = data.transferred || 0;
            const progressPercent = total > 0 ? Math.round((transferred / total) * 100) : 0;
            const currentStatus = data.status || '';
 
            // Preserve last non-zero speed
            if (data.speed && data.speed > 0) lastNonZeroSpeed.current = data.speed;
 
            // Start time for elapsed calculation
            if (!startTime && currentStatus === 'STARTED') setStartTime(Date.now());
 
            const elapsed = startTime ? (Date.now() - startTime) / 1000 : 0;
 
            // Update all states
            setProgress(progressPercent);
            setStatus(currentStatus);
            setRecordsProcessed(transferred);
            setTotalRecords(total);
            setSpeed(data.speed || lastNonZeroSpeed.current);
            setTimeTaken(elapsed);
 
            // Notify parent on completion/failure
            if ((currentStatus === 'COMPLETED' || currentStatus === 'FAILED') && !completionNotifiedRef.current) {
              completionNotifiedRef.current = true;
              if (onMigrationEnd) onMigrationEnd(currentStatus === 'COMPLETED' ? 'completed' : 'failed');
            }
          } catch (err) {
            console.error('Error parsing WebSocket message:', err, msg.body);
          }
        });
      },
      onStompError: (frame) => console.error('STOMP error:', frame.headers['message']),
      onDisconnect: () => console.log('WebSocket disconnected'),
    });
 
    client.activate();
    stompClientRef.current = client;
 
    return () => {
      if (stompClientRef.current) stompClientRef.current.deactivate();
    };
  }, [migrationId, migrationStarted, startTime, onMigrationEnd]);
 
  return (
    <div className="gemfire-progress-container">
      <h3>Migration Progress</h3>
 
      {/* Progress bar always visible */}
      <div className="progress-bar-container">
        <div className="progress-bar">
          <div
            className="progress-fill"
            style={{
              width: `${progress}%`,
              backgroundColor: '#4caf50',
              transition: 'width 0.3s ease-in-out'
            }}
          />
        </div>
        <div className="progress-text">{progress}%</div>
      </div>
 
      {/* Stats always visible, even if migration just started */}
      <div className="progress-stats">
        <div className="stat-box">
          <div className="stat-label">DOCUMENTS TRANSFERRED</div>
          <div className="stat-value">
            {recordsProcessed.toLocaleString()} / {totalRecords.toLocaleString()}
          </div>
        </div>
        <div className="stat-box">
          <div className="stat-label">TIME TAKEN</div>
          <div className="stat-value">{timeTaken.toFixed(2)} sec</div>
        </div>
        <div className="stat-box">
          <div className="stat-label">SPEED</div>
          <div className="stat-value">{speed.toFixed(2)} docs/sec</div>
        </div>
      </div>
    </div>
  );
};
 
export default GemfireProgress;