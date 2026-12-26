import { useState } from "react";
import { useNavigate } from "react-router-dom";

const JobCard = ({
  job,
  onSave,
  onApply,
  isSaved = false,
  isApplied = false,
}) => {
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [applying, setApplying] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave(job._id);
    } finally {
      setSaving(false);
    }
  };

  const handleApply = async () => {
    setApplying(true);
    try {
      await onApply(job._id);
    } finally {
      setApplying(false);
    }
  };

  const formatSalary = (salary) => {
    if (!salary) return "Not disclosed";
    const amount = parseInt(salary);
    if (amount >= 100000) {
      return `₹${(amount / 100000).toFixed(1)} LPA`;
    }
    return `₹${amount.toLocaleString()}`;
  };

  const getJobTypeColor = (type) => {
    const colors = {
      FULL_TIME: "success",
      PART_TIME: "warning",
      INTERNSHIP: "primary",
      CONTRACT: "secondary",
      REMOTE: "primary",
    };
    return colors[type] || "secondary";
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

  return (
    <div className="job-card">
      <div className="job-header">
        <div className="company-info">
          <div className="company-logo">
            {job.companyName?.charAt(0).toUpperCase() || "C"}
          </div>
          <div className="job-title-info">
            <h3 className="job-title">{job.jobRole}</h3>
            <p className="company-name">{job.companyName}</p>
            <div className="job-meta">
              <span className="location">📍 {job.location}</span>
              <span className="posted-time">🕒 {timeAgo(job.createdAt)}</span>
            </div>
          </div>
        </div>

        <div className="job-actions">
          <button
            className={`save-btn ${isSaved ? "saved" : ""}`}
            onClick={handleSave}
            disabled={saving}
            title={isSaved ? "Remove from saved" : "Save job"}
          >
            {saving ? "⏳" : isSaved ? "❤️" : "🤍"}
          </button>
        </div>
      </div>

      <div className="job-details">
        <div className="job-tags">
          <span className={`badge badge-${getJobTypeColor(job.jobType)}`}>
            {job.jobType?.replace("_", " ") || "Full Time"}
          </span>
          {job.experience && (
            <span className="badge badge-secondary">
              {job.experience} experience
            </span>
          )}
          {job.minCgpa && (
            <span className="badge badge-warning">Min CGPA: {job.minCgpa}</span>
          )}
        </div>

        <div className="salary-info">
          <span className="salary">{formatSalary(job.salaryPackage)}</span>
          {job.salaryPackage && <span className="salary-label">per annum</span>}
        </div>

        {job.description && (
          <p className="job-description">
            {job.description.length > 150
              ? `${job.description.substring(0, 150)}...`
              : job.description}
          </p>
        )}

        {job.requiredSkills && job.requiredSkills.length > 0 && (
          <div className="skills-section">
            <span className="skills-label">Skills:</span>
            <div className="skills-list">
              {job.requiredSkills.slice(0, 5).map((skill, index) => (
                <span key={index} className="skill-tag">
                  {skill}
                </span>
              ))}
              {job.requiredSkills.length > 5 && (
                <span className="skill-tag more">
                  +{job.requiredSkills.length - 5} more
                </span>
              )}
            </div>
          </div>
        )}

        {job.eligibleBranches && job.eligibleBranches.length > 0 && (
          <div className="branches-info">
            <span className="branches-label">Eligible:</span>
            <span className="branches-text">
              {job.eligibleBranches.join(", ")}
            </span>
          </div>
        )}
      </div>

      <div className="job-footer">
        <div className="application-info">
          {job.applicationCount && (
            <span className="applicants">
              👥 {job.applicationCount} applicants
            </span>
          )}
          {job.deadline && (
            <span className="deadline">
              ⏰ Apply by {new Date(job.deadline).toLocaleDateString()}
            </span>
          )}
        </div>

        <div className="action-buttons">
          <button
            className="btn btn-secondary"
            onClick={() => navigate(`/student/drives/${job._id}`)}
          >
            View Details
          </button>

          {isApplied ? (
            <button className="btn btn-success" disabled>
              ✅ Applied
            </button>
          ) : (
            <button
              className="btn btn-primary"
              onClick={handleApply}
              disabled={applying}
            >
              {applying ? "Applying..." : "Apply Now"}
            </button>
          )}
        </div>
      </div>

      <style>{`
        .job-card {
          background: var(--white);
          border: 1px solid var(--gray-200);
          border-radius: var(--radius-lg);
          padding: var(--space-6);
          margin-bottom: var(--space-4);
          transition: all 0.2s ease;
          position: relative;
        }

        .job-card:hover {
          box-shadow: var(--shadow-md);
          border-color: var(--primary);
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

        .job-title-info {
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

        .job-actions {
          display: flex;
          gap: var(--space-2);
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

        .save-btn.saved {
          color: var(--error);
        }

        .job-details {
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

        .job-description {
          color: var(--gray-600);
          line-height: 1.6;
          margin-bottom: var(--space-4);
        }

        .skills-section {
          margin-bottom: var(--space-4);
        }

        .skills-label {
          font-weight: 500;
          color: var(--gray-700);
          margin-right: var(--space-2);
        }

        .skills-list {
          display: inline-flex;
          gap: var(--space-2);
          flex-wrap: wrap;
        }

        .skill-tag {
          background: var(--gray-100);
          color: var(--gray-700);
          padding: var(--space-1) var(--space-3);
          border-radius: var(--radius-sm);
          font-size: 0.75rem;
          font-weight: 500;
        }

        .skill-tag.more {
          background: var(--primary);
          color: var(--white);
        }

        .branches-info {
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

        .application-info {
          display: flex;
          gap: var(--space-4);
          font-size: 0.875rem;
          color: var(--gray-500);
        }

        .action-buttons {
          display: flex;
          gap: var(--space-3);
        }

        @media (max-width: 768px) {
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

          .job-title {
            font-size: 1.125rem;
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

export default JobCard;
