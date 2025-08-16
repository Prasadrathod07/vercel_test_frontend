// import React, { useState } from "react";
// import axios from "axios";

// function Login() {
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [message, setMessage] = useState("");

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     try {
//       const res = await axios.post("http://localhost:5000/api/auth/login", {
//         email,
//         password,
//       });
//       setMessage("Login successful");
//       console.log("Token:", res.data.token);
//     } catch (err) {
//       setMessage(err.response?.data?.message || "Login failed");
//     }
//   };

//   return (
//     <div>
//       <h2>Login</h2>
//       <form onSubmit={handleSubmit}>
//         <input
//           type="email"
//           placeholder="Enter email"
//           value={email}
//           onChange={(e) => setEmail(e.target.value)}
//           required
//         /><br />
//         <input
//           type="password"
//           placeholder="Enter password"
//           value={password}
//           onChange={(e) => setPassword(e.target.value)}
//           required
//         /><br />
//         <button type="submit">Login</button>
//       </form>
//       <p>{message}</p>
//     </div>
//   );
// }

// export default Login;









import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./Loginpage.css"; // optional, if you want styling

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate(); // for navigation

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("http://localhost:5000/api/auth/login", {
        email,
        password,
      });

      // Show success message
      setMessage("Login successful");

      // Optional: save token if needed
      localStorage.setItem("token", res.data.token);
      console.log("Token:", res.data.token);

      // Navigate to next page after login
      navigate("/Administator");

    } catch (err) {
      setMessage(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="login-page-saloon" 
         style={{ backgroundImage: 'url("https://www.shutterstock.com/image-photo/banner-dentists-room-office-closeup-different-2157401121")' }}>
      <div className="login-container-saloon">
        <h2 className='h2-saloon'>Login to Dentee</h2>
        <form onSubmit={handleSubmit} autoComplete="off">
          <div className="form-group-saloon">
            <input
              className="inputfor-saloon"
              type="email"
              placeholder="Enter email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="form-group-saloon">
            <input
              className="inputfor-saloon"
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button className="button-login-saloon" type="submit">
            Login
          </button>
        </form>
        <p>{message}</p>
      </div>
    </div>
  );
}

export default Login;
