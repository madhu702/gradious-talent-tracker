import { useEffect, useState } from "react";
import axios from "axios";

const VITE_API_URL = import.meta.env.VITE_API_URL;

export default function StudentNotifications() {
  const token = localStorage.getItem("token");
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }

    const fetchNotifications = async () => {
      try {
        const res = await axios.get(
          `${VITE_API_URL}/student/notifications`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        // Sort newest first
        const sortedData = res.data.sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );

        setNotifications(sortedData);
      } catch (err) {
        console.error("Failed to fetch notifications", err);
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
  }, [token]);

  // Format timestamp to relative time
  const formatTimestamp = (date) => {
    const now = new Date();
    const notificationDate = new Date(date);
    const diffInSeconds = Math.floor((now - notificationDate) / 1000);

    if (diffInSeconds < 60) {
      return "Just now";
    } else if (diffInSeconds < 3600) {
      const minutes = Math.floor(diffInSeconds / 60);
      return `${minutes} ${minutes === 1 ? "minute" : "minutes"} ago`;
    } else if (diffInSeconds < 86400) {
      const hours = Math.floor(diffInSeconds / 3600);
      return `${hours} ${hours === 1 ? "hour" : "hours"} ago`;
    } else if (diffInSeconds < 604800) {
      const days = Math.floor(diffInSeconds / 86400);
      return `${days} ${days === 1 ? "day" : "days"} ago`;
    } else {
      return notificationDate.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: notificationDate.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
      });
    }
  };

  // Mark notification as read
  const markAsRead = async (notificationId) => {
    try {
      await axios.patch(
        `${VITE_API_URL}/student/notifications/${notificationId}/read`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      // Update local state
      setNotifications((prev) =>
        prev.map((n) =>
          n._id === notificationId
            ? {
                ...n,
                recipients: n.recipients.map((r) => ({ ...r, isRead: true })),
              }
            : n
        )
      );
    } catch (err) {
      console.error("Failed to mark notification as read", err);
    }
  };

  if (loading) {
    return (
      <div className="notifications-container">
        <div className="notifications-header">
          <h1>Notifications</h1>
        </div>
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading notifications...</p>
        </div>
      </div>
    );
  }

  if (!notifications.length) {
    return (
      <div className="notifications-container">
        <div className="notifications-header">
          {/* <h1>Notifications</h1> */}
        </div>
        <div className="empty-state">
          {/* <div className="empty-icon">🔔</div> */}
          <h3>No notifications yet</h3>
          <p>When you receive updates, they'll appear here</p>
        </div>
      </div>
    );
  }

  const unreadCount = notifications.filter((n) =>
    n.recipients.some((r) => !r.isRead)
  ).length;

  return (
    <div className="notifications-container">
      <div className="notifications-header">
        <div>
          <h1>Notifications</h1>
          {unreadCount > 0 && (
            <span className="unread-badge">{unreadCount} unread</span>
          )}
        </div>
      </div>

      <div className="notifications-list">
        {notifications.map((notification) => {
          const isUnread = notification.recipients.some((r) => !r.isRead);

          return (
            <div
              key={notification._id}
              className={`notification-card ${isUnread ? "unread" : ""}`}
              onClick={() => isUnread && markAsRead(notification._id)}
            >
              <div className="notification-indicator">
                {isUnread && <div className="unread-dot"></div>}
              </div>

              <div className="notification-content">
                <p className="notification-message">{notification.message}</p>
                <span className="notification-time">
                  {formatTimestamp(notification.createdAt)}
                </span>
              </div>

              {isUnread && (
                <div className="notification-actions">
                  <button
                    className="mark-read-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      markAsRead(notification._id);
                    }}
                    title="Mark as read"
                  >
                    ✓
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <style>{`
        .notifications-container {
          max-width: 800px;
          margin: 0 auto;
          padding: var(--space-6);
        }

        .notifications-header {
          margin-bottom: var(--space-6);
        }

        .notifications-header h1 {
          font-size: var(--font-size-3xl);
          font-weight: 700;
          color: var(--gray-900);
          margin: 0 0 var(--space-2) 0;
        }

        .unread-badge {
          display: inline-block;
          background-color: var(--primary-100);
          color: var(--primary-700);
          padding: var(--space-1) var(--space-3);
          border-radius: var(--radius-xl);
          font-size: var(--font-size-sm);
          font-weight: 500;
        }

        .notifications-list {
          display: flex;
          flex-direction: column;
          gap: var(--space-3);
        }

        .notification-card {
          display: flex;
          align-items: flex-start;
          gap: var(--space-4);
          background: white;
          border: 1px solid var(--gray-200);
          border-radius: var(--radius-lg);
          padding: var(--space-4);
          transition: all 0.2s ease;
          cursor: pointer;
        }

        .notification-card:hover {
          border-color: var(--gray-300);
          box-shadow: var(--shadow-sm);
          transform: translateY(-1px);
        }

        .notification-card.unread {
          background: var(--primary-50);
          border-color: var(--primary-200);
        }

        .notification-card.unread:hover {
          background: var(--primary-100);
          border-color: var(--primary-300);
        }

        .notification-indicator {
          flex-shrink: 0;
          width: 8px;
          padding-top: var(--space-1);
        }

        .unread-dot {
          width: 8px;
          height: 8px;
          background-color: var(--primary-600);
          border-radius: 50%;
        }

        .notification-content {
          flex: 1;
          min-width: 0;
        }

        .notification-message {
          font-size: var(--font-size-base);
          color: var(--gray-800);
          line-height: 1.5;
          margin: 0 0 var(--space-2) 0;
        }

        .notification-time {
          font-size: var(--font-size-sm);
          color: var(--gray-500);
        }

        .notification-actions {
          flex-shrink: 0;
        }

        .mark-read-btn {
          width: 32px;
          height: 32px;
          border: none;
          background: var(--primary-100);
          color: var(--primary-600);
          border-radius: var(--radius-md);
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: var(--font-size-lg);
          transition: all 0.2s ease;
        }

        .mark-read-btn:hover {
          background: var(--primary-200);
          transform: scale(1.05);
        }

        .loading-state,
        .empty-state {
          text-align: center;
          padding: var(--space-16) var(--space-4);
        }

        .loading-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: var(--space-4);
        }

        .empty-state {
          background: white;
          border: 1px solid var(--gray-200);
          border-radius: var(--radius-xl);
        }

        .empty-icon {
          font-size: 4rem;
          margin-bottom: var(--space-4);
          opacity: 0.5;
        }

        .empty-state h3 {
          font-size: var(--font-size-xl);
          color: var(--gray-900);
          margin: 0 0 var(--space-2) 0;
        }

        .empty-state p {
          font-size: var(--font-size-base);
          color: var(--gray-500);
          margin: 0;
        }

        /* Mobile Responsive */
        @media (max-width: 768px) {
          .notifications-container {
            padding: var(--space-4);
          }

          .notifications-header h1 {
            font-size: var(--font-size-2xl);
          }

          .notification-card {
            padding: var(--space-3);
            gap: var(--space-3);
          }

          .notification-message {
            font-size: var(--font-size-sm);
          }

          .notification-time {
            font-size: var(--font-size-xs);
          }

          .mark-read-btn {
            width: 28px;
            height: 28px;
            font-size: var(--font-size-base);
          }
        }

        @media (max-width: 480px) {
          .notifications-container {
            padding: var(--space-3);
          }

          .notification-card {
            gap: var(--space-2);
          }

          .notification-indicator {
            width: 6px;
          }

          .unread-dot {
            width: 6px;
            height: 6px;
          }
        }
      `}</style>
    </div>
  );
}
