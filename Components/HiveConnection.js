

import React, { useState } from "react";
 
const HiveConnection = ({ onConnected }) => {
  const [url, setUrl] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [databases, setDatabases] = useState([]);
  const [tables, setTables] = useState([]);
  const [data, setData] = useState([]);
  const [selectedDb, setSelectedDb] = useState("");
  const [selectedTable, setSelectedTable] = useState("");
  const [message, setMessage] = useState("");
  const [connected, setConnected] = useState(false);
 
  // Connect to Hive
  const connectToHive = async () => {
    setMessage("Connecting...");
    try {
      const response = await fetch(
        `http://localhost:8080/api/hive/connect?url=${encodeURIComponent(
          url
        )}&username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}`,
        { method: "POST" }
      );
      const text = await response.text();
      setMessage(text);
 
      const success = text.startsWith("✅");
      setConnected(success);
 
      // notify parent (if prop exists)
      if (onConnected) {
        onConnected(success);
      }
    } catch (error) {
      console.error(error);
      setMessage("Connection request failed");
      setConnected(false);
      if (onConnected) {
        onConnected(false);
      }
    }
  };
 
  // Fetch databases after successful connection
  const fetchDatabases = async () => {
    if (!connected) {
      setMessage("Connect to Hive first");
      return;
    }
    try {
      const res = await fetch("http://localhost:8080/api/hive/databases");
      const dbs = await res.json();
      setDatabases(dbs);
      setMessage("Databases loaded");
    } catch (error) {
      console.error(error);
      setMessage("Failed to fetch databases");
    }
  };
 
  const fetchTables = async (db) => {
    setSelectedDb(db);
    try {
      const res = await fetch(`http://localhost:8080/api/hive/databases/${db}/tables`);
      const tbls = await res.json();
      setTables(tbls);
    } catch (error) {
      console.error(error);
      setMessage("Failed to fetch tables");
    }
  };
 
  const fetchTableData = async (table) => {
    setSelectedTable(table);
    try {
      const res = await fetch(
        `http://localhost:8080/api/hive/databases/${selectedDb}/tables/${table}/data`
      );
      const dt = await res.json();
      setData(dt);
    } catch (error) {
      console.error(error);
      setMessage("Failed to fetch table data");
    }
  };
 
  return (
    <div>
      <h2>Source : Hive</h2>
      <div>
        <input
          type="text"
          placeholder="Hive URL"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
        />
        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button onClick={connectToHive}>Connect</button>
      </div>
 
      <p>{message}</p>
 
      {connected && (
        <div>
          <button onClick={fetchDatabases}>Load Databases</button>
          <ul>
            {databases.map((db) => (
              <li key={db}>
                <button onClick={() => fetchTables(db)}>{db}</button>
              </li>
            ))}
          </ul>
 
          {tables.length > 0 && (
            <div>
              <h3>Tables in {selectedDb}</h3>
              <ul>
                {tables.map((table) => (
                  <li key={table}>
                    <button onClick={() => fetchTableData(table)}>{table}</button>
                  </li>
                ))}
              </ul>
            </div>
          )}
 
          {data.length > 0 && (
            <div>
              <h3>Data from {selectedTable}</h3>
              <table border="1">
                <thead>
                  <tr>
                    {Object.keys(data[0]).map((col) => (
                      <th key={col}>{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.map((row, idx) => (
                    <tr key={idx}>
                      {Object.values(row).map((val, i) => (
                        <td key={i}>{val !== null ? val.toString() : "NULL"}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
 
export default HiveConnection;