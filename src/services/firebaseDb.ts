import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocFromServer,
  getDocs,
  deleteDoc,
  addDoc,
  updateDoc,
  arrayUnion,
  onSnapshot,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
  Unsubscribe,
} from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType } from '../firebase';
import { AllGradesData, ByteCalcMode, ChatMessage, GroupReport, GroupRoom, MemberGradeInfo, TeacherClassFolder, TeacherFolderStudent, TeacherVerificationRequest, UserProfile } from '../types';

function stripUndefined<T extends Record<string, any>>(obj: T): Record<string, any> {
  const result: Record<string, any> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      result[key] = value;
    }
  }
  return result;
}

async function withTimeout<T>(promise: Promise<T>, ms: number, timeoutMessage: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error(timeoutMessage)), ms);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

// ==========================================
// 1. User Record & Grade Data Sync
// ==========================================

function sanitizeForFirestore(val: any): any {
  if (Array.isArray(val)) {
    return val.map(sanitizeForFirestore);
  }
  if (val && typeof val === 'object' && !(val instanceof Date)) {
    const out: Record<string, any> = {};
    for (const [k, v] of Object.entries(val)) {
      if (v !== undefined) {
        out[k] = sanitizeForFirestore(v);
      }
    }
    return out;
  }
  return val;
}

