import { useState, useContext } from 'react';
import Icon from '@components/Icon';
import Stepper from '@components/Stepper';
import DiffView from '@components/DiffView';
import { ToastCtx } from '@components/Toast';
import { api } from '@services/mockApi';
import { navigate } from '@hooks/useRouter';

function SubmitChangePage({ onSubmit }) {
  const [f, setF] = useState({
    title: '', src: '', srcLabel: '', dst: '', dstLabel: '',
    protocol: 'tcp', port: '', action: 'allow', env: 'staging',
    reason: '', ticket: '', priority: 'normal', notes: '',
  });
  const [errs, setErrs] = useState({});
  const [step, setStep] = useState('form'); // form | review | done
  const [created, setCreated] = useState(null);
  const fire = useContext(ToastCtx);

  const set = (k, v) => setF(s => ({...s, [k]: v}));

  const validate = () => {
    const e = {};
    if (!f.src.trim())     e.src = 'Source is required';
    if (!f.dst.trim())     e.dst = 'Destination is required';
    if (f.protocol !== 'icmp' && !f.port.trim()) e.port = 'Port required for ' + f.protocol.toUpperCase();
    if (!f.reason.trim() || f.reason.length < 12) e.reason = 'Provide a clear reason (≥ 12 chars)';
    if (f.env === 'production' && !f.ticket.trim()) e.ticket = 'Ticket reference required for production';
    setErrs(e);
    return Object.keys(e).length === 0;
  };

  const handleNext = () => { if (validate()) setStep('review'); };

  const handleSubmit = async () => {
    const r = await api.createRequest(f);
    setCreated(r);
    setStep('done');
    onSubmit && onSubmit();
    fire('Change ' + r.id + ' submitted', 'ok');
  };

  return (
    <div className="page" style={{maxWidth: 1080}}>
      <div className="page-h">
        <div>
          <h1>Submit a firewall change</h1>
          <p>Your request will be schema-validated, version-controlled in Git, deployed to the lab pfSense and tested before any production promotion.</p>
        </div>
      </div>

      <div className="card" style={{marginBottom: 14}}>
        <div className="card-b" style={{padding: '14px 18px'}}>
          <Stepper status={step==='done'?'submitted':'submitted'} timeline={[]} />
        </div>
      </div>

      {step === 'form' && (
        <div className="card">
          <div className="card-h">
            <div>
              <h3>Change details</h3>
              <div className="sub">All fields are stored as JSON in the request payload and persisted to Git.</div>
            </div>
            <span className="stage-chip sub">change submission</span>
          </div>
          <div className="card-b">
            <div className="form-grid">
              <div className="form-row full">
                <label>Title <span className="muted" style={{fontWeight:400}}>(optional — auto-generated if blank)</span></label>
                <input type="text" placeholder="e.g. Allow HTTPS from web-tier to payments-api"
                       value={f.title} onChange={e=>set('title', e.target.value)} />
              </div>

              <div className={`form-row ${errs.src?'invalid':''}`}>
                <label>Source <span className="mono muted">CIDR or IP</span></label>
                <input type="text" placeholder="10.42.18.0/24" value={f.src} onChange={e=>set('src', e.target.value)} />
                {errs.src && <div className="err"><Icon name="alert" size={12}/>{errs.src}</div>}
              </div>
              <div className="form-row">
                <label>Source label <span className="muted">(optional)</span></label>
                <input type="text" placeholder="web-tier" value={f.srcLabel} onChange={e=>set('srcLabel', e.target.value)} />
              </div>

              <div className={`form-row ${errs.dst?'invalid':''}`}>
                <label>Destination <span className="mono muted">CIDR or IP</span></label>
                <input type="text" placeholder="10.60.4.21" value={f.dst} onChange={e=>set('dst', e.target.value)} />
                {errs.dst && <div className="err"><Icon name="alert" size={12}/>{errs.dst}</div>}
              </div>
              <div className="form-row">
                <label>Destination label <span className="muted">(optional)</span></label>
                <input type="text" placeholder="payments-api" value={f.dstLabel} onChange={e=>set('dstLabel', e.target.value)} />
              </div>

              <div className="form-row">
                <label>Protocol</label>
                <select value={f.protocol} onChange={e=>set('protocol', e.target.value)}>
                  <option value="tcp">TCP</option>
                  <option value="udp">UDP</option>
                  <option value="icmp">ICMP</option>
                </select>
              </div>
              <div className={`form-row ${errs.port?'invalid':''}`}>
                <label>Port {f.protocol==='icmp' && <span className="muted">(N/A for ICMP)</span>}</label>
                <input type="text" placeholder="443" disabled={f.protocol==='icmp'}
                       value={f.protocol==='icmp'?'—':f.port} onChange={e=>set('port', e.target.value)} />
                {errs.port && <div className="err"><Icon name="alert" size={12}/>{errs.port}</div>}
              </div>

              <div className="form-row full">
                <label>Action</label>
                <div className="radio-row">
                  <button type="button"
                    className={`radio-pill allow ${f.action==='allow'?'selected':''}`}
                    onClick={()=>set('action','allow')}>
                    <span className="dot"></span><b>Allow</b><span className="muted" style={{marginLeft:4}}>permit traffic matching this rule</span>
                  </button>
                  <button type="button"
                    className={`radio-pill deny ${f.action==='deny'?'selected':''}`}
                    onClick={()=>set('action','deny')}>
                    <span className="dot"></span><b>Deny</b><span className="muted" style={{marginLeft:4}}>block traffic matching this rule</span>
                  </button>
                </div>
              </div>

              <div className="form-row full">
                <label>Target environment</label>
                <div className="env-grid">
                  {[
                    {k:'staging',    n:'Staging',    h:'lab pfSense (always exercised first)'},
                    {k:'production', n:'Production', h:'requires ticket + manual approval'},
                    {k:'dr',         n:'DR Site',    h:'mirror of production for failover'},
                  ].map(o => (
                    <div key={o.k} className={"env-card " + (f.env===o.k?'selected':'')} onClick={()=>set('env', o.k)}>
                      <b>{o.n}</b><span>{o.h}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className={`form-row full ${errs.reason?'invalid':''}`}>
                <label>Reason / change intent</label>
                <textarea placeholder="Why is this change needed? Reference any approved control or ticket."
                          value={f.reason} onChange={e=>set('reason', e.target.value)} />
                <div className="hint">{f.reason.length}/280 chars · stored as commit message</div>
                {errs.reason && <div className="err"><Icon name="alert" size={12}/>{errs.reason}</div>}
              </div>

              <div className={`form-row ${errs.ticket?'invalid':''}`}>
                <label>Ticket reference {f.env==='production' && <span style={{color:'var(--err)'}}>*</span>}</label>
                <input type="text" placeholder="JIRA-NET-1234" value={f.ticket} onChange={e=>set('ticket', e.target.value)} />
                {errs.ticket && <div className="err"><Icon name="alert" size={12}/>{errs.ticket}</div>}
              </div>
              <div className="form-row">
                <label>Priority</label>
                <select value={f.priority} onChange={e=>set('priority', e.target.value)}>
                  <option value="low">Low</option>
                  <option value="normal">Normal</option>
                  <option value="high">High</option>
                  <option value="emergency">Emergency</option>
                </select>
              </div>

              <div className="form-row full">
                <label>Notes <span className="muted">(optional)</span></label>
                <textarea placeholder="Maintenance window, dependencies, rollback considerations…"
                          value={f.notes} onChange={e=>set('notes', e.target.value)} />
              </div>
            </div>
          </div>
          <div className="card-f">
            <button className="btn">Save draft</button>
            <button className="btn btn-primary" onClick={handleNext}>Review request<Icon name="arrow-right" size={14}/></button>
          </div>
        </div>
      )}

      {step === 'review' && (
        <div className="card">
          <div className="card-h">
            <div>
              <h3>Review and submit</h3>
              <div className="sub">This is what will be committed to Git and sent to the validator.</div>
            </div>
            <span className="stage-chip val">git/preview</span>
          </div>
          <div className="card-b">
            <div className="cols-2" style={{gap: 18}}>
              <div>
                <div className="kv">
                  <div className="k">Title</div>      <div className="v">{f.title || `${f.action.toUpperCase()} ${f.protocol.toUpperCase()} ${f.port||'—'}  ${f.src} → ${f.dst}`}</div>
                  <div className="k">Source</div>     <div className="v">{f.src} {f.srcLabel && <span className="muted">({f.srcLabel})</span>}</div>
                  <div className="k">Destination</div><div className="v">{f.dst} {f.dstLabel && <span className="muted">({f.dstLabel})</span>}</div>
                  <div className="k">Protocol/Port</div><div className="v">{f.protocol.toUpperCase()} {f.protocol!=='icmp' && '· ' + f.port}</div>
                  <div className="k">Action</div>    <div className="v">{f.action}</div>
                  <div className="k">Environment</div><div className="v">{f.env}</div>
                  <div className="k">Priority</div>  <div className="v">{f.priority}</div>
                  <div className="k">Ticket</div>    <div className="v">{f.ticket || '—'}</div>
                  <div className="k">Reason</div>    <div className="v" style={{whiteSpace:'pre-wrap', fontFamily:'var(--ff-sans)'}}>{f.reason}</div>
                </div>
              </div>
              <div>
                <div style={{fontSize:12.5, fontWeight:600, marginBottom:6}}>Computed pf rule (preview)</div>
                <DiffView r={{
                  ...f, id: 'preview',
                  reason: f.reason || '(no reason given)',
                  srcLabel: f.srcLabel || f.src,
                  dstLabel: f.dstLabel || f.dst,
                }} />
                <div className="hint" style={{marginTop:8}}>Diff is generated against the current main branch and shown to reviewers.</div>
              </div>
            </div>
          </div>
          <div className="card-f">
            <button className="btn" onClick={()=>setStep('form')}>Back to edit</button>
            <button className="btn btn-primary" onClick={handleSubmit}><Icon name="check" size={14}/>Submit to pipeline</button>
          </div>
        </div>
      )}

      {step === 'done' && created && (
        <div className="card">
          <div className="card-b" style={{padding: 28, textAlign:'center'}}>
            <div style={{width:48,height:48,borderRadius:50,background:'var(--prod-bg)',color:'var(--ok)',display:'inline-grid',placeItems:'center',marginBottom:10}}>
              <Icon name="check" size={22}/>
            </div>
            <h2 style={{margin:'0 0 4px',fontSize:18,letterSpacing:'-0.01em'}}>Change <span className="mono">{created.id}</span> submitted</h2>
            <p className="muted" style={{margin:0}}>Validation has started. You can track progress in the change request view.</p>
            <div className="row" style={{gap:8, justifyContent:'center', marginTop:16}}>
              <button className="btn" onClick={()=>{setStep('form'); setF({...f, title:'', src:'', dst:'', port:'', reason:''});}}>Submit another</button>
              <button className="btn btn-primary" onClick={()=>navigate('/requests/'+created.id)}>Open {created.id}<Icon name="arrow-right" size={14}/></button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default SubmitChangePage;
