import React from 'react';
import Icon from '@components/Icon';

/* ===================== Topbar ===================== */
const Topbar = ({ crumbs }) => (
  <div className="topbar">
    <div className="crumbs">
      <Icon name="dashboard" size={14} />
      {crumbs.map((c, i) => (
        <React.Fragment key={i}>
          {i > 0 && <span className="sep">›</span>}
          {i === crumbs.length - 1 ? <b>{c}</b> : <span>{c}</span>}
        </React.Fragment>
      ))}
    </div>
    <div className="tb-spacer" />
    <div className="tb-pill">
      <span className="pulse"></span>pipeline healthy
    </div>
    <div className="tb-search">
      <Icon name="search" />
      <input placeholder="Search FW-id, requester, host…" />
    </div>
    <button className="btn btn-ghost btn-sm" title="Alerts"><Icon name="bell" /></button>
  </div>
);

export default Topbar;
