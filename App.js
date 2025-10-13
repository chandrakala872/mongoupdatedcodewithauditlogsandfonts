// last updated code

import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './Components/Navbar';
import Dashboard from './Components/Dashboard';
import Migration from './Components/Migration';
//import HiveConnection from './Components/HiveConnection';
import Gemfire from './Components/GEMFIRE/Gemfire';

import Settings from './Components/Settings';
import Profile from './Components/Profile';
// import Login from './Components/Login';
import Login from './Components/Login'; // Make sure this path is correct
import Logout from './Components/Logout';
import Collection from './Components/Collection';
import Function from './Components/Function';
import Analysispage from './Components/Analysispage';
import Welcome from './Components/Welcome';
import Migration1 from './Components/Migration1';
import HiveDetailsPage from './Components/HiveDetailsPage';
import HBase from  './Components/HBase';
import HiveMigrationAnalysis from './Components/HiveMigrationAnalysis'; // ✅ Import new component
import MongoDB from './Components/MongoDB';
import Hive from './Components/HIVE/Hive';
import './App.css';
 
const App = () => {
  return (
    <Router>
      <div className="app-container">
        <Navbar />
        <div className="main-content">
          <Routes>
            {/* Default welcome page */}
            <Route path="/" element={<Welcome />} />
 
            {/* Core pages */}
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/collections" element={<Collection />} />
            <Route path="/functions" element={<Function />} />
            <Route path="/analysis" element={<Analysispage />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/profile" element={<Profile />} />
            {/* <Route path="/login" element={<Login />} /> */}

             <Route path="/login" element={<Login />} />
            <Route path="/logout" element={<Logout />} />
 
            {/* Migration pages */}
            <Route path="/migration/mongodb" element={<MongoDB />} />
            <Route path="/migration/hive" element={<Hive />} />
            <Route path="/migration/hbase" element={<HBase />} />
            <Route path="/migration/gemfire" element={<Gemfire />} />
            <Route path="/hive-details" element={<HiveDetailsPage />} />
            <Route path="/hive-migration-analysis" element={<HiveMigrationAnalysis />} /> {/* ✅ New route */}
            {/* <Route path="/" element={<MongoDB />} /> */}
          </Routes>
        </div>
      </div>
    </Router>
  );
};
 
export default App;



