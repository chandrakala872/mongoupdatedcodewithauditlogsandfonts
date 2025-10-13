// import React, { useState } from "react";
// import { motion, AnimatePresence } from "framer-motion";
// import MongoConnection from "./MongoConnection";
// import CouchbaseConnection1 from "./CouchbaseConnection1";
// import Analysispage from './Analysispage';
// import Collection from './Collection';
 
// import "./PipelineWizard.css";
 
// const steps = [
//   { title: "MongoDB Connection", description: "Connect to your MongoDB source database." },
//   { title: "Couchbase Connection", description: "Connect to your Couchbase target database." },
//   { title: "MongoDB Metrics", description: " Metadata." },
//   { title: "Select & Map", description: "Select data and map fields." },
//   { title: "Migration Progress", description: "Monitor migration progress." },
// ];
 
// const MongoDB = () => {
//   const [currentStep, setCurrentStep] = useState(0);
//   const [mongoConnected, setMongoConnected] = useState(false);
//   const [couchConnected, setCouchConnected] = useState(false);
 
//   const nextStep = () => {
//     if (currentStep < steps.length - 1) setCurrentStep(currentStep + 1);
//   };
//   const prevStep = () => {
//     if (currentStep > 0) setCurrentStep(currentStep - 1);
//   };
 
//   const stepStatus = (index) =>
//     index < currentStep
//       ? "Completed"
//       : index === currentStep
//       ? "In Progress"
//       : "Pending";
 
//   return (
//     <div className="wizard-container">
//       <h1>MongoDB to Couchbase</h1>
 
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
 
//           {/* Step 1 - MongoDB */}
//           {currentStep === 0 && (
//             <MongoConnection onMongoConnected={() => setMongoConnected(true)} />
//           )}
 
//           {/* Step 2 - Couchbase */}
//           {currentStep === 1 && (
//             <CouchbaseConnection1 onCouchConnected={() => setCouchConnected(true)} />
//           )}
 
//           {/* Step 3 - MongoDB Metrics */}
// {currentStep === 2 && <Analysispage />}
 
 
//           {/* Step 4 - Mapping */}
//           {/* {currentStep === 3 && (
//             <div className="form">
//               <textarea placeholder="Map fields here..." />
//             </div>
//           )} */}
//           {currentStep === 3 && <Collection />}
 
 
//           {/* Step 5 - Migration progress */}
//           {currentStep === 4 && (
//             <div className="form">
//               <p>Migration is in progress...</p>
//               <div className="progress-simulation">
//                 <div className="progress-simulation-fill" style={{ width: "70%" }}></div>
//               </div>
//             </div>
//           )}
//         </motion.div>
//       </AnimatePresence>
 
//       {/* Navigation */}
//       <div className="navigation">
//         <button onClick={prevStep} disabled={currentStep === 0}>
//           Back
//         </button>
//         {currentStep === steps.length - 1 ? (
//           <button onClick={() => alert("Pipeline Completed!")}>Finish</button>
//         ) : (
//           <button
//             onClick={nextStep}
//             disabled={
//               (currentStep === 0 && !mongoConnected) ||
//               (currentStep === 1 && !couchConnected)
//             }
//           >
//             Next
//           </button>
//         )}
//       </div>
//     </div>
//   );
// };
 
// export default MongoDB;





// import React, { useState } from "react";
// import { motion, AnimatePresence } from "framer-motion";
// import MongoConnection from "./MongoConnection";
// import CouchbaseConnection1 from "./CouchbaseConnection1";
// import Analysispage from './Analysispage';
// import Collection from './Collection';
// import Migrationwebsocket from './Migrationwebsocket'; // Import your component
// import "./PipelineWizard.css";

// const steps = [
//   { title: "MongoDB Connection", description: "Connect to your MongoDB source database." },
//   { title: "Couchbase Connection", description: "Connect to your Couchbase target database." },
//   { title: "MongoDB Metrics", description: " Metadata." },
//   { title: "Select & Map", description: "Select data and map fields." },
//   { title: "Verification", description: "Monitor migration progress." },
// ];

