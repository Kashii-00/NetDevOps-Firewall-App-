import { useState, useEffect, useMemo } from 'react';
import Icon from '@components/Icon';
import StatusBadge from '@components/StatusBadge';
import PipelineStageCard from '@components/PipelineStageCard';
import { api, fmtTime, fmtRel } from '@services/mockApi';

function PipelinePage({ requests, refresh }) {
  // pick a "focused" request: prefer testing, then validating, then awaiting
  const focused = useMemo(() => {
    const order = ['testing','validating','awaiting','failed','deployed','rolledback'];
    for (const s of order) {
      const r = requests.find(x => x.status === s);
      if (r) return r;
    }
    return requests[0];
  }, [requests]);

  const [selId, setSelId] = useState(focused?.id);
  useEffect(()=>{ if (!selId && focused) setSelId(focused.id); }, [focused, selId]);
  const r = requests.find(x => x.id === selId) || focused;
  if (!r) return <div className="page"><div className="empty">No active pipeline runs.</div></div>;

  // Lifecycle stages 0..5 (Submission, Validate, Lab Deploy, Auto Tests, Approval, Promote)
  const stateOf = (i) => {
    const st = r.status;
    // Submission — always done if request exists
    if (i === 0) return st === 'submitted' ? 'active' : 'done';
    // Validation
    if (i === 1) {
      if (st === 'submitted') return '';
      if (st === 'validating') return 'active';
      return 'done';
    }
    // Lab deploy
    if (i === 2) {
      if (['submitted','validating'].includes(st)) return '';
      if (!r.lab) return 'active';
      return 'done';
    }
    // Auto tests
    if (i === 3) {
      if (['submitted','validating'].includes(st)) return '';
      if (st === 'testing') return 'active';
      if (st === 'failed') return 'fail';
      if (r.tests.length && r.tests.every(t => t.pass === true)) return 'done';
      if (r.tests.length && r.tests.some(t => t.pass === false)) return 'fail';
      return '';
    }
    // Approval gate
    if (i === 4) {
      if (['submitted','validating','testing','failed'].includes(st)) return '';
      if (st === 'awaiting' || st === 'passed') return 'active';
      if (st === 'rejected') return 'fail';
      return 'done';
    }
    // Promote / rollback
    if (i === 5) {
      if (st === 'deployed') return 'done';
      if (st === 'rolledback') return 'fail';
      return '';
    }
    return '';
  };

  const logs = api.logsFor(r);

  return (
    <div className="page">
      <div className="page-h">
        <div>
          <h1>CI/CD pipeline</h1>
          <p>Validation → lab deployment → automated test run → decision. Click any active run to inspect its stages.</p>
        </div>
        <div className="page-h-actions">
          <button className="btn"><Icon name="play" size={12}/>Re-run failed</button>
        </div>
      </div>

      <div className="card" style={{marginBottom: 14}}>
        <div className="card-h">
          <div>
            <h3>Active runs</h3>
            <div className="sub">Click a run to see its detailed stage flow below.</div>
          </div>
        </div>
        <div className="card-b" style={{padding: 12, display:'flex', gap: 8, flexWrap:'wrap'}}>
          {requests.filter(x => ['validating','testing','awaiting','failed'].includes(x.status)).map(x => (
            <button key={x.id} onClick={()=>setSelId(x.id)}
              className="card" style={{
                padding:'10px 12px', cursor:'pointer', textAlign:'left',
                border: x.id === r.id ? '1.5px solid var(--accent)' : '1px solid var(--line)',
                background: x.id === r.id ? 'var(--surface-2)' : 'var(--surface)',
                display:'flex', flexDirection:'column', gap:6, width: 240, flex:'0 0 240px',
              }}>
              <div className="row" style={{gap:6, flexWrap:'wrap'}}>
                <span className="mono" style={{fontSize:12.5, fontWeight:600}}>{x.id}</span>
                <StatusBadge status={x.status} sm/>
              </div>
              <div style={{fontSize:12, color:'var(--ink-3)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap'}}>{x.title}</div>
            </button>
          ))}
          {requests.filter(x => ['validating','testing','awaiting','failed'].includes(x.status)).length === 0 && (
            <div className="empty" style={{padding: 20}}>No active runs. Submit a change to kick off a new pipeline.</div>
          )}
        </div>
      </div>

      <div className="card" style={{marginBottom: 14}}>
        <div className="card-h">
          <div>
            <h3 className="row" style={{gap:8}}>
              <span className="mono" style={{color:'var(--ink-3)',fontWeight:550}}>{r.id}</span>
              <span>{r.title}</span>
              <StatusBadge status={r.status} sm />
            </h3>
            <div className="sub">{r.git.branch} · commit {r.git.commit} · target {r.env}</div>
          </div>
          <button className="btn btn-sm" onClick={()=>navigate('/requests/'+r.id)}>Open detail<Icon name="arrow-right" size={12}/></button>
        </div>
        <div className="card-b">
          <div className="pipeline">
            <PipelineStageCard chip="sub" num={1} title="Submission" state={stateOf(0)}
              desc="Frontend submits JSON payload, backend persists request metadata."
              body={<>
                <div className="pl-row"><span className="k">Submitter</span><span className="v">{r.requester.name}</span></div>
                <div className="pl-row"><span className="k">Submitted</span><span className="v">{fmtTime(r.created)}</span></div>
                <div className="pl-row"><span className="k">Priority</span><span className="v">{r.priority}</span></div>
              </>}
            />
            <PipelineStageCard chip="val" num={2} title="Validate" state={stateOf(1)}
              desc="Schema lint, conflict detection, policy guardrails (v0.7.3), duplicate check."
              body={<>
                <div className="pl-row"><span className="k">schema</span><span className="v" style={{color:'var(--ok)'}}>pass</span></div>
                <div className="pl-row"><span className="k">conflicts</span><span className="v" style={{color: r.validation?.conflict ? 'var(--warn)':'var(--ok)'}}>{r.validation?.conflict?'warn':'pass'}</span></div>
                <div className="pl-row"><span className="k">policy</span><span className="v" style={{color:'var(--ok)'}}>pass</span></div>
                <div className="pl-row"><span className="k">elapsed</span><span className="v">{r.validation?.durationMs?r.validation.durationMs+'ms':'—'}</span></div>
              </>}
            />
            <PipelineStageCard chip="ci" num={3} title="Lab Deploy" state={stateOf(2)}
              desc="Apply rules to staging pfSense, verify config diff, check service health."
              body={<>
                <div className="pl-row"><span className="k">target</span><span className="v">lab-pfsense</span></div>
                <div className="pl-row"><span className="k">applied</span><span className="v" style={{color: r.lab?.applied?'var(--ok)':'var(--ink-4)'}}>{r.lab?.applied?'yes':'pending'}</span></div>
                <div className="pl-row"><span className="k">latency</span><span className="v">{r.lab?.latencyMs?r.lab.latencyMs+'ms':'—'}</span></div>
              </>}
            />
            <PipelineStageCard chip="lab" num={4} title="Auto Tests" state={stateOf(3)}
              desc="Client/Server VMs run ping, curl, nmap, ssh checks; evidence stored against request."
              body={<>
                <div className="pl-row"><span className="k">tests</span><span className="v">{r.tests.length}</span></div>
                <div className="pl-row"><span className="k">passed</span><span className="v" style={{color:'var(--ok)'}}>{r.tests.filter(t=>t.pass===true).length}</span></div>
                <div className="pl-row"><span className="k">failed</span><span className="v" style={{color:'var(--err)'}}>{r.tests.filter(t=>t.pass===false).length}</span></div>
              </>}
            />
            <PipelineStageCard chip="apr" num={5} title="Approval" state={stateOf(3)}
              desc="Reviewer inspects evidence and approves promotion or rejects request."
              body={<>
                <div className="pl-row"><span className="k">reviewer</span><span className="v">{r.reviewer?.name || '—'}</span></div>
                <div className="pl-row"><span className="k">decision</span><span className="v" style={{color: r.reviewer?.decision==='approved'?'var(--ok)':r.reviewer?.decision==='rejected'?'var(--err)':'var(--ink-4)'}}>{r.reviewer?.decision || 'pending'}</span></div>
              </>}
            />
            <PipelineStageCard chip="prd" num={6} title="Promote / Rollback" state={stateOf(4)} isLast
              desc="Push to production pfSense, or rollback to last known-good config and notify."
              body={<>
                <div className="pl-row"><span className="k">target</span><span className="v">prod-pfsense</span></div>
                <div className="pl-row"><span className="k">outcome</span><span className="v" style={{color: r.status==='deployed'?'var(--ok)':r.status==='rolledback'?'var(--err)':'var(--ink-4)'}}>{r.status==='deployed'?'deployed':r.status==='rolledback'?'rolled back':'—'}</span></div>
              </>}
            />
          </div>
        </div>
      </div>

      <div className="cols-2">
        <div className="card">
          <div className="card-h"><h3>Validation log</h3><span className="stage-chip val">stage A</span></div>
          <div className="card-b"><pre className="log" style={{maxHeight: 240}} dangerouslySetInnerHTML={{__html: logs.validation}}/></div>
        </div>
        <div className="card">
          <div className="card-h"><h3>Lab deployment log</h3><span className="stage-chip ci">stage B</span></div>
          <div className="card-b"><pre className="log" style={{maxHeight: 240}} dangerouslySetInnerHTML={{__html: logs.labDeploy}}/></div>
        </div>
        <div className="card" style={{gridColumn:'1 / -1'}}>
          <div className="card-h"><h3>Test run output</h3><span className="stage-chip lab">stage C</span></div>
          <div className="card-b"><pre className="log" style={{maxHeight: 220}} dangerouslySetInnerHTML={{__html: logs.tests}}/></div>
        </div>
      </div>
    </div>
  );
}

export default PipelinePage;
