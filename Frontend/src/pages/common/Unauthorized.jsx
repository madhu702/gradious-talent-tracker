import { useNavigate } from "react-router-dom";

const Unauthorized = () => {
  const navigate = useNavigate();

  return (
    <div className="error-container">
      <div className="error-content">
        <div className="error-icon">🔒</div>
        <h1 className="error-title">Access Denied</h1>
        <p className="error-description">
          You don't have permission to access this page. Please contact your
          administrator if you believe this is an error.
        </p>
        <div className="error-actions">
          <button
            onClick={() => navigate("/")}
            className="btn btn-primary"
          >
            Go to Login
          </button>
          <button
            onClick={() => window.history.back()}
            className="btn btn-secondary"
          >
            Go Back
          </button>
        </div>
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
          font-size: 4rem;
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

        .error-actions {
          display: flex;
          gap: var(--space-3);
          justify-content: center;
          flex-wrap: wrap;
        }
      `}</style>
    </div>
  );
};

export default Unauthorized;
