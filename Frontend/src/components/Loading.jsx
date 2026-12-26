const Loading = ({ size = "md", text = "Loading..." }) => {
  const sizeClasses = {
    sm: "w-4 h-4",
    md: "w-8 h-8",
    lg: "w-12 h-12",
  };

  return (
    <div className="loading-container">
      <div className={`loading ${size}`}></div>
      {text && <p className="loading-text">{text}</p>}

      <style>{`
        .loading-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: var(--space-3);
          padding: var(--space-8);
        }

        .loading.sm {
          width: 16px;
          height: 16px;
        }

        .loading.lg {
          width: 48px;
          height: 48px;
        }

        .loading-text {
          color: var(--gray-600);
          font-size: 0.875rem;
          margin: 0;
        }
      `}</style>
    </div>
  );
};

export default Loading;
