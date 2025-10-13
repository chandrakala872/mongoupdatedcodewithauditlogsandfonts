// Hive.js (Main Wizard Component)
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import "./PipelineWizard1.css";
import HiveConnection from "./HiveConnection";
import CouchbaseConnection from "./CouchbaseConnection";
import HiveDetailsPage from "./HiveDetailsPage";  
import HiveMigrationAnalysis from "./HiveMigrationAnalysis";
import HiveCdc from "./HiveCdc";
 
// removed the last "CDC Monitoring" step so we have 5 steps in total
const steps = [
  { title: "Hive Connection" },
  { title: "Couchbase Connection" },
  { title: "Hive Details", description: "View Hive database and table statistics." },
  { title: "Select & Map" },
  { title: "Migration Progress", description: "" },
];
 
const Hive = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [error, setError] = useState("");
  const [hiveConnected, setHiveConnected] = useState(false);
  const [couchbaseConnected, setCouchbaseConnected] = useState(false);
  const [mapping, setMapping] = useState("");
  const [migrationData, setMigrationData] = useState({
    database: "",
    table: "",
    bucket: "",
    scope: "",
    collection: ""
  });
  const [cdcStatus, setCdcStatus] = useState(null);
 
  const isStepValid = () => {
    if (currentStep === 0) return hiveConnected;
    if (currentStep === 1) return couchbaseConnected;
    if (currentStep === 2) return true;
    if (currentStep === 3) return mapping.trim().length > 0;
    return true;
  };
 
  const nextStep = () => {
    if (isStepValid()) {
      setError("");
      setCurrentStep((prev) => prev + 1);
    }
  };
 
  const prevStep = () => {
    setError("");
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
      <h1>Hive to Couchbase</h1>
 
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
                index === currentStep
                  ? "active"
                  : index < currentStep
                  ? "completed"
                  : ""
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
 
          {currentStep === 0 && (
            <HiveConnection onConnected={(success) => setHiveConnected(success)} />
          )}
 
          {currentStep === 1 && (
            <CouchbaseConnection onConnected={(success) => setCouchbaseConnected(success)} />
          )}
 
          {currentStep === 2 && <HiveDetailsPage />}
 
          {currentStep === 3 && (
            <HiveMigrationAnalysis
              onConnected={(done) => setMapping(done ? "ok" : "")}
              setMigrationData={setMigrationData}
              setCdcStatus={setCdcStatus}
            />
          )}
 
          {currentStep === 4 && (
            <HiveCdc
              migrationData={migrationData}
              cdcStatus={cdcStatus}
              setCdcStatus={setCdcStatus}
            />
          )}
 
          {error && <p className="error-message">{error}</p>}
        </motion.div>
      </AnimatePresence>
 
      {/* Navigation */}
      <div className="navigation">
        <button onClick={prevStep} disabled={currentStep === 0}>
          Back
        </button>
        {currentStep === steps.length - 1 ? (
          <button onClick={() => alert("Pipeline Completed!")}>Finish</button>
        ) : (
          <button onClick={nextStep}>Next</button>
        )}
      </div>
    </div>
  );
};
 
export default Hive;