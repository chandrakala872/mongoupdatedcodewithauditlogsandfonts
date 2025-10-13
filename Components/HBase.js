// import React, { useState } from "react";
// import { motion, AnimatePresence } from "framer-motion";
// import HBaseConnectiondetails from "./HBaseConnectiondetails";
// import HbaseCouchbasedetails from "./HbaseCouchbasedetails";
// import HBaseMetadata from "./HBaseMetadata";
// import "./PipelineWizard.css";

// const steps = [
//   { title: "HBase Connection", description: "Connect to your HBase source database." },
//   { title: "Couchbase Connection", description: "Connect to your Couchbase target database." },
//   { title: "HBase Metadata", description: "View HBase namespaces and tables information." },
//   // { title: "HBase Details", description: "Enter HBase table and schema details." },
//   { title: "Select & Map", description: "Select data and map fields." },
//   { title: "Migration Progress", description: "Monitor migration progress." },
// ];

// const HBase = () => {
//   const [currentStep, setCurrentStep] = useState(0);
//   const [error, setError] = useState("");
//   const [serverError, setServerError] = useState("");

//   // form states with proper initialization to avoid uncontrolled input warnings
//   const [hbaseConnection, setHbaseConnection] = useState({
//     zookeeperQuorum: "",
//     zookeeperPort: "2181",
//     namespace: "",
//     connected: false
//   });
  
//   const [couchbaseConnection, setCouchbaseConnection] = useState({
//     connected: false
//   });
  
//   const [hbaseDetails, setHbaseDetails] = useState({ table: "", schema: "" });
//   const [mapping, setMapping] = useState("");
//   const [metadataFetched, setMetadataFetched] = useState(false);

//   // Handle HBase connection status
//   const handleHBaseConnected = (connectionData) => {
//     if (connectionData.connected) {
//       setHbaseConnection(prev => ({
//         ...prev,
//         zookeeperQuorum: connectionData.details.zookeeperQuorum || "",
//         zookeeperPort: connectionData.details.zookeeperPort || "2181",
//         namespace: connectionData.details.namespace || "",
//         connected: true
//       }));
//       console.log("HBase connected successfully:", connectionData);
//     } else {
//       setHbaseConnection(prev => ({
//         ...prev,
//         connected: false
//       }));
//       console.log("HBase connection failed:", connectionData.error);
//     }
//   };

//   // Handle Couchbase connection status
//   const handleCouchbaseConnected = () => {
//     setCouchbaseConnection({ connected: true });
//     setServerError(""); // Clear any previous server errors
//     console.log("Couchbase connected successfully");
//   };

//   // Handle Couchbase connection errors
//   const handleCouchbaseError = (errorMessage) => {
//     setServerError(errorMessage);
//     setCouchbaseConnection({ connected: false });
//   };

//   // Handle metadata fetch completion
//   const handleMetadataFetched = () => {
//     setMetadataFetched(true);
//     console.log("HBase metadata fetched successfully");
//   };

//   // Validation
//   const isStepValid = () => {
//     if (currentStep === 0) {
//       return hbaseConnection.connected;
//     }
//     if (currentStep === 1) {
//       return couchbaseConnection.connected;
//     }
//     if (currentStep === 2) {
//       return metadataFetched; // Require metadata to be fetched before proceeding
//     }
//     if (currentStep === 3) {
//       return hbaseDetails.table && hbaseDetails.schema;
//     }
//     if (currentStep === 4) {
//       return mapping.trim().length > 0;
//     }
//     return true;
//   };

//   const nextStep = () => {
//     if (isStepValid()) {
//       setError("");
//       setServerError("");
//       setCurrentStep((prev) => prev + 1);
//     } else {
//       if (currentStep === 0) {
//         setError("⚠️ Please connect to HBase before continuing.");
//       } else if (currentStep === 1) {
//         setError("⚠️ Please connect to Couchbase before continuing.");
//       } else if (currentStep === 2) {
//         setError("⚠️ Please wait for metadata to be fetched before continuing.");
//       } else if (currentStep === 3) {
//         setError("⚠️ Please fill all required fields before continuing.");
//       } else if (currentStep === 4) {
//         setError("⚠️ Please provide mapping details before continuing.");
//       }
//     }
//   };

//   const prevStep = () => {
//     setError("");
//     setServerError("");
//     setCurrentStep((prev) => (prev > 0 ? prev - 1 : prev));
//   };

//   const stepStatus = (index) =>
//     index < currentStep
//       ? "Completed"
//       : index === currentStep
//       ? "In Progress"
//       : "Pending";

//   return (
//     <div className="wizard-container">
//       <h1>HBase to Couchbase Migration Wizard</h1>

//       {/* Progress bar */}
//       <div className="progress-bar">
//         <div
//           className="progress-bar-fill"
//           style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
//         ></div>
//       </div>

//       {/* Step indicators */}
//       <div className="step-indicators">
//         {steps.map((step, index) => (
//           <div key={index} className="step-indicator">
//             <div
//               className={`step-circle ${
//                 index === currentStep ? "active" : index < currentStep ? "completed" : ""
//               }`}
//             >
//               {index + 1}
//             </div>
//             <span className="step-title">{step.title}</span>
//             <span className="step-status">{stepStatus(index)}</span>
//           </div>
//         ))}
//       </div>

//       {/* Step content */}
//       <AnimatePresence mode="wait">
//         <motion.div
//           key={currentStep}
//           initial={{ opacity: 0, x: 50 }}
//           animate={{ opacity: 1, x: 0 }}
//           exit={{ opacity: 0, x: -50 }}
//           transition={{ duration: 0.3 }}
//           className="step-content"
//         >
//           <h2>{steps[currentStep].title}</h2>
//           <p>{steps[currentStep].description}</p>

//           {/* Step 1 - HBase Connection */}
//           {currentStep === 0 && (
//             <div className="hbase-connection-step">
//               <HBaseConnectiondetails 
//                 onHBaseConnected={handleHBaseConnected}
//               />
//               {hbaseConnection.connected && (
//                 <div className="alert alert-success">
//                   ✅ Connected to HBase namespace: {hbaseConnection.namespace}
//                 </div>
//               )}
//             </div>
//           )}

//           {/* Step 2 - Couchbase Connection */}
//           {currentStep === 1 && (
//             <div className="couchbase-connection-step">
//               <HbaseCouchbasedetails 
//                 onCouchConnected={handleCouchbaseConnected}
//                 onConnectionError={handleCouchbaseError}
//               />
//               {serverError && (
//                 <div className="alert alert-error">
//                   ❌ Server Error: {serverError}
//                 </div>
//               )}
//             </div>
//           )}

//           {/* Step 3 - HBase Metadata */}
//           {currentStep === 2 && (
//             <div className="hbase-metadata-step">
//               <HBaseMetadata onMetadataFetched={handleMetadataFetched} />
//               {metadataFetched && (
//                 <div className="alert alert-success">
//                   ✅ HBase metadata fetched successfully
//                 </div>
//               )}
//             </div>
//           )}

