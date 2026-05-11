import React from 'react';

/* ===================== Evidence (test) cards ===================== */
const EvidenceLogCard = ({ tests }) => {
  if (!tests || !tests.length) return <div className="empty">No tests have been run for this change yet.</div>;
  return (
    <div className="cols-3">
      {tests.map((t, i) => {
        const cls = t.pass === true ? "badge-passed" : t.pass === false ? "badge-failed" : "badge-testing";
        const lbl = t.pass === true ? "PASS" : t.pass === false ? "FAIL" : "RUNNING";
        return (
          <div key={i} className="card" style={{ borderColor: t.pass===false ? 'var(--lab-bd)' : 'var(--line)', minWidth: 0 }}>
            <div className="card-h" style={{padding: '10px 14px'}}>
              <div className="row">
                <span className="mono" style={{fontSize:12.5, fontWeight:600, textTransform:'uppercase'}}>{t.name}</span>
              </div>
              <span className={`badge ${cls} badge-sm`}><span className="ic"></span>{lbl}</span>
            </div>
            <div className="card-b" style={{padding: '10px 14px', display:'flex', flexDirection:'column', gap:8}}>
              <div className="ev-row"><div className="ev-k">target</div><div className="ev-v">{t.target}</div></div>
              <div className="ev-row"><div className="ev-k">expect</div><div className="ev-v">{t.expect}</div></div>
              <div className="ev-row"><div className="ev-k">got</div><div className="ev-v" style={{color: t.pass===false ? 'var(--lab-fg)' : 'inherit'}}>{t.got}</div></div>
              <div className="ev-row"><div className="ev-k">duration</div><div className="ev-v">{t.durationMs == null ? '…' : t.durationMs + 'ms'}</div></div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default EvidenceLogCard;
