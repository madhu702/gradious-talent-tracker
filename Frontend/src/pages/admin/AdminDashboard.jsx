import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import api from "../../services/api";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalDrives: 0,
    totalStudents: 0,
    totalApplications: 0,
    activeDrives: 0,
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setStats({
        totalDrives: 12,
        totalStudents: 150,
        totalApplications: 89,
        activeDrives: 5,
      });
    } catch (error) {
      console.error("Failed to fetch stats:", error);
    }
  };

  const quickActions = [
    {
      title: "Create New Drive",
      description: "Add a new placement drive",
      path: "/admin/drives/create",
      icon: "➕",
      color: "primary",
    },
    {
      title: "Manage Drives",
      description: "View and edit existing drives",
      path: "/admin/drives",
      icon: "📋",
      color: "secondary",
    },
    {
      title: "Student Management",
      description: "Manage student accounts",
      path: "/admin/managestudents",
      icon: "👥",
      color: "success",
    },
    {
      title: "Notifications",
      description: "Send notifications to students",
      path: "/admin/notifications",
      icon: "🔔",
      color: "warning",
    },
  ];

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">Admin Dashboard</h1>
        <p className="page-subtitle">Placement Management Panel</p>
      </div>

      {/* Stats Overview */}
      <div className="dashboard-grid">
        <div className="stats-card">
          <div className="stats-number">{stats.totalDrives}</div>
          <div className="stats-label">Total Drives</div>
        </div>
        <div className="stats-card">
          <div className="stats-number">{stats.activeDrives}</div>
          <div className="stats-label">Active Drives</div>
        </div>
        <div className="stats-card">
          <div className="stats-number">{stats.totalStudents}</div>
          <div className="stats-label">Total Students</div>
        </div>
        <div className="stats-card">
          <div className="stats-number">{stats.totalApplications}</div>
          <div className="stats-label">Applications</div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <div className="card-header">
          <h3>Quick Actions</h3>
        </div>
        <div className="card-body">
          <div className="actions-grid">
            {quickActions.map((action, index) => (
              <Link key={index} to={action.path} className="action-card">
                <div className="action-icon">{action.icon}</div>
                <div className="action-content">
                  <h4 className="action-title">{action.title}</h4>
                  <p className="action-description">{action.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        .actions-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: var(--space-4);
        }

        .action-card {
          display: flex;
          align-items: center;
          gap: var(--space-4);
          padding: var(--space-4);
          border: 1px solid var(--gray-200);
          border-radius: var(--radius);
          text-decoration: none;
          color: inherit;
          transition: all 0.2s ease;
        }

        .action-card:hover {
          border-color: var(--primary);
          box-shadow: var(--shadow-md);
          transform: translateY(-2px);
          text-decoration: none;
        }

        .action-icon {
          font-size: 2rem;
          width: 60px;
          height: 60px;
          display: flex;
          align-items: center;
          justify-content: center;
          background-color: var(--gray-50);
          border-radius: var(--radius);
        }

        .action-content {
          flex: 1;
        }

        .action-title {
          font-size: 1.125rem;
          font-weight: 600;
          color: var(--gray-900);
          margin-bottom: var(--space-1);
        }

        .action-description {
          color: var(--gray-600);
          font-size: 0.875rem;
          margin: 0;
        }

        @media (max-width: 768px) {
          .actions-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default AdminDashboard;
