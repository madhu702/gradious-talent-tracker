import { useEffect, useState, useCallback } from "react";
import { useParams } from "react-router-dom";
import api from "../../services/api";
import socket from "../../services/socket";

const statusOrder = [
  "Applied",
  "Shortlisted",
  "Interview",
  "Selected",
];

const DriveDetails = () => {
  const { driveId } = useParams();

  const [drive, setDrive] = useState(null);
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [error, setError] = useState(null);

  const isExpired =
    drive?.driveDate && new Date(drive.driveDate) < new Date();

  // Fetch Drive Details
  const fetchDriveDetails = useCallback(async () => {
    try {
      const res = await api.get(`/m1/drives/${driveId}`);
      setDrive(res.data.driveFound);
    } catch (err) {
      console.error(err);
      setError("Failed to load drive details.");
    }
  }, [driveId]);

  // Fetch Application Status
  const fetchApplicationStatus = useCallback(async () => {
    try {
      const res = await api.get(`/student/drive/${driveId}/status`);
      setApplication(res.data);
    } catch (err) {
      setApplication(null);
    } finally {
      setLoading(false);
    }
  }, [driveId]);

  // Apply for Drive
  const handleApply = async () => {
    try {
      setApplying(true);
      await api.post(`/student/drives/${driveId}/apply`);
      await fetchApplicationStatus();
      alert("Applied successfully!");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to apply");
    } finally {
      setApplying(false);
    }
  };

  // Initial Load
  useEffect(() => {
    fetchDriveDetails();
    fetchApplicationStatus();
  }, [fetchDriveDetails, fetchApplicationStatus]);

  // Socket Listener
  useEffect(() => {
    const handleStatusUpdate = (data) => {
      if (data.application?.driveId === driveId) {
        setApplication(data.application);
      }
    };

    socket.on("application_status_updated", handleStatusUpdate);

    return () => {
      socket.off("application_status_updated", handleStatusUpdate);
    };
  }, [driveId]);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading drive details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <h3>{error}</h3>
      </div>
    );
  }

  if (!drive) {
    return (
      <div className="error-container">
        <h3>Drive not found</h3>
      </div>
    );
  }

  // Get current status index
  const currentStatusIndex = application
    ? statusOrder.indexOf(application.status)
    : -1;

  const isRejected = application?.status === "Rejected";
  
  // Determine which step was rejected at
  const rejectedAtIndex = isRejected ? currentStatusIndex : -1;

  return (
    <div className="drive-details-container">
      <div className="drive-card">
        {/* Company Header */}
        <div className="company-header">
          <div className="company-logo">
            {drive.companyName?.charAt(0).toUpperCase() || "C"}
          </div>
          <div className="company-info">
            <h1 className="company-name">{drive.companyName}</h1>
            <h2 className="job-role">{drive.jobRole}</h2>
          </div>
        </div>

        {/* Job Details */}
        <div className="job-details-section">
          <div className="detail-item">
            <span className="detail-label">📍 Location</span>
            <span className="detail-value">
              {Array.isArray(drive.location)
                ? drive.location.join(", ")
                : drive.location || "Not specified"}
            </span>
          </div>

          <div className="detail-item">
            <span className="detail-label">💼 Job Type</span>
            <span className="detail-value">
              {drive.jobType?.replace("_", " ") || "Full Time"}
            </span>
          </div>

          <div className="detail-item">
            <span className="detail-label">💰 Package</span>
            <span className="detail-value">
              {drive.salaryPackage || "Not disclosed"}
            </span>
          </div>

          <div className="detail-item">
            <span className="detail-label">📅 Drive Date</span>
            <span className="detail-value">
              {drive.driveDate
                ? new Date(drive.driveDate).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })
                : "Not specified"}
            </span>
          </div>

          <div className="detail-item">
            <span className="detail-label">📊 Status</span>
            <span className={`status-badge status-${drive.status?.toLowerCase()}`}>
              {drive.status}
            </span>
          </div>
        </div>

        {/* Application Status Tracker - Naukri Style */}
        {application && (
          <div className="status-tracker-section">
            <h3 className="section-title">Application Status</h3>

            <div className="status-tracker">
              {statusOrder.map((status, index) => {
                const isCompleted = currentStatusIndex >= index && !isRejected;
                const isCurrent = currentStatusIndex === index && !isRejected;
                const isRejectedHere = isRejected && index === 0; // Show rejection at Applied stage

                return (
                  <div key={status} className="status-step-wrapper">
                    {/* Status Step */}
                    <div className="status-step">
                      <div
                        className={`status-circle ${
                          isCompleted ? "completed" : ""
                        } ${isCurrent ? "current" : ""} ${
                          isRejectedHere ? "rejected" : ""
                        }`}
                      >
                        {isRejectedHere ? (
                          <span className="cross-mark">✕</span>
                        ) : isCompleted ? (
                          <span className="checkmark">✓</span>
                        ) : (
                          <span className="step-number">{index + 1}</span>
                        )}
                      </div>

                      <div className="status-info">
                        <div
                          className={`status-label ${
                            isCompleted ? "completed" : ""
                          } ${isRejectedHere ? "rejected" : ""}`}
                        >
                          {isRejectedHere ? "Rejected" : status}
                        </div>
                        {(isCurrent || isRejectedHere) && (
                          <div className="status-date">
                            {new Date(application.updatedAt).toLocaleDateString(
                              "en-US",
                              {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              }
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Arrow Connector */}
                    {index < statusOrder.length - 1 && (
                      <div
                        className={`status-arrow ${
                          isCompleted ? "completed" : ""
                        } ${isRejected ? "disabled" : ""}`}
                      >
                        <svg
                          width="24"
                          height="24"
                          viewBox="0 0 24 24"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            d="M5 12H19M19 12L12 5M19 12L12 19"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Current Status Message */}
            {!isRejected && (
              <div className="status-message">
                <div className="status-message-icon">ℹ️</div>
                <div className="status-message-text">
                  {currentStatusIndex === 0 && (
                    <p>
                      Your application has been submitted successfully. The
                      recruiter will review it soon.
                    </p>
                  )}
                  {currentStatusIndex === 1 && (
                    <p>
                      Congratulations! You've been shortlisted. Prepare for the
                      next round.
                    </p>
                  )}
                  {currentStatusIndex === 2 && (
                    <p>
                      You have an interview scheduled. Check your email for
                      details.
                    </p>
                  )}
                  {currentStatusIndex === 3 && (
                    <p>
                      🎉 Congratulations! You've been selected for this position.
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Rejected Status Message */}
            {isRejected && (
              <div className="status-message rejected-message">
                <div className="status-message-icon">❌</div>
                <div className="status-message-text">
                  <p>
                    <strong>Application Not Selected</strong>
                    <br />
                    Unfortunately, your application was not selected for this
                    position. Keep applying to other opportunities!
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Apply Button */}
        {!application && (
          <div className="apply-section">
            <button
              className={`apply-btn ${isExpired ? "disabled" : ""}`}
              onClick={handleApply}
              disabled={isExpired || applying}
            >
              {isExpired
                ? "Applications Closed"
                : applying
                ? "Applying..."
                : "Apply Now"}
            </button>
            {isExpired && (
              <p className="expired-message">
                The application deadline has passed
              </p>
            )}
          </div>
        )}
      </div>

      <style>{`
        .drive-details-container {
          max-width: 900px;
          margin: 0 auto;
          padding: var(--space-6);
        }

        .loading-container,
        .error-container {
          text-align: center;
          padding: var(--space-16);
        }

        .spinner {
          width: 40px;
          height: 40px;
          border: 4px solid var(--gray-200);
          border-top: 4px solid var(--primary-500);
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin: 0 auto var(--space-4);
        }

        @keyframes spin {
          0% {
            transform: rotate(0deg);
          }
          100% {
            transform: rotate(360deg);
          }
        }

        .drive-card {
          background: white;
          border-radius: var(--radius-xl);
          box-shadow: var(--shadow-lg);
          overflow: hidden;
        }

        .company-header {
          background: linear-gradient(135deg, #0a66c2 0%, #3b82f6 100%);
          color: white;
          padding: var(--space-8);
          display: flex;
          align-items: center;
          gap: var(--space-6);
        }

        .company-logo {
          width: 80px;
          height: 80px;
          background: rgba(255, 255, 255, 0.2);
          border-radius: var(--radius-xl);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 2rem;
          font-weight: 700;
          backdrop-filter: blur(10px);
        }

        .company-name {
          font-size: var(--font-size-3xl);
          font-weight: 700;
          margin: 0 0 var(--space-2) 0;
        }

        .job-role {
          font-size: var(--font-size-xl);
          font-weight: 500;
          margin: 0;
          opacity: 0.9;
        }

        .job-details-section {
          padding: var(--space-8);
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: var(--space-6);
          border-bottom: 1px solid var(--gray-200);
        }

        .detail-item {
          display: flex;
          flex-direction: column;
          gap: var(--space-2);
        }

        .detail-label {
          font-size: var(--font-size-sm);
          color: var(--gray-500);
          font-weight: 500;
        }

        .detail-value {
          font-size: var(--font-size-base);
          color: var(--gray-900);
          font-weight: 600;
        }

        .status-badge {
          display: inline-block;
          padding: var(--space-1) var(--space-3);
          border-radius: var(--radius-xl);
          font-size: var(--font-size-sm);
          font-weight: 600;
          text-transform: uppercase;
        }

        .status-upcoming {
          background: var(--warning-100);
          color: var(--warning-700);
        }

        .status-ongoing {
          background: var(--success-100);
          color: var(--success-700);
        }

        .status-completed {
          background: var(--gray-100);
          color: var(--gray-700);
        }

        .status-tracker-section {
          padding: var(--space-8);
        }

        .section-title {
          font-size: var(--font-size-2xl);
          font-weight: 700;
          color: var(--gray-900);
          margin: 0 0 var(--space-8) 0;
        }

        .status-tracker {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: var(--space-6);
          background: var(--gray-50);
          border-radius: var(--radius-xl);
          margin-bottom: var(--space-6);
        }

        .status-step-wrapper {
          display: flex;
          align-items: center;
          flex: 1;
        }

        .status-step {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: var(--space-3);
          flex: 1;
        }

        .status-circle {
          width: 50px;
          height: 50px;
          border-radius: 50%;
          background: white;
          border: 3px solid var(--gray-300);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: var(--font-size-lg);
          font-weight: 700;
          color: var(--gray-400);
          transition: all 0.3s ease;
        }

        .status-circle.completed {
          background: #0a66c2;
          border-color: #0a66c2;
          color: white;
        }

        .status-circle.rejected {
          background: #dc2626;
          border-color: #dc2626;
          color: white;
          animation: shake 0.5s ease;
        }

        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }

        .status-circle.current {
          border-color: #0a66c2;
          box-shadow: 0 0 0 4px rgba(10, 102, 194, 0.1);
          animation: pulse 2s infinite;
        }

        @keyframes pulse {
          0%,
          100% {
            box-shadow: 0 0 0 4px rgba(10, 102, 194, 0.1);
          }
          50% {
            box-shadow: 0 0 0 8px rgba(10, 102, 194, 0.05);
          }
        }

        .checkmark {
          font-size: 1.5rem;
        }

        .cross-mark {
          font-size: 1.5rem;
          font-weight: 900;
        }

        .step-number {
          font-size: 1.25rem;
        }

        .status-info {
          text-align: center;
        }

        .status-label {
          font-size: var(--font-size-sm);
          font-weight: 600;
          color: var(--gray-500);
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .status-label.completed {
          color: #0a66c2;
        }

        .status-label.rejected {
          color: #dc2626;
        }

        .status-date {
          font-size: var(--font-size-xs);
          color: var(--gray-400);
          margin-top: var(--space-1);
        }

        .status-arrow {
          color: var(--gray-300);
          margin: 0 var(--space-2);
          flex-shrink: 0;
          transition: color 0.3s ease;
        }

        .status-arrow.completed {
          color: #0a66c2;
        }

        .status-arrow.disabled {
          color: var(--gray-200);
        }

        .status-message {
          display: flex;
          gap: var(--space-4);
          padding: var(--space-4);
          background: var(--primary-50);
          border-left: 4px solid #0a66c2;
          border-radius: var(--radius-lg);
        }

        .status-message.rejected-message {
          background: var(--error-50);
          border-left-color: #dc2626;
        }

        .status-message-icon {
          font-size: 1.5rem;
          flex-shrink: 0;
        }

        .status-message-text {
          flex: 1;
        }

        .status-message-text p {
          margin: 0;
          color: var(--gray-700);
          line-height: 1.6;
        }

        .apply-section {
          padding: var(--space-8);
          text-align: center;
          border-top: 1px solid var(--gray-200);
        }

        .apply-btn {
          background: #0a66c2;
          color: white;
          border: none;
          padding: var(--space-4) var(--space-12);
          font-size: var(--font-size-lg);
          font-weight: 600;
          border-radius: var(--radius-lg);
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .apply-btn:hover:not(.disabled) {
          background: #094d92;
          transform: translateY(-2px);
          box-shadow: var(--shadow-lg);
        }

        .apply-btn.disabled {
          background: var(--gray-400);
          cursor: not-allowed;
        }

        .expired-message {
          margin-top: var(--space-3);
          color: var(--error-600);
          font-size: var(--font-size-sm);
        }

        @media (max-width: 768px) {
          .drive-details-container {
            padding: var(--space-4);
          }

          .company-header {
            flex-direction: column;
            text-align: center;
            padding: var(--space-6);
          }

          .company-logo {
            width: 60px;
            height: 60px;
            font-size: 1.5rem;
          }

          .company-name {
            font-size: var(--font-size-2xl);
          }

          .job-role {
            font-size: var(--font-size-lg);
          }

          .job-details-section {
            grid-template-columns: 1fr;
            padding: var(--space-6);
            gap: var(--space-4);
          }

          .status-tracker {
            flex-direction: column;
            gap: var(--space-4);
          }

          .status-step-wrapper {
            flex-direction: column;
            width: 100%;
          }

          .status-arrow {
            transform: rotate(90deg);
            margin: var(--space-2) 0;
          }

          .status-tracker-section {
            padding: var(--space-6);
          }

          .apply-section {
            padding: var(--space-6);
          }

          .apply-btn {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
};

export default DriveDetails;