//           {/* Step 4 - HBase Details */}
//           {currentStep === 3 && (
//             <div className="form">
//               <input 
//                 placeholder="Table Name" 
//                 value={hbaseDetails.table || ""} 
//                 onChange={(e) => setHbaseDetails({ ...hbaseDetails, table: e.target.value })} 
//               />
//               <textarea 
//                 placeholder="Schema Details" 
//                 value={hbaseDetails.schema || ""} 
//                 onChange={(e) => setHbaseDetails({ ...hbaseDetails, schema: e.target.value })} 
//               />
//             </div>
//           )}

//           {/* Step 5 - Select & Map */}
//           {currentStep === 4 && (
//             <div className="form">
//               <textarea 
//                 placeholder="Map fields here (e.g., hbase_column: couchbase_field)..." 
//                 value={mapping || ""} 
//                 onChange={(e) => setMapping(e.target.value)}
//                 rows={6}
//               />
//             </div>
//           )}

//           {/* Step 6 - Migration Progress */}
//           {currentStep === 5 && (
//             <div className="form">
//               <p>Migration is in progress...</p>
//               <div className="progress-simulation">
//                 <div className="progress-simulation-fill" style={{ width: "70%" }}></div>
//               </div>
//               <div className="migration-status">
//                 <p>Processing table: {hbaseDetails.table || "users"}</p>
//                 <p>Records migrated: 1,245/5,000</p>
//                 <p>Estimated time remaining: 15 minutes</p>
//               </div>
//             </div>
//           )}

//           {/* Inline error message */}
//           {error && <p className="error-message">{error}</p>}
//         </motion.div>
//       </AnimatePresence>

//       {/* Navigation */}
//       <div className="navigation">
//         <button onClick={prevStep} disabled={currentStep === 0}>
//           Back
//         </button>
//         {currentStep === steps.length - 1 ? (
//           <button onClick={() => alert("Migration Completed!")}>Finish</button>
//         ) : (
//           <button onClick={nextStep} className={!isStepValid() ? "disabled" : ""}>
//             Next
//           </button>
//         )}
//       </div>
//     </div>
//   );
// };

// export default HBase;

// hbase working properly 

// import React, { useState } from "react";
// import { motion, AnimatePresence } from "framer-motion";
// import HBaseConnectiondetails from "./HBaseConnectiondetails";
// import HbaseCouchbasedetails from "./HbaseCouchbasedetails";
// import HBaseMetadata from "./HBaseMetadata";
// import HBaseMigration from "./HbaseMigration"; // Import the new component
// import "./PipelineWizard.css";

// const steps = [
//   { title: "", description: "" },
//   { title: "", description: "" },
//   { title: "HBase Metadata", description: "" },
//   // { title: "Migration Settings", description: "Configure migration parameters and options." },
//   { title: "Select & Map", description: "Select data and map fields." },
//   { title: "Migration Progress", description: "Monitor migration progress." },
// ];

// const HBase = () => {
//   const [currentStep, setCurrentStep] = useState(0);
//   const [error, setError] = useState("");
//   const [serverError, setServerError] = useState("");

//   // form states with proper initialization to avoid uncontrolled input warnings
//   const [hbaseConnection, setHbaseConnection] = useState({
//     zookeeperQuorum: "",
//     zookeeperPort: "2181",
//     namespace: "",
//     connected: false
//   });
  
//   const [couchbaseConnection, setCouchbaseConnection] = useState({
//     connected: false
//   });
  
//   const [hbaseDetails, setHbaseDetails] = useState({ 
//     table: "", 
//     schema: "",
//     migrationSettings: {} // Add migration settings state
//   });
//   const [mapping, setMapping] = useState("");
//   const [metadataFetched, setMetadataFetched] = useState(false);

//   // Handle HBase connection status
//   const handleHBaseConnected = (connectionData) => {
//     if (connectionData.connected) {
//       setHbaseConnection(prev => ({
//         ...prev,
//         zookeeperQuorum: connectionData.details.zookeeperQuorum || "",
//         zookeeperPort: connectionData.details.zookeeperPort || "2181",
//         namespace: connectionData.details.namespace || "",
//         connected: true
//       }));
//       console.log("HBase connected successfully:", connectionData);
//     } else {
//       setHbaseConnection(prev => ({
//         ...prev,
//         connected: false
//       }));
//       console.log("HBase connection failed:", connectionData.error);
//     }
//   };

//   // Handle Couchbase connection status
//   const handleCouchbaseConnected = () => {
//     setCouchbaseConnection({ connected: true });
//     setServerError(""); // Clear any previous server errors
//     console.log("Couchbase connected successfully");
//   };

//   // Handle Couchbase connection errors
//   const handleCouchbaseError = (errorMessage) => {
//     setServerError(errorMessage);
//     setCouchbaseConnection({ connected: false });
//   };

//   // Handle metadata fetch completion
//   const handleMetadataFetched = () => {
//     setMetadataFetched(true);
//     console.log("HBase metadata fetched successfully");
//   };

//   // Handle migration settings change
//   const handleMigrationSettingsChange = (settings) => {
//     setHbaseDetails(prev => ({
//       ...prev,
//       migrationSettings: settings
//     }));
//     console.log("Migration settings updated:", settings);
//   };

//   // Validation
//   const isStepValid = () => {
//     if (currentStep === 0) {
//       return hbaseConnection.connected;
//     }
//     if (currentStep === 1) {
//       return couchbaseConnection.connected;
//     }
//     if (currentStep === 2) {
//       return metadataFetched; // Require metadata to be fetched before proceeding
//     }
//     if (currentStep === 3) {
//       // Validate that at least a table is selected and some migration settings are configured
//       return hbaseDetails.table && Object.keys(hbaseDetails.migrationSettings || {}).length > 0;
//     }
//     if (currentStep === 4) {
//       return mapping.trim().length > 0;
//     }
//     return true;
//   };

//   const nextStep = () => {
//     if (isStepValid()) {
//       setError("");
//       setServerError("");
//       setCurrentStep((prev) => prev + 1);
//     } else {
//       if (currentStep === 0) {
//         setError("⚠️ Please connect to HBase before continuing.");
//       } else if (currentStep === 1) {
//         setError("⚠️ Please connect to Couchbase before continuing.");
//       } else if (currentStep === 2) {
//         setError("⚠️ Please wait for metadata to be fetched before continuing.");
//       } else if (currentStep === 3) {
//         setError("⚠️ Please configure migration settings before continuing.");
//       } else if (currentStep === 4) {
//         setError("⚠️ Please provide mapping details before continuing.");
//       }
//     }
//   };

//   const prevStep = () => {
//     setError("");
//     setServerError("");
//     setCurrentStep((prev) => (prev > 0 ? prev - 1 : prev));
//   };

//   const stepStatus = (index) =>
//     index < currentStep
//       ? "Completed"
//       : index === currentStep
//       ? "In Progress"
//       : "Pending";

//   return (
//     <div className="wizard-container">
//       <h1>HBase to Couchbase Migration Wizard</h1>

