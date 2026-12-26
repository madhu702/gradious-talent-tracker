import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const role = localStorage.getItem("role");
  const token = localStorage.getItem("token");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("studentId");
    navigate("/");
  };

  const isActive = (path) => location.pathname === path;

  const studentNavItems = [
    { path: "/student/dashboard", label: "Dashboard" },
    { path: "/student/home", label: "Drives" },
    { path: "/student/applied", label: "Applications" },
    { path: "/student/notifications", label: "Notifications" },
    { path: "/student/profile", label: "Profile" },
  ];

  const adminNavItems = [
    { path: "/admin/dashboard", label: "Dashboard" },
    { path: "/admin/drives", label: "Drives" },
    { path: "/admin/studentslist", label: "Students" },
    { path: "/admin/notifications", label: "Notifications" },
  ];

  const navItems = role === "ADMIN" ? adminNavItems : studentNavItems;

  if (!token) return null;

  return (
    <nav className="navbar">
      <div className="container">
        <div className="navbar-content">
          {/* Logo */}
          <Link
            to={role === "ADMIN" ? "/admin/dashboard" : "/student/dashboard"}
            className="navbar-brand"
          >
            <span className="brand-text">Gradious</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="navbar-nav">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`nav-link ${isActive(item.path) ? "active" : ""}`}
              >
                {item.label}
              </Link>
            ))}
          </div>

          {/* User Menu */}
          <div className="navbar-actions">
            <span className="user-role">{role}</span>
            <button onClick={handleLogout} className="btn btn-secondary btn-sm">
              Logout
            </button>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="mobile-menu-btn"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="mobile-nav">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`mobile-nav-link ${isActive(item.path) ? "active" : ""}`}
                onClick={() => setIsMenuOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            <div className="mobile-nav-footer">
              <span className="user-role">{role}</span>
              <button
                onClick={handleLogout}
                className="btn btn-secondary btn-sm"
              >
                Logout
              </button>
            </div>
          </div>
        )}
      </div>

      <style>{`
        .navbar {
          background-color: var(--white);
          border-bottom: 1px solid var(--gray-200);
          position: sticky;
          top: 0;
          z-index: 50;
        }

        .navbar-content {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: var(--space-4) 0;
        }

        .navbar-brand {
          font-size: 1.5rem;
          font-weight: 700;
          color: var(--primary);
          text-decoration: none;
        }

        .brand-text {
          background: linear-gradient(135deg, var(--primary), #1946e9);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .navbar-nav {
          display: flex;
          gap: var(--space-6);
          align-items: center;
        }

        .nav-link {
          color: var(--gray-600);
          font-weight: 500;
          padding: var(--space-2) var(--space-3);
          border-radius: var(--radius);
          transition: all 0.2s ease;
          text-decoration: none;
        }

        .nav-link:hover {
          color: var(--primary);
          background-color: var(--gray-50);
          text-decoration: none;
        }

        .nav-link.active {
          color: var(--primary);
          background-color: rgb(37 99 235 / 0.1);
        }

        .navbar-actions {
          display: flex;
          align-items: center;
          gap: var(--space-4);
        }

        .user-role {
          font-size: 0.75rem;
          font-weight: 500;
          color: var(--gray-500);
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .mobile-menu-btn {
          display: none;
          flex-direction: column;
          gap: 4px;
          background: none;
          border: none;
          cursor: pointer;
          padding: var(--space-2);
        }

        .mobile-menu-btn span {
          width: 20px;
          height: 2px;
          background-color: var(--gray-600);
          transition: all 0.2s ease;
        }

        .mobile-nav {
          display: none;
          flex-direction: column;
          padding: var(--space-4) 0;
          border-top: 1px solid var(--gray-200);
          background-color: var(--white);
        }

        .mobile-nav-link {
          padding: var(--space-3) 0;
          color: var(--gray-600);
          font-weight: 500;
          text-decoration: none;
          border-bottom: 1px solid var(--gray-100);
        }

        .mobile-nav-link:hover,
        .mobile-nav-link.active {
          color: var(--primary);
        }

        .mobile-nav-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-top: var(--space-4);
          margin-top: var(--space-4);
          border-top: 1px solid var(--gray-200);
        }

        @media (max-width: 768px) {
          .navbar-nav,
          .navbar-actions {
            display: none;
          }

          .mobile-menu-btn {
            display: flex;
          }

          .mobile-nav {
            display: flex;
          }
        }
      `}</style>
    </nav>
  );
};

export default Navbar;
