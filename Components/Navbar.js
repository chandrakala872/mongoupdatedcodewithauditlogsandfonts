


// last updated code 
// import React, { useState } from "react";
// import { Link, useLocation } from "react-router-dom";
// import { useAuth0 } from "@auth0/auth0-react";
// import "./Navbar.css";
// import MongoDBLogo from "./assets/MongoDB-Logo.png";
// import HiveLogo from "./assets/Hive_logo.png";
// import GemFireLogo from "./assets/Gemfire_logo.png";  // 🔹 Add GemFire logo
// import HBaseLogo from "./assets/Hbase_logo.png";      // 🔹 Add HBase logo
 
// const Navbar = () => {
//   const location = useLocation();
//   const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);
//   const { loginWithRedirect, logout, isAuthenticated, getAccessTokenSilently } =
//     useAuth0();
 
//   const handleLogin = () => {
//     loginWithRedirect({
//       authorizationParams: { redirect_uri: "http://localhost:3000" },
//       appState: { returnTo: location.pathname },
//     });
//   };
 
//   const handleLogout = () => {
//     logout({ logoutParams: { returnTo: window.location.origin } });
//   };
 
//   const handleProfile = async () => {
//     try {
//       const token = await getAccessTokenSilently();
//       console.log("Access Token:", token);
//       alert("Access Token: " + token);
//     } catch (error) {
//       console.error("Error fetching token:", error);
//     }
//   };
 
//   return (
//     <nav className="navbar">
//       {/* LEFT SIDE - Always Visible */}
//       <div className="navbar-left">
//         <img
//           src="https://cdn.prod.website-files.com/6393835bb435c428e5b6a54a/6393841f01ab88522a2396b9_Techstar%20Logo%20(1)%20(1).png"
//           alt="Logo"
//           className="navbar-logo"
//         />
//         <h1 className="navbar-title">NoSQL Database Migration</h1>
//       </div>
 
//       {/* RIGHT SIDE - Conditionally Rendered */}
//       <div className={`navbar-menu ${isMobileMenuOpen ? "active" : ""}`}>
//         {isAuthenticated ? (
//           <>
//             {/* Migration dropdown */}
//             <div className="dropdown">
//               <span className="nav-link dropbtn">
//                 Migration <span className="arrow">▼</span>
//               </span>
//               <div className="dropdown-content">
//                      {/* GemFire link */}
//                 <Link to="/migration/gemfire" className="dropdown-item">
//                   <img
//                     src={GemFireLogo}
//                     alt="GemFire"
//                     className="dropdown-icon"
//                   />
//                   GemFire
//                 </Link>
 
//                   {/* HBase link */}
//                 <Link to="/migration/hbase" className="dropdown-item">
//                   <img
//                     src={HBaseLogo}
//                     alt="HBase"
//                     className="dropdown-icon"
//                   />
//                   HBase
//                 </Link>
 
//                  {/* Hive link */}
//                 <Link to="/migration/hive" className="dropdown-item">
//                   <img src={HiveLogo} alt="Hive" className="dropdown-icon" />
//                   Hive
//                 </Link>
 
//                 {/* MongoDB link */}
//                 <Link to="/migration/mongodb" className="dropdown-item">
//                   <img
//                     src={MongoDBLogo}
//                     alt="MongoDB"
//                     className="dropdown-icon"
//                   />
//                   MongoDB
//                 </Link>
//               </div>
//             </div>
 
//             <Link to="/settings" className="nav-link">
//               Settings
//             </Link>
//             <Link to="/profile" className="nav-link">
//               Profile
//             </Link>
//             <span className="nav-link" onClick={handleLogout}>
//               Logout
//             </span>
//             <span className="nav-link" onClick={handleProfile}>
//               Get Token
//             </span>
//           </>
//         ) : (
//           <span className="nav-link" onClick={handleLogin}>
//             Login
//           </span>
//         )}
//       </div>
 
