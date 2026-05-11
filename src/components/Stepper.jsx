import React from 'react';
import { STEPS } from '@services/mockApi';
import { fmtTime } from '@services/mockApi';

/* ===================== Lifecycle Stepper ===================== */
const stepStateForStatus = (s, idx) => {
  // STEPS order: submitted, validating, testing, verdict, approval, deploy
  const map = {
    submitted:  ["active","",     "",     "",     "",      ""],
    validating: ["done",  "active","",     "",     "",      ""],
    testing:    ["done",  "done",  "active","",    "",      ""],
    passed:     ["done",  "done",  "done",  "done","active",""],
    failed:     ["done",  "done",  "done",  "fail", "",     ""],
    awaiting:   ["done",  "done",  "done",  "done","active",""],
    deployed:   ["done",  "done",  "done",  "done","done",  "done"],
    rolledback: ["done",  "done",  "done",  "done","done",  "fail"],
    rejected:   ["done",  "done",  "done",  "done","fail",  ""],
  };
  return (map[s] || ["", "", "", "", "", ""])[idx];
};

const Stepper = ({ status, timeline = [] }) => {
  const tsByStep = {};
  for (const e of timeline) {
    if (e.evt === "submitted")  tsByStep[0] = e.ts;
    if (e.evt === "validating") tsByStep[1] = e.ts;
    if (e.evt === "lab-deploy" || e.evt === "testing") tsByStep[2] = e.ts;
    if (e.evt === "test-pass" || e.evt === "test-fail") tsByStep[3] = e.ts;
    if (e.evt === "approved" || e.evt === "rejected" || e.evt === "awaiting") tsByStep[4] = e.ts;
    if (e.evt === "deployed" || e.evt === "rolledback") tsByStep[5] = e.ts;
  }
  return (
    <div className="stepper">
      {STEPS.map((s, i) => {
        const st = stepStateForStatus(status, i);
        return (
          <div key={s.key} className={`step ${st}`}>
            <div className="dot">{i + 1}</div>
            <div className="lbl">{s.label}</div>
            <div className="ts">{tsByStep[i] ? fmtTime(tsByStep[i]) : "—"}</div>
          </div>
        );
      })}
    </div>
  );
};

export default Stepper;
