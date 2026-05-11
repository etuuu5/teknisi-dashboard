import { useState, useEffect } from "react";
import UserDashboard from "./components/UserDashboard";
import AdminDashboard from "./components/AdminDashboard";
import LoginModal from "./components/LoginModal";

// Admin credentials
const ADMIN_CREDENTIALS = {
  username: "admin",
  password: "admin123",
};

export default function App() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [loginError, setLoginError] = useState("");

  useEffect(() => {
    const savedAuth = localStorage.getItem("adminAuth");
    if (savedAuth === "true") {
      setIsAdmin(true);
    }
  }, []);

  const handleLogin = (username, password) => {
    if (
      username === ADMIN_CREDENTIALS.username &&
      password === ADMIN_CREDENTIALS.password
    ) {
      setIsAdmin(true);
      localStorage.setItem("adminAuth", "true");
      setShowLogin(false);
      setLoginError("");
    } else {
      setLoginError("Username atau password salah!");
    }
  };

  const handleLogout = () => {
    setIsAdmin(false);
    localStorage.removeItem("adminAuth");
  };

  const switchToAdmin = () => {
    setShowLogin(true);
  };

  const switchToUser = () => {
    setShowLogin(false);
  };

  if (isAdmin) {
    return (
      <>
        <AdminDashboard onLogout={handleLogout} switchToUser={switchToUser} />
        <LoginModal
          show={showLogin}
          onClose={() => setShowLogin(false)}
          onLogin={handleLogin}
          error={loginError}
        />
      </>
    );
  }

  return (
    <>
      <UserDashboard onAdminClick={switchToAdmin} />
      <LoginModal
        show={showLogin}
        onClose={() => setShowLogin(false)}
        onLogin={handleLogin}
        error={loginError}
      />
    </>
  );
}
