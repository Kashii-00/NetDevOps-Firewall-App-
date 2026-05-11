import React from 'react';
import Icon from '@components/Icon';

/* ===================== Sidebar ===================== */
const Sidebar = ({ counts, route, collapsed, onToggle }) => {
  const items = [
    { p: "/dashboard",     label: "Dashboard",       icon: "dashboard" },
    { p: "/submit-change", label: "Submit Change",   icon: "plus" },
    { p: "/requests",      label: "Change Requests", icon: "list", count: counts.total },
    { p: "/pipeline",      label: "Pipeline",        icon: "pipeline" },
    { p: "/approval",      label: "Approval Gate",   icon: "approval", count: counts.awaiting, hot: counts.awaiting > 0 },
    { p: "/rollback",      label: "Rollbacks",       icon: "rollback", count: counts.rolledback },
    { p: "/audit-log",     label: "Audit / History", icon: "audit" },
  ];
  return (
    <aside className="sidebar">
      <button className="sb-collapse-btn" onClick={onToggle} title={collapsed ? "Expand" : "Collapse"} aria-label="Toggle sidebar">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
      </button>
      <div className="sb-brand">
        <div className="sb-mark">pF</div>
        <div>
          <div className="sb-title">NetDevOps · Firewall</div>
          <div className="sb-sub">change-mgmt v0.7.3</div>
        </div>
      </div>
      <div className="sb-section">Workflow</div>
      <nav className="sb-nav">
        {items.map(it => (
          <a key={it.p} href={"#" + it.p}
             title={collapsed ? it.label : undefined}
             className={"sb-link " + (route.startsWith(it.p) ? "active" : "")}>
            <Icon name={it.icon} />
            <span>{it.label}</span>
            {it.count != null && it.count > 0 && (
              <span className="badge" style={{
                marginLeft:'auto',
                background: it.hot ? 'var(--apr-bg)' : '#243A5C',
                color:      it.hot ? 'var(--apr-fg)' : '#B7C8E8',
                borderColor:it.hot ? 'var(--apr-bd)' : 'transparent',
                padding: '1px 7px', fontSize: 11
              }}>
                {it.count}
              </span>
            )}
          </a>
        ))}
      </nav>
      <div className="sb-section">Environment</div>
      <div className="sb-env" style={{padding: '0 14px', flexDirection:'column', gap:6}}>
        <div className="row" style={{justifyContent:'space-between', fontSize:12}}>
          <span style={{color:'#7C89A4'}}>lab pfSense</span>
          <span className="mono" style={{color:'#6FD192'}}>● online</span>
        </div>
        <div className="row" style={{justifyContent:'space-between', fontSize:12}}>
          <span style={{color:'#7C89A4'}}>prod pfSense</span>
          <span className="mono" style={{color:'#6FD192'}}>● online</span>
        </div>
        <div className="row" style={{justifyContent:'space-between', fontSize:12}}>
          <span style={{color:'#7C89A4'}}>git origin</span>
          <span className="mono" style={{color:'#80B0F0'}}>main @ 8a9c2f1</span>
        </div>
      </div>
      <div className="sb-footer">
        <div className="sb-avatar">AM</div>
        <div className="sb-user">
          <b>Aisha Mensah</b>
          <span>Network Ops · submitter</span>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
