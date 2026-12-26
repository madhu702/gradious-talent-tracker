import { useNavigate } from "react-router-dom";

const NotFound = () => {
  const navigate = useNavigate();
  const role = localStorage.getItem("role");

  const handleGoHome = () => {
    if (role === "ADMIN") {
      navigate("/admin/dashboard");
    } else if (role === "STUDENT") {
      navigate("/student/dashboard");
    } else {
      navigate("/");
    }
  };

  return (
    <div className="error-container">
      <div className="error-content">
        <div className="error-icon">404</div>
        <h1 className="error-title">Page Not Found</h1>
        <p className="error-description">
          The page you are looking for doesn't exist or has been moved.
        </p>
        <button onClick={handleGoHome} className="btn btn-primary">
          Go Home
        </button>
      </div>

      <style>{`
        .error-container {
          min-height: 60vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: var(--space-8);
        }

        .error-content {
          text-align: center;
          max-width: 500px;
        }

        .error-icon {
          font-size: 6rem;
          font-weight: 700;
          color: var(--gray-300);
          margin-bottom: var(--space-4);
        }

        .error-title {
          font-size: 2rem;
          font-weight: 700;
          color: var(--gray-900);
          margin-bottom: var(--space-3);
        }

        .error-description {
          color: var(--gray-600);
          font-size: 1.125rem;
          margin-bottom: var(--space-6);
        }
      `}</style>
    </div>
  );
};

export default NotFound;
