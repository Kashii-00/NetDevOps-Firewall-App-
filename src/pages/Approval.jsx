import { useState, useEffect, useContext } from 'react';
import Icon from '@components/Icon';
import StatusBadge from '@components/StatusBadge';
import EvidenceLogCard from '@components/EvidenceLogCard';
import DiffView from '@components/DiffView';
import { ToastCtx } from '@components/Toast';
import { api, fmtTime, fmtRel } from '@services/mockApi';

function ApprovalPage({ requests, refresh }) {
  const fire = useContext(ToastCtx);
  const queue = requests.filter(r => r.status === 'awaiting');
  const [selId, setSelId] = useState(queue[0]?.id);
  useEffect(()=>{ if (queue.length && (!selId || !queue.find(q=>q.id===selId))) setSelId(queue[0].id); }, [queue, selId]);
  const r = queue.find(x => x.id === selId) || queue[0];
  const [note, setNote] = useState('');

  const decide = async (kind) => {
    if (kind === 'approve') await api.approve(r.id, note || 'Approved');
    else await api.reject(r.id, note || 'Rejected');
    fire((kind==='approve'?'Approved ':'Rejected ') + r.id, kind==='approve' ? 'ok' : 'err');
    setNote('');
    refresh();
  };

  return (
    <div className="page">
      <div className="page-h">
        <div>
          <h1>Approval gate</h1>
          <p>Manual review step before any change is promoted to the production pfSense. Lab evidence must show a clean pass.</p>
        </div>
        <div className="page-h-actions">
          <span className="badge badge-awaiting"><span className="ic"/>{queue.length} awaiting your review</span>
        </div>
      </div>

      {queue.length === 0 ? (
        <div className="card"><div className="empty"><Icon name="shield" size={28}/><br/><b style={{marginTop:8,display:'block'}}>Inbox zero.</b>No changes are currently awaiting approval.</div></div>
      ) : (
        <div className="cols-2">
          <div className="card" style={{alignSelf:'start'}}>
            <div className="card-h"><h3>Approval queue</h3><span className="stage-chip apr">{queue.length} waiting</span></div>
            <div className="card-b tight">
              {queue.map(x => (
                <button key={x.id} onClick={()=>setSelId(x.id)} style={{
                  display:'flex',flexDirection:'column',gap:4,width:'100%',textAlign:'left',
                  padding:'12px 14px',background:'transparent',border:'none',
                  borderBottom:'1px solid var(--line)',
                  borderLeft: x.id === r.id ? '3px solid var(--accent)' : '3px solid transparent',
                  cursor:'pointer'
                }}>
                  <div className="row" style={{gap:6, flexWrap:'wrap'}}>
                    <span className="mono" style={{fontSize:12.5, fontWeight:600}}>{x.id}</span>
                    {x.priority === 'high' && <span className="badge badge-failed badge-sm"><span className="ic"/>high</span>}
                    {x.env === 'production' && <span className="mono tiny" style={{color:'var(--lab-fg)',fontWeight:600}}>PROD</span>}
                  </div>
                  <div style={{fontSize:13, fontWeight:500, color:'var(--ink)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap'}}>{x.title}</div>
                  <div className="row tiny muted" style={{gap:6}}>
                    <span>{x.requester.name}</span><span>·</span><span>{fmtRel(x.updated)}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {r && (
            <div className="col" style={{gap: 14}}>
              <div className="card">
                <div className="card-h" style={{background:'var(--apr-bg)',borderRadius:'12px 12px 0 0',borderColor:'var(--apr-bd)'}}>
                  <div>
                    <div className="row" style={{gap:8}}>
                      <Icon name="lock" size={14}/>
                      <h3 style={{margin:0,color:'var(--apr-fg)'}}>Approval required · {r.id}</h3>
                    </div>
                    <div className="sub" style={{color:'var(--apr-fg)'}}>Production firewall · last gate before promotion</div>
                  </div>
                  <span className="stage-chip apr">gate</span>
                </div>
                <div className="card-b">
                  <div style={{fontSize:15, fontWeight:600, marginBottom:6}}>{r.title}</div>
                  <div className="kv" style={{gridTemplateColumns:'130px 1fr'}}>
                    <div className="k">Rule</div><div className="v">{r.action} {r.protocol} {r.port} from {r.srcLabel} → {r.dstLabel}</div>
                    <div className="k">Source</div><div className="v">{r.src}</div>
                    <div className="k">Destination</div><div className="v">{r.dst}</div>
                    <div className="k">Environment</div><div className="v">{r.env}</div>
                    <div className="k">Ticket</div><div className="v">{r.ticket}</div>
                    <div className="k">Requester</div><div className="v" style={{fontFamily:'var(--ff-sans)'}}>{r.requester.name} · {r.requester.team}</div>
                    <div className="k">Reason</div><div className="v" style={{whiteSpace:'normal',fontFamily:'var(--ff-sans)'}}>{r.reason}</div>
                  </div>
                </div>
              </div>

              <div className="card">
                <div className="card-h"><h3>Lab evidence</h3>
                  <span className="badge badge-passed badge-sm"><span className="ic"/>{r.tests.filter(t=>t.pass===true).length}/{r.tests.length} pass</span>
                </div>
                <div className="card-b"><EvidenceLogCard tests={r.tests}/></div>
              </div>

              <div className="card">
                <div className="card-h"><h3>Proposed change (pf.conf diff)</h3></div>
                <div className="card-b"><DiffView r={r}/></div>
              </div>

              <div className="card">
                <div className="card-h"><h3>Decision</h3><span className="stage-chip apr">reviewer action</span></div>
                <div className="card-b">
                  <div className="form-row">
                    <label>Reviewer note <span className="muted">(stored in audit log and Git PR)</span></label>
                    <textarea value={note} onChange={e=>setNote(e.target.value)} placeholder="Approve with note (e.g. 'LGTM — coordinated maintenance window scheduled')"/>
                  </div>
                  <div className="row" style={{justifyContent:'space-between', marginTop:12}}>
                    <div className="muted tiny">Reviewer: <b style={{color:'var(--ink)'}}>C. Whitfield</b> · Senior Network Architect</div>
                    <div className="row" style={{gap:8}}>
                      <button className="btn btn-err" onClick={()=>decide('reject')}><Icon name="x" size={14}/>Reject</button>
                      <button className="btn btn-ok" onClick={()=>decide('approve')}><Icon name="check" size={14}/>Approve & promote</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default ApprovalPage;
