import React, { useState, useCallback, createContext } from 'react';

/* ===================== Toast ===================== */
export const ToastCtx = createContext(null);

export const ToastHost = ({ children }) => {
  const [t, setT] = useState(null);
  const fire = useCallback((msg, kind = "ok") => {
    setT({ msg, kind, at: Date.now() });
    setTimeout(() => setT(null), 3200);
  }, []);
  return (
    <ToastCtx.Provider value={fire}>
      {children}
      {t && (
        <div className={`toast ${t.kind === 'err' ? 'err' : ''}`}>
          <span className="ic">{t.kind === 'err' ? '!' : '✓'}</span>
          <span>{t.msg}</span>
        </div>
      )}
    </ToastCtx.Provider>
  );
};

export default { ToastCtx, ToastHost };