// const MongoDB = () => {
//   const [currentStep, setCurrentStep] = useState(0);
//   const [mongoConnected, setMongoConnected] = useState(false);
//   const [couchConnected, setCouchConnected] = useState(false);
//   const [migrationCompleted, setMigrationCompleted] = useState(false);
  
//   // These would come from your previous steps
//   const [sourceConfig, setSourceConfig] = useState({});
//   const [targetConfig, setTargetConfig] = useState({});
//   const [migrationBatch, setMigrationBatch] = useState([]);

//   const nextStep = () => {
//     if (currentStep < steps.length - 1) setCurrentStep(currentStep + 1);
//   };
//   const prevStep = () => {
//     if (currentStep > 0) setCurrentStep(currentStep - 1);
//   };

//   const stepStatus = (index) =>
//     index < currentStep
//       ? "Completed"
//       : index === currentStep
//       ? "In Progress"
//       : "Pending";

//   // Handler for when migration completes
//   const handleMigrationComplete = () => {
//     setMigrationCompleted(true);
//   };

//   return (
//     <div className="wizard-container">
//       <h1>MongoDB to Couchbase</h1>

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

//           {/* Step 1 - MongoDB */}
//           {currentStep === 0 && (
//             <MongoConnection 
//               onMongoConnected={() => setMongoConnected(true)} 
//               onConfigChange={setSourceConfig}
//             />
//           )}

//           {/* Step 2 - Couchbase */}
//           {currentStep === 1 && (
//             <CouchbaseConnection1 
//               onCouchConnected={() => setCouchConnected(true)} 
//               onConfigChange={setTargetConfig}
//             />
//           )}

//           {/* Step 3 - MongoDB Metrics */}
//           {currentStep === 2 && <Analysispage />}

//           {/* Step 4 - Collection selection and mapping */}
//           {currentStep === 3 && (
//             <Collection 
//               onBatchChange={setMigrationBatch}
//               sourceConfig={sourceConfig}
//               targetConfig={targetConfig}
//             />
//           )}

//           {/* Step 5 - Migration progress */}
//           {currentStep === 4 && (
//             <div className="migration-progress-container">
//               <Migrationwebsocket 
//                 source={sourceConfig}
//                 target={targetConfig}
//                 migrationBatch={migrationBatch}
//                 onMigrationComplete={handleMigrationComplete}
//               />
//             </div>
//           )}
//         </motion.div>
//       </AnimatePresence>

//       {/* Navigation */}
//       <div className="navigation">
//         <button onClick={prevStep} disabled={currentStep === 0}>
//           Back
//         </button>
//         {currentStep === steps.length - 1 ? (
//           <button 
//             onClick={() => alert("Pipeline Completed!")}
//             disabled={!migrationCompleted}
//           >
//             Finish
//           </button>
//         ) : (
//           <button
//             onClick={nextStep}
//             disabled={
//               (currentStep === 0 && !mongoConnected) ||
//               (currentStep === 1 && !couchConnected)
//             }
//           >
//             Next
//           </button>
//         )}
//       </div>
//     </div>
//   );
// };

// export default MongoDB;

// import React, { useState } from "react";
// import { motion, AnimatePresence } from "framer-motion";
// import MongoConnection from "./MongoConnection";
// import CouchbaseConnection1 from "./CouchbaseConnection1";
// import Analysispage from './Analysispage';
// import Collection from './Collection';
// import Function from './Function';
// import MongoStopcdcbutton from './MongoStopcdcbutton';
// import "./PipelineWizard.css";

// const steps = [
//   { title: "MongoDB Connection", description: "Connect to your MongoDB source database." },
//   { title: "Couchbase Connection", description: "Connect to your Couchbase target database." },
//   { title: "", description: " " },
//   { title: "", description: "" },
//   { title: "", description: "" },
// ];

// const MongoDB = () => {
//   const [currentStep, setCurrentStep] = useState(0);
//   const [mongoConnected, setMongoConnected] = useState(false);
//   const [couchConnected, setCouchConnected] = useState(false);
//   const [cdcStopped, setCdcStopped] = useState(false);
  
