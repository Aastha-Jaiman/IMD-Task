// 'use client';
// import { useState } from 'react';
// import { signup } from '@/services/authService'; // we'll create this soon
// import { useRouter } from 'next/navigation';

// export default function SignupPage() {
//   const [formData, setFormData] = useState({
//     name: '',
//     email: '',
//     password: '',
//     role: 'user', // default role
//   });

//   const router = useRouter();

//   const isValidEmail = (email) => {
//   return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
// };

//   const handleChange = (e) => {
//     setFormData({ ...formData, [e.target.name]: e.target.value });
//   };

//   const handleSubmit = async (e) => {
//       if (!isValidEmail(email)) {
//     toast.error("Please enter a valid email address");
//     return;
//   }

//     e.preventDefault();
//     try {
//       const res = await signup(formData);
//       alert('Signup successful! Pending approval.');
//       router.push('/login');
//     } catch (err) {
//       console.error(err);
//       alert('Signup failed');
//     }
//   };

//   return (
//     <div className="max-w-md mx-auto mt-10 p-4 border rounded shadow">
//       <h2 className="text-2xl font-bold mb-4 text-center">Sign Up</h2>
//       <form onSubmit={handleSubmit} className="space-y-4">
//         <input
//           type="text"
//           name="name"
//           placeholder="Full Name"
//           onChange={handleChange}
//           className="w-full border p-2 rounded"
//           required
//         />
//         <input
//           type="email"
//           name="email"
//           placeholder="Email"
//           onChange={handleChange}
//           className="w-full border p-2 rounded"
//           required
//         />
//         <input
//           type="password"
//           name="password"
//           placeholder="Password"
//           onChange={handleChange}
//           className="w-full border p-2 rounded"
//           required
//         />

//         {/* <select
//           name="role"
//           value={formData.role}
//           onChange={handleChange}
//           className="w-full border p-2 rounded"
//         >
//           <option value="user">User</option>
//           <option value="admin">Admin</option>
//         </select> */}

//         <button
//           type="submit"
//           className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700"
//         >
//           Sign Up
//         </button>
//       </form>
//     </div>
//   );
// }


import SignupForm from '@/components/Signup'
import React from 'react'

export default function page() {
  return (
    <div>
      <SignupForm />
    </div>
  )
}
