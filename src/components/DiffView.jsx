import React from 'react';

/* ===================== Diff viewer (synthetic) ===================== */
const DiffView = ({ r }) => {
  const lines = [
    { k: 'ctx', l: '# /etc/pf.conf — managed by netdevops-firewall' },
    { k: 'ctx', l: '#' },
    { k: 'ctx', l: 'table <web-tier>     persist  { 10.42.18.0/24 }' },
    { k: 'ctx', l: 'table <finance-vlan> persist  { 10.42.50.0/24 }' },
    { k: 'ctx', l: '' },
    { k: 'del', l: `# (no rule existed previously matching ${r.srcLabel} → ${r.dstLabel}:${r.port})` },
    { k: 'add', l: `# ${r.id} · ${r.reason.split('\n')[0].slice(0,80)}` },
    { k: 'add', l: `${r.action === 'allow' ? 'pass' : 'block'} in quick on $int_if proto ${r.protocol} \\` },
    { k: 'add', l: `    from <${r.srcLabel}> to ${r.dst} port ${r.port} ${r.action==='allow'?'keep state':'no state'}` },
  ];
  return (
    <div className="diff">
      {lines.map((ln, i) => (
        <div key={i} className={`row ${ln.k}`}>
          <div className="gut">{ln.k === 'add' ? '+' : ln.k === 'del' ? '-' : i+1}</div>
          <div className="ln">{ln.l}</div>
        </div>
      ))}
    </div>
  );
};

export default DiffView;
