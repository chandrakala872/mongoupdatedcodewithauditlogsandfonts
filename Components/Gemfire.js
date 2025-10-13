
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import "./PipelineWizard.css";
 
const steps = [
  { title: "Gemfire Connection", description: "Connect to your Gemfire source database." },
  { title: "Couchbase Connection", description: "Connect to your Couchbase target database." },
  { title: "Gemfire Details", description: "Enter Gemfire region and schema details." },
  { title: "Select & Map", description: "Select data and map fields." },
  { title: "Migration Progress", description: "Monitor migration progress." },
];
 
const Gemfire = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [error, setError] = useState("");
 
  // form states
  const [gemfire, setGemfire] = useState({ host: "", port: "", username: "", password: "" });
  const [couchbase, setCouchbase] = useState({ host: "", username: "", password: "", bucket: "" });
  const [gemfireDetails, setGemfireDetails] = useState({ region: "", schema: "" });
  const [mapping, setMapping] = useState("");
 
  // validation
  const isStepValid = () => {
    if (currentStep === 0) {
      return gemfire.host && gemfire.port && gemfire.username && gemfire.password;
    }
    if (currentStep === 1) {
      return couchbase.host && couchbase.username && couchbase.password && couchbase.bucket;
    }
    if (currentStep === 2) {
      return gemfireDetails.region && gemfireDetails.schema;
    }
    if (currentStep === 3) {
      return mapping.trim().length > 0;
    }
    return true;
  };
 
  const nextStep = () => {
    if (isStepValid()) {
      setError(""); // clear error
      setCurrentStep((prev) => prev + 1);
    } else {
      setError("⚠️ Please fill all fields before continuing.");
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
      <h1>GemFire to Couchbase</h1>
 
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
 
          {/* Step 1 - Gemfire */}
          {currentStep === 0 && (
            <div className="form">
              <input placeholder="Gemfire Locator Host" value={gemfire.host} onChange={(e) => setGemfire({ ...gemfire, host: e.target.value })} />
              <input placeholder="Port" value={gemfire.port} onChange={(e) => setGemfire({ ...gemfire, port: e.target.value })} />
              <input placeholder="Username" value={gemfire.username} onChange={(e) => setGemfire({ ...gemfire, username: e.target.value })} />
              <input type="password" placeholder="Password" value={gemfire.password} onChange={(e) => setGemfire({ ...gemfire, password: e.target.value })} />
            </div>
          )}
 
          {/* Step 2 - Couchbase */}
          {currentStep === 1 && (
            <div className="form">
              <input placeholder="Couchbase Host" value={couchbase.host} onChange={(e) => setCouchbase({ ...couchbase, host: e.target.value })} />
              <input placeholder="Username" value={couchbase.username} onChange={(e) => setCouchbase({ ...couchbase, username: e.target.value })} />
              <input type="password" placeholder="Password" value={couchbase.password} onChange={(e) => setCouchbase({ ...couchbase, password: e.target.value })} />
              <input placeholder="Bucket Name" value={couchbase.bucket} onChange={(e) => setCouchbase({ ...couchbase, bucket: e.target.value })} />
            </div>
          )}
 
          {/* Step 3 - Gemfire details */}
          {currentStep === 2 && (
            <div className="form">
              <input placeholder="Region Name" value={gemfireDetails.region} onChange={(e) => setGemfireDetails({ ...gemfireDetails, region: e.target.value })} />
              <input placeholder="Schema Details" value={gemfireDetails.schema} onChange={(e) => setGemfireDetails({ ...gemfireDetails, schema: e.target.value })} />
            </div>
          )}
 
          {/* Step 4 - Mapping */}
          {currentStep === 3 && (
            <div className="form">
              <textarea placeholder="Map fields here..." value={mapping} onChange={(e) => setMapping(e.target.value)} />
            </div>
          )}
 
          {/* Step 5 - Migration progress */}
          {currentStep === 4 && (
            <div className="form">
              <p>Migration is in progress...</p>
              <div className="progress-simulation">
                <div className="progress-simulation-fill" style={{ width: "70%" }}></div>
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
          <button onClick={() => alert("Pipeline Completed!")}>Finish</button>
        ) : (
          <button onClick={nextStep}>Next</button>
        )}
      </div>
    </div>
  );
};
 
export default Gemfire;
 