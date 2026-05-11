import { useState, useMemo } from 'react';
import Icon from '@components/Icon';
import RequestTable from '@components/RequestTable';
import { navigate } from '@hooks/useRouter';

function RequestsPage({ requests }) {
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('all');
  const [env, setEnv] = useState('all');

  const filtered = useMemo(() => {
    return requests.filter(r => {
      if (status !== 'all' && r.status !== status) return false;
      if (env !== 'all' && r.env !== env) return false;
      if (q.trim()) {
        const s = q.toLowerCase();
        return [r.id, r.title, r.requester.name, r.srcLabel, r.dstLabel, r.src, r.dst, r.port].join(' ').toLowerCase().includes(s);
      }
      return true;
    });
  }, [requests, q, status, env]);

  const filters = [
    {k:'all', l:'All'},
    {k:'validating', l:'Validating'},
    {k:'testing', l:'Testing'},
    {k:'awaiting', l:'Awaiting'},
    {k:'deployed', l:'Deployed'},
    {k:'rolledback', l:'Rolled back'},
    {k:'rejected', l:'Rejected'},
  ];

  return (
    <div className="page">
      <div className="page-h">
        <div><h1>Change requests</h1>
          <p>Every firewall change ever submitted, with its current pipeline state.</p></div>
        <div className="page-h-actions">
          <button className="btn btn-primary" onClick={()=>navigate('/submit-change')}><Icon name="plus" />New change</button>
        </div>
      </div>

      <div className="card">
        <div className="filterbar">
          <div className="seg">
            {filters.map(f => (
              <button key={f.k} className={status===f.k?'active':''} onClick={()=>setStatus(f.k)}>{f.l}</button>
            ))}
          </div>
          <select value={env} onChange={e=>setEnv(e.target.value)}
            style={{padding:'5px 9px',border:'1px solid var(--line)',borderRadius:6,background:'var(--surface)',fontSize:12.5}}>
            <option value="all">All environments</option>
            <option value="production">Production</option>
            <option value="staging">Staging</option>
            <option value="dr">DR</option>
          </select>
          <div style={{flex:1}}/>
          <div className="tb-search" style={{width:280}}>
            <Icon name="search" />
            <input placeholder="Filter by id, host, requester…" value={q} onChange={e=>setQ(e.target.value)}/>
          </div>
        </div>
        <div className="card-b tight">
          <RequestTable requests={filtered} onOpen={(id)=>navigate('/requests/'+id)} />
        </div>
      </div>
    </div>
  );
}

export default RequestsPage;