//       {/* Mobile menu icon */}
//       <div
//         className="mobile-menu-icon"
//         onClick={() => setMobileMenuOpen(!isMobileMenuOpen)}
//       >
//         <div className={`bar ${isMobileMenuOpen ? "change" : ""}`}></div>
//         <div className={`bar ${isMobileMenuOpen ? "change" : ""}`}></div>
//         <div className={`bar ${isMobileMenuOpen ? "change" : ""}`}></div>
//       </div>
//     </nav>
//   );
// };
 
// export default Navbar








import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "./Navbar.css";
import MongoDBLogo from "./assets/MongoDB-Logo.png";
import HiveLogo from "./assets/Hive_logo.png";
import GemFireLogo from "./assets/Gemfire_logo.png";
import HBaseLogo from "./assets/Hbase_logo.png";

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  // Check if user is authenticated (has JWT token)
  const isAuthenticated = localStorage.getItem("jwtToken") !== null;

  const handleLogin = () => {
    navigate("/login");
  };

  const handleLogout = () => {
    // Remove token and redirect to home
    localStorage.removeItem("jwtToken");
    window.location.href = "/";
  };

  const handleProfile = async () => {
    try {
      const token = localStorage.getItem("jwtToken");
      if (token) {
        console.log("JWT Token:", token);
        alert("JWT Token: " + token);
      } else {
        alert("No token found. Please login.");
      }
    } catch (error) {
      console.error("Error fetching token:", error);
    }
  };

  return (
    <nav className="navbar">
      {/* LEFT SIDE - Always Visible */}
      <div className="navbar-left">
        <img
          src="https://cdn.prod.website-files.com/6393835bb435c428e5b6a54a/6393841f01ab88522a2396b9_Techstar%20Logo%20(1)%20(1).png"
          alt="Logo"
          className="navbar-logo"
        />
        <h1 className="navbar-title">NoSQL Database Migration</h1>
      </div>

      {/* RIGHT SIDE - Conditionally Rendered */}
      <div className={`navbar-menu ${isMobileMenuOpen ? "active" : ""}`}>
        {isAuthenticated ? (
          <>
            {/* Migration dropdown */}
            <div className="dropdown">
              <span className="nav-link dropbtn">
                Migration <span className="arrow">▼</span>
              </span>
              <div className="dropdown-content">
                {/* GemFire link */}
                <Link to="/migration/gemfire" className="dropdown-item">
                  <img
                    src={GemFireLogo}
                    alt="GemFire"
                    className="dropdown-icon"
                  />
                  GemFire
                </Link>

                {/* HBase link */}
                <Link to="/migration/hbase" className="dropdown-item">
                  <img
                    src={HBaseLogo}
                    alt="HBase"
                    className="dropdown-icon"
                  />
                  HBase
                </Link>

                {/* Hive link */}
                <Link to="/migration/hive" className="dropdown-item">
                  <img src={HiveLogo} alt="Hive" className="dropdown-icon" />
                  Hive
                </Link>

                {/* MongoDB link */}
                <Link to="/migration/mongodb" className="dropdown-item">
                  <img
                    src={MongoDBLogo}
                    alt="MongoDB"
                    className="dropdown-icon"
                  />
                  MongoDB
                </Link>
              </div>
            </div>

            <Link to="/settings" className="nav-link">
              Settings
            </Link>
            <Link to="/profile" className="nav-link">
              Profile
            </Link>
            <span className="nav-link" onClick={handleLogout}>
              Logout
            </span>
            <span className="nav-link" onClick={handleProfile}>
              Get Token
            </span>
          </>
        ) : (
          <span className="nav-link" onClick={handleLogin}>
            Login
          </span>
        )}
      </div>

      {/* Mobile menu icon */}
      <div
        className="mobile-menu-icon"
        onClick={() => setMobileMenuOpen(!isMobileMenuOpen)}
      >
        <div className={`bar ${isMobileMenuOpen ? "change" : ""}`}></div>
        <div className={`bar ${isMobileMenuOpen ? "change" : ""}`}></div>
        <div className={`bar ${isMobileMenuOpen ? "change" : ""}`}></div>
      </div>
    </nav>
  );
};

export default Navbar;






