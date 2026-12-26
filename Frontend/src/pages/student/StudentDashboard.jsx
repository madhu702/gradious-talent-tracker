import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api"; 
import socket from "../../services/socket";
const VITE_API_URL = import.meta.env.VITE_API_URL;
import axios from "axios";
const token = localStorage.getItem("token");

const StudentDashboard = () => {
  
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [topDrives, setTopDrives] = useState([]);
  const [applyingId, setApplyingId] = useState(null);

  const navigate = useNavigate();
  const studentId = localStorage.getItem("studentId");

useEffect(() => {
  if (!studentId) return;

  socket.connect();
  // socket.emit("register", studentId);
  socket.on("connect", () => {
    console.log("Connected:", socket.id);

    socket.emit("register", studentId);
  });

  const fetchNotifications = async () => {
    try {
      const res = await axios.get(`${VITE_API_URL}/student/${studentId}/notifications`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = res.data || [];
      setNotifications(data);

      const unread = data.filter((n) =>
        n.recipients.some((r) => r.studentId === studentId && !r.isRead)
      ).length;
      setUnreadCount(unread);
    } catch (err) {
      console.error("Failed to fetch notifications:", err);
    }
  };

  const fetchTopDrives = async () => {
    try {
      const [drivesRes, appliedRes] = await Promise.all([
        axios.get(`${VITE_API_URL}/m1/drives`),
        axios.get(`${VITE_API_URL}/student/applications`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      const appliedDriveIds = (appliedRes.data || []).map(
        (app) => app.driveId?._id
      );

      const formatted = (drivesRes.data.drives || [])
        .map((d) => ({
          ...d,
          isApplied: appliedDriveIds.includes(d._id),
          isSaved: false,
        }))
        .slice(0, 2); // Only top 2 drives
     
      setTopDrives(formatted);
    } catch (err) {
      console.error("Error fetching top drives", err);
    }
  };

//   const fetchTopDrives = async () => {
//   try {
//     const [drivesRes, appliedRes] = await Promise.all([
//       axios.get(`${VITE_API_URL}/m1/drives`, {
//         headers: { Authorization: `Bearer ${token}` },
//       }),
//       axios.get(`${VITE_API_URL}/student/applications`, {
//         headers: { Authorization: `Bearer ${token}` },
//       }),
//     ]);

//     const appliedDriveIds = (appliedRes.data || [])
//       .filter(app => app.driveId)
//       .map(app => app.driveId._id);

//     const formatted = (drivesRes.data.drives || [])
//       .map((d) => ({
//         ...d,
//         isApplied: appliedDriveIds.includes(d._id),
//         isSaved: false,
//       }))
//       .slice(0, 2); // Top 2 drives

//     console.log("Formatted Top Drives:", formatted);
//     setTopDrives(formatted);
//   } catch (err) {
//     console.error("Error fetching top drives", err);
//   }
// };

  fetchNotifications();
  fetchTopDrives();

  socket.on("new_notification", (data) => {
    const isRecipient = data.recipients.some(
      (r) => r.studentId === studentId
    );
    if (!isRecipient) return;

    setNotifications((prev) => [data, ...prev]);
    setUnreadCount((prev) => prev + 1);
  });

  return () => {
    socket.off("new_notification");
    socket.disconnect();
  };
}, [studentId, token]);

 const formatSalary = (salary) => {
    if (!salary) return "Not disclosed";
    const amount = parseInt(salary);
    if (amount >= 100000) {
      return `₹${(amount / 100000).toFixed(1)} LPA`;
    }
    return `₹${amount.toLocaleString()}`;
  };


const toggleSave = (driveId) => {
  setTopDrives((prev) =>
    prev.map((d) =>
      d._id === driveId ? { ...d, isSaved: !d.isSaved } : d
    )
  );
};

  const timeAgo = (date) => {
    const now = new Date();
    const posted = new Date(date);
    const diffTime = Math.abs(now - posted);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays === 1) return "1 day ago";
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.ceil(diffDays / 7)} weeks ago`;
    return `${Math.ceil(diffDays / 30)} months ago`;
  };

  const handleApply = async (driveId) => {
    try {
      setApplyingId(driveId);
      await api.post(`/student/drives/${driveId}/apply`);
      // refresh topDrives to show applied status
      const updated = topDrives.map((d) =>
        d._id === driveId ? { ...d, isApplied: true } : d
      );
      setTopDrives(updated);
    } catch (err) {
      alert("Failed to apply");
      console.error(err);
    } finally {
      setApplyingId(null);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">Student Dashboard</h1>
        <p className="page-subtitle">Manage your placement journey</p>
      </div>

      <div className="dashboard-grid">
        <div className="stats-card">
          <div className="stats-number">{notifications.length}</div>
          <div className="stats-label">Total Notifications</div>
        </div>
        <div className="stats-card">
          <div className="stats-number">{unreadCount}</div>
          <div className="stats-label">Unread Messages</div>
        </div>
      </div>

      {/* Top 2 Drives - same UI as StudentHome */}
      <div className="jobs-list" style={{ marginTop: "30px" }}>
        <h2 style={{ marginBottom: "20px" }}>Top Opportunities</h2>
        {topDrives.map((drive) => (
          <div key={drive._id} className="job-card">
            <div className="job-header">
              <div className="company-info">
                <div className="company-logo">
                  {drive.companyName?.charAt(0).toUpperCase() || "C"}
                </div>
                <div className="job-details">
                  <h3 className="job-title">{drive.jobRole}</h3>
                  <p className="company-name">{drive.companyName}</p>
                  <div className="job-meta">
                    <span>
                      📍{" "}
                      {Array.isArray(drive.location)
                        ? drive.location.join(", ")
                        : drive.location || "Location not specified"}
                    </span>
                    <span>🕒 {timeAgo(drive.createdAt)}</span>
                  </div>
                </div>
              </div>

              <div className="job-actions">
                <button
                  className={`save-btn ${drive.isSaved ? "saved" : ""}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleSave(drive._id);
                  }}
                  title={drive.isSaved ? "Remove from saved" : "Save job"}
                >
                  {drive.isSaved ? "❤️" : "🤍"}
                </button>
              </div>
            </div>

            <div className="job-content">
              <div className="job-tags">
                <span className="badge badge-primary">
                  {drive.jobType?.replace("_", " ") || "Full Time"}
                </span>
                {drive.minCgpa && (
                  <span className="badge badge-warning">
                    Min CGPA: {drive.minCgpa}
                  </span>
                )}
              </div>

 <div className="salary-info">
                    <span className="salary">
                      {formatSalary(drive.salaryPackage)}
                    </span>
                    {drive.salaryPackage && (
                      <span className="salary-label">per annum</span>
                    )}
                  </div>

              {drive.eligibleBranches?.length > 0 && (
                <div className="eligible-branches">
                  <span className="branches-label">Eligible for:</span>
                  <span className="branches-text">
                    {drive.eligibleBranches.join(", ")}
                  </span>
                </div>
              )}
            </div>

            <div className="job-footer">
              <div className="application-status">
                {drive.isApplied && <span className="applied-badge">✅ Applied</span>}
              </div>
              <div className="action-buttons">
                <button
                  className="btn btn-secondary"
                  onClick={() => navigate(`/student/drives/${drive._id}`)}
                >
                  View Details
                </button>
                <button
                  className={`btn ${drive.isApplied ? 'btn-applied' : 'btn-primary'}`}
                  disabled={drive.isApplied || applyingId === drive._id}
                  onClick={() => handleApply(drive._id)}
                >
                  {drive.isApplied
                    ? "Applied"
                    : applyingId === drive._id
                    ? "Applying..."
                    : "Apply Now"}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <button
        className="btn btn-outline"
        onClick={() => navigate("/student/home")}
        style={{ marginTop: "15px" }}
      >
        View All Drives →
      </button>

      <style>{`
        .dashboard-tabs {
          display: flex;
          gap: var(--space-2);
          margin-bottom: var(--space-8);
          border-bottom: 1px solid var(--gray-200);
          overflow-x: auto;
        }

        .tab-button {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          padding: var(--space-3) var(--space-4);
          background: none;
          border: none;
          color: var(--gray-600);
          font-weight: 500;
          cursor: pointer;
          border-bottom: 2px solid transparent;
          transition: all 0.2s ease;
          white-space: nowrap;
        }

        .tab-button:hover {
          color: var(--primary);
          background-color: var(--gray-50);
        }

        .tab-button.active {
          color: var(--primary);
          border-bottom-color: var(--primary);
        }

        .dashboard-content {
          background: var(--white);
          border-radius: var(--radius-lg);
          box-shadow: var(--shadow);
          padding: var(--space-6);
        }

        @media (max-width: 768px) {
          .dashboard-tabs {
            gap: var(--space-1);
          }

          .tab-button {
            padding: var(--space-2) var(--space-3);
            font-size: 0.875rem;
          }
        }
        .jobs-header {
          background: linear-gradient(135deg, var(--primary) 0%, #3b82f6 100%);
          color: var(--white);
          padding: var(--space-12) 0;
          margin: calc(-1 * var(--space-6)) calc(-1 * var(--space-4))
            var(--space-8) calc(-1 * var(--space-4));
          border-radius: 0 0 var(--radius-xl) var(--radius-xl);
        }

        .header-content {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 var(--space-4);
          text-align: center;
        }

        .search-section {
          background: var(--white);
          border-radius: var(--radius-lg);
          box-shadow: var(--shadow);
          padding: var(--space-6);
          margin-bottom: var(--space-6);
        }

        .search-bar {
          margin-bottom: var(--space-4);
        }

        .search-input-wrapper {
          position: relative;
          max-width: 600px;
          margin: 0 auto;
        }

        .search-icon {
          position: absolute;
          left: var(--space-4);
          top: 50%;
          transform: translateY(-50%);
          color: var(--gray-400);
          font-size: 1.25rem;
        }

        .search-input {
          width: 100%;
          padding: var(--space-4) var(--space-4) var(--space-4) var(--space-12);
          font-size: 1rem;
          border: 2px solid var(--gray-200);
          border-radius: var(--radius-lg);
          transition: border-color 0.2s ease;
        }

        .search-input:focus {
          outline: none;
          border-color: var(--primary);
          box-shadow: 0 0 0 3px rgb(37 99 235 / 0.1);
        }

        .filter-tabs {
          display: flex;
          gap: var(--space-2);
          justify-content: center;
          flex-wrap: wrap;
        }

        .filter-tab {
          padding: var(--space-3) var(--space-6);
          background: var(--gray-100);
          border: none;
          border-radius: var(--radius-lg);
          color: var(--gray-600);
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .filter-tab:hover {
          background: var(--gray-200);
        }

        .filter-tab.active {
          background: var(--primary);
          color: var(--white);
        }

        .results-header {
          margin-bottom: var(--space-6);
        }

        .results-count {
          color: var(--gray-600);
          font-weight: 500;
        }

        .no-results {
          text-align: center;
          padding: var(--space-16);
          color: var(--gray-500);
        }

        .no-results-icon {
          font-size: 4rem;
          margin-bottom: var(--space-4);
        }

        .jobs-list {
          display: flex;
          flex-direction: column;
          gap: var(--space-4);
        }

        .job-card {
          background: var(--white);
          border: 1px solid var(--gray-200);
          border-radius: var(--radius-lg);
          padding: var(--space-6);
          transition: all 0.2s ease;
          cursor: pointer;
        }

        .job-card:hover {
          box-shadow: var(--shadow-md);
          border-color: var(--primary);
          transform: translateY(-2px);
        }

        .job-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: var(--space-4);
        }

        .company-info {
          display: flex;
          gap: var(--space-4);
          flex: 1;
        }

        .company-logo {
          width: 60px;
          height: 60px;
          background: linear-gradient(135deg, var(--primary), #3b82f6);
          color: var(--white);
          border-radius: var(--radius);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.5rem;
          font-weight: 700;
          flex-shrink: 0;
        }

        .job-details {
          flex: 1;
        }

        .job-title {
          font-size: 1.25rem;
          font-weight: 600;
          color: var(--gray-900);
          margin: 0 0 var(--space-1) 0;
          line-height: 1.3;
        }

        .company-name {
          color: var(--gray-600);
          font-weight: 500;
          margin: 0 0 var(--space-2) 0;
        }

        .job-meta {
          display: flex;
          gap: var(--space-4);
          font-size: 0.875rem;
          color: var(--gray-500);
        }

        .save-btn {
          background: none;
          border: none;
          font-size: 1.5rem;
          cursor: pointer;
          padding: var(--space-2);
          border-radius: var(--radius);
          transition: all 0.2s ease;
        }

        .save-btn:hover {
          background: var(--gray-50);
        }

        .job-content {
          margin-bottom: var(--space-6);
        }

        .job-tags {
          display: flex;
          gap: var(--space-2);
          margin-bottom: var(--space-4);
          flex-wrap: wrap;
        }

        .salary-info {
          margin-bottom: var(--space-4);
        }

        .salary {
          font-size: 1.25rem;
          font-weight: 700;
          color: var(--success);
        }

        .salary-label {
          color: var(--gray-500);
          font-size: 0.875rem;
          margin-left: var(--space-2);
        }

        .eligible-branches {
          font-size: 0.875rem;
          color: var(--gray-600);
        }

        .branches-label {
          font-weight: 500;
          margin-right: var(--space-2);
        }

        .job-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-top: var(--space-4);
          border-top: 1px solid var(--gray-200);
        }

        .applied-badge {
          background: var(--primary-100);
          color: var(--primary-700);
          padding: var(--space-1) var(--space-3);
          border-radius: var(--radius-sm);
          font-size: 0.875rem;
          font-weight: 500;
          border: 1px solid var(--primary-200);
        }

        .action-buttons {
          display: flex;
          gap: var(--space-3);
        }

        .btn-applied {
          background: var(--primary-100);
          color: var(--primary-700);
          border: 1px solid var(--primary-200);
          cursor: not-allowed;
          opacity: 0.9;
        }

        .btn-applied:hover {
          background: var(--primary-100);
          transform: none;
        }

        @media (max-width: 768px) {
          .jobs-header {
            padding: var(--space-8) 0;
            margin: calc(-1 * var(--space-6)) calc(-1 * var(--space-3))
              var(--space-6) calc(-1 * var(--space-3));
          }

          .job-card {
            padding: var(--space-4);
          }

          .company-info {
            gap: var(--space-3);
          }

          .company-logo {
            width: 50px;
            height: 50px;
            font-size: 1.25rem;
          }

          .job-meta {
            flex-direction: column;
            gap: var(--space-1);
          }

          .job-footer {
            flex-direction: column;
            gap: var(--space-4);
            align-items: stretch;
          }

          .action-buttons {
            justify-content: stretch;
          }

          .action-buttons .btn {
            flex: 1;
          }
        }
      `}</style>
     </div>
  );
};

export default StudentDashboard;
