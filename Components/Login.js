
// // last updated code


// import React, { useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import "./Login.css";

// const Login = () => {
//   const [formData, setFormData] = useState({
//     username: '',
//     password: ''
//   });
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState('');
//   const navigate = useNavigate();

//   const handleChange = (e) => {
//     setFormData({
//       ...formData,
//       [e.target.name]: e.target.value
//     });
//     if (error) setError('');
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setLoading(true);
//     setError('');

//     try {
//       console.log('Sending login request...');
      
//       const response = await fetch('http://localhost:8080/authenticate', {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify({
//           username: formData.username,
//           password: formData.password
//         })
//       });

//       console.log('Response status:', response.status);
      
//       if (!response.ok) {
//         const errorText = await response.text();
//         throw new Error(`Login failed: ${response.status} - ${errorText}`);
//       }

//       const data = await response.json();
//       console.log('Response data:', data);
      
//       // Check if the response has the expected structure
//       if (!data.jwt) {
//         throw new Error('Invalid response: No token received');
//       }
      
//       // Store the JWT token
//       localStorage.setItem('jwtToken', data.jwt);
//       console.log('Token stored successfully');
      
//       // Redirect to Welcome page after successful login
//       navigate('/');
      
//     } catch (err) {
//       console.error('Login error:', err);
//       setError(err.message);
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div style={{ 
//       display: 'flex', 
//       justifyContent: 'center', 
//       alignItems: 'center', 
//       minHeight: '80vh',
//       padding: '20px'
//     }}>
//       <div style={{
//         backgroundColor: 'white',
//         borderRadius: '8px',
//         boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
//         padding: '40px',
//         width: '100%',
//         maxWidth: '400px',
//         border: '1px solid #e0e0e0'
//       }}>
//         <div style={{ textAlign: 'center', marginBottom: '30px' }}>
//           <h1 style={{ color: '#333', fontSize: '28px', margin: 0 }}>Login Page</h1>
//         </div>

//         <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column' }}>
//           <div style={{ marginBottom: '20px' }}>
//             <label style={{ display: 'block', marginBottom: '8px', color: '#333', fontWeight: '500' }}>
//               Username
//             </label>
//             <input
//               type="text"
//               name="username"
//               value={formData.username}
//               onChange={handleChange}
//               placeholder="Enter your username"
//               required
//               disabled={loading}
//               style={{
//                 width: '100%',
//                 padding: '12px 16px',
//                 border: '1px solid #ddd',
//                 borderRadius: '4px',
//                 fontSize: '16px'
//               }}
//             />
//           </div>

//           <div style={{ marginBottom: '20px' }}>
//             <label style={{ display: 'block', marginBottom: '8px', color: '#333', fontWeight: '500' }}>
//               Password
//             </label>
//             <input
//               type="password"
//               name="password"
//               value={formData.password}
//               onChange={handleChange}
//               placeholder="Enter your password"
//               required
//               disabled={loading}
//               style={{
//                 width: '100%',
//                 padding: '12px 16px',
//                 border: '1px solid #ddd',
//                 borderRadius: '4px',
//                 fontSize: '16px'
//               }}
//             />
//           </div>

//           {error && (
//             <div style={{
//               backgroundColor: '#f8d7da',
//               color: '#721c24',
//               padding: '12px',
//               borderRadius: '4px',
//               margin: '15px 0',
//               border: '1px solid #f5c6cb'
//             }}>
//               {error}
//             </div>
//           )}

//           <button 
//             type="submit" 
//             disabled={loading}
//             style={{
//               backgroundColor: loading ? '#6c757d' : '#007bff',
//               color: 'white',
//               border: 'none',
//               padding: '12px 20px',
//               borderRadius: '4px',
//               fontSize: '16px',
//               fontWeight: '600',
//               cursor: loading ? 'not-allowed' : 'pointer',
//               marginTop: '10px'
//             }}
//           >
//             {loading ? 'Logging in...' : 'Login'}
//           </button>
//         </form>

//         {/* <div style={{
//           marginTop: '25px',
//           padding: '20px',
//           backgroundColor: '#f8f9fa',
//           borderRadius: '4px',
//           borderLeft: '4px solid #007bff'
//         }}>
//           <h3 style={{ color: '#333', fontSize: '16px', marginBottom: '10px', marginTop: 0 }}>
//             Demo Credentials:
//           </h3>
//           <p style={{ color: '#666', fontSize: '14px', margin: '5px 0' }}>
//             <strong>Username:</strong> Techstar
//           </p>
//           <p style={{ color: '#666', fontSize: '14px', margin: '5px 0' }}>
//             <strong>Password:</strong> Techstar@123
//           </p>
//         </div> */}
//       </div>
//     </div>
//   );
// };

// export default Login;


// it is hbase code 

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import "./Login.css";

const Login = () => {
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      console.log('Sending login request...');
      
      const response = await fetch('http://localhost:8080/authenticate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: formData.username,
          password: formData.password
        })
      });

      console.log('Response status:', response.status);
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Login failed: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      console.log('Response data:', data);
      
      // Check if the response has the expected structure
      if (!data.jwt) {
        throw new Error('Invalid response: No token received');
      }
      
      // Store the JWT token
      localStorage.setItem('jwtToken', data.jwt);
      console.log('Token stored successfully');
      
      // Redirect to Welcome page after successful login
      navigate('/');
      
    } catch (err) {
      console.error('Login error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <h1>Login Page</h1>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label>Username</label>
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              placeholder="Enter your username"
              required
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              required
              disabled={loading}
            />
          </div>

          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          <button 
            type="submit" 
            disabled={loading}
            className="login-button"
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;