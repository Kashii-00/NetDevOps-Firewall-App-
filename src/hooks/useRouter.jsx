import { useState, useEffect } from 'react';

/* ===================== Hash router ===================== */
export const useRoute = () => {
  const [hash, setHash] = useState(window.location.hash || "#/dashboard");
  useEffect(() => {
    const h = () => setHash(window.location.hash || "#/dashboard");
    window.addEventListener("hashchange", h);
    return () => window.removeEventListener("hashchange", h);
  }, []);
  const path = hash.replace(/^#/, "") || "/dashboard";
  const parts = path.split("/").filter(Boolean);
  return { path, parts };
};

export const navigate = (p) => { 
  window.location.hash = "#" + p; 
};

export default { useRoute, navigate };
