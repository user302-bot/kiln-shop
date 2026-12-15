"use client";

export function ThemeToggle() {
  const toggle = () => {
    const root = document.documentElement;
    const dark = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    root.dataset.theme = dark ? "light" : "dark";
    try { localStorage.setItem("kiln-theme", root.dataset.theme); } catch {}
  };
  return (
    <button type="button" className="ib" onClick={toggle} aria-label="Switch colour theme">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>
    </button>
  );
}

export const themeScript = `try{var t=localStorage.getItem("kiln-theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;
