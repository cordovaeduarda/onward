export const THEME_KEY = "onward:theme";
export const MENU_KEY = "onward:menu";
export const TIMER_KEY = "onward:timer";
export const SMALL_SCREEN = "(max-width: 1023px)";
export const LIGHT = "(prefers-color-scheme: light)";

/** Runs before the first paint, so the page never shows the wrong theme or menu state. */
export const PREFS_SCRIPT = `(function(){var d=document.documentElement,t,m;try{t=localStorage.getItem("${THEME_KEY}");m=localStorage.getItem("${MENU_KEY}")}catch(e){}
d.dataset.theme=t==="light"||(t==="system"&&matchMedia("${LIGHT}").matches)?"light":"dark";
d.dataset.menu=matchMedia("${SMALL_SCREEN}").matches?"closed":m||"open"})()`;
