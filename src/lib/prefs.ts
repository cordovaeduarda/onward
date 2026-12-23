"use client";

import { useSyncExternalStore } from "react";
import { LIGHT, MENU_KEY, SMALL_SCREEN, THEME_KEY, TIMER_KEY } from "./prefs-script";

/*
 * Per-device display preferences. They live as attributes on <html>, so CSS can use them before
 * React loads: PREFS_SCRIPT (prefs-script.ts) sets them while the page is being parsed, which avoids a flash.
 */
export type ThemeChoice = "dark" | "light" | "system";

const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

const readTheme = (): ThemeChoice => {
  const saved = localStorage.getItem(THEME_KEY);
  return saved === "light" || saved === "system" ? saved : "dark";
};

function applyTheme() {
  const choice = readTheme();
  document.documentElement.dataset.theme = choice === "system" ? (matchMedia(LIGHT).matches ? "light" : "dark") : choice;
  notify();
}

export function setTheme(choice: ThemeChoice) {
  localStorage.setItem(THEME_KEY, choice);
  applyTheme();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const media = matchMedia(LIGHT);
  media.addEventListener("change", applyTheme);
  return () => {
    listeners.delete(listener);
    media.removeEventListener("change", applyTheme);
  };
}

export const useThemeChoice = () => useSyncExternalStore<ThemeChoice>(subscribe, readTheme, () => "dark");

/** The theme on screen, after resolving "system". */
export const useTheme = () =>
  useSyncExternalStore<"dark" | "light">(
    subscribe,
    () => (document.documentElement.dataset.theme === "light" ? "light" : "dark"),
    () => "dark",
  );

export const useMenuOpen = () =>
  useSyncExternalStore(
    subscribe,
    () => document.documentElement.dataset.menu !== "closed",
    () => true,
  );

export function setMenuOpen(open: boolean) {
  const value = open ? "open" : "closed";
  document.documentElement.dataset.menu = value;
  // On a small screen the menu covers the page, so opening it there isn't a lasting preference.
  if (!matchMedia(SMALL_SCREEN).matches) localStorage.setItem(MENU_KEY, value);
  notify();
}

/** Closes the menu after picking something on a small screen, where it covers the page. */
export function closeMenuOnSmallScreen() {
  if (matchMedia(SMALL_SCREEN).matches) setMenuOpen(false);
}

export const useTimerShown = () =>
  useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(TIMER_KEY) !== "hidden",
    () => true,
  );

export function setTimerShown(shown: boolean) {
  localStorage.setItem(TIMER_KEY, shown ? "shown" : "hidden");
  notify();
}
