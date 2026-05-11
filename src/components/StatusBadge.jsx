import React from 'react';
import { STATUS_LABEL } from '@services/mockApi';

/* ===================== Status Badge ===================== */
const StatusBadge = ({ status, sm }) => {
  const lbl = STATUS_LABEL[status] || status;
  return (
    <span className={`badge badge-${status} ${sm ? 'badge-sm' : ''}`}>
      <span className="ic"></span>{lbl}
    </span>
  );
};

export default StatusBadge;
