import React from 'react';
import './SkeletonLoader.css';

export const TaskSkeleton = () => (
      <div className="skeleton-card">
            <div className="skeleton-image pulse"></div>
            <div className="skeleton-content">
                  <div className="skeleton-title pulse"></div>
                  <div className="skeleton-text pulse"></div>
                  <div className="skeleton-text short pulse"></div>
                  <div className="skeleton-footer">
                        <div className="skeleton-avatar pulse"></div>
                        <div className="skeleton-button pulse"></div>
                  </div>
            </div>
      </div>
);

export const TableSkeleton = ({ rows = 5 }) => (
      <div className="skeleton-table">
            <div className="skeleton-table-header pulse"></div>
            {[...Array(rows)].map((_, i) => (
                  <div key={i} className="skeleton-table-row pulse"></div>
            ))}
      </div>
);

export default TaskSkeleton;
