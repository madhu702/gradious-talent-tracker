import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

const StudentHome = () => {
  const [drives, setDrives] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [applyingId, setApplyingId] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    fetchDrives();
  }, []);

  const fetchDrives = async () => {
    try {
      const [drivesRes, appliedRes] = await Promise.all([
        api.get("/m1/drives"),
        api.get("/student/applications"),
      ]);

      const appliedDriveIds = (appliedRes.data || []).map(
        (app) => app.driveId?._id,
      );

      const formatted = (drivesRes.data.drives || []).map((d) => ({
        ...d,
        isApplied: appliedDriveIds.includes(d._id),
        isSaved: false,
      }));

      setDrives(formatted);
    } catch (err) {
      console.error("Error fetching drives", err);
    } finally {
      setLoading(false);
    }
  };

  const toggleSave = (id) => {
    setDrives((prev) =>
      prev.map((d) => (d._id === id ? { ...d, isSaved: !d.isSaved } : d)),
    );
  };

  const filteredDrives = drives.filter((drive) => {
    const matchesSearch =
      drive.jobRole.toLowerCase().includes(search.toLowerCase()) ||
      drive.companyName.toLowerCase().includes(search.toLowerCase());

    if (filter === "saved") return matchesSearch && drive.isSaved;
    if (filter === "applied") return matchesSearch && drive.isApplied;
    return matchesSearch;
  });

  const formatSalary = (salary) => {
    if (!salary) return "Not disclosed";
    const amount = parseInt(salary);
    if (amount >= 100000) {
      return `₹${(amount / 100000).toFixed(1)} LPA`;
    }
    return `₹${amount.toLocaleString()}`;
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

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading-container">
          <div className="loading"></div>
          <p>Loading available positions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      {/* Header Section */}
      <div className="jobs-header">
        <div className="header-content">
          <h1 className="page-title">Find Your Next Opportunity</h1>
          <p className="page-subtitle">
            Discover {drives.length} placement opportunities from top companies
          </p>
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
              placeholder="Search by job title, company, or keywords..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="filter-tabs">
          <button
            className={`filter-tab ${filter === "all" ? "active" : ""}`}
            onClick={() => setFilter("all")}
          >
            All Jobs ({drives.length})
          </button>
          <button
            className={`filter-tab ${filter === "saved" ? "active" : ""}`}
            onClick={() => setFilter("saved")}
          >
            Saved ({drives.filter((d) => d.isSaved).length})
          </button>
          <button
            className={`filter-tab ${filter === "applied" ? "active" : ""}`}
            onClick={() => setFilter("applied")}
          >
            Applied ({drives.filter((d) => d.isApplied).length})
          </button>
        </div>
      </div>

      {/* Results */}
      <div className="jobs-content">
        <div className="results-header">
          <span className="results-count">
            {filteredDrives.length}{" "}
            {filteredDrives.length === 1 ? "job" : "jobs"} found
          </span>
        </div>

        {filteredDrives.length === 0 ? (
          <div className="no-results">
            <div className="no-results-icon">🔍</div>
            <h3>No jobs found</h3>
            <p>
              Try adjusting your search criteria or check back later for new
              opportunities.
            </p>
          </div>
        ) : (
          <div className="jobs-list">
            {filteredDrives.map((drive) => (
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
                        <span className="location">
                          📍{" "}
                          {Array.isArray(drive.location)
                            ? drive.location.join(", ")
                            : drive.location || "Location not specified"}
                        </span>
                        <span className="posted-time">
                          🕒 {timeAgo(drive.createdAt)}
                        </span>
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

                  {drive.eligibleBranches &&
                    drive.eligibleBranches.length > 0 && (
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
                    {drive.isApplied && (
                      <span className="applied-badge">✅ Applied</span>
                    )}
                  </div>

                  <div className="action-buttons">
                    <button
                      className="btn btn-secondary"
                      onClick={() => navigate(`/student/drives/${drive._id}`)}
                    >
                      View Details
                    </button>

                    {drive.isApplied ? (
                      <button className="btn btn-applied" disabled>
                        Applied
                      </button>
                    ) : (
                      <button
                        className="btn btn-primary"
                        disabled={drive.isApplied || applyingId === drive._id}
                        onClick={async (e) => {
                          e.stopPropagation();
                          try {
                            setApplyingId(drive._id);
                            await api.post(
                              `/student/drives/${drive._id}/apply`,
                            );
                            await fetchDrives();
                          } catch (err) {
                            alert("Failed to apply");
                          } finally {
                            setApplyingId(null);
                          }
                        }}
                      >
                        {drive.isApplied
                          ? "Applied"
                          : applyingId === drive._id
                            ? "Applying..."
                            : "Apply Now"}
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

export default StudentHome;
