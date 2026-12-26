import React from "react";
import { GoogleLogin } from "@react-oauth/google";
import axios from "axios";

export default function GoogleLoginButton({ onLoginSuccess }) {
  const handleLogin = async (credentialResponse) => {
    try {
      const { credential } = credentialResponse; 

      
      const res = await axios.post(
        // "http://localhost:4000/api/auth/google-login",
        `${VITE_API_URL}/auth/google-login`,
        { tokenId: credential }
      );

      
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("role", res.data.role);

      
      if (onLoginSuccess) onLoginSuccess();

      alert("Login successful via Google!");
    } catch (err) {
      console.error("Google login failed:", err);
      alert("Google login failed");
    }
  };

  return (
    <GoogleLogin
      onSuccess={handleLogin}
      onError={() => {
        console.error("Google Login Failed");
      }}
    />
  );
}
