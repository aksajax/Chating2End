import { createContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode"; // Iske liye 'npm install jwt-decode' kar lena
import api from "../config/api";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    // LocalStorage se tokens uthana agar pehle se hain toh
    const [authTokens, setAuthTokens] = useState(() =>
        localStorage.getItem("authTokens")
            ? JSON.parse(localStorage.getItem("authTokens"))
            : null
    );
    
    // Token ko decode karke user info nikalna
    const [user, setUser] = useState(() =>
        localStorage.getItem("authTokens")
            ? jwtDecode(localStorage.getItem("authTokens"))
            : null
    );

    const navigate = useNavigate();

    // --- Login Function ---
    const loginUser = async (email, password) => {
        try {
            const response = await api.post("/login/", { email, password });
            
            if (response.status === 200) {
                setAuthTokens(response.data);
                setUser(jwtDecode(response.data.access));
                localStorage.setItem("authTokens", JSON.stringify(response.data));
                navigate("/");
            }
        } catch (error) {
            console.error("Login Error:", error);
            alert("Email ya password galat hai!");
        }
    };

    // --- Register Function ---
    const registerUser = async (email, password, first_name, last_name) => {
        try {
            const response = await api.post("/register/", {
                email,
                password,
                first_name,
                last_name
            });

            if (response.status === 201) {
                alert("Registration Successful! Ab login karein.");
                navigate("/login");
            }
        } catch (error) {
            console.error("Register Error:", error);
            alert("Registration fail ho gaya. Email shayad pehle se exist karta hai.");
        }
    };

    // --- Logout Function ---
    const logoutUser = () => {
        setAuthTokens(null);
        setUser(null);
        localStorage.removeItem("authTokens");
        navigate("/login");
    };

    const contextData = {
        user,
        authTokens,
        loginUser,
        logoutUser,
        registerUser,
    };

    return (
        <AuthContext.Provider value={contextData}>
            {children}
        </AuthContext.Provider>
    );
};

export default AuthContext;