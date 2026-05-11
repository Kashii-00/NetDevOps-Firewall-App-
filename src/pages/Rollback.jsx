import { useState, useEffect } from 'react';
import Icon from '@components/Icon';
import StatusBadge from '@components/StatusBadge';
import EvidenceLogCard from '@components/EvidenceLogCard';
import DiffView from '@components/DiffView';
import { api, fmtTime, fmtRel } from '@services/mockApi';

function RollbackPage({ requests }) {
  const list = requests.filter(r => r.status === 'rolledback' || r.status === 'failed');
  const [selId, setSelId] = useState(list[0]?.id);
  useEffect(()=>{ if (list.length && (!selId || !list.find(x=>x.id===selId))) setSelId(list[0].id); }, [list, selId]);
  const r = list.find(x => x.id === selId) || list[0];

  return (
    <div className="page">
      <div className="page-h">
        <div>
          <h1>Rollbacks</h1>
          <p>Failed lab tests trigger automatic rollback before any production push. Production-side rollbacks restore the previous known-good config.</p>
        </div>
      </div>

      {!r ? (
        <div className="card"><div className="empty"><Icon name="rollback" size={28}/><br/><b style={{marginTop:8,display:'block'}}>No rollbacks.</b>All recent changes deployed cleanly.</div></div>
      ) : (
        <div className="cols-2">
          <div className="card" style={{alignSelf:'start'}}>
            <div className="card-h"><h3>Rollback log</h3><span className="stage-chip lab">{list.length}</span></div>
            <div className="card-b tight">
              {list.map(x => (
                <button key={x.id} onClick={()=>setSelId(x.id)} style={{
                  display:'block',width:'100%',textAlign:'left',
                  padding:'12px 14px',background:'transparent',border:'none',
                  borderBottom:'1px solid var(--line)',
                  borderLeft: x.id === r.id ? '3px solid var(--lab-fg)' : '3px solid transparent',
                  cursor:'pointer'
                }}>
                  <div className="row" style={{gap:6, marginBottom:3}}>
                    <span className="mono" style={{fontSize:12.5, fontWeight:600}}>{x.id}</span>
                    <StatusBadge status={x.status} sm />
                  </div>
                  <div style={{fontSize:13, fontWeight:500}}>{x.title}</div>
                  <div className="tiny muted">{fmtRel(x.updated)} · {x.env}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="col" style={{gap: 14}}>
            <div className="card" style={{borderColor:'var(--lab-bd)'}}>
              <div className="card-h" style={{background:'var(--lab-bg)',borderRadius:'12px 12px 0 0',borderColor:'var(--lab-bd)'}}>
                <div>
                  <div className="row" style={{gap:8}}>
                    <Icon name="rollback" size={14}/>
                    <h3 style={{margin:0,color:'var(--lab-fg)'}}>{r.id} · rollback summary</h3>
                  </div>
                  <div className="sub" style={{color:'var(--lab-fg)'}}>{r.title}</div>
                </div>
                <span className="stage-chip lab">{r.status === 'failed' ? 'lab fail' : 'rolled back'}</span>
              </div>
              <div className="card-b">
                <div className="kv">
                  <div className="k">Status</div><div className="v"><StatusBadge status={r.status} sm /></div>
                  <div className="k">Triggered by</div><div className="v">{r.rollback?.triggeredBy || (r.status==='failed'?'auto (lab fail)':'—')}</div>
                  <div className="k">When</div><div className="v">{fmtTime(r.rollback?.triggeredAt || r.updated)}</div>
                  <div className="k">Previous config</div><div className="v">{r.rollback?.previousRev || 'config_v.1281'}</div>
                  <div className="k">Now active</div><div className="v">{r.rollback?.currentRev || 'config_v.1281 (lab fail — never promoted)'}</div>
                  <div className="k">Notified</div><div className="v">{(r.rollback?.notified||['#netops-alerts']).join(', ')}</div>
                  <div className="k">Failure reason</div>
                  <div className="v" style={{whiteSpace:'normal',fontFamily:'var(--ff-sans)'}}>
                    {r.rollback?.reason || (r.tests.find(t=>t.pass===false)?.got || 'Connectivity test failed in lab')}
                  </div>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="card-h"><h3>Failed checks</h3></div>
              <div className="card-b"><EvidenceLogCard tests={r.tests}/></div>
            </div>

            <div className="card">
              <div className="card-h"><h3>Rollback log</h3></div>
              <div className="card-b">
                <pre className="log" dangerouslySetInnerHTML={{__html: api.logsFor(r).rollback || `<span class="dim">Rollback was not invoked at production layer — lab failure prevented promotion.</span>\n${api.logsFor(r).tests}`}}/>
              </div>
            </div>

            <div className="card">
              <div className="card-h"><h3>Restored configuration</h3></div>
              <div className="card-b"><DiffView r={{...r, action: r.action==='allow'?'deny':'allow'}}/></div>
              <div className="card-f"><span className="muted tiny">Diff shows the rule that was reverted from active config.</span></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default RollbackPage;
