import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  limit,
  serverTimestamp,
  Timestamp,
  Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';

export interface RankingEntry {
  id: string;
  nickname: string;
  foundCount: number;
  totalCount: number;
  accuracyPct: number;
  elapsedSeconds: number;
  subjectPair: string;
  createdAtMs: number;
}

export interface SubmitRankingPayload {
  nickname: string;
  foundCount: number;
  totalCount: number;
  accuracyPct: number;
  elapsedSeconds: number;
  subjectPair: string;
}

const COLLECTION_NAME = 'experience_rankings';

export function sortRankings(entries: RankingEntry[]): RankingEntry[] {
  return [...entries].sort((a, b) => {
    // 1. Higher foundCount first
    if (b.foundCount !== a.foundCount) return b.foundCount - a.foundCount;
    // 2. Higher accuracyPct (precision) first
    if (b.accuracyPct !== a.accuracyPct) return b.accuracyPct - a.accuracyPct;
    // 3. Faster completion time first
    if (a.elapsedSeconds !== b.elapsedSeconds) return a.elapsedSeconds - b.elapsedSeconds;
    // 4. Earlier submission first
    return a.createdAtMs - b.createdAtMs;
  });
}

export function getRankForEntry(entries: RankingEntry[], entryId: string): { rank: number; total: number } {
  const sorted = sortRankings(entries);
  const idx = sorted.findIndex((item) => item.id === entryId);
  if (idx === -1) {
    return { rank: sorted.length + 1, total: sorted.length + 1 };
  }
  return { rank: idx + 1, total: sorted.length };
}

export async function submitRankingResult(payload: SubmitRankingPayload): Promise<string> {
  const cleanNickname = payload.nickname.trim().slice(0, 30) || '참가자';
  const totalCount = Math.max(1, Math.min(20, Math.round(payload.totalCount)));
  const foundCount = Math.max(0, Math.min(totalCount, Math.round(payload.foundCount)));
  const accuracyPct = Math.max(0, Math.min(100, Math.round(payload.accuracyPct)));
  const elapsedSeconds = Math.max(0, Math.min(300, Math.round(payload.elapsedSeconds)));
  const subjectPair = payload.subjectPair.trim().slice(0, 60) || '세특 체험';

  const entryId = `rank_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const docRef = doc(db, COLLECTION_NAME, entryId);

  try {
    await setDoc(docRef, {
      nickname: cleanNickname,
      foundCount,
      totalCount,
      accuracyPct,
      elapsedSeconds,
      subjectPair,
      createdAt: serverTimestamp(),
    });
    return entryId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${COLLECTION_NAME}/${entryId}`);
    throw error;
  }
}

export function subscribeRankings(
  onUpdate: (sortedEntries: RankingEntry[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const q = query(
    collection(db, COLLECTION_NAME),
    orderBy('createdAt', 'desc'),
    limit(200)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: RankingEntry[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        let createdAtMs = Date.now();
        if (data.createdAt instanceof Timestamp) {
          createdAtMs = data.createdAt.toMillis();
        } else if (typeof data.createdAt === 'number') {
          createdAtMs = data.createdAt;
        }

        items.push({
          id: docSnap.id,
          nickname: String(data.nickname || '참가자'),
          foundCount: Number(data.foundCount ?? 0),
          totalCount: Number(data.totalCount ?? 9),
          accuracyPct: Number(data.accuracyPct ?? 0),
          elapsedSeconds: Number(data.elapsedSeconds ?? 0),
          subjectPair: String(data.subjectPair || ''),
          createdAtMs,
        });
      });

      onUpdate(sortRankings(items));
    },
    (error) => {
      if (onError) onError(error);
      try {
        handleFirestoreError(error, OperationType.LIST, COLLECTION_NAME);
      } catch (e) {
        console.error('Ranking subscription error:', e);
      }
    }
  );
}

export async function deleteRankingEntry(entryId: string): Promise<void> {
  if (!entryId) return;
  const path = `${COLLECTION_NAME}/${entryId}`;
  try {
    await deleteDoc(doc(db, COLLECTION_NAME, entryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
    throw error;
  }
}