//   const [sourceConfig, setSourceConfig] = useState({});
//   const [targetConfig, setTargetConfig] = useState({});
//   const [migrationBatch, setMigrationBatch] = useState([]);
  
//   // Add state for function migration
//   const [migrationType, setMigrationType] = useState('data'); // 'data' or 'functions'
//   const [functionMigrationCompleted, setFunctionMigrationCompleted] = useState(false);

//   const nextStep = () => {
//     if (currentStep < steps.length - 1) setCurrentStep(currentStep + 1);
//   };
  
//   const prevStep = () => {
//     if (currentStep > 0) setCurrentStep(currentStep - 1);
//   };

//   const stepStatus = (index) =>
//     index < currentStep
//       ? "Completed"
//       : index === currentStep
//       ? "In Progress"
//       : "Pending";

//   // Handler for when CDC is stopped successfully
//   const handleCdcStop = () => {
//     setCdcStopped(true);
//   };

//   // Handler for CDC stop errors
//   const handleCdcStopError = (error) => {
//     console.error('CDC stop error:', error);
//   };
  
//   // Handler for function migration completion
//   const handleFunctionMigrationComplete = () => {
//     setFunctionMigrationCompleted(true);
//   };

//   return (
//     <div className="wizard-container">
//       <h1>MongoDB to Couchbase</h1>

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

//           {/* Step 1 - MongoDB Connection */}
//           {currentStep === 0 && (
//             <MongoConnection 
//               onMongoConnected={() => setMongoConnected(true)} 
//               onConfigChange={setSourceConfig}
//             />
//           )}

//           {/* Step 2 - Couchbase Connection */}
//           {currentStep === 1 && (
//             <CouchbaseConnection1 
//               onCouchConnected={() => setCouchConnected(true)} 
//               onConfigChange={setTargetConfig}
//             />
//           )}

//           {/* Step 3 - MongoDB Metrics */}
//           {currentStep === 2 && <Analysispage />}

//           {/* Step 4 - Collection selection and mapping */}
//           {currentStep === 3 && (
//             <div>
//               {/* Migration type selector */}
//               <div className="migration-type-selector">
//                 {/* <button 
//                   className={migrationType === 'data' ? 'active' : ''}
//                   onClick={() => setMigrationType('data')}
//                 >
//                   Data Migration
//                 </button> */}
//                 {/* <button 
//                   className={migrationType === 'functions' ? 'active' : ''}
//                   onClick={() => {
//                     setMigrationType('functions');
//                     setFunctionMigrationCompleted(false);
//                   }}
//                 >
//                   Function Migration
//                 </button> */}
//               </div>
              
//               {/* Show Collection component for data migration */}
//               {migrationType === 'data' && (
//                 <Collection 
//                   onBatchChange={setMigrationBatch}
//                   sourceConfig={sourceConfig}
//                   targetConfig={targetConfig}
//                 />
//               )}
              
//               {/* Show Function component for function migration */}
//               {migrationType === 'functions' && (
//                 <Function 
//                   onMigrationComplete={handleFunctionMigrationComplete}
//                   sourceConfig={sourceConfig}
//                   targetConfig={targetConfig}
//                 />
//               )}
//             </div>
//           )}

//           {/* Step 5 - CDC Stop Button Only */}
//           {currentStep === 4 && (
//             <div className="">
//               <div className="cdc-controls">
//                 <MongoStopcdcbutton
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
//         </motion.div>
//       </AnimatePresence>

//       {/* Navigation buttons */}
//       <div className="navigation">
//         <button onClick={prevStep} disabled={currentStep === 0}>
//           Back
//         </button>
        
//         {currentStep === steps.length - 1 ? (
//           <button 
//             onClick={() => alert("Pipeline Completed!")}
//             disabled={!cdcStopped}
//             className={cdcStopped ? "enabled" : "disabled"}
//           >
//             Finish
//           </button>
//         ) : (
//           <button
//             onClick={nextStep}
//             disabled={
//               (currentStep === 0 && !mongoConnected) ||
//               (currentStep === 1 && !couchConnected) ||
//               (currentStep === 3 && migrationType === 'functions' && !functionMigrationCompleted)
//             }
//           >
//             Next
//           </button>
//         )}
//       </div>
//     </div>
//   );
// };

