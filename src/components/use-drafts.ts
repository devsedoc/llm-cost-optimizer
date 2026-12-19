import { useSyncExternalStore } from "react";
import { blankDraft, readSavedDrafts, type Draft } from "@/lib/workload";

const STORAGE_KEY = "workload-v1";
const EMPTY_FORM: Draft[] = [blankDraft("first")];

// The form lives here, outside React, so the server and the first browser render
// both show an empty form and the saved one appears right after.
let drafts: Draft[] | null = null;
const listeners = new Set<() => void>();

function getDrafts(): Draft[] {
  if (drafts === null) {
    try {
      drafts = readSavedDrafts(localStorage.getItem(STORAGE_KEY)) ?? EMPTY_FORM;
    } catch {
      drafts = EMPTY_FORM; // Storage is blocked, so the form works but won't survive a reload.
    }
  }
  return drafts;
}

function setDrafts(next: Draft[]) {
  drafts = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Same as above: keep going without saving.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Like useState, but the value survives a page reload. */
export function useDrafts() {
  const current = useSyncExternalStore(subscribe, getDrafts, () => EMPTY_FORM);
  return [current, setDrafts] as const;
}