//       {/* Progress bar */}
//       <div className="progress-bar">
//         <div
//           className="progress-bar-fill"
//           style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
//         ></div>
//       </div>

//       {/* Step indicators */}
//       <div className="step-indicators">
//         {steps.map((step, index) => (
//           <div key={index} className="step-indicator">
//             <div
//               className={`step-circle ${
//                 index === currentStep ? "active" : index < currentStep ? "completed" : ""
//               }`}
//             >
//               {index + 1}
//             </div>
//             <span className="step-title">{step.title}</span>
//             <span className="step-status">{stepStatus(index)}</span>
//           </div>
//         ))}
//       </div>

//       {/* Step content */}
//       <AnimatePresence mode="wait">
//         <motion.div
//           key={currentStep}
//           initial={{ opacity: 0, x: 50 }}
//           animate={{ opacity: 1, x: 0 }}
//           exit={{ opacity: 0, x: -50 }}
//           transition={{ duration: 0.3 }}
//           className="step-content"
//         >
//           <h2>{steps[currentStep].title}</h2>
//           <p>{steps[currentStep].description}</p>

//           {/* Step 1 - HBase Connection */}
//           {currentStep === 0 && (
//             <div className="hbase-connection-step">
//               <HBaseConnectiondetails 
//                 onHBaseConnected={handleHBaseConnected}
//               />
//               {hbaseConnection.connected && (
//                 <div className="alert alert-success">
//                   ✅ Connected to HBase namespace: {hbaseConnection.namespace}
//                 </div>
//               )}
//             </div>
//           )}

//           {/* Step 2 - Couchbase Connection */}
//           {currentStep === 1 && (
//             <div className="couchbase-connection-step">
//               <HbaseCouchbasedetails 
//                 onCouchConnected={handleCouchbaseConnected}
//                 onConnectionError={handleCouchbaseError}
//               />
//               {serverError && (
//                 <div className="alert alert-error">
//                   ❌ Server Error: {serverError}
//                 </div>
//               )}
//             </div>
//           )}

//           {/* Step 3 - HBase Metadata */}
//           {currentStep === 2 && (
//             <div className="hbase-metadata-step">
//               <HBaseMetadata onMetadataFetched={handleMetadataFetched} />
//               {metadataFetched && (
//                 <div className="alert alert-success">
//                   ✅ HBase metadata fetched successfully
//                 </div>
//               )}
//             </div>
//           )}

//           {/* Step 4 - Migration Settings (using HBaseMigration component) */}
//           {currentStep === 3 && (
//             <div className="migration-settings-step">
//               <HBaseMigration 
//                 onSettingsChange={handleMigrationSettingsChange}
//                 onTableSelect={(table) => setHbaseDetails({...hbaseDetails, table})}
//                 selectedTable={hbaseDetails.table}
//               />
//             </div>
//           )}

//           {/* Step 5 - Select & Map */}
//           {/* {currentStep === 4 && (
//             <div className="form">
//               <textarea 
//                 placeholder="Map fields here (e.g., hbase_column: couchbase_field)..." 
//                 value={mapping || ""} 
//                 onChange={(e) => setMapping(e.target.value)}
//                 rows={6}
//               />
//             </div> */}

//             {currentStep === 4 && (
//             <div className="">
//               <div className="cdc-controls">
//                 <HBaseStopcdcbutton
//                   onStopSuccess={handleCdcStop}
//                   onStopError={handleCdcStopError}
//                   apiBase="http://localhost:8080/api/transfer"
//                   initialStopped={false}
//                 />
               
//                 {cdcStopped && (
//                   <div className="success-message">
//                     CDC operations have been successfully stopped. You can now finish the pipeline.
//                   </div>
//                 )}
//               </div>
//               </div>
//           )}

//           {/* Step 6 - Migration Progress */}
//           {currentStep === 5 && (
//             <div className="form">
//               <p>Migration is in progress...</p>
//               <div className="progress-simulation">
//                 <div className="progress-simulation-fill" style={{ width: "70%" }}></div>
//               </div>
//               <div className="migration-status">
//                 <p>Processing table: {hbaseDetails.table || "users"}</p>
//                 <p>Records migrated: 1,245/5,000</p>
//                 <p>Estimated time remaining: 15 minutes</p>
//               </div>
//             </div>
//           )}

//           {/* Inline error message */}
//           {error && <p className="error-message">{error}</p>}
//         </motion.div>
//       </AnimatePresence>

//       {/* Navigation */}
//       <div className="navigation">
//         <button onClick={prevStep} disabled={currentStep === 0}>
//           Back
//         </button>
//         {currentStep === steps.length - 1 ? (
//           <button onClick={() => alert("Migration Completed!")}>Finish</button>
//         ) : (
//           <button onClick={nextStep} className={!isStepValid() ? "disabled" : ""}>
//             Next
//           </button>
//         )}
//       </div>
//     </div>
//   );
// };

// export default HBase;



// import React, { useState } from "react";
// import { motion, AnimatePresence } from "framer-motion";
// import HBaseConnectiondetails from "./HBaseConnectiondetails";
// import HbaseCouchbasedetails from "./HbaseCouchbasedetails";
// import HBaseMetadata from "./HBaseMetadata";
// import HBaseMigration from "./HbaseMigration";
// import HBaseStopcdc from "./HBaseStopcdc"; // Correct import name
// import "./PipelineWizard.css";

// const steps = [
//   { title: "", description: "" },
//   { title: "", description: "" },
//   { title: "HBase Metadata", description: "" },
//   { title: "Migration Settings", description: "Configure migration parameters" },
//   { title: "", description: "" },
//   { title: "Migration Progress", description: "Monitor migration progress" },
// ];

// const HBase = () => {
//   const [currentStep, setCurrentStep] = useState(0);
//   const [error, setError] = useState("");
//   const [serverError, setServerError] = useState("");
//   const [cdcStopped, setCdcStopped] = useState(false); // Add CDC state

//   // form states with proper initialization to avoid uncontrolled input warnings
//   const [hbaseConnection, setHbaseConnection] = useState({
//     zookeeperQuorum: "",
//     zookeeperPort: "2181",
//     namespace: "",
//     connected: false
//   });
  
//   const [couchbaseConnection, setCouchbaseConnection] = useState({
//     connected: false
//   });
  
//   const [hbaseDetails, setHbaseDetails] = useState({ 
//     table: "", 
//     schema: "",
//     migrationSettings: {} // Add migration settings state
//   });
//   const [mapping, setMapping] = useState("");
//   const [metadataFetched, setMetadataFetched] = useState(false);

//   // Handle CDC stop success
//   const handleCdcStop = (data) => {
//     setCdcStopped(true);
//     console.log("CDC stopped successfully:", data);
//   };

//   // Handle CDC stop error
//   const handleCdcStopError = (errorMessage, error) => {
//     setCdcStopped(false);
//     console.error("CDC stop failed:", errorMessage, error);
//   };