// export default MongoDB;


// these code is working fine but if user clicks on the finish button 

// import React, { useState } from "react";
// import { motion, AnimatePresence } from "framer-motion";
// import MongoConnection from "./MongoConnection";
// import CouchbaseConnection1 from "./CouchbaseConnection1";
// import Analysispage from './Analysispage';
// import Collection from './Collection';
// import MongoStopcdcbutton from './MongoStopcdcbutton';
// import "./PipelineWizard.css";
 
// const steps = [
//   { title: "MongoDB Connection", description: "Connect to your MongoDB source database." },
//   { title: "Couchbase Connection", description: "Connect to your Couchbase target database." },
//   { title: "", description: " " },
//   { title: "Select & Map", description: "Select data and map fields." },
//    { title: "Verification", description: "Complete the migration process." },
// ];
 
// const MongoDB = () => {
//   const [currentStep, setCurrentStep] = useState(0);
//   const [mongoConnected, setMongoConnected] = useState(false);
//   const [couchConnected, setCouchConnected] = useState(false);
//   const [cdcStopped, setCdcStopped] = useState(false);
 
//   const [sourceConfig, setSourceConfig] = useState({});
//   const [targetConfig, setTargetConfig] = useState({});
//   const [migrationBatch, setMigrationBatch] = useState([]);
 
//   const nextStep = () => {
//     if (currentStep < steps.length - 1) setCurrentStep(currentStep + 1);
//   };
 
//   const prevStep = () => {
//     if (currentStep > 0) setCurrentStep(currentStep - 1);
//   };
 
//   const stepStatus = (index) =>
//     index < currentStep
//       ? "Completed"
//       : index === currentStep
//       ? "In Progress"
//       : "Pending";
 
//   // Handler for when CDC is stopped successfully
//   const handleCdcStop = () => {
//     setCdcStopped(true);
//   };
 
//   // Handler for CDC stop errors
//   const handleCdcStopError = (error) => {
//     console.error('CDC stop error:', error);
//   };
 
//   return (
//     <div className="wizard-container">
//       <h1>MongoDB to Couchbase </h1>
 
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
 
//           {/* Step 1 - MongoDB Connection */}
//           {currentStep === 0 && (
//             <MongoConnection
//               onMongoConnected={() => setMongoConnected(true)}
//               onConfigChange={setSourceConfig}
//             />
//           )}
 
//           {/* Step 2 - Couchbase Connection */}
//           {currentStep === 1 && (
//             <CouchbaseConnection1
//               onCouchConnected={() => setCouchConnected(true)}
//               onConfigChange={setTargetConfig}
//             />
//           )}
 
//           {/* Step 3 - MongoDB Metrics */}
//           {currentStep === 2 && <Analysispage />}
 
//           {/* Step 4 - Collection selection and mapping */}
//           {currentStep === 3 && (
//             <Collection
//               onBatchChange={setMigrationBatch}
//               sourceConfig={sourceConfig}
//               targetConfig={targetConfig}
//             />
//           )}
 
//           {/* Step 5 - CDC Stop Button Only */}
//           {currentStep === 4 && (
//             <div className="">
//               <div className="cdc-controls">
//                 <MongoStopcdcbutton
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
//         </motion.div>
//       </AnimatePresence>
 
//       {/* Navigation buttons */}
//       <div className="navigation">
//         <button onClick={prevStep} disabled={currentStep === 0}>
//           Back
//         </button>
       
//         {currentStep === steps.length - 1 ? (
//           <button
//             onClick={() => alert("Pipeline Completed!")}
//             disabled={!cdcStopped}
//             className={cdcStopped ? "enabled" : "disabled"}
//           >
//             Finish
//           </button>
//         ) : (
//           <button
//             onClick={nextStep}
//             disabled={
//               (currentStep === 0 && !mongoConnected) ||
//               (currentStep === 1 && !couchConnected)
//             }
//           >
//             Next
//           </button>
//         )}
//       </div>
//     </div>
//   );
// };
 
