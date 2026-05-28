import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from '../firebaseConfig';
import type { CalendarEvent } from '../interfaces/event';

export type { CalendarEvent };

const COLLECTION = 'events';

export async function getEvents(userId: string): Promise<CalendarEvent[]> {
  const q = query(collection(db, COLLECTION), where('userId', '==', userId));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((document) => ({
    id: document.id,
    ...(document.data() as Omit<CalendarEvent, 'id'>),
  }));
}

export async function addEvent(event: Omit<CalendarEvent, 'id'>): Promise<string> {
  const docRef = await addDoc(collection(db, COLLECTION), event);
  return docRef.id;
}

export async function updateEvent(id: string, data: Partial<Omit<CalendarEvent, 'id'>>): Promise<void> {
  await updateDoc(doc(db, COLLECTION, id), data);
}

export async function deleteEvent(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTION, id));
}
