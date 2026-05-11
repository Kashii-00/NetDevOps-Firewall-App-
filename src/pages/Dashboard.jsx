import { useMemo, useContext } from 'react';
import Icon from '@components/Icon';
import RequestTable from '@components/RequestTable';
import { ToastCtx } from '@components/Toast';
import { fmtTime } from '@services/mockApi';
import { navigate } from '@hooks/useRouter';

function DashboardPage({ requests }) {
  const counts = useMemo(() => {
    const c = { submitted:0, validating:0, testing:0, passed:0, failed:0, awaiting:0, deployed:0, rolledback:0, rejected:0 };
    for (const r of requests) c[r.status] = (c[r.status]||0) + 1;
    return c;
  }, [requests]);
  const total = requests.length;
  const passRate = (() => {
    const finished = counts.deployed + counts.rolledback + counts.rejected + counts.failed;
    if (!finished) return 0;
    return Math.round((counts.deployed / finished) * 100);
  })();

  const cards = [
    { l: 'Total Submitted',  v: total,            tint: 'sub', delta: '+3 today' },
    { l: 'Validating',       v: counts.validating,tint: 'val', delta: 'in queue' },
    { l: 'Lab Testing',      v: counts.testing,   tint: 'ci',  delta: 'running' },
    { l: 'Passed Lab',       v: counts.passed + counts.awaiting + counts.deployed, tint: 'val', delta: 'cumulative' },
    { l: 'Failed Lab',       v: counts.failed,    tint: 'lab', delta: 'auto-rollback' },
    { l: 'Awaiting Approval',v: counts.awaiting,  tint: 'apr', delta: 'review now' },
    { l: 'Deployed',         v: counts.deployed,  tint: 'prd', delta: 'production' },
    { l: 'Rollbacks',        v: counts.rolledback,tint: 'lab', delta: 'last 7d' },
  ];

  const recent = [...requests].sort((a,b)=> new Date(b.updated)-new Date(a.updated)).slice(0,6);
  const fire = useContext(ToastCtx);

  return (
    <div className="page">
      <div className="page-h">
        <div>
          <h1>Operations dashboard</h1>
          <p>Real-time view of every firewall change moving through validation, lab testing, approval and production.</p>
        </div>
        <div className="page-h-actions">
          <button className="btn"><Icon name="download" />Export report</button>
          <button className="btn btn-primary" onClick={() => navigate('/submit-change')}><Icon name="plus" />New change</button>
        </div>
      </div>

      <div className="kpi-grid" style={{gridTemplateColumns:'repeat(4,1fr)', marginBottom: 18}}>
        {cards.map((c,i) => (
          <div key={i} className="kpi">
            <div className={`kpi-l ${c.tint}`}/>
            <div className="kpi-label">{c.l}</div>
            <div className="kpi-value">{String(c.v).padStart(2,'0')}</div>
            <div className="kpi-foot"><span className="kpi-delta">{c.delta}</span></div>
          </div>
        ))}
      </div>

      <div className="cols-2" style={{marginBottom: 18}}>
        <div className="card">
          <div className="card-h">
            <div>
              <h3>Recent change requests</h3>
              <div className="sub">Latest 6 across staging and production</div>
            </div>
            <button className="btn btn-sm" onClick={()=>navigate('/requests')}>View all<Icon name="arrow-right" size={12}/></button>
          </div>
          <div className="card-b tight">
            <RequestTable requests={recent} onOpen={(id)=>navigate('/requests/'+id)} dense />
          </div>
        </div>

        <div className="col" style={{gap:14}}>
          <div className="card">
            <div className="card-h"><h3>Pipeline health</h3></div>
            <div className="card-b">
              <div className="row" style={{gap: 18, alignItems:'center'}}>
                <div className="donut" style={{'--pct': passRate}}>
                  <span className="v">{passRate}%</span>
                </div>
                <div style={{flex:1}}>
                  <div style={{fontSize:13, fontWeight:600, marginBottom: 4}}>Lab → Production pass rate</div>
                  <div className="muted" style={{fontSize:12, marginBottom: 10}}>Successful promotions vs. all completed runs</div>
                  <div style={{display:'grid', gridTemplateColumns:'12px 1fr auto', gap:'4px 8px', fontSize:12}}>
                    <span className="ic" style={{width:8,height:8,background:'var(--ok)',borderRadius:50,marginTop:5}}/>
                    <span>Deployed</span><span className="mono">{counts.deployed}</span>
                    <span className="ic" style={{width:8,height:8,background:'var(--err)',borderRadius:50,marginTop:5}}/>
                    <span>Rolled back</span><span className="mono">{counts.rolledback}</span>
                    <span className="ic" style={{width:8,height:8,background:'var(--err)',borderRadius:50,marginTop:5}}/>
                    <span>Lab failed</span><span className="mono">{counts.failed}</span>
                    <span className="ic" style={{width:8,height:8,background:'var(--warn)',borderRadius:50,marginTop:5}}/>
                    <span>Rejected</span><span className="mono">{counts.rejected}</span>
                  </div>
                </div>
              </div>
              <hr className="sep"/>
              <div style={{fontSize:12.5, fontWeight:600, marginBottom:6}}>Stage throughput · last 24h</div>
              <div className="bars">
                {[3,5,4,7,6,9,11,8,4,6,7,5,3,4,6,8,9,7,5,3,4,5,7,6].map((v,i)=>(
                  <div key={i} className={"b " + (v>7?"hi":"")} style={{height: v*3 + 'px'}}/>
                ))}
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-h"><h3>Active CI runners</h3></div>
            <div className="card-b" style={{padding: 0}}>
              <table className="t">
                <tbody>
                  {[
                    {id:'ci-runner-1', host:'ci-eu1.lab.local', status:'idle',  current:''},
                    {id:'ci-runner-2', host:'ci-eu1.lab.local', status:'busy',  current:'FW-2028'},
                    {id:'ci-runner-3', host:'ci-eu2.lab.local', status:'idle',  current:''},
                    {id:'ci-runner-4', host:'ci-eu2.lab.local', status:'busy',  current:'FW-2025'},
                  ].map(r => (
                    <tr key={r.id}>
                      <td><span className="id">{r.id}</span></td>
                      <td className="muted">{r.host}</td>
                      <td>
                        {r.status === 'idle'
                          ? <span className="badge badge-passed badge-sm"><span className="ic"/>idle</span>
                          : <span className="badge badge-testing badge-sm"><span className="ic"/>busy</span>}
                      </td>
                      <td>{r.current ? <span className="id">{r.current}</span> : <span className="muted">—</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;
