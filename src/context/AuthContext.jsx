// import { createContext, useContext, useState, useEffect } from "react";

// const AuthContext = createContext();

// export const AuthProvider = ({ children }) => {

//   const [user, setUser] = useState(null);
//   const [authReady, setAuthReady] = useState(false);

//   // 🔥 Restore user on refresh
//   useEffect(() => {
//     const storedUser = localStorage.getItem("user");
//     if (storedUser) {
//       setUser(JSON.parse(storedUser));
//     }
//     setAuthReady(true);
//   }, []);

//   // 🔹 Login
//   const login = (userData, token) => {
//     localStorage.setItem("user", JSON.stringify(userData));
//     localStorage.setItem("token", token);
//     setUser(userData);
//   };

//   // 🔹 Logout
//   const logout = () => {
//     localStorage.removeItem("user");
//     localStorage.removeItem("token");
//     setUser(null);
//   };

//   return (
//     <AuthContext.Provider value={{ user, authReady, login, logout }}>
//       {children}
//     </AuthContext.Provider>
//   );
// };

// export const useAuth = () => useContext(AuthContext);



import { createContext, useContext, useState, useEffect } from "react";


//create context
const AuthContext = createContext();     //an empty container that will store the user's data

export const AuthProvider = ({ children }) => {

  const [user, setUser] = useState(null);   //stores the currently loggedin user (obj)
  const [authReady, setAuthReady] = useState(false);  //prevents the app from redirecting to login on a page refresh


  //  Restore user on refresh
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setAuthReady(true);
  }, []);

  // This file creates a global login state for your 
  // entire app. Instead of passing the logged-in user to 
  // every component manually, you store 
  // it here once and any component can read it directly.
  // 🔹 Login


//   three things:

// user — who is logged in
// login(userData) — saves the user to localStorage and state
// logout() — clears localStorage and sta
  

  const login = (userData) => {
    localStorage.setItem("user", JSON.stringify(userData));
    setUser(userData);
  };

  // 🔹 Logout
  const logout = () => {
    localStorage.removeItem("user");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, authReady, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);


// STEP 1: createContext()   →  Create the WiFi router (empty box)
// STEP 2: <Provider>        →  Turn on the router, broadcast the signal
// STEP 3: useContext()      →  Any component connects and gets the data