export async function saveUserRecordsToFirestore(
  userId: string,
  allGradesData: AllGradesData,
  byteCalcMode: ByteCalcMode
): Promise<void> {
  const path = `users/${userId}/data/records`;
  try {
    const docRef = doc(db, 'users', userId, 'data', 'records');
    await withTimeout(
      setDoc(
        docRef,
        sanitizeForFirestore({
          userId,
          allGradesData,
          byteCalcMode,
          updatedAt: new Date().toISOString(),
        }),
        { merge: true }
      ),
      10000,
      '기록 저장 중 응답이 지연되고 있습니다.'
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
    throw error;
  }
}

export async function getUserRecordsFromFirestore(
  userId: string,
  options?: { preferServer?: boolean; throwOnError?: boolean }
): Promise<{ allGradesData?: AllGradesData; byteCalcMode?: ByteCalcMode } | null> {
  const path = `users/${userId}/data/records`;
  const docRef = doc(db, 'users', userId, 'data', 'records');

  try {
    let snapshot;
    if (options?.preferServer) {
      try {
        snapshot = await withTimeout(
          getDocFromServer(docRef),
          8000,
          '학생 기록을 불러오는 중 응답이 지연되고 있습니다.'
        );
      } catch (serverErr) {
        console.warn('getDocFromServer fallback to getDoc:', serverErr);
        snapshot = await withTimeout(
          getDoc(docRef),
          8000,
          '학생 기록을 불러오는 중 응답이 지연되고 있습니다.'
        );
      }
    } else {
      snapshot = await withTimeout(
        getDoc(docRef),
        8000,
        '기록을 불러오는 중 응답이 지연되고 있습니다.'
      );
    }

    if (snapshot.exists()) {
      const data = snapshot.data();
      return {
        allGradesData: data.allGradesData,
        byteCalcMode: data.byteCalcMode,
      };
    }
    return null;
  } catch (error) {
    console.warn('Failed to get user records from Firestore:', error);
    if (options?.throwOnError) {
      throw error;
    }
    return null;
  }
}

export function subscribeUserRecords(
  userId: string,
  onData: (data: { allGradesData?: AllGradesData; byteCalcMode?: ByteCalcMode } | null) => void,
  onError?: (error: unknown) => void
): Unsubscribe {
  const path = `users/${userId}/data/records`;
  const docRef = doc(db, 'users', userId, 'data', 'records');

  return onSnapshot(
    docRef,
    (snapshot) => {
      // Ignore local pending writes to prevent feedback loops during typing
      if (snapshot.metadata.hasPendingWrites) {
        return;
      }
      if (snapshot.exists()) {
        const data = snapshot.data();
        onData({
          allGradesData: data.allGradesData,
          byteCalcMode: data.byteCalcMode,
        });
      } else {
        onData(null);
      }
    },
    (error) => {
      if (onError) {
        onError(error);
      } else {
        handleFirestoreError(error, OperationType.GET, path);
      }
    }
  );
}

// ==========================================
// 2. User Profile Sync
// ==========================================

export async function getUserProfileFromFirestore(
  userId: string
): Promise<Partial<UserProfile> | null> {
  const path = `users/${userId}`;
  try {
    const docRef = doc(db, 'users', userId);
    const snapshot = await getDoc(docRef);
    if (snapshot.exists()) {
      return snapshot.data() as Partial<UserProfile>;
    }
    return null;
  } catch (error) {
    console.warn('Failed to get user profile from Firestore:', error);
    return null;
  }
}

export async function findUserByEmailInFirestore(
  email: string
): Promise<(Partial<UserProfile> & { uid: string }) | null> {
  const trimmed = email.trim();
  const lower = trimmed.toLowerCase();
  if (!lower) return null;

  try {
    const usersCol = collection(db, 'users');

    // 1. Query by emailLower
    const qLower = query(usersCol, where('emailLower', '==', lower), limit(1));
    const snapLower = await getDocs(qLower);
    if (!snapLower.empty) {
      const d = snapLower.docs[0];
      return { uid: d.id, ...(d.data() as Partial<UserProfile>) };
    }

    // 2. Query by exact email (lower or raw) for legacy docs
    const qEmail = query(usersCol, where('email', '==', lower), limit(1));
    const snapEmail = await getDocs(qEmail);
    if (!snapEmail.empty) {
      const d = snapEmail.docs[0];
      return { uid: d.id, ...(d.data() as Partial<UserProfile>) };
    }

    if (trimmed !== lower) {
      const qRaw = query(usersCol, where('email', '==', trimmed), limit(1));
      const snapRaw = await getDocs(qRaw);
      if (!snapRaw.empty) {
        const d = snapRaw.docs[0];
        return { uid: d.id, ...(d.data() as Partial<UserProfile>) };
      }
    }

    return null;
  } catch (error) {
    console.warn('Failed to find user by email in Firestore:', error);
    return null;
  }
}

export async function saveUserProfileToFirestore(
  userId: string,
  profile: Partial<UserProfile>
): Promise<void> {
  const path = `users/${userId}`;
  try {
    const docRef = doc(db, 'users', userId);
    const cleanProfile = stripUndefined(profile);
    if (cleanProfile.email && typeof cleanProfile.email === 'string') {
      cleanProfile.emailLower = cleanProfile.email.trim().toLowerCase();
    }
    await setDoc(
      docRef,
      {
        ...cleanProfile,
        userId,
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeUserProfile(
  userId: string,
  onData: (profile: Partial<UserProfile>) => void
): Unsubscribe {
  const path = `users/${userId}`;
  const docRef = doc(db, 'users', userId);

  return onSnapshot(
    docRef,
    (snapshot) => {
      if (snapshot.exists()) {
        onData(snapshot.data() as Partial<UserProfile>);
      }
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    }
  );
}

// ==========================================
// 3. Rooms Real-Time Sync
// ==========================================

export function subscribeRooms(
  onData: (rooms: GroupRoom[]) => void
): Unsubscribe {
  const path = 'rooms';
  const colRef = collection(db, 'rooms');

  return onSnapshot(
    colRef,
    (snapshot) => {
      const rooms: GroupRoom[] = [];
      snapshot.forEach((d) => {
        const data = d.data();
        rooms.push({
          id: d.id,
          name: data.name || '',
          category: data.category || '',
          creatorId: data.creatorId || '',
          creatorName: data.creatorName || '',
          hasPassword: Boolean(data.hasPassword),
          password: data.password || '',
          createdAt: data.createdAt || '',
          memberCount: data.memberCount || 1,
          isDeleted: Boolean(data.isDeleted),
          deletedReason: data.deletedReason || '',
          deletedBy: data.deletedBy || '',
          deletedAt: data.deletedAt || '',
        });
      });
      onData(rooms);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeSingleRoom(
  roomId: string,
  onData: (room: GroupRoom | null) => void
): Unsubscribe {
  const path = `rooms/${roomId}`;
  const docRef = doc(db, 'rooms', roomId);

  return onSnapshot(
    docRef,
    (snapshot) => {
      if (!snapshot.exists()) {
        onData(null);
        return;
      }
      const data = snapshot.data();
      onData({
        id: snapshot.id,
        name: data.name || '',
        category: data.category || '',
        creatorId: data.creatorId || '',
        creatorName: data.creatorName || '',
        hasPassword: Boolean(data.hasPassword),
        password: data.password || '',
        createdAt: data.createdAt || '',
        memberCount: data.memberCount || 1,
        isDeleted: Boolean(data.isDeleted),
        deletedReason: data.deletedReason || '',
        deletedBy: data.deletedBy || '',
        deletedAt: data.deletedAt || '',
      });
    },
    (error) => {
      console.warn('Room subscription notice:', error);
    }
  );
}

export async function createRoomInFirestore(room: Omit<GroupRoom, 'id'> & { id?: string }): Promise<string> {
  const path = 'rooms';
  try {
    const colRef = collection(db, 'rooms');
    const roomId = room.id || `room_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
    const docRef = doc(db, 'rooms', roomId);

    await setDoc(docRef, {
      ...room,
      id: roomId,
      createdAt: new Date().toISOString(),
      memberCount: 1,
      isDeleted: false,
    });
    return roomId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
    return '';
  }
}

export async function deleteRoomInFirestore(roomId: string): Promise<void> {
  const path = `rooms/${roomId}`;
  try {
    const docRef = doc(db, 'rooms', roomId);
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function adminForceDeleteRoomInFirestore(
  roomId: string,
  reason: string
): Promise<void> {
  const path = `rooms/${roomId}`;
  try {
    const docRef = doc(db, 'rooms', roomId);
    await setDoc(
      docRef,
      {
        isDeleted: true,
        deletedReason: reason.trim() || '관리자에 의해 방이 삭제되었습니다.',
        deletedBy: 'admin',
        deletedAt: new Date().toISOString(),
      },
      { merge: true }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// ==========================================
// 4. Room Members & Grade Sync
// ==========================================

export async function syncMemberToRoom(roomId: string, member: MemberGradeInfo): Promise<void> {
  const path = `rooms/${roomId}/members/${member.userId}`;
  try {
    const docRef = doc(db, 'rooms', roomId, 'members', member.userId);
    await setDoc(
      docRef,
      {
        ...member,
        joinedAt: new Date().toISOString(),
      },
      { merge: true }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeRoomMembers(
  roomId: string,
  onData: (members: MemberGradeInfo[]) => void
): Unsubscribe {
  const path = `rooms/${roomId}/members`;
  const colRef = collection(db, 'rooms', roomId, 'members');

  return onSnapshot(
    colRef,
    (snapshot) => {
      const members: MemberGradeInfo[] = [];
      snapshot.forEach((d) => {
        const data = d.data();
        members.push(data as MemberGradeInfo);
      });
      onData(members);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function removeMemberFromRoom(roomId: string, userId: string): Promise<void> {
  const path = `rooms/${roomId}/members/${userId}`;
  try {
    const docRef = doc(db, 'rooms', roomId, 'members', userId);
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ==========================================
// 5. Room Real-Time Chat Sync
// ==========================================

export async function sendChatMessageToFirestore(
  roomId: string,
  message: {
    senderId: string;
    senderName: string;
    senderAvatar?: string;
    text: string;
    emoticonUrl?: string;
    readBy?: string[];
  }
): Promise<void> {
  const path = `rooms/${roomId}/chats`;
  try {
    const colRef = collection(db, 'rooms', roomId, 'chats');
    const docData: Record<string, any> = {
      senderId: message.senderId,
      senderName: message.senderName || '익명',
      senderAvatar: message.senderAvatar || '',
      text: message.text,
      roomId,
      readBy: Array.isArray(message.readBy) && message.readBy.length > 0 ? message.readBy : [message.senderId],
      createdAt: new Date().toISOString(),
      timestamp: serverTimestamp(),
    };
    if (message.emoticonUrl) {
      docData.emoticonUrl = message.emoticonUrl;
    }
    await addDoc(colRef, docData);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
    throw error;
  }
}

export async function markChatMessagesAsRead(
  roomId: string,
  messageIds: string[],
  userId: string
): Promise<void> {
  if (!messageIds.length || !userId || !roomId) return;
  for (const msgId of messageIds) {
    const path = `rooms/${roomId}/chats/${msgId}`;
    try {
      const docRef = doc(db, 'rooms', roomId, 'chats', msgId);
      await updateDoc(docRef, {
        readBy: arrayUnion(userId),
      });
    } catch (error) {
      console.warn('Read status sync notice:', error);
    }
  }
}

export async function updateMemberChatsProfile(
  roomId: string,
  userId: string,
  profile: {
    senderName: string;
    senderAvatar?: string;
  }
): Promise<void> {
  if (!roomId || !userId) return;
  const path = `rooms/${roomId}/chats`;
  try {
    const colRef = collection(db, 'rooms', roomId, 'chats');
    const q = query(colRef, where('senderId', '==', userId));
    const snapshot = await getDocs(q);
    const updates = snapshot.docs.map((docSnap) =>
      updateDoc(docSnap.ref, {
        senderName: profile.senderName,
        senderAvatar: profile.senderAvatar || '',
      })
    );
    await Promise.all(updates);
  } catch (error) {
    console.warn('Chat messages profile update notice:', error);
  }
}

export function subscribeRoomChats(
  roomId: string,
  onData: (messages: ChatMessage[]) => void
): Unsubscribe {
  const path = `rooms/${roomId}/chats`;
  const colRef = collection(db, 'rooms', roomId, 'chats');

  return onSnapshot(
    colRef,
    (snapshot) => {
      const messages: ChatMessage[] = [];
      snapshot.forEach((d) => {
        const data = d.data();
        messages.push({
          id: d.id,
          roomId: data.roomId || roomId,
          senderId: data.senderId || '',
          senderName: data.senderName || '익명',
          senderAvatar: data.senderAvatar || '',
          text: data.text || '',
          emoticonUrl: data.emoticonUrl || '',
          readBy: Array.isArray(data.readBy) ? data.readBy : [data.senderId || ''],
          createdAt: data.createdAt || new Date().toISOString(),
        });
      });
      messages.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
      onData(messages);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

// ==========================================
// 6. Group Reports (신고 기능)
// ==========================================

export async function submitGroupReportToFirestore(
  report: Omit<GroupReport, 'id' | 'createdAt'>
): Promise<string> {
  const path = 'reports';
  try {
    const colRef = collection(db, 'reports');
    const docRef = await addDoc(colRef, {
      ...report,
      status: 'pending',
      createdAt: new Date().toISOString(),
      timestamp: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
    return '';
  }
}

export function subscribeGroupReports(
  onData: (reports: GroupReport[]) => void
): Unsubscribe {
  const path = 'reports';
  const colRef = collection(db, 'reports');

  return onSnapshot(
    colRef,
    (snapshot) => {
      const reports: GroupReport[] = [];
      snapshot.forEach((d) => {
        const data = d.data();
        reports.push({
          id: d.id,
          schoolName: data.schoolName || '',
          roomName: data.roomName || '',
          roomId: data.roomId || '',
          reason: data.reason || '',
          imageUrl: data.imageUrl || '',
          reporterId: data.reporterId || '',
          reporterName: data.reporterName || '익명',
          createdAt: data.createdAt || new Date().toISOString(),
          status: data.status || 'pending',
        });
      });
      reports.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      onData(reports);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function deleteReportFromFirestore(reportId: string): Promise<void> {
  const path = `reports/${reportId}`;
  try {
    const docRef = doc(db, 'reports', reportId);
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ==========================================
// 7. Teacher Verifications Sync
// ==========================================

export async function submitTeacherVerificationToFirestore(
  verification: Omit<TeacherVerificationRequest, 'id'> & { id?: string }
): Promise<string> {
  const path = 'teacher_verifications';
  try {
    const docId = verification.id || `tv_${verification.userId}_${Date.now()}`;
    const docRef = doc(db, 'teacher_verifications', docId);
    const cleanData = stripUndefined(verification);

    await setDoc(docRef, {
      ...cleanData,
      id: docId,
      createdAt: verification.createdAt || new Date().toISOString(),
      status: verification.status || 'pending',
      timestamp: serverTimestamp(),
    });
    return docId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
    throw error;
  }
}

export function subscribeTeacherVerifications(
  onData: (verifications: TeacherVerificationRequest[]) => void
): Unsubscribe {
  const path = 'teacher_verifications';
  const colRef = collection(db, 'teacher_verifications');

  return onSnapshot(
    colRef,
    (snapshot) => {
      const list: TeacherVerificationRequest[] = [];
      snapshot.forEach((d) => {
        const data = d.data();
        list.push({
          id: d.id,
          userId: data.userId || '',
          email: data.email || '',
          customId: data.customId || '선생님',
          proofUrl: data.proofUrl || '',
          fileName: data.fileName || '',
          createdAt: data.createdAt || new Date().toISOString(),
          status: data.status || 'pending',
          revokeReason: data.revokeReason || '',
          reviewedAt: data.reviewedAt || '',
          reviewedBy: data.reviewedBy || '',
        });
      });
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function updateTeacherVerificationStatus(
  verificationId: string,
  userId: string,
  status: 'approved' | 'rejected' | 'revoked',
  adminId: string,
  reason?: string
): Promise<void> {
  const vPath = `teacher_verifications/${verificationId}`;
  const now = new Date().toISOString();
  const cleanReason = (reason || '').trim();
  try {
    const vDocRef = doc(db, 'teacher_verifications', verificationId);
    await updateDoc(vDocRef, {
      status,
      reviewedAt: now,
      reviewedBy: adminId,
      ...(status === 'revoked'
        ? { revokeReason: cleanReason }
        : status === 'approved'
        ? { revokeReason: '' }
        : {}),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, vPath);
  }

  // Update user profile accordingly
  const uPath = `users/${userId}`;
  try {
    const uDocRef = doc(db, 'users', userId);
    if (status === 'approved') {
      await setDoc(
        uDocRef,
        {
          role: 'teacher',
          isTeacher: true,
          teacherVerificationStatus: 'approved',
          teacherRevokeReason: '',
          teacherReviewedAt: now,
          updatedAt: now,
        },
        { merge: true }
      );
    } else if (status === 'revoked') {
      await setDoc(
        uDocRef,
        {
          role: 'student',
          isTeacher: false,
          teacherVerificationStatus: 'revoked',
          teacherRevokeReason: cleanReason,
          teacherReviewedAt: now,
          updatedAt: now,
        },
        { merge: true }
      );
    } else {
      await setDoc(
        uDocRef,
        {
          role: 'student',
          isTeacher: false,
          teacherVerificationStatus: 'rejected',
          teacherReviewedAt: now,
          updatedAt: now,
        },
        { merge: true }
      );
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, uPath);
  }
}

// ==========================================
// 8. Teacher Class Folders & Student Management
// ==========================================

export function generateClassJoinCode(): string {
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let rand = '';
  for (let i = 0; i < 4; i++) {
    rand += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `TC-${rand}`;
}

export async function createTeacherFolderInFirestore(
  teacherId: string,
  teacherName: string,
  folderName: string
): Promise<TeacherClassFolder | null> {
  const path = 'teacher_folders';
  try {
    const colRef = collection(db, 'teacher_folders');
    const folderId = `tf_${teacherId}_${Date.now()}`;
    const docRef = doc(db, 'teacher_folders', folderId);
    const joinCode = generateClassJoinCode();

    const newFolder: TeacherClassFolder = {
      id: folderId,
      teacherId,
      teacherName,
      name: folderName.trim() || '새 학급 폴더',
      joinCode,
      createdAt: new Date().toISOString(),
      studentIds: [],
      students: [],
    };

    await setDoc(docRef, {
      ...newFolder,
      timestamp: serverTimestamp(),
    });

    return newFolder;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
    return null;
  }
}

export async function updateTeacherFolderNameInFirestore(
  folderId: string,
  newName: string
): Promise<void> {
  const path = `teacher_folders/${folderId}`;
  try {
    const docRef = doc(db, 'teacher_folders', folderId);
    await updateDoc(docRef, {
      name: newName.trim(),
      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteTeacherFolderInFirestore(folderId: string): Promise<void> {
  const path = `teacher_folders/${folderId}`;
  try {
    const docRef = doc(db, 'teacher_folders', folderId);
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeTeacherFolders(
  teacherId: string,
  onData: (folders: TeacherClassFolder[]) => void
): Unsubscribe {
  const path = 'teacher_folders';
  const colRef = collection(db, 'teacher_folders');
  const q = query(colRef, where('teacherId', '==', teacherId));

  return onSnapshot(
    q,
    (snapshot) => {
      const folders: TeacherClassFolder[] = [];
      snapshot.forEach((d) => {
        const data = d.data();
        folders.push({
          id: d.id,
          teacherId: data.teacherId || '',
          teacherName: data.teacherName || '',
          name: data.name || '학급 폴더',
          joinCode: data.joinCode || '',
          createdAt: data.createdAt || new Date().toISOString(),
          updatedAt: data.updatedAt,
          studentIds: Array.isArray(data.studentIds) ? data.studentIds : [],
          students: Array.isArray(data.students) ? data.students : [],
        });
      });
      folders.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
      onData(folders);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function joinTeacherFolderByCode(
  joinCode: string,
  student: TeacherFolderStudent
): Promise<{ success: boolean; message: string; folder?: TeacherClassFolder }> {
  const cleanCode = joinCode.trim().toUpperCase();
  if (!cleanCode) {
    return { success: false, message: '참여 코드를 입력해 주세요.' };
  }

  const candidateCodes = cleanCode.startsWith('TC-')
    ? [cleanCode]
    : /^[A-Z0-9]{4}$/.test(cleanCode)
    ? [cleanCode, `TC-${cleanCode}`]
    : [cleanCode];

  const compactAvatarUrl =
    student.avatarUrl &&
    (!student.avatarUrl.startsWith('data:') || student.avatarUrl.length <= 4000)
      ? student.avatarUrl
      : '';

  const path = 'teacher_folders';
  try {
    const colRef = collection(db, 'teacher_folders');
    const q =
      candidateCodes.length > 1
        ? query(colRef, where('joinCode', 'in', candidateCodes), limit(1))
        : query(colRef, where('joinCode', '==', cleanCode), limit(1));

    const snapshot = await withTimeout(
      getDocs(q),
      10000,
      '네트워크 응답이 지연되고 있습니다. 잠시 후 다시 시도해 주세요.'
    );

    if (snapshot.empty) {
      return { success: false, message: '일치하는 학급 참여 코드를 찾을 수 없습니다. 코드를 다시 확인해 주세요.' };
    }

    const docSnap = snapshot.docs[0];
    const folderData = docSnap.data();
    const studentIds: string[] = Array.isArray(folderData.studentIds) ? folderData.studentIds : [];
    const students: TeacherFolderStudent[] = Array.isArray(folderData.students) ? folderData.students : [];

    if (studentIds.includes(student.userId)) {
      return {
        success: true,
        message: `이미 [${folderData.name}] 반에 참여되어 있습니다.`,
        folder: {
          id: docSnap.id,
          teacherId: folderData.teacherId || '',
          teacherName: folderData.teacherName || '',
          name: folderData.name || '',
          joinCode: folderData.joinCode || '',
          createdAt: folderData.createdAt || '',
          studentIds,
          students,
        },
      };
    }

    const updatedIds = [...studentIds, student.userId];
    const updatedStudents = [
      ...students.filter((s) => s.userId !== student.userId),
      {
        userId: student.userId,
        customId: student.customId,
        email: student.email || '',
        avatarUrl: compactAvatarUrl,
        joinedAt: new Date().toISOString(),
        targetDept: student.targetDept || '',
        targetUniversity: student.targetUniversity || '',
      },
    ];

    await withTimeout(
      updateDoc(docSnap.ref, {
        studentIds: updatedIds,
        students: updatedStudents,
        updatedAt: new Date().toISOString(),
      }),
      10000,
      '반 참여 저장 중 응답이 지연되고 있습니다. 잠시 후 다시 시도해 주세요.'
    );

    return {
      success: true,
      message: `[${folderData.name}] (${folderData.teacherName || '선생님'}) 반에 성공적으로 참여하였습니다!`,
      folder: {
        id: docSnap.id,
        teacherId: folderData.teacherId || '',
        teacherName: folderData.teacherName || '',
        name: folderData.name || '',
        joinCode: folderData.joinCode || '',
        createdAt: folderData.createdAt || '',
        studentIds: updatedIds,
        students: updatedStudents,
      },
    };
  } catch (error: any) {
    handleFirestoreError(error, OperationType.WRITE, path);
    return { success: false, message: error?.message || '반 참여 처리 중 오류가 발생했습니다.' };
  }
}

export async function leaveTeacherFolder(folderId: string, studentId: string): Promise<void> {
  const path = `teacher_folders/${folderId}`;
  try {
    const docRef = doc(db, 'teacher_folders', folderId);
    const snap = await withTimeout(
      getDoc(docRef),
      10000,
      '반 정보 조회 중 응답이 지연되었습니다. 잠시 후 다시 시도해 주세요.'
    );
    if (!snap.exists()) return;

    const data = snap.data();
    const studentIds: string[] = Array.isArray(data.studentIds) ? data.studentIds : [];
    const students: TeacherFolderStudent[] = Array.isArray(data.students) ? data.students : [];

    await withTimeout(
      updateDoc(docRef, {
        studentIds: studentIds.filter((id) => id !== studentId),
        students: students.filter((s) => s.userId !== studentId),
        updatedAt: new Date().toISOString(),
      }),
      10000,
      '반 나가기 처리 중 응답이 지연되었습니다. 잠시 후 다시 시도해 주세요.'
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
    throw error;
  }
}

export function subscribeStudentEnrolledFolders(
  studentId: string,
  onData: (folders: TeacherClassFolder[]) => void
): Unsubscribe {
  const path = 'teacher_folders';
  const colRef = collection(db, 'teacher_folders');
  const q = query(colRef, where('studentIds', 'array-contains', studentId));

  return onSnapshot(
    q,
    (snapshot) => {
      const list: TeacherClassFolder[] = [];
      snapshot.forEach((d) => {
        const data = d.data();
        list.push({
          id: d.id,
          teacherId: data.teacherId || '',
          teacherName: data.teacherName || '',
          name: data.name || '',
          joinCode: data.joinCode || '',
          createdAt: data.createdAt || '',
          studentIds: Array.isArray(data.studentIds) ? data.studentIds : [],
          students: Array.isArray(data.students) ? data.students : [],
        });
      });
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}
