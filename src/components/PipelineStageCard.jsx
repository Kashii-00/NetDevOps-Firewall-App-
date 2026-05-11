import React from 'react';

/* ===================== Pipeline Stage Card ===================== */
const PipelineStageCard = ({ chip, num, title, desc, state, body, isLast }) => {
  return (
    <div className={`pl-stage ${state}`}>
      <div className="pl-num">STAGE {num}</div>
      <div className="row" style={{justifyContent:'space-between'}}>
        <span className={`stage-chip ${chip}`}>{title}</span>
        {state === 'active' && <span className="badge badge-testing badge-sm"><span className="ic"></span>running</span>}
        {state === 'done'   && <span className="badge badge-passed badge-sm"><span className="ic"></span>ok</span>}
        {state === 'fail'   && <span className="badge badge-failed badge-sm"><span className="ic"></span>fail</span>}
      </div>
      <div className="pl-desc">{desc}</div>
      <div className="pl-body">{body}</div>
      {!isLast && (
        <svg className="pl-arrow" viewBox="0 0 18 12">
          <path d="M0 6h14M11 2l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      )}
    </div>
  );
};

export default PipelineStageCard;