//   // Handle HBase connection status
//   const handleHBaseConnected = (connectionData) => {
//     if (connectionData.connected) {
//       setHbaseConnection(prev => ({
//         ...prev,
//         zookeeperQuorum: connectionData.details.zookeeperQuorum || "",
//         zookeeperPort: connectionData.details.zookeeperPort || "2181",
//         namespace: connectionData.details.namespace || "",
//         connected: true
//       }));
//       console.log("HBase connected successfully:", connectionData);
//     } else {
//       setHbaseConnection(prev => ({
//         ...prev,
//         connected: false
//       }));
//       console.log("HBase connection failed:", connectionData.error);
//     }
//   };

//   // Handle Couchbase connection status
//   const handleCouchbaseConnected = () => {
//     setCouchbaseConnection({ connected: true });
//     setServerError(""); // Clear any previous server errors
//     console.log("Couchbase connected successfully");
//   };

//   // Handle Couchbase connection errors
//   const handleCouchbaseError = (errorMessage) => {
//     setServerError(errorMessage);
//     setCouchbaseConnection({ connected: false });
//   };

//   // Handle metadata fetch completion
//   const handleMetadataFetched = () => {
//     setMetadataFetched(true);
//     console.log("HBase metadata fetched successfully");
//   };

//   // Handle migration settings change
//   const handleMigrationSettingsChange = (settings) => {
//     setHbaseDetails(prev => ({
//       ...prev,
//       migrationSettings: settings
//     }));
//     console.log("Migration settings updated:", settings);
//   };

//   // Validation
//   const isStepValid = () => {
//     if (currentStep === 0) {
//       return hbaseConnection.connected;
//     }
//     if (currentStep === 1) {
//       return couchbaseConnection.connected;
//     }
//     if (currentStep === 2) {
//       return metadataFetched; // Require metadata to be fetched before proceeding
//     }
//     if (currentStep === 3) {
//       // Validate that at least a table is selected and some migration settings are configured
//       return hbaseDetails.table && Object.keys(hbaseDetails.migrationSettings || {}).length > 0;
//     }
//     if (currentStep === 4) {
//       return cdcStopped; // Require CDC to be stopped before proceeding
//     }
//     if (currentStep === 5) {
//       return mapping.trim().length > 0;
//     }
//     return true;
//   };

//   const nextStep = () => {
//     if (isStepValid()) {
//       setError("");
//       setServerError("");
//       setCurrentStep((prev) => prev + 1);
//     } else {
//       if (currentStep === 0) {
//         setError("⚠️ Please connect to HBase before continuing.");
//       } else if (currentStep === 1) {
//         setError("⚠️ Please connect to Couchbase before continuing.");
//       } else if (currentStep === 2) {
//         setError("⚠️ Please wait for metadata to be fetched before continuing.");
//       } else if (currentStep === 3) {
//         setError("⚠️ Please configure migration settings before continuing.");
//       } else if (currentStep === 4) {
//         setError("⚠️ Please stop CDC operations before continuing.");
//       } else if (currentStep === 5) {
//         setError("⚠️ Please provide mapping details before continuing.");
//       }
//     }
//   };

//   const prevStep = () => {
//     setError("");
//     setServerError("");
//     setCurrentStep((prev) => (prev > 0 ? prev - 1 : prev));
//   };

//   const stepStatus = (index) =>
//     index < currentStep
//       ? "Completed"
//       : index === currentStep
//       ? "In Progress"
//       : "Pending";

//   return (
//     <div className="wizard-container">
//       <h1>HBase to Couchbase Migration Wizard</h1>

//       {/* Progress bar */}
//       <div className="progress-bar">
//         <div
//           className="progress-bar-fill"
//           style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
//         ></div>
//       </div>

//       {/* Step indicators */}
//       <div className="step-indicators">
//         {steps.map((step, index) => (
//           <div key={index} className="step-indicator">
//             <div
//               className={`step-circle ${
//                 index === currentStep ? "active" : index < currentStep ? "completed" : ""
//               }`}
//             >
//               {index + 1}
//             </div>
//             <span className="step-title">{step.title}</span>
//             <span className="step-status">{stepStatus(index)}</span>
//           </div>
//         ))}
//       </div>

//       {/* Step content */}
//       <AnimatePresence mode="wait">
//         <motion.div
//           key={currentStep}
//           initial={{ opacity: 0, x: 50 }}
//           animate={{ opacity: 1, x: 0 }}
//           exit={{ opacity: 0, x: -50 }}
//           transition={{ duration: 0.3 }}
//           className="step-content"
//         >
//           <h2>{steps[currentStep].title}</h2>
//           <p>{steps[currentStep].description}</p>

//           {/* Step 1 - HBase Connection */}
//           {currentStep === 0 && (
//             <div className="hbase-connection-step">
//               <HBaseConnectiondetails 
//                 onHBaseConnected={handleHBaseConnected}
//               />
//               {hbaseConnection.connected && (
//                 <div className="alert alert-success">
//                   ✅ Connected to HBase namespace: {hbaseConnection.namespace}
//                 </div>
//               )}
//             </div>
//           )}

//           {/* Step 2 - Couchbase Connection */}
//           {currentStep === 1 && (
//             <div className="couchbase-connection-step">
//               <HbaseCouchbasedetails 
//                 onCouchConnected={handleCouchbaseConnected}
//                 onConnectionError={handleCouchbaseError}
//               />
//               {serverError && (
//                 <div className="alert alert-error">
//                   ❌ Server Error: {serverError}
//                 </div>
//               )}
//             </div>
//           )}

//           {/* Step 3 - HBase Metadata */}
//           {currentStep === 2 && (
//             <div className="hbase-metadata-step">
//               <HBaseMetadata onMetadataFetched={handleMetadataFetched} />
//               {metadataFetched && (
//                 <div className="alert alert-success">
//                   ✅ HBase metadata fetched successfully
//                 </div>
//               )}
//             </div>
//           )}

//           {/* Step 4 - Migration Settings */}
//           {currentStep === 3 && (
//             <div className="migration-settings-step">
//               <HBaseMigration 
//                 onSettingsChange={handleMigrationSettingsChange}
//                 onTableSelect={(table) => setHbaseDetails({...hbaseDetails, table})}
//                 selectedTable={hbaseDetails.table}
//               />
//             </div>
//           )}

//           {/* Step 5 - CDC Control */}
//           {currentStep === 4 && (
//             <div className="cdc-control-step">
//               <div className="cdc-controls">
//                 <HBaseStopcdc
//                   onStopSuccess={handleCdcStop}
//                   onStopError={handleCdcStopError}
//                   apiBase="http://localhost:8080/api/transfer"
//                   initialStopped={false}
//                 />
               
//                 {cdcStopped && (
//                   <div className="success-message">
//                     CDC operations have been successfully stopped. You can now finish the pipeline.
//                   </div>
//                 )}
//               </div>
//             </div>
//           )}

