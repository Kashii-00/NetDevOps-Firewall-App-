import React from 'react';
import Icon from './Icon';
import StatusBadge from './StatusBadge';
import { fmtRel } from '@services/mockApi';

/* ===================== Request Table ===================== */
const RequestTable = ({ requests, onOpen, dense, hideEnv }) => {
  if (!requests.length) {
    return <div className="empty"><b>No change requests match.</b>Adjust filters or submit a new change.</div>;
  }
  return (
    <table className="t">
      <thead>
        <tr>
          <th style={{width:90}}>ID</th>
          <th>Change</th>
          <th style={{width:140}}>Requester</th>
          {!hideEnv && <th style={{width:90}}>Env</th>}
          <th style={{width:140}}>Status</th>
          <th style={{width:120}}>Updated</th>
          <th style={{width:36}}></th>
        </tr>
      </thead>
      <tbody>
        {requests.map(r => (
          <tr key={r.id} className="clickable" onClick={() => onOpen(r.id)}>
            <td><span className="id">{r.id}</span></td>
            <td>
              <div style={{fontWeight: 550, color: 'var(--ink)'}}>{r.title}</div>
              {!dense && (
                <div className="mono tiny muted" style={{marginTop:2}}>
                  {r.action === 'allow' ? 'allow' : 'deny'} {r.protocol} {r.port} · {r.srcLabel} → {r.dstLabel}
                </div>
              )}
            </td>
            <td>
              <div style={{fontSize:12.5, fontWeight:500}}>{r.requester.name}</div>
              <div className="tiny muted">{r.requester.team}</div>
            </td>
            {!hideEnv && <td><span className="mono tiny" style={{textTransform:'uppercase', color: r.env==='production'?'var(--lab-fg)':'var(--ink-3)'}}>{r.env}</span></td>}
            <td><StatusBadge status={r.status} sm /></td>
            <td><span className="mono tiny muted">{fmtRel(r.updated)}</span></td>
            <td><button className="btn btn-ghost btn-sm" onClick={(e)=>{e.stopPropagation(); onOpen(r.id);}}><Icon name="arrow-right" size={14}/></button></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export default RequestTable;
