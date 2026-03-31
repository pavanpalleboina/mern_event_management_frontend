import { createContext, useState, useEffect, useContext } from "react";
import axios from "axios";

export const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);  
  const [loading, setLoading] = useState(true);

  
  const fetchUserProfile = async () => {
    try {
      const res = await axios.get("https://event-management-backend-zg3m.onrender.com/api/user/profile", {
        withCredentials: true,
      });
      setUser(res.data);
    } catch (error) {
      console.error("Error fetching user:", error);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserProfile();
  }, []);

  return (
    <UserContext.Provider value={{ user, setUser, loading,fetchUserProfile }}>
      {children}
    </UserContext.Provider>
  );
};

 
export const useAuth = () => {
  return useContext(UserContext);
};
