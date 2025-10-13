




import React, { useState, useEffect } from "react";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";

const WS_URL = "http://localhost:8080/ws-migration";
const CDC_TOPIC = "/topic/cdc-events";

const ChangeDataCapture = () => {
  const [events, setEvents] = useState([]);
  const [connectionStatus, setConnectionStatus] = useState("Disconnected");

  useEffect(() => {
    console.log("Setting up WebSocket connection to:", WS_URL);
    
    const socket = new SockJS(WS_URL);
    const client = new Client({
      webSocketFactory: () => socket,
      reconnectDelay: 5000,
      onConnect: () => {
        console.log("WebSocket connected successfully!");
        setConnectionStatus("Connected");
        
        // Subscribe to CDC events
        client.subscribe(CDC_TOPIC, (message) => {
          console.log("Raw message received:", message.body);
          
          try {
            const eventData = JSON.parse(message.body);
            console.log("Parsed CDC Event:", eventData);
            
            const timestamp = new Date().toLocaleString();
            let operation = eventData.eventType || "Unknown";
            let documentId = eventData.documentId || "-";
            let status = "Unknown";
            let color = "gray";

            // Handle different types of CDC events
            if (operation === "DELETE" || operation === "FIELD_DELETE") {
              status = "❌ Deleted";
              color = "red";
            } else if (operation === "INSERT") {
              status = "✅ Inserted";
              color = "green";
            } else if (operation === "UPDATE") {
              status = "⚡ Updated";
              color = "orange";
            } else if (operation === "DROP_COLLECTION") {
              operation = "DROP_COLLECTION";
              documentId = eventData.droppedCollection || "unknown_collection";
              status = "🗑️ Dropped";
              color = "purple";
            }

            const newEvent = { 
              timestamp, 
              operation, 
              documentId, 
              status,
              color
            };

            setEvents((prev) => [newEvent, ...prev.slice(0, 100)]);
            
          } catch (error) {
            console.error("Error parsing CDC event:", error);
          }
        });
      },
      onDisconnect: () => {
        console.log("WebSocket disconnected");
        setConnectionStatus("Disconnected");
      },
      onStompError: (err) => {
        console.error("STOMP error:", err);
        setConnectionStatus(`Error: ${err.message}`);
      }
    });

    client.activate();

    return () => {
      console.log("Cleaning up WebSocket connection");
      client.deactivate();
    };
  }, []);

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h3>Change Data Capture</h3>
      
      {/* Events Table */}
      <div style={{ 
        maxHeight: "400px", 
        overflowY: "auto", 
        border: "1px solid #ccc", 
        borderRadius: "5px",
        marginBottom: '10px'
      }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead style={{ position: "sticky", top: 0, background: "white", zIndex: 1 }}>
            <tr>
              <th style={{ border: "1px solid #ccc", padding: "8px", background: "#f5f5f5" }}>Timestamp</th>
              <th style={{ border: "1px solid #ccc", padding: "8px", background: "#f5f5f5" }}>Operation</th>
              <th style={{ border: "1px solid #ccc", padding: "8px", background: "#f5f5f5" }}>Document ID</th>
              <th style={{ border: "1px solid #ccc", padding: "8px", background: "#f5f5f5" }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {events.map((e, index) => (
              <tr key={index} style={{ backgroundColor: index % 2 === 0 ? '#f9f9f9' : 'white' }}>
                <td style={{ border: "1px solid #ccc", padding: "8px", fontSize: "12px" }}>
                  {e.timestamp}
                </td>
                <td style={{ 
                  border: "1px solid #ccc", 
                  padding: "8px", 
                  color: e.color,
                  fontWeight: "bold",
                  fontSize: "12px"
                }}>
                  {e.operation}
                </td>
                <td style={{ 
                  border: "1px solid #ccc", 
                  padding: "8px",
                  fontSize: "12px",
                  fontFamily: "monospace",
                  maxWidth: "150px",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap"
                }}>
                  {e.documentId}
                </td>
                <td style={{ 
                  border: "1px solid #ccc", 
                  padding: "8px", 
                  color: e.color,
                  fontWeight: "bold",
                  fontSize: "12px"
                }}>
                  {e.status}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {events.length === 0 && (
          <div style={{ 
            padding: '40px', 
            textAlign: 'center', 
            color: '#666',
            fontStyle: 'italic'
          }}>
            ⏳ Waiting for CDC events...
          </div>
        )}
      </div>
    </div>
  );
};

export default ChangeDataCapture;