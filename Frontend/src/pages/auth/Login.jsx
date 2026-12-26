import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../../services/api";
import { GoogleLogin } from "@react-oauth/google";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // ------------------------- Normal Email/Password Login -------------------------
  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const res = await api.post("/auth/login", { email, password });
      const { token, role ,student } = res.data;

      localStorage.setItem("token", token);
      localStorage.setItem("role", role);
      // localStorage.setItem("studentId", res.data.studentId);
      
if (role === "STUDENT" && student?._id) {
  localStorage.setItem("studentId", student._id);
}
      redirectAfterLogin(role);
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Login failed");
    }
  };

  // ------------------------- Google Login -------------------------
  const handleGoogleLogin = async (credentialResponse) => {
    try {
      const { credential } = credentialResponse; 

      const res = await api.post("/auth/google-login", { tokenId: credential });

      
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("role", res.data.role);
      localStorage.setItem("studentId", res.data.studentId);

      redirectAfterLogin(res.data.role);
    } catch (err) {
      console.error("Google login failed:", err);
      setError("Google login failed");
    }
  };

  // ------------------------- Redirect after login based on role -------------------------
  const redirectAfterLogin = async (role) => {
    if (role === "ADMIN") {
      navigate("/admin/dashboard");
      return;
    }

    // if (role === "STUDENT") {
    //   try {
    //     const profileRes = await api.get("/student/profile");
    //     // if (!profileRes.data) {
    //     //   navigate("/student/profile/setup");
    //     // } else {
    //       navigate("/student/dashboard");
    //     // }
    //   } catch {
    //     navigate("/student/profile/setup");
    //   }
    // }
     if (role === "STUDENT") {
    try {
      const profileRes = await api.get("/student/profile", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      navigate("/student/dashboard", {
        state: { studentId: localStorage.getItem("studentId") },
      });
    } catch {
      navigate("/student/profile/setup");
    }
  }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <h1 className="auth-title">Welcome Back</h1>
          <p className="auth-subtitle">Sign in to your account</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {/* ----------------- Email/Password Login Form ----------------- */}
        <form onSubmit={handleLogin} className="auth-form">
          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              type="email"
              className="form-input"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-input"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary btn-lg">
            Sign In
          </button>
        </form>

        <div className="auth-divider">or continue with</div>

        {/* ----------------- Google Login ----------------- */}
        <div style={{ display: "flex", justifyContent: "center" }}>
          <GoogleLogin
            onSuccess={handleGoogleLogin}
            onError={() => setError("Google login failed")}
            theme="outline"
            size="large"
          />
        </div>

        <div className="auth-footer">
          Don't have an account?{" "}
          <Link to="/register" className="font-medium">
            Sign up
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