//           {/* Step 6 - Migration Progress */}
//           {currentStep === 5 && (
//             <div className="form">
//               <p>Migration is in progress...</p>
//               <div className="progress-simulation">
//                 <div className="progress-simulation-fill" style={{ width: "70%" }}></div>
//               </div>
//               <div className="migration-status">
//                 <p>Processing table: {hbaseDetails.table || "users"}</p>
//                 <p>Records migrated: 1,245/5,000</p>
//                 <p>Estimated time remaining: 15 minutes</p>
//               </div>
//             </div>
//           )}

//           {/* Inline error message */}
//           {error && <p className="error-message">{error}</p>}
//         </motion.div>
//       </AnimatePresence>

//       {/* Navigation */}
//       <div className="navigation">
//         <button onClick={prevStep} disabled={currentStep === 0}>
//           Back
//         </button>
//         {currentStep === steps.length - 1 ? (
//           <button onClick={() => alert("Migration Completed!")}>Finish</button>
//         ) : (
//           <button onClick={nextStep} className={!isStepValid() ? "disabled" : ""}>
//             Next
//           </button>
//         )}
//       </div>
//     </div>
//   );
// };

// export default HBase;



// upto cdc working properly

// import React, { useState } from "react";
// import { motion, AnimatePresence } from "framer-motion";
// import HBaseConnectiondetails from "./HBaseConnectiondetails";
// import HbaseCouchbasedetails from "./HbaseCouchbasedetails";
// import HBaseMetadata from "./HBaseMetadata";
// import HBaseMigration from "./HbaseMigration";
// import HBaseStopcdc from "./HBaseStopcdc";
// import "./PipelineWizard.css";
// import { Link } from 'react-router-dom';

// const steps = [
//   { title: "", description: "" },
//   { title: "", description: "" },
//   { title: "HBase Metadata", description: "" },
//   { title: "Migration Settings", description: "Configure migration parameters" },
//   { title: "", description: "" },
//   //  { title: "Migration Progress", description: "Monitor migration progress" },
// ];

// const HBase = () => {
//   const [currentStep, setCurrentStep] = useState(0);
//   const [error, setError] = useState("");
//   const [serverError, setServerError] = useState("");
//   const [cdcStopped, setCdcStopped] = useState(false);

//   // form states with proper initialization to avoid uncontrolled input warnings
//   const [hbaseConnection, setHbaseConnection] = useState({
//     zookeeperQuorum: "",
//     zookeeperPort: "2181",
//     namespace: "",
//     connected: false
//   });
  
//   const [couchbaseConnection, setCouchbaseConnection] = useState({
//     connected: false
//   });
  
//   const [hbaseDetails, setHbaseDetails] = useState({ 
//     table: "", 
//     schema: "",
//     migrationSettings: {}
//   });
//   const [mapping, setMapping] = useState("");
//   const [metadataFetched, setMetadataFetched] = useState(false);

//   // Handle CDC stop success
//   const handleCdcStop = (data) => {
//     setCdcStopped(true);
//     console.log("CDC stopped successfully:", data);
//   };

//   // Handle CDC stop error
//   const handleCdcStopError = (errorMessage, error) => {
//     setCdcStopped(false);
//     console.error("CDC stop failed:", errorMessage, error);
//   };

//   // Handle HBase connection status
//   const handleHBaseConnected = (connectionData) => {
//     if (connectionData.connected) {
//       setHbaseConnection(prev => ({
//         ...prev,
//         zookeeperQuorum: connectionData.details.zookeeperQuorum || "",
//         zookeeperPort: connectionData.details.zookeeperPort || "2181",
//         namespace: connectionData.details.namespace || "",
//         connected: true
//       }));
//       console.log("HBase connected successfully:", connectionData);
//     } else {
//       setHbaseConnection(prev => ({
//         ...prev,
//         connected: false
//       }));
//       console.log("HBase connection failed:", connectionData.error);
//     }
//   };

//   // Handle Couchbase connection status
//   const handleCouchbaseConnected = () => {
//     setCouchbaseConnection({ connected: true });
//     setServerError("");
//     console.log("Couchbase connected successfully");
//   };

//   // Handle Couchbase connection errors
//   const handleCouchbaseError = (errorMessage) => {
//     setServerError(errorMessage);
//     setCouchbaseConnection({ connected: false });
//   };

//   // Handle metadata fetch completion
//   const handleMetadataFetched = () => {
//     setMetadataFetched(true);
//     console.log("HBase metadata fetched successfully");
//   };

//   // Handle migration settings change
//   const handleMigrationSettingsChange = (settings) => {
//     setHbaseDetails(prev => ({
//       ...prev,
//       migrationSettings: settings
//     }));
//     console.log("Migration settings updated:", settings);
//   };

//   // Validation
//   const isStepValid = () => {
//     if (currentStep === 0) {
//       return hbaseConnection.connected;
//     }
//     if (currentStep === 1) {
//       return couchbaseConnection.connected;
//     }
//     if (currentStep === 2) {
//       return metadataFetched;
//     }
//     if (currentStep === 3) {
//       return hbaseDetails.table && Object.keys(hbaseDetails.migrationSettings || {}).length > 0;
//     }
//     if (currentStep === 4) {
//       return cdcStopped;
//     }
//     if (currentStep === 5) {
//       return mapping.trim().length > 0;
//     }
//     return true;
//   };

//   const nextStep = () => {
//     if (isStepValid()) {
//       setError("");
//       setServerError("");
//       setCurrentStep((prev) => prev + 1);
//     } else {
//       if (currentStep === 0) {
//         setError("⚠️ Please connect to HBase before continuing.");
//       } else if (currentStep === 1) {
//         setError("⚠️ Please connect to Couchbase before continuing.");
//       } else if (currentStep === 2) {
//         setError("⚠️ Please wait for metadata to be fetched before continuing.");
//       } else if (currentStep === 3) {
//         setError("⚠️ Please configure migration settings before continuing.");
//       } else if (currentStep === 4) {
//         setError("⚠️ Please stop CDC operations before continuing.");
//       } else if (currentStep === 5) {
//         setError("⚠️ Please provide mapping details before continuing.");
//       }
//     }
//   };

//   const prevStep = () => {
//     setError("");
//     setServerError("");
//     setCurrentStep((prev) => (prev > 0 ? prev - 1 : prev));
//   };

//   const stepStatus = (index) =>
//     index < currentStep
//       ? "Completed"
//       : index === currentStep
//       ? "In Progress"
//       : "Pending";

//   return (
//     <div className="wizard-container">
//       {/* <h1>HBase to Couchbase Migration Wizard</h1> */}

//       {/* Progress bar */}
//       <div className="progress-bar">
//         <div
//           className="progress-bar-fill"
//           style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
//         ></div>
//       </div>

//       {/* Step indicators */}
//       <div className="step-indicators">
//         {steps.map((step, index) => (
//           <div key={index} className="step-indicator">
//             <div
//               className={`step-circle ${
//                 index === currentStep ? "active" : index < currentStep ? "completed" : ""
//               }`}
//             >
//               {index + 1}
//             </div>
//             <span className="step-title">{step.title}</span>
//             <span className="step-status">{stepStatus(index)}</span>
//           </div>
//         ))}
//       </div>

