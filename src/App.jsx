import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { requests as mockRequests } from '@services/mockApi';
import { useRoute } from '@hooks/useRouter';
import { ToastHost } from '@components/Toast';
import Sidebar from '@layouts/Sidebar';
import Topbar from '@layouts/Topbar';

// Page imports
import DashboardPage from '@pages/Dashboard';
import SubmitChangePage from '@pages/SubmitChange';
import RequestsPage from '@pages/Requests';
import RequestDetailPage from '@pages/RequestDetail';
import PipelinePage from '@pages/Pipeline';
import ApprovalPage from '@pages/Approval';
import RollbackPage from '@pages/Rollback';
import AuditPage from '@pages/Audit';

function App() {
  const [requests, setRequests] = useState(() => mockRequests);
  const refresh = useCallback(() => setRequests([...mockRequests]), []);
  const { path, parts } = useRoute();
  const [collapsed, setCollapsed] = useState(() => {
    try { return localStorage.getItem('sb-collapsed') === '1'; } catch (e) { return false; }
  });
  const toggleSidebar = useCallback(() => {
    setCollapsed(c => {
      const v = !c;
      try { localStorage.setItem('sb-collapsed', v ? '1' : '0'); } catch (e) {}
      return v;
    });
  }, []);

  // Simulated live pipeline tick — advances in-flight runs every 6s
  useEffect(() => {
    const id = setInterval(() => {
      const now = new Date().toISOString();
      let changed = false;
      for (const r of mockRequests) {
        if (r.status === 'validating') {
          r.status = 'testing';
          r.validation = { ok: true, schema: true, conflict: false, policy: true, duplicate: false, durationMs: 1402 };
          r.lab = { ok: true, applied: true, latencyMs: 11, configBytes: 4198 };
          r.tests = [{ name: 'ping', target: r.dst, expect: 'blocked', got: 'blocked', pass: true, durationMs: 220 }];
          r.timeline.push({ ts: now, evt: 'lab-deploy', by: 'ci-runner-1', msg: 'Lab apply ok.' });
          r.timeline.push({ ts: now, evt: 'testing', by: 'ci-runner-1', msg: 'Running connectivity tests…' });
          r.updated = now;
          changed = true; break;
        }
        if (r.status === 'testing' && r.tests.some(t => t.pass === null)) {
          for (const t of r.tests) if (t.pass === null) { t.pass = true; t.got = t.expect; t.durationMs = 410; }
          r.status = 'awaiting';
          r.timeline.push({ ts: now, evt: 'test-pass', by: 'ci-runner-1', msg: 'All tests passed.' });
          r.timeline.push({ ts: now, evt: 'awaiting', by: 'system', msg: 'Promoted to Approval Gate.' });
          r.updated = now;
          changed = true; break;
        }
      }
      if (changed) refresh();
    }, 6000);
    return () => clearInterval(id);
  }, [refresh]);

  // Normalize counts for sidebar badges
  const counts = useMemo(() => {
    const c = { total: requests.length, awaiting: 0, rolledback: 0, validating: 0, testing: 0 };
    for (const r of requests) {
      if (r.status === 'awaiting')   c.awaiting++;
      if (r.status === 'rolledback') c.rolledback++;
      if (r.status === 'validating') c.validating++;
      if (r.status === 'testing')    c.testing++;
    }
    return c;
  }, [requests]);

  // Crumbs
  const route = '/' + (parts[0] || 'dashboard');
  const crumbs = useMemo(() => {
    const top = {
      '/dashboard':      ['Dashboard'],
      '/submit-change':  ['Submit change'],
      '/requests':       ['Change requests'],
      '/pipeline':       ['CI/CD pipeline'],
      '/approval':       ['Approval gate'],
      '/rollback':       ['Rollbacks'],
      '/audit-log':      ['Audit / history'],
    };
    const base = top[route] || ['Dashboard'];
    if (route === '/requests' && parts[1]) return [...base, parts[1]];
    return base;
  }, [route, parts]);

  let body;
  if (route === '/dashboard')          body = <DashboardPage requests={requests} />;
  else if (route === '/submit-change') body = <SubmitChangePage onSubmit={refresh} />;
  else if (route === '/requests' && parts[1]) body = <RequestDetailPage id={parts[1]} requests={requests} refresh={refresh} />;
  else if (route === '/requests')      body = <RequestsPage requests={requests} />;
  else if (route === '/pipeline')      body = <PipelinePage requests={requests} refresh={refresh} />;
  else if (route === '/approval')      body = <ApprovalPage requests={requests} refresh={refresh} />;
  else if (route === '/rollback')      body = <RollbackPage requests={requests} />;
  else if (route === '/audit-log')     body = <AuditPage requests={requests} />;
  else                                  body = <DashboardPage requests={requests} />;

  return (
    <ToastHost>
      <div className={"app " + (collapsed ? "collapsed" : "")}>
        <Sidebar counts={counts} route={route} collapsed={collapsed} onToggle={toggleSidebar} />
        <div className="main">
          <Topbar crumbs={crumbs} />
          {body}
        </div>
      </div>
    </ToastHost>
  );
}

export default App;
