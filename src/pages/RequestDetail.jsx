import { useState, useContext } from 'react';
import Icon from '@components/Icon';
import StatusBadge from '@components/StatusBadge';
import Stepper from '@components/Stepper';
import EvidenceLogCard from '@components/EvidenceLogCard';
import DiffView from '@components/DiffView';
import { ToastCtx } from '@components/Toast';
import { api, fmtTime } from '@services/mockApi';

function RequestDetailPage({ id, requests, refresh }) {
  const r = requests.find(x => x.id === id);
  const fire = useContext(ToastCtx);
  const [tab, setTab] = useState('overview');

  if (!r) return (
    <div className="page">
      <div className="empty"><b>Request {id} not found.</b><a href="#/requests" style={{color:'var(--info)'}}>← back to requests</a></div>
    </div>
  );

  const logs = api.logsFor(r);

  return (
    <div className="page">
      <div className="page-h">
        <div>
          <div className="row muted" style={{fontSize:12.5, marginBottom:4}}>
            <a href="#/requests" style={{color:'inherit'}}>← Change requests</a>
          </div>
          <div className="row" style={{gap:10}}>
            <h1 style={{margin:0}}><span className="mono" style={{color:'var(--ink-3)',fontWeight:550}}>{r.id}</span>  {r.title}</h1>
            <StatusBadge status={r.status} />
          </div>
          <p>Requested by {r.requester.name} ({r.requester.team}) · {fmtTime(r.created)} · target: <span className="mono" style={{color: r.env==='production'?'var(--lab-fg)':'var(--ink-3)'}}>{r.env}</span></p>
        </div>
        <div className="page-h-actions">
          {r.status === 'awaiting' && (
            <>
              <button className="btn btn-err" onClick={async ()=>{await api.reject(r.id, 'Rejected from detail panel'); refresh(); fire('Rejected ' + r.id, 'err');}}><Icon name="x" size={14}/>Reject</button>
              <button className="btn btn-ok" onClick={async ()=>{await api.approve(r.id, 'Approved from detail panel'); refresh(); fire('Approved ' + r.id);}}><Icon name="check" size={14}/>Approve & deploy</button>
            </>
          )}
          {r.status === 'deployed' && (
            <button className="btn btn-err" onClick={async ()=>{await api.rollback(r.id, 'Manual rollback from detail panel'); refresh(); fire('Rolled back ' + r.id, 'err');}}><Icon name="rollback" size={14}/>Rollback</button>
          )}
        </div>
      </div>

      <div className="card" style={{marginBottom: 14}}>
        <div className="card-b" style={{padding: '14px 18px'}}>
          <Stepper status={r.status} timeline={r.timeline}/>
        </div>
      </div>

      <div className="card" style={{marginBottom: 14}}>
        <div className="filterbar" style={{padding: '0 14px'}}>
          {[
            ['overview','Overview'],
            ['validation','Validation'],
            ['lab','Lab deploy'],
            ['tests','Test evidence'],
            ['logs','Pipeline logs'],
            ['git','Git / diff'],
            ['timeline','Timeline'],
          ].map(([k,l])=>(
            <button key={k} onClick={()=>setTab(k)}
              style={{
                background:'transparent', border:'none',
                padding:'12px 4px', marginRight: 18,
                fontSize: 13, fontWeight: 600,
                color: tab===k ? 'var(--ink)' : 'var(--ink-3)',
                borderBottom: tab===k ? '2px solid var(--ink)' : '2px solid transparent'
              }}>
              {l}
            </button>
          ))}
        </div>
      </div>

      {tab === 'overview' && (
        <div className="cols-2">
          <div className="col" style={{gap:14}}>
            <div className="card">
              <div className="card-h"><h3>Rule metadata</h3></div>
              <div className="card-b">
                <div className="kv">
                  <div className="k">Action</div>      <div className="v">{r.action}</div>
                  <div className="k">Protocol</div>    <div className="v">{r.protocol}</div>
                  <div className="k">Port</div>        <div className="v">{r.port}</div>
                  <div className="k">Source</div>      <div className="v">{r.src}  ({r.srcLabel})</div>
                  <div className="k">Destination</div> <div className="v">{r.dst}  ({r.dstLabel})</div>
                  <div className="k">Environment</div> <div className="v">{r.env}</div>
                  <div className="k">Priority</div>    <div className="v">{r.priority}</div>
                  <div className="k">Ticket</div>      <div className="v">{r.ticket}</div>
                  <div className="k">Git branch</div>  <div className="v">{r.git.branch}</div>
                  <div className="k">Commit</div>      <div className="v">{r.git.commit}</div>
                  <div className="k">Pull request</div> <div className="v">{r.git.pr}</div>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="card-h"><h3>Reason</h3></div>
              <div className="card-b" style={{fontSize:13.5, lineHeight:1.6}}>
                {r.reason}
                {r.notes && <><hr className="sep"/><div className="muted" style={{fontSize:12.5}}>Notes:</div><div>{r.notes}</div></>}
              </div>
            </div>

            <div className="card">
              <div className="card-h"><h3>Test evidence</h3>
                <span className="badge badge-passed badge-sm" style={{background: r.tests.some(t=>t.pass===false)?'var(--lab-bg)':'var(--prod-bg)', color: r.tests.some(t=>t.pass===false)?'var(--lab-fg)':'var(--prod-fg)', borderColor: r.tests.some(t=>t.pass===false)?'var(--lab-bd)':'var(--prod-bd)'}}>
                  <span className="ic"/>{r.tests.filter(t=>t.pass===true).length}/{r.tests.length} pass
                </span>
              </div>
              <div className="card-b">
                <EvidenceLogCard tests={r.tests}/>
              </div>
            </div>
          </div>

          <div className="col" style={{gap:14}}>
            <div className="card">
              <div className="card-h"><h3>Validation result</h3></div>
              <div className="card-b">
                {r.validation && r.validation.ok != null ? (
                  <div style={{display:'flex',flexDirection:'column',gap:8,fontSize:13}}>
                    {[
                      ['Schema check', r.validation.schema],
                      ['Conflict detection', !r.validation.conflict],
                      ['Policy guardrails', r.validation.policy],
                      ['Duplicate check', !r.validation.duplicate],
                    ].map(([l,ok],i)=>(
                      <div key={i} className="row" style={{justifyContent:'space-between'}}>
                        <span>{l}</span>
                        {ok
                          ? <span className="badge badge-passed badge-sm"><span className="ic"/>pass</span>
                          : <span className="badge badge-failed badge-sm"><span className="ic"/>warn</span>}
                      </div>
                    ))}
                    {r.validation.conflictWith && (
                      <div className="hint" style={{color:'var(--warn)'}}>Conflicts with {r.validation.conflictWith}</div>
                    )}
                    <hr className="sep"/>
                    <div className="muted tiny">elapsed {r.validation.durationMs}ms · netdevops/firewall-policy v0.7.3</div>
                  </div>
                ) : <div className="empty">Validation has not started.</div>}
              </div>
            </div>

            <div className="card">
              <div className="card-h"><h3>Reviewer</h3></div>
              <div className="card-b">
                {r.reviewer ? (
                  <div className="kv">
                    <div className="k">Name</div>     <div className="v" style={{fontFamily:'var(--ff-sans)'}}>{r.reviewer.name}</div>
                    <div className="k">Role</div>     <div className="v" style={{fontFamily:'var(--ff-sans)'}}>{r.reviewer.role}</div>
                    <div className="k">Decision</div> <div className="v"><StatusBadge status={r.reviewer.decision==='approved'?'deployed':'rejected'} sm/></div>
                    <div className="k">When</div>     <div className="v">{fmtTime(r.reviewer.decidedAt)}</div>
                    <div className="k">Note</div>     <div className="v" style={{whiteSpace:'normal',fontFamily:'var(--ff-sans)'}}>{r.reviewer.note}</div>
                  </div>
                ) : <div className="empty"><Icon name="lock" size={20}/><br/>Awaiting approval.</div>}
              </div>
            </div>

            {r.rollback && (
              <div className="card" style={{borderColor:'var(--lab-bd)'}}>
                <div className="card-h" style={{background:'var(--lab-bg)',borderColor:'var(--lab-bd)',borderRadius:'12px 12px 0 0'}}>
                  <h3 style={{color:'var(--lab-fg)'}}>Rollback record</h3>
                  <span className="stage-chip lab">rolled back</span>
                </div>
                <div className="card-b">
                  <div className="kv">
                    <div className="k">Triggered by</div><div className="v">{r.rollback.triggeredBy}</div>
                    <div className="k">When</div>        <div className="v">{fmtTime(r.rollback.triggeredAt)}</div>
                    <div className="k">Previous rev</div><div className="v">{r.rollback.previousRev}</div>
                    <div className="k">Now active</div>  <div className="v">{r.rollback.currentRev}</div>
                    <div className="k">Notified</div>    <div className="v">{r.rollback.notified.join(', ')}</div>
                    <div className="k">Reason</div>      <div className="v" style={{whiteSpace:'normal',fontFamily:'var(--ff-sans)'}}>{r.rollback.reason}</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'validation' && (
        <div className="card"><div className="card-h"><h3>Validation log</h3><span className="stage-chip val">stage A</span></div>
          <div className="card-b"><pre className="log" dangerouslySetInnerHTML={{__html: logs.validation}}/></div>
        </div>
      )}
      {tab === 'lab' && (
        <div className="card"><div className="card-h"><h3>Lab deployment log</h3><span className="stage-chip ci">stage B</span></div>
          <div className="card-b"><pre className="log" dangerouslySetInnerHTML={{__html: logs.labDeploy}}/></div>
        </div>
      )}
      {tab === 'tests' && (
        <div className="col" style={{gap:14}}>
          <div className="card"><div className="card-h"><h3>Connectivity tests</h3><span className="stage-chip lab">lab</span></div>
            <div className="card-b"><EvidenceLogCard tests={r.tests}/></div>
          </div>
          <div className="card"><div className="card-h"><h3>Test runner output</h3></div>
            <div className="card-b"><pre className="log" dangerouslySetInnerHTML={{__html: logs.tests}}/></div>
          </div>
        </div>
      )}
      {tab === 'logs' && (
        <div className="col" style={{gap:14}}>
          <div className="card"><div className="card-h"><h3>Validation</h3></div><div className="card-b"><pre className="log" dangerouslySetInnerHTML={{__html: logs.validation}}/></div></div>
          <div className="card"><div className="card-h"><h3>Lab deployment</h3></div><div className="card-b"><pre className="log" dangerouslySetInnerHTML={{__html: logs.labDeploy}}/></div></div>
          <div className="card"><div className="card-h"><h3>Tests</h3></div><div className="card-b"><pre className="log" dangerouslySetInnerHTML={{__html: logs.tests}}/></div></div>
          {logs.rollback && (
            <div className="card" style={{borderColor:'var(--lab-bd)'}}><div className="card-h"><h3>Rollback</h3></div><div className="card-b"><pre className="log" dangerouslySetInnerHTML={{__html: logs.rollback}}/></div></div>
          )}
        </div>
      )}
      {tab === 'git' && (
        <div className="card"><div className="card-h">
          <div><h3>pf.conf diff</h3><div className="sub">{r.git.branch} · commit {r.git.commit} · PR {r.git.pr}</div></div>
          <span className="stage-chip val"><Icon name="git" size={11}/> git</span>
        </div>
          <div className="card-b"><DiffView r={r}/></div>
        </div>
      )}
      {tab === 'timeline' && (
        <div className="card"><div className="card-h"><h3>End-to-end timeline</h3></div>
          <div className="card-b">
            <div style={{position:'relative', paddingLeft: 22}}>
              <div style={{position:'absolute',left:8,top:6,bottom:6,width:2,background:'var(--line)'}}/>
              {r.timeline.map((e,i) => (
                <div key={i} style={{position:'relative', paddingBottom: 14}}>
                  <div style={{position:'absolute',left:-18,top:4,width:10,height:10,borderRadius:50,background:'var(--accent)',border:'2px solid var(--surface)'}}/>
                  <div className="row" style={{gap:10, alignItems:'baseline'}}>
                    <span className="mono tiny muted">{fmtTime(e.ts)}</span>
                    <span className="mono tiny" style={{textTransform:'uppercase',color:'var(--ink-2)'}}>{e.evt}</span>
                    <span className="muted tiny">by {e.by}</span>
                  </div>
                  <div style={{fontSize:13.5,marginTop:1}}>{e.msg}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default RequestDetailPage;
