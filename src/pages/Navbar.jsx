import {useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { FaUser, FaSignOutAlt } from "react-icons/fa";
import { useAuth } from "../context/UserContext";

const Navbar = () => {
  const navigate = useNavigate();
    const {user,fetchUserProfile} = useAuth()
    useEffect(() => {
      axios
        .get("https://event-management-backend-zg3m.onrender.com/api/user", { withCredentials: true })
        .then((response) => setUser(response.data))
        .catch((error) => console.error(error));
    }, []);
  
    const handleLogout = async () => {
      try {
      //   await axios.post(
      //     "https://event-management-backend-zg3m.onrender.com/api/user/logout",
      //     {},
      //     { withCredentials: true }
      //   );
      //  await fetchUserProfile()
       localStorage.removeItem("token")
       localStorage.removeItem("user")
        navigate("/login");
      } catch (err) {
        console.error("Logout failed:", err);
      }
    };
  return (
    <nav className="flex items-right space-x-5 bg-gradient-to-r from-blue-600 to-blue-500 p-7 text-white shadow-md sticky top-0 z-50">
        <div className="container mx-auto flex justify-between items-center">
        <Link to="/">
          <span className="text-2xl font-bold font-satisfy text-yellow-300">
            Event Management
          </span>
        </Link>
        <div className="flex items-center space-x-4">
        <Link
            to="/"
            className="hover:text-yellow-300 transition duration-300"
          >
            Home
          </Link>
          <Link
            to="/create"
            className="hover:text-yellow-300 transition duration-300"
          >
            Create Event
          </Link>
          {localStorage.getItem("token")?<div
              className="hover:text-yellow-300 transition duration-300 flex items-center"
            >
              <FaUser className="w-5 h-5 mr-1" />
              <button onClick={handleLogout}>Logout</button>
            </div>:<Link
              to="/login"
              className="hover:text-yellow-300 transition duration-300 flex items-center"
            >
              <FaUser className="w-5 h-5 mr-1" />
              <span>Login</span>
            </Link>}
          
          </div>
          </div>
    </nav>
  )
}

export default Navbar
