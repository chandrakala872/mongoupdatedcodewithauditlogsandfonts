

// // AnimatedNumber.js
// import { useEffect, useState } from 'react';
// import { animate } from 'framer-motion';
 
// const AnimatedNumber = ({ value }) => {
//   const [displayValue, setDisplayValue] = useState(0);
 
//   useEffect(() => {
//     const controls = animate(0, value, {
//       duration: 1.2,
//       onUpdate: latest => {
//         setDisplayValue(Math.round(latest));
//       }
//     });
 
//     return () => controls.stop();
//   }, [value]);
 
//   return <span>{displayValue.toLocaleString()}</span>;
// };
 
// export default AnimatedNumber;
 
 