//       {/* Step content */}
//       <AnimatePresence mode="wait">
//         <motion.div
//           key={currentStep}
//           initial={{ opacity: 0, x: 50 }}
//           animate={{ opacity: 1, x: 0 }}
//           exit={{ opacity: 0, x: -50 }}
//           transition={{ duration: 0.3 }}
//           className="step-content"
//         >
//           <h2>{steps[currentStep].title}</h2>
//           <p>{steps[currentStep].description}</p>

//           {/* Step 1 - HBase Connection */}
//           {currentStep === 0 && (
//             <div className="hbase-connection-step">
//               <HBaseConnectiondetails 
//                 onHBaseConnected={handleHBaseConnected}
//               />
//               {hbaseConnection.connected && (
//                 <div className="alert alert-success">
//                   ✅ Connected to HBase namespace: {hbaseConnection.namespace}
//                 </div>
//               )}
//             </div>
//           )}

//           {/* Step 2 - Couchbase Connection */}
//           {currentStep === 1 && (
//             <div className="couchbase-connection-step">
//               <HbaseCouchbasedetails 
//                 onCouchConnected={handleCouchbaseConnected}
//                 onConnectionError={handleCouchbaseError}
//               />
//               {serverError && (
//                 <div className="alert alert-error">
//                   ❌ Server Error: {serverError}
//                 </div>
//               )}
//             </div>
//           )}

//           {/* Step 3 - HBase Metadata */}
//           {currentStep === 2 && (
//             <div className="hbase-metadata-step">
//               <HBaseMetadata onMetadataFetched={handleMetadataFetched} />
//               {metadataFetched && (
//                 <div className="alert alert-success">
//                   ✅ HBase metadata fetched successfully
//                 </div>
//               )}
//             </div>
//           )}

//           {/* Step 4 - Migration Settings */}
//           {currentStep === 3 && (
//             <div className="migration-settings-step">
//               <HBaseMigration 
//                 onSettingsChange={handleMigrationSettingsChange}
//                 onTableSelect={(table) => setHbaseDetails({...hbaseDetails, table})}
//                 selectedTable={hbaseDetails.table}
//               />
//             </div>
//           )}

//           {/* Step 5 - CDC Control */}
//           {currentStep === 4 && (
//             <div className="cdc-control-step">
//               <div className="cdc-controls">
//                 {/* FIXED: Changed apiBase to apiUrl with the correct endpoint */}
//                 <HBaseStopcdc
//                   onStopSuccess={handleCdcStop}
//                   onStopError={handleCdcStopError}
//                   apiUrl="http://localhost:8080/api/migration/cdc/stop"
//                   initialStopped={false}
//                 />
               
//                 {cdcStopped && (
//                   <div className="success-message">
//                     CDC operations have been successfully stopped. You can now finish the pipeline.
//                   </div>
//                 )}
//               </div>
//             </div>
//           )}

//           {/* Step 6 - Migration Progress */}
//           {/* {currentStep === 5 && (
//             <div className="form">
//               <p>Migration is in progress...</p>
//               <div className="progress-simulation">
//                 <div className="progress-simulation-fill" style={{ width: "70%" }}></div>
//               </div>
//               <div className="migration-status">
//                 <p>Processing table: {hbaseDetails.table || "users"}</p>
//                 <p>Records migrated: 1,245/5,000</p>
//                 <p>Estimated time remaining: 15 minutes</p>
//               </div>
//             </div>
//           )} */}

//           {/* Inline error message */}
//           {error && <p className="error-message">{error}</p>}
//         </motion.div>
//       </AnimatePresence>

//       {/* Navigation */}
//       <div className="navigation">
//         <button onClick={prevStep} disabled={currentStep === 0}>
//           Back
//         </button>
//         {currentStep === steps.length - 1 ? (
//           <button onClick={() => alert("Migration Completed!")}>Finish</button>
//         ) : (
//           <button onClick={nextStep} className={!isStepValid() ? "disabled" : ""}>
//             Next
//           </button>
//         )}
//       </div>
//     </div>
//   );
// };

// export default HBase;


//login page
// import React, { useState } from "react";
// import { motion, AnimatePresence } from "framer-motion";
// import HBaseConnectiondetails from "./HBaseConnectiondetails";
// import HbaseCouchbasedetails from "./HbaseCouchbasedetails";
// import HBaseMetadata from "./HBaseMetadata";
// import HBaseMigration from "./HbaseMigration";
// import HBaseStopcdc from "./HBaseStopcdc";
// import "./PipelineWizard.css";

// // const steps = [
// //   { title: "", description: "" },
// //   { title: "", description: "" },
// //   { title: "HBase Metadata"  },
// //   { title: "", description: "" },
// //   { title: "CDC Control", description: "Stop CDC operations" },
// // ];

// const steps = [
//   { title: "", description: "" },
//   { title: "", description: "" },
//   { 
//     title: <span style={{ display: "block", textAlign: "center", width: "100%" }}>
//              Source Database Migration Analysis
//            </span> 
//   },
//   { title: "", description: "" },
//   { title: "", description: "" },
// ];



// const HBase = () => {
//   const [currentStep, setCurrentStep] = useState(0);
//   const [error, setError] = useState("");
//   const [serverError, setServerError] = useState("");
//   const [cdcStopped, setCdcStopped] = useState(false);

//   // form states with proper initialization to avoid uncontrolled input warnings
//   const [hbaseConnection, setHbaseConnection] = useState({
//     zookeeperQuorum: "",
//     zookeeperPort: "2181",
//     namespace: "",
//     connected: false
//   });
  
//   const [couchbaseConnection, setCouchbaseConnection] = useState({
//     connected: false
//   });
  
//   const [hbaseDetails, setHbaseDetails] = useState({ 
//     table: "", 
//     schema: "",
//     migrationSettings: {}
//   });
//   const [mapping, setMapping] = useState("");
//   const [metadataFetched, setMetadataFetched] = useState(false);

//   // Handle Finish button click - reset to Step 1 to start new migration
//   const handleFinish = () => {
//     // Reset all states to start fresh
//     setHbaseConnection({
//       zookeeperQuorum: "",
//       zookeeperPort: "2181",
//       namespace: "",
//       connected: false
//     });
//     setCouchbaseConnection({ connected: false });
//     setHbaseDetails({ 
//       table: "", 
//       schema: "",
//       migrationSettings: {}
//     });
//     setMetadataFetched(false);
//     setCdcStopped(false);
//     setError("");
//     setServerError("");
    
//     // Go back to Step 1
//     setCurrentStep(0);
    
//     console.log("Migration completed! Reset to start new migration.");
//   };

//   // Handle CDC stop success
//   const handleCdcStop = (data) => {
//     setCdcStopped(true);
//     console.log("CDC stopped successfully:", data);
//   };

//   // Handle CDC stop error
//   const handleCdcStopError = (errorMessage, error) => {
//     setCdcStopped(false);
//     console.error("CDC stop failed:", errorMessage, error);
//   };