// export default MongoDB;


// new code 
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import MongoConnection from "./MongoConnection";
import CouchbaseConnection1 from "./CouchbaseConnection1";
import Analysispage from './Analysispage';
import Collection from './Collection';
import MongoStopcdcbutton from './MongoStopcdcbutton';
import "./PipelineWizard.css";

const steps = [
  { title: "MongoDB Connection", description: "" },
  { title: "Couchbase Connection", description: "" },
  { title: "Source Database Migration Analysis", description: " " },
  { title: "Select & Map", description: "" },
   { title: "Verification", description: "" },
];

const MongoDB = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [mongoConnected, setMongoConnected] = useState(false);
  const [couchConnected, setCouchConnected] = useState(false);
  const [cdcStopped, setCdcStopped] = useState(false);

  const [sourceConfig, setSourceConfig] = useState({});
  const [targetConfig, setTargetConfig] = useState({});
  const [migrationBatch, setMigrationBatch] = useState([]);

  const nextStep = () => {
    if (currentStep < steps.length - 1) setCurrentStep(currentStep + 1);
  };

  const prevStep = () => {
    if (currentStep > 0) setCurrentStep(currentStep - 1);
  };

  // Function to handle finish and reset to first step
  const handleFinish = () => {
    // Reset all states and go back to first step without popup
    setCurrentStep(0);
    setMongoConnected(false);
    setCouchConnected(false);
    setCdcStopped(false);
    setSourceConfig({});
    setTargetConfig({});
    setMigrationBatch([]);
  };

  const stepStatus = (index) =>
    index < currentStep
      ? "Completed"
      : index === currentStep
      ? "In Progress"
      : "Pending";

  // Handler for when CDC is stopped successfully
  const handleCdcStop = () => {
    setCdcStopped(true);
  };

  // Handler for CDC stop errors
  const handleCdcStopError = (error) => {
    console.error('CDC stop error:', error);
  };

  return (
    <div className="wizard-container">
      <h1>MongoDB to Couchbase </h1>

      {/* Progress bar */}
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

          {/* Step 1 - MongoDB Connection */}
          {currentStep === 0 && (
            <MongoConnection
              onMongoConnected={() => setMongoConnected(true)}
              onConfigChange={setSourceConfig}
              onNextStep={nextStep}
              isConnected={mongoConnected}
            />
          )}

          {/* Step 2 - Couchbase Connection */}
          {currentStep === 1 && (
            <CouchbaseConnection1
              onCouchConnected={() => setCouchConnected(true)}
              onConfigChange={setTargetConfig}
            />
          )}

          {/* Step 3 - MongoDB Metrics */}
          {currentStep === 2 && <Analysispage />}

          {/* Step 4 - Collection selection and mapping */}
          {currentStep === 3 && (
            <Collection
              onBatchChange={setMigrationBatch}
              sourceConfig={sourceConfig}
              targetConfig={targetConfig}
            />
          )}

          {/* Step 5 - CDC Stop Button Only */}
          {currentStep === 4 && (
            <div className="">
              <div className="cdc-controls">
                <MongoStopcdcbutton
                  onStopSuccess={handleCdcStop}
                  onStopError={handleCdcStopError}
                  apiBase="http://localhost:8080/api/transfer"
                  initialStopped={false}
                />
               
                {/* {cdcStopped && (
                  <div className="success-message">
                    CDC operations have been successfully stopped. You can now finish the pipeline.
                  </div>
                )} */}
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Navigation buttons */}
      <div className="navigation">
        <button onClick={prevStep} disabled={currentStep === 0}>
          Back
        </button>
       
        {currentStep === steps.length - 1 ? (
          <button
            onClick={handleFinish}
            disabled={!cdcStopped}
            className={cdcStopped ? "enabled" : "disabled"}
          >
            Finish
          </button>
        ) : (
          <button
            onClick={nextStep}
            disabled={
              (currentStep === 0 && !mongoConnected) ||
              (currentStep === 1 && !couchConnected)
            }
          >
            Next
          </button>
        )}
      </div>
    </div>
  );
};

export default MongoDB;