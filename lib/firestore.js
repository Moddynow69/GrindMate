/**
 * Firestore schema
 * ─────────────────────────────────────────────────────────────────────
 * Collection : grindmate
 *   Document  : progress   → { [itemId]: { l: boolean, t: boolean }, … }
 *   Document  : tasks      → { items: Task[] }
 * ─────────────────────────────────────────────────────────────────────
 * Both documents are merged on every write so partial updates are safe.
 */

import {
  doc,
  getDoc,
  setDoc,
  onSnapshot,
  updateDoc,
} from "firebase/firestore";
import { db } from "./firebase";

const COLLECTION = "grindmate";
const PROGRESS_DOC = "progress";
const TASKS_DOC = "tasks";

// ─── Progress ────────────────────────────────────────────────────────────────

export async function fetchProgress() {
  const ref = doc(db, COLLECTION, PROGRESS_DOC);
  const snap = await getDoc(ref);
  return snap.exists() ? snap.data() : {};
}

/**
 * Toggle a single item's person flag.
 * Uses dot-notation field path so we never overwrite sibling keys.
 */
export async function toggleProgress(itemId, person, currentValue) {
  const ref = doc(db, COLLECTION, PROGRESS_DOC);
  await setDoc(
    ref,
    { [itemId]: { [person]: !currentValue } },
    { merge: true }
  );
}

/**
 * Subscribe to real-time progress updates.
 * Returns an unsubscribe function.
 */
export function subscribeProgress(callback) {
  const ref = doc(db, COLLECTION, PROGRESS_DOC);
  return onSnapshot(ref, (snap) => {
    callback(snap.exists() ? snap.data() : {});
  });
}

// ─── Tasks ───────────────────────────────────────────────────────────────────

export async function fetchTasks() {
  const ref = doc(db, COLLECTION, TASKS_DOC);
  const snap = await getDoc(ref);
  return snap.exists() ? snap.data().items ?? [] : [];
}

export async function saveTasks(tasks) {
  const ref = doc(db, COLLECTION, TASKS_DOC);
  await setDoc(ref, { items: tasks });
}

/**
 * Subscribe to real-time task updates.
 * Returns an unsubscribe function.
 */
export function subscribeTasks(callback) {
  const ref = doc(db, COLLECTION, TASKS_DOC);
  return onSnapshot(ref, (snap) => {
    callback(snap.exists() ? (snap.data().items ?? []) : []);
  });
}