//   // Handle HBase connection status
//   const handleHBaseConnected = (connectionData) => {
//     if (connectionData.connected) {
//       setHbaseConnection(prev => ({
//         ...prev,
//         zookeeperQuorum: connectionData.details.zookeeperQuorum || "",
//         zookeeperPort: connectionData.details.zookeeperPort || "2181",
//         namespace: connectionData.details.namespace || "",
//         connected: true
//       }));
//       console.log("HBase connected successfully:", connectionData);
//     } else {
//       setHbaseConnection(prev => ({
//         ...prev,
//         connected: false
//       }));
//       console.log("HBase connection failed:", connectionData.error);
//     }
//   };

//   // Handle Couchbase connection status
//   const handleCouchbaseConnected = () => {
//     setCouchbaseConnection({ connected: true });
//     setServerError("");
//     console.log("Couchbase connected successfully");
//   };

//   // Handle Couchbase connection errors
//   const handleCouchbaseError = (errorMessage) => {
//     setServerError(errorMessage);
//     setCouchbaseConnection({ connected: false });
//   };

//   // Handle metadata fetch completion
//   const handleMetadataFetched = () => {
//     setMetadataFetched(true);
//     console.log("HBase metadata fetched successfully");
//   };

//   // Handle migration settings change
//   const handleMigrationSettingsChange = (settings) => {
//     setHbaseDetails(prev => ({
//       ...prev,
//       migrationSettings: settings
//     }));
//     console.log("Migration settings updated:", settings);
//   };

//   // Validation
//   const isStepValid = () => {
//     if (currentStep === 0) {
//       return hbaseConnection.connected;
//     }
//     if (currentStep === 1) {
//       return couchbaseConnection.connected;
//     }
//     if (currentStep === 2) {
//       return metadataFetched;
//     }
//     if (currentStep === 3) {
//       return hbaseDetails.table && Object.keys(hbaseDetails.migrationSettings || {}).length > 0;
//     }
//     if (currentStep === 4) {
//       return cdcStopped;
//     }
//     return true;
//   };

//   const nextStep = () => {
//     if (isStepValid()) {
//       setError("");
//       setServerError("");
//       setCurrentStep((prev) => prev + 1);
//     } else {
//       if (currentStep === 0) {
//         setError("⚠️ Please connect to HBase before continuing.");
//       } else if (currentStep === 1) {
//         setError("⚠️ Please connect to Couchbase before continuing.");
//       } else if (currentStep === 2) {
//         setError("⚠️ Please wait for metadata to be fetched before continuing.");
//       } else if (currentStep === 3) {
//         setError("⚠️ Please configure migration settings before continuing.");
//       } else if (currentStep === 4) {
//         setError("⚠️ Please stop CDC operations before continuing.");
//       }
//     }
//   };

//   const prevStep = () => {
//     setError("");
//     setServerError("");
//     setCurrentStep((prev) => (prev > 0 ? prev - 1 : prev));
//   };

//   const stepStatus = (index) =>
//     index < currentStep
//       ? "Completed"
//       : index === currentStep
//       ? "In Progress"
//       : "Pending";

//   return (
//     <div className="wizard-container">
     
//       <h1>HBase to Couchbase </h1>
//       <div className="progress-bar">
//         <div
//           className="progress-bar-fill"
//           style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
//         ></div>
//       </div>

//       {/* Step indicators */}
//       <div className="step-indicators">
//         {steps.map((step, index) => (
//           <div key={index} className="step-indicator">
//             <div
//               className={`step-circle ${
//                 index === currentStep ? "active" : index < currentStep ? "completed" : ""
//               }`}
//             >
//               {index + 1}
//             </div>
//             <span className="step-title">{step.title}</span>
//             <span className="step-status">{stepStatus(index)}</span>
//           </div>
//         ))}
//       </div>

//       {/* Step content */}
//       <AnimatePresence mode="wait">
//         <motion.div
//           key={currentStep}
//           initial={{ opacity: 0, x: 50 }}
//           animate={{ opacity: 1, x: 0 }}
//           exit={{ opacity: 0, x: -50 }}
//           transition={{ duration: 0.3 }}
//           className="step-content"
//         >
//           <h2>{steps[currentStep].title}</h2>
//           <p>{steps[currentStep].description}</p>

//           {/* Step 0 - HBase Connection */}
//           {currentStep === 0 && (
//             <div className="hbase-connection-step">
//               <HBaseConnectiondetails 
//                 onHBaseConnected={handleHBaseConnected}
//               />
//               {hbaseConnection.connected && (
//                 <div className="alert alert-success">
//                   {/* ✅ Connected to HBase namespace: {hbaseConnection.namespace} */}
//                 </div>
//               )}
//             </div>
//           )}

//           {/* Step 1 - Couchbase Connection */}
//           {currentStep === 1 && (
//             <div className="couchbase-connection-step">
//               <HbaseCouchbasedetails 
//                 onCouchConnected={handleCouchbaseConnected}
//                 onConnectionError={handleCouchbaseError}
//               />
//               {serverError && (
//                 <div className="alert alert-error">
//                   {/* ❌ Server Error: {serverError} */}
//                 </div>
//               )}
//             </div>
//           )}

//           {/* Step 2 - HBase Metadata */}
//           {currentStep === 2 && (
//             <div className="hbase-metadata-step">
//               <HBaseMetadata onMetadataFetched={handleMetadataFetched} />
//               {/* {metadataFetched && (
//                 <div className="alert alert-success">
//                   ✅ HBase metadata fetched successfully
//                 </div>
//               )} */}
//             </div>
//           )}

//           {/* Step 3 - Migration Settings */}
//           {currentStep === 3 && (
//             <div className="migration-settings-step">
//               <HBaseMigration 
//                 onSettingsChange={handleMigrationSettingsChange}
//                 onTableSelect={(table) => setHbaseDetails({...hbaseDetails, table})}
//                 selectedTable={hbaseDetails.table}
//               />
//             </div>
//           )}

//           {/* Step 4 - CDC Control */}
//           {currentStep === 4 && (
//             <div className="cdc-control-step">
//               <div className="cdc-controls">
//                 <HBaseStopcdc
//                   onStopSuccess={handleCdcStop}
//                   onStopError={handleCdcStopError}
//                   apiUrl="http://localhost:8080/api/migration/cdc/stop"
//                   initialStopped={false}
//                 />
               
//                 {/* {cdcStopped && (
//                   <div className="success-message">
//                     CDC operations have been successfully stopped. You can now finish the migration.
//                   </div>
//                 )} */}
//               </div>
//             </div>
//           )}

//           {/* Inline error message */}
//           {error && <p className="error-message">{error}</p>}
//         </motion.div>
//       </AnimatePresence>

//       {/* Navigation */}
//       <div className="navigation">
//         <button onClick={prevStep} disabled={currentStep === 0}>
//           Back
//         </button>
//         {currentStep === steps.length - 1 ? (
//           <button onClick={handleFinish}>Finish</button>
//         ) : (
//           <button onClick={nextStep} className={!isStepValid() ? "disabled" : ""}>
//             Next
//           </button>
//         )}
//       </div>
//     </div>
//   );
// };

