// // src/api/axiosConfig.js
// import axios from "axios";
 
// const api = axios.create({
//   baseURL: "http://localhost:8080/api", // change if your backend URL differs
//   withCredentials: true,                // IMPORTANT: include cookies (HTTP-only JWT cookie)
//   timeout: 300000,
// });
 
// api.interceptors.response.use(
//   (response) => response,
//   (error) => {
//     if (error?.response?.status === 401) {
//       // Not authenticated — redirect to login page
//       window.location.href = "/login"; // adjust route if needed
//     }
//     return Promise.reject(error);
//   }
// );
 
// export default api;
 
 