import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getAllDrives, deleteDrive } from "../../services/driveApi";

const AdminDrives = () => {
  const [drives, setDrives] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const navigate = useNavigate();
  const userRole = localStorage.getItem("role");

  useEffect(() => {
    fetchDrives();
  }, []);

  const fetchDrives = async () => {
    try {
      const data = await getAllDrives();
      setDrives(data.drives || []);
    } catch (error) {
      console.error("Error fetching drives:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, companyName) => {
    if (
      !window.confirm(
        `Are you sure you want to delete the drive for ${companyName}?`,
      )
    )
      return;

    try {
      await deleteDrive(id);
      setDrives(drives.filter((d) => d._id !== id));
    } catch (error) {
      alert("Error deleting drive");
    }
  };

  const filteredDrives = drives.filter((drive) => {
    const matchesSearch =
      drive.companyName.toLowerCase().includes(search.toLowerCase()) ||
      drive.jobRole.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "all" || drive.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status) => {
    const colors = {
      UPCOMING: "warning",
      ONGOING: "primary",
      COMPLETED: "success",
      CANCELLED: "error",
    };
    return colors[status] || "secondary";
  };

  const formatSalary = (salary) => {
    if (!salary) return "Not disclosed";
    const amount = parseInt(salary);
    if (amount >= 100000) {
      return `₹${(amount / 100000).toFixed(1)} LPA`;
    }
    return `₹${amount.toLocaleString()}`;
  };

  const formatDate = (date) => {
    if (!date) return "Not scheduled";
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading-container">
          <div className="loading"></div>
          <p>Loading drives...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      {/* Header */}
      <div className="page-header">
        <div className="header-content">
          <h1 className="page-title">Placement Drives</h1>
          <p className="page-subtitle">
            Manage and monitor all placement drives
          </p>
        </div>

        {userRole === "ADMIN" && (
          <button
            className="btn btn-primary"
            onClick={() => navigate("/admin/drives/create")}
          >
            ➕ Create New Drive
          </button>
        )}
      </div>

      {/* Stats Cards */}
      <div className="dashboard-grid">
        <div className="stats-card">
          <div className="stats-number">{drives.length}</div>
          <div className="stats-label">Total Drives</div>
        </div>
        <div className="stats-card">
          <div className="stats-number">
            {drives.filter((d) => d.status === "UPCOMING").length}
          </div>
          <div className="stats-label">Upcoming</div>
        </div>
        <div className="stats-card">
          <div className="stats-number">
            {drives.filter((d) => d.status === "ONGOING").length}
          </div>
          <div className="stats-label">Ongoing</div>
        </div>
        <div className="stats-card">
          <div className="stats-number">
            {drives.filter((d) => d.status === "COMPLETED").length}
          </div>
          <div className="stats-label">Completed</div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="search-section">
        <div className="search-bar">
          <div className="search-input-wrapper">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              className="search-input"
              placeholder="Search by company name or job role..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="filter-tabs">
          <button
            className={`filter-tab ${statusFilter === "all" ? "active" : ""}`}
            onClick={() => setStatusFilter("all")}
          >
            All ({drives.length})
          </button>
          <button
            className={`filter-tab ${statusFilter === "UPCOMING" ? "active" : ""}`}
            onClick={() => setStatusFilter("UPCOMING")}
          >
            Upcoming ({drives.filter((d) => d.status === "UPCOMING").length})
          </button>
          <button
            className={`filter-tab ${statusFilter === "ONGOING" ? "active" : ""}`}
            onClick={() => setStatusFilter("ONGOING")}
          >
            Ongoing ({drives.filter((d) => d.status === "ONGOING").length})
          </button>
          <button
            className={`filter-tab ${statusFilter === "COMPLETED" ? "active" : ""}`}
            onClick={() => setStatusFilter("COMPLETED")}
          >
            Completed ({drives.filter((d) => d.status === "COMPLETED").length})
          </button>
        </div>
      </div>

      {/* Drives List */}
      <div className="drives-content">
        <div className="results-header">
          <span className="results-count">
            {filteredDrives.length}{" "}
            {filteredDrives.length === 1 ? "drive" : "drives"} found
          </span>
        </div>

        {filteredDrives.length === 0 ? (
          <div className="no-results">
            <div className="no-results-icon">📋</div>
            <h3>No drives found</h3>
            <p>Try adjusting your search criteria or create a new drive.</p>
          </div>
        ) : (
          <div className="drives-list">
            {filteredDrives.map((drive) => (
              <div key={drive._id} className="drive-card">
                <div className="drive-header">
                  <div className="company-info">
                    <div className="company-logo">
                      {drive.companyName?.charAt(0).toUpperCase() || "C"}
                    </div>
                    <div className="drive-details">
                      <h3 className="drive-title">{drive.jobRole}</h3>
                      <p className="company-name">{drive.companyName}</p>
                      <div className="drive-meta">
                        <span className="location">
                          📍{" "}
                          {Array.isArray(drive.location)
                            ? drive.location.join(", ")
                            : drive.location || "Location not specified"}
                        </span>
                        <span className="drive-date">
                          📅 {formatDate(drive.driveDate)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="drive-status">
                    <span
                      className={`badge badge-${getStatusColor(drive.status)}`}
                    >
                      {drive.status}
                    </span>
                  </div>
                </div>

                <div className="drive-content">
                  <div className="drive-info-grid">
                    <div className="info-item">
                      <span className="info-label">Salary:</span>
                      <span className="info-value salary">
                        {formatSalary(drive.salaryPackage)}
                      </span>
                    </div>

                    {drive.eligibility?.minCGPA && (
                      <div className="info-item">
                        <span className="info-label">Min CGPA:</span>
                        <span className="info-value">
                          {drive.eligibility.minCGPA}
                        </span>
                      </div>
                    )}

                    <div className="info-item">
                      <span className="info-label">Job Type:</span>
                      <span className="info-value">
                        {drive.jobType?.replace("_", " ") || "Full Time"}
                      </span>
                    </div>

                    {drive.eligibility?.passoutYear && (
                      <div className="info-item">
                        <span className="info-label">Passout Year:</span>
                        <span className="info-value">
                          {drive.eligibility.passoutYear}
                        </span>
                      </div>
                    )}
                  </div>

                  {drive.eligibility?.allowedBranches &&
                    drive.eligibility.allowedBranches.length > 0 && (
                      <div className="eligible-branches">
                        <span className="branches-label">
                          Eligible Branches:
                        </span>
                        <div className="branches-tags">
                          {drive.eligibility.allowedBranches.map(
                            (branch, index) => (
                              <span key={index} className="branch-tag">
                                {branch}
                              </span>
                            ),
                          )}
                        </div>
                      </div>
                    )}
                </div>

                <div className="drive-footer">
                  <div className="application-count">
                    {drive.applicationCount !== undefined && (
                      <span className="applicants">
                        👥 {drive.applicationCount} applicants
                      </span>
                    )}
                  </div>

                  <div className="action-buttons">
                    <button
                      className="btn btn-secondary"
                      onClick={() =>
                        navigate(`/admin/drives/${drive._id}/applications`)
                      }
                    >
                      View Applications
                    </button>

                    {userRole === "ADMIN" && (
                      <button
                        className="btn btn-danger"
                        onClick={() =>
                          handleDelete(drive._id, drive.companyName)
                        }
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <style>{`
        .header-content {
          flex: 1;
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

        .drives-list {
          display: flex;
          flex-direction: column;
          gap: var(--space-4);
        }

        .drive-card {
          background: var(--white);
          border: 1px solid var(--gray-200);
          border-radius: var(--radius-lg);
          padding: var(--space-6);
          transition: all 0.2s ease;
        }

        .drive-card:hover {
          box-shadow: var(--shadow-md);
          border-color: var(--primary);
        }

        .drive-header {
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

        .drive-details {
          flex: 1;
        }

        .drive-title {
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

        .drive-meta {
          display: flex;
          gap: var(--space-4);
          font-size: 0.875rem;
          color: var(--gray-500);
        }

        .drive-content {
          margin-bottom: var(--space-6);
        }

        .drive-info-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: var(--space-4);
          margin-bottom: var(--space-4);
        }

        .info-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .info-label {
          font-weight: 500;
          color: var(--gray-600);
        }

        .info-value {
          font-weight: 600;
          color: var(--gray-900);
        }

        .info-value.salary {
          color: var(--success);
        }

        .eligible-branches {
          padding-top: var(--space-4);
          border-top: 1px solid var(--gray-200);
        }

        .branches-label {
          font-weight: 500;
          color: var(--gray-700);
          margin-bottom: var(--space-2);
          display: block;
        }

        .branches-tags {
          display: flex;
          gap: var(--space-2);
          flex-wrap: wrap;
        }

        .branch-tag {
          background: var(--gray-100);
          color: var(--gray-700);
          padding: var(--space-1) var(--space-3);
          border-radius: var(--radius-sm);
          font-size: 0.75rem;
          font-weight: 500;
        }

        .drive-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-top: var(--space-4);
          border-top: 1px solid var(--gray-200);
        }

        .applicants {
          color: var(--gray-600);
          font-size: 0.875rem;
        }

        .action-buttons {
          display: flex;
          gap: var(--space-3);
        }

        @media (max-width: 768px) {
          .page-header {
            flex-direction: column;
            gap: var(--space-4);
            align-items: stretch;
          }

          .drive-card {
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

          .drive-meta {
            flex-direction: column;
            gap: var(--space-1);
          }

          .drive-info-grid {
            grid-template-columns: 1fr;
          }

          .drive-footer {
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

export default AdminDrives;