// export default HBase;




import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import HBaseConnectiondetails from "./HBaseConnectiondetails";
import HbaseCouchbasedetails from "./HbaseCouchbasedetails";
import HBaseMetadata from "./HBaseMetadata";
import HBaseMigration from "./HbaseMigration";
import HBaseStopcdc from "./HBaseStopcdc";
import "./PipelineWizard.css";

const steps = [
  { title: "HBase Connection", description: "" },
  { title: "Couchbase Connection", description: "" },
  { 
    title: <span style={{ display: "block", textAlign: "center", width: "100%" }}>
             Source Database Migration Analysis
           </span> 
  },
  { title: "Select & Map", description: "" },
  { title: "Verification", description: "" },
];

const HBase = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [error, setError] = useState("");
  const [serverError, setServerError] = useState("");
  const [cdcStopped, setCdcStopped] = useState(false);

  const [hbaseConnection, setHbaseConnection] = useState({
    zookeeperQuorum: "",
    zookeeperPort: "2181",
    namespace: "",
    connected: false
  });
  
  const [couchbaseConnection, setCouchbaseConnection] = useState({
    connected: false
  });
  
  const [hbaseDetails, setHbaseDetails] = useState({ 
    table: "", 
    schema: "",
    migrationSettings: {}
  });
  const [metadataFetched, setMetadataFetched] = useState(false);

  // Handle Finish button click
  const handleFinish = () => {
    setHbaseConnection({
      zookeeperQuorum: "",
      zookeeperPort: "2181",
      namespace: "",
      connected: false
    });
    setCouchbaseConnection({ connected: false });
    setHbaseDetails({ 
      table: "", 
      schema: "",
      migrationSettings: {}
    });
    setMetadataFetched(false);
    setCdcStopped(false);
    setError("");
    setServerError("");
    setCurrentStep(0);
  };

  // Handle CDC stop success
  const handleCdcStop = (data) => {
    setCdcStopped(true);
  };

  // Handle CDC stop error
  const handleCdcStopError = (errorMessage, error) => {
    setCdcStopped(false);
  };

  // Handle HBase connection status
  const handleHBaseConnected = (connectionData) => {
    if (connectionData.connected) {
      setHbaseConnection(prev => ({
        ...prev,
        zookeeperQuorum: connectionData.details.zookeeperQuorum || "",
        zookeeperPort: connectionData.details.zookeeperPort || "2181",
        namespace: connectionData.details.namespace || "",
        connected: true
      }));
    }
  };

  // Handle Couchbase connection status
  const handleCouchbaseConnected = () => {
    setCouchbaseConnection({ connected: true });
    setServerError("");
  };

  // Handle Couchbase connection errors
  const handleCouchbaseError = (errorMessage) => {
    setServerError(errorMessage);
    setCouchbaseConnection({ connected: false });
  };

  // Handle metadata fetch completion
  const handleMetadataFetched = () => {
    setMetadataFetched(true);
  };

  // Handle migration settings change
  const handleMigrationSettingsChange = (settings) => {
    setHbaseDetails(prev => ({
      ...prev,
      migrationSettings: settings
    }));
  };

  // Handle table selection
  const handleTableSelect = (table) => {
    setHbaseDetails(prev => ({
      ...prev,
      table: table
    }));
  };

  // SIMPLIFIED VALIDATION - Always allow moving to next step
  const isCurrentStepValid = () => {
    // ALWAYS RETURN TRUE - No validation blocking
    return true;
  };

  const nextStep = () => {
    // SIMPLIFIED - Always move to next step without validation
    setError("");
    setServerError("");
    setCurrentStep((prev) => {
      const nextStep = Math.min(prev + 1, steps.length - 1);
      console.log("Moving from step", prev, "to step", nextStep);
      return nextStep;
    });
  };

  const prevStep = () => {
    setError("");
    setServerError("");
    setCurrentStep((prev) => (prev > 0 ? prev - 1 : prev));
  };

  const stepStatus = (index) =>
    index < currentStep
      ? "Completed"
      : index === currentStep
      ? "In Progress"
      : "Pending";

  return (
    <div className="wizard-container">
      <h1>HBase to Couchbase </h1>
      <div className="progress-bar">
        <div
          className="progress-bar-fill"
          style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
        ></div>
      </div>

      {/* Step indicators */}
      <div className="step-indicators">
        {steps.map((step, index) => (
          <div key={index} className="step-indicator">
            <div
              className={`step-circle ${
                index === currentStep ? "active" : index < currentStep ? "completed" : ""
              }`}
            >
              {index + 1}
            </div>
            <span className="step-title">{step.title}</span>
            <span className="step-status">{stepStatus(index)}</span>
          </div>
        ))}
      </div>

      {/* Step content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
          transition={{ duration: 0.3 }}
          className="step-content"
        >
          <h2>{steps[currentStep].title}</h2>
          <p>{steps[currentStep].description}</p>

          {/* Step 0 - HBase Connection */}
          {currentStep === 0 && (
            <div className="hbase-connection-step">
              <HBaseConnectiondetails onHBaseConnected={handleHBaseConnected} />
            </div>
          )}

          {/* Step 1 - Couchbase Connection */}
          {currentStep === 1 && (
            <div className="couchbase-connection-step">
              <HbaseCouchbasedetails 
                onCouchConnected={handleCouchbaseConnected}
                onConnectionError={handleCouchbaseError}
              />
            </div>
          )}

          {/* Step 2 - HBase Metadata */}
          {currentStep === 2 && (
            <div className="hbase-metadata-step">
              <HBaseMetadata onMetadataFetched={handleMetadataFetched} />
            </div>
          )}

          {/* Step 3 - Migration Settings */}
          {currentStep === 3 && (
            <div className="migration-settings-step">
              <HBaseMigration 
                onSettingsChange={handleMigrationSettingsChange}
                onTableSelect={handleTableSelect}
                selectedTable={hbaseDetails.table}
              />
            </div>
          )}

          {/* Step 4 - CDC Control */}
          {currentStep === 4 && (
            <div className="cdc-control-step">
              <div className="cdc-controls">
                <HBaseStopcdc
                  onStopSuccess={handleCdcStop}
                  onStopError={handleCdcStopError}
                  apiUrl="http://localhost:8080/api/migration/cdc/stop"
                  initialStopped={false}
                />
              </div>
            </div>
          )}

          {/* Inline error message */}
          {error && <p className="error-message">{error}</p>}
        </motion.div>
      </AnimatePresence>

      {/* Navigation */}
      <div className="navigation">
        <button onClick={prevStep} disabled={currentStep === 0}>
          Back
        </button>
        {currentStep === steps.length - 1 ? (
          <button onClick={handleFinish}>Finish</button>
        ) : (
          <button onClick={nextStep}>
            Next
          </button>
        )}
      </div>
    </div>
  );
};

export default HBase;