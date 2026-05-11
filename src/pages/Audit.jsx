import { useState, useMemo } from 'react';
import Icon from '@components/Icon';
import StatusBadge from '@components/StatusBadge';
import { fmtTime } from '@services/mockApi';

function AuditPage({ requests }) {
  const [q, setQ] = useState('');
  const [from, setFrom] = useState('');
  const [status, setStatus] = useState('all');
  const [env, setEnv] = useState('all');

  const filtered = useMemo(() => {
    return requests.filter(r => {
      if (status !== 'all' && r.status !== status) return false;
      if (env !== 'all' && r.env !== env) return false;
      if (from && from !== r.requester.name) return false;
      if (q.trim()) {
        const s = q.toLowerCase();
        return [r.id,r.title,r.src,r.dst,r.requester.name,r.git.commit,r.ticket].join(' ').toLowerCase().includes(s);
      }
      return true;
    });
  }, [requests, q, from, status, env]);

  const requesters = [...new Set(requests.map(r => r.requester.name))];

  return (
    <div className="page">
      <div className="page-h">
        <div>
          <h1>Audit / history</h1>
          <p>Complete record of every change request — fully traceable through Git history, test evidence and approval log.</p>
        </div>
        <div className="page-h-actions">
          <button className="btn"><Icon name="download" />Export CSV</button>
        </div>
      </div>

      <div className="card">
        <div className="filterbar">
          <div className="seg">
            {[['all','All'],['deployed','Deployed'],['rolledback','Rolled back'],['rejected','Rejected'],['failed','Failed lab']].map(([k,l])=>(
              <button key={k} className={status===k?'active':''} onClick={()=>setStatus(k)}>{l}</button>
            ))}
          </div>
          <select value={env} onChange={e=>setEnv(e.target.value)}
            style={{padding:'5px 9px',border:'1px solid var(--line)',borderRadius:6,background:'var(--surface)',fontSize:12.5}}>
            <option value="all">All environments</option>
            <option value="production">Production</option>
            <option value="staging">Staging</option>
          </select>
          <select value={from} onChange={e=>setFrom(e.target.value)}
            style={{padding:'5px 9px',border:'1px solid var(--line)',borderRadius:6,background:'var(--surface)',fontSize:12.5}}>
            <option value="">All requesters</option>
            {requesters.map(n => <option key={n} value={n}>{n}</option>)}
          </select>
          <div style={{flex:1}}/>
          <div className="tb-search" style={{width:280}}>
            <Icon name="search"/>
            <input placeholder="Search id, host, commit, ticket…" value={q} onChange={e=>setQ(e.target.value)}/>
          </div>
        </div>
        <div className="card-b tight">
          <table className="t">
            <thead>
              <tr>
                <th style={{width:90}}>ID</th>
                <th>Change</th>
                <th style={{width:140}}>Requester</th>
                <th style={{width:90}}>Env</th>
                <th style={{width:140}}>Status</th>
                <th style={{width:110}}>Commit</th>
                <th style={{width:130}}>Created</th>
                <th style={{width:130}}>Last update</th>
                <th style={{width:80}}>Diff</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(r => (
                <tr key={r.id} className="clickable" onClick={()=>navigate('/requests/'+r.id)}>
                  <td><span className="id">{r.id}</span></td>
                  <td>
                    <div style={{fontWeight:500}}>{r.title}</div>
                    <div className="mono tiny muted">{r.action} {r.protocol} {r.port} · {r.srcLabel} → {r.dstLabel}</div>
                  </td>
                  <td>
                    <div style={{fontSize:12.5}}>{r.requester.name}</div>
                    <div className="tiny muted">{r.requester.team}</div>
                  </td>
                  <td><span className="mono tiny" style={{textTransform:'uppercase'}}>{r.env}</span></td>
                  <td><StatusBadge status={r.status} sm/></td>
                  <td><span className="mono tiny">{r.git.commit}</span></td>
                  <td><span className="mono tiny muted">{fmtTime(r.created)}</span></td>
                  <td><span className="mono tiny muted">{fmtTime(r.updated)}</span></td>
                  <td><button className="btn btn-ghost btn-sm" onClick={(e)=>{e.stopPropagation(); navigate('/requests/'+r.id);}}><Icon name="diff" size={14}/></button></td>
                </tr>
              ))}
            </tbody>
          </table>
          {!filtered.length && <div className="empty"><b>No matching audit records.</b></div>}
        </div>
      </div>
    </div>
  );
}

export default AuditPage;
