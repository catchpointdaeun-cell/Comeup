import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Send, Users, DoorOpen, Lock, Trash2, Search, CheckCheck, Calendar, MessageSquare, ShieldAlert, Flag, Smile, X, Sparkles, GraduationCap } from 'lucide-react';
import { ChatMessage, GroupRoom, MemberGradeInfo } from '../types';
import { UserAvatar } from './UserAvatar';
import { ALL_EMOTICONS, EmoticonItem } from '../constants/emoticons';

interface GroupTabProps {
  activeRoom: GroupRoom | null;
  matchingRooms: GroupRoom[];
  roomUsersData: MemberGradeInfo[];
  chatMessages: ChatMessage[];
  currentUserId: string;
  customId: string;
  avatarUrl?: string;
  roomSearchStatus: string;
  isAdmin?: boolean;
  reportsCount?: number;
  pendingTeacherCount?: number;
  onSearchRooms: (query: string) => void;
  onCreateRoom: (category: string, name: string, pass: string) => void;
  onOpenPasswordModal: (room: GroupRoom) => void;
  onExitActiveRoom: () => void;
  onDeleteRoomConfirm: () => void;
  onAdminForceDeleteRoom?: (room: GroupRoom) => void;
  onOpenReportModal?: (room?: GroupRoom) => void;
  onOpenAdminReportsModal?: () => void;
  onOpenTeacherVerificationsModal?: () => void;
  onSendMessage: (text: string, emoticonUrl?: string) => void;
  onMarkAsRead?: (messageIds: string[]) => void;
}

export const GroupTab: React.FC<GroupTabProps> = ({
  activeRoom,
  matchingRooms,
  roomUsersData,
  chatMessages,
  currentUserId,
  customId,
  avatarUrl,
  roomSearchStatus,
  isAdmin,
  reportsCount = 0,
  pendingTeacherCount = 0,
  onSearchRooms,
  onCreateRoom,
  onOpenPasswordModal,
  onExitActiveRoom,
  onDeleteRoomConfirm,
  onAdminForceDeleteRoom,
  onOpenReportModal,
  onOpenAdminReportsModal,
  onOpenTeacherVerificationsModal,
  onSendMessage,
  onMarkAsRead,
}) => {
  const [groupCategory, setGroupCategory] = useState('');
  const [groupName, setGroupName] = useState('');
  const [groupPassword, setGroupPassword] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [inputChat, setInputChat] = useState('');
  const [isEmoticonPickerOpen, setIsEmoticonPickerOpen] = useState(false);
  const [activePackTab, setActivePackTab] = useState<'pack1' | 'pack2'>('pack1');

  const chatContainerRef = useRef<HTMLDivElement | null>(null);
  const prevChatCountRef = useRef<number>(0);
  const emoticonPickerRef = useRef<HTMLDivElement | null>(null);

  // Map of real-time member profiles to ensure chat messages always reflect updated profiles
  const memberProfileMap = useMemo(() => {
    const map = new Map<string, { name: string; avatar?: string }>();
    roomUsersData.forEach((m) => {
      if (m.userId) {
        map.set(m.userId, {
          name: m.customId,
          avatar: m.avatarUrl,
        });
      }
    });
    if (currentUserId) {
      map.set(currentUserId, {
        name: customId,
        avatar: avatarUrl,
      });
    }
    return map;
  }, [roomUsersData, currentUserId, customId, avatarUrl]);

  // Auto-scroll on new chat
  useEffect(() => {
    if (chatContainerRef.current && chatMessages.length !== prevChatCountRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
      prevChatCountRef.current = chatMessages.length;
    }
  }, [chatMessages.length]);

  // Real-time mark unread messages as read
  useEffect(() => {
    if (!activeRoom || !currentUserId || !onMarkAsRead) return;
    const unreadMsgIds = chatMessages
      .filter((msg) => msg.id && msg.senderId !== currentUserId && (!msg.readBy || !msg.readBy.includes(currentUserId)))
      .map((msg) => msg.id);

    if (unreadMsgIds.length > 0) {
      onMarkAsRead(unreadMsgIds);
    }
  }, [chatMessages, activeRoom?.id, currentUserId, onMarkAsRead]);

  // Click outside to close emoticon picker
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (emoticonPickerRef.current && !emoticonPickerRef.current.contains(e.target as Node)) {
        setIsEmoticonPickerOpen(false);
      }
    };
    if (isEmoticonPickerOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isEmoticonPickerOpen]);

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupCategory.trim() || !groupName.trim() || !groupPassword.trim()) return;
    onCreateRoom(groupCategory.trim(), groupName.trim(), groupPassword.trim());
    setGroupCategory('');
    setGroupName('');
    setGroupPassword('');
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchRooms(searchQuery);
  };

  const handleSearchInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchQuery(val);
    onSearchRooms(val);
  };

  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputChat.trim()) return;
    onSendMessage(inputChat.trim());
    setInputChat('');
  };

  const handleSelectEmoticon = (item: EmoticonItem) => {
    onSendMessage('(이모티콘)', item.url);
    setIsEmoticonPickerOpen(false);
  };

  const formatChatTime = (isoString?: string) => {
    if (!isoString) return '';
    const date = new Date(isoString);
    if (isNaN(date.getTime())) return '';
    const hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? '오후' : '오전';
    const displayHours = hours % 12 || 12;
    const displayMinutes = minutes < 10 ? `0${minutes}` : `${minutes}`;
    return `${ampm} ${displayHours}:${displayMinutes}`;
  };

  const getChatDateKey = (isoString?: string) => {
    if (!isoString) return '';
    const date = new Date(isoString);
    if (isNaN(date.getTime())) return '';
    return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
  };

  const formatChatDateHeader = (isoString?: string) => {
    if (!isoString) return '';
    const date = new Date(isoString);
    if (isNaN(date.getTime())) return '';
    const days = ['일', '월', '화', '수', '목', '금', '토'];
    return `${date.getFullYear()}년 ${date.getMonth() + 1}월 ${date.getDate()}일 (${days[date.getDay()]})`;
  };

  const roomMembers = activeRoom
    ? roomUsersData.filter((m) => m.joinedRoomId === activeRoom.id)
    : [];
  const totalRoomMembersCount = Math.max(1, roomMembers.length);

  return (
    <div className="space-y-6">
      {!activeRoom ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* 새 그룹방 만들기 */}
          <div className="p-5 md:p-6 rounded-xl border bg-white dark:bg-[#131b2c] border-blue-100/90 dark:border-[#1e2a42] shadow-[0_2px_8px_rgba(37,99,235,0.03)]">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <Users className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              새로운 그룹방 만들기
            </h3>
            <form onSubmit={handleCreateSubmit} className="space-y-3.5">
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  소속 학교/기관 카테고리
                </label>
                <input
                  type="text"
                  value={groupCategory}
                  onChange={(e) => setGroupCategory(e.target.value)}
                  placeholder="예: 용남고등학교"
                  className="w-full px-3.5 py-2 border rounded-lg text-xs font-medium bg-slate-50 dark:bg-[#0c1322] border-slate-200 dark:border-[#243350] text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  그룹방 이름
                </label>
                <input
                  type="text"
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  placeholder="예: 2026 수시 스터디 파이널"
                  className="w-full px-3.5 py-2 border rounded-lg text-xs font-medium bg-slate-50 dark:bg-[#0c1322] border-slate-200 dark:border-[#243350] text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  참여 비밀번호
                </label>
                <input
                  type="password"
                  value={groupPassword}
                  onChange={(e) => setGroupPassword(e.target.value)}
                  placeholder="그룹원 공유 비밀번호"
                  className="w-full px-3.5 py-2 border rounded-lg text-xs font-medium bg-slate-50 dark:bg-[#0c1322] border-slate-200 dark:border-[#243350] text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer shadow-xs"
              >
                생성 후 자동 입장
              </button>
            </form>
          </div>

          {/* 개설 그룹방 탐색 */}
          <div className="p-5 md:p-6 rounded-xl border bg-white dark:bg-[#131b2c] border-blue-100/90 dark:border-[#1e2a42] shadow-[0_2px_8px_rgba(37,99,235,0.03)]">
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Search className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                개설 그룹방 통합 검색
              </h3>
            </div>
            <p className="text-[11px] text-slate-400 font-medium mb-3">
              학교 이름, 그룹방 이름, 개설자 이름으로 검색할 수 있습니다.
            </p>
            <form onSubmit={handleSearchSubmit} className="flex gap-2 mb-4">
              <input
                type="text"
                value={searchQuery}
                onChange={handleSearchInputChange}
                placeholder="학교명, 그룹방 이름, 개설자 검색..."
                className="flex-1 px-3.5 py-2.5 border rounded-xl text-xs font-semibold bg-slate-50 dark:bg-[#0c1322] border-slate-200 dark:border-[#243350] text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
              <button
                type="submit"
                className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
              >
                검색
              </button>
            </form>

            <div className="space-y-2 max-h-72 overflow-y-auto">
              {roomSearchStatus === 'searching' && (
                <p className="text-xs text-blue-500 font-bold py-6 text-center">그룹방 탐색 중...</p>
              )}
              {roomSearchStatus === 'empty' && matchingRooms.length === 0 && (
                <p className="text-xs text-slate-400 font-bold py-6 text-center">
                  검색 조건에 일치하는 그룹방이 없습니다.
                </p>
              )}
              {matchingRooms.map((room) => (
                <div
                  key={room.id}
                  className="p-3.5 border rounded-2xl flex items-center justify-between bg-blue-50/30 dark:bg-[#0c1322] border-blue-100/70 dark:border-[#1e2a42] hover:border-blue-300 dark:hover:border-blue-600/50 transition-all"
                >
                  <div className="space-y-1">
                    <div className="text-xs font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                      {room.name}
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-slate-400 font-medium">
                      <span className="px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-300 font-bold border border-blue-200/60 dark:border-blue-900/40">
                        {room.category}
                      </span>
                      <span>•</span>
                      <span>개설자: <strong className="text-slate-600 dark:text-slate-300">{room.creatorName}</strong></span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {onOpenReportModal && (
                      <button
                        type="button"
                        onClick={() => onOpenReportModal(room)}
                        className="px-2 py-1.5 text-slate-400 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/50 rounded-xl text-[11px] font-semibold transition-all flex items-center gap-1 cursor-pointer border border-transparent hover:border-amber-200 dark:hover:border-amber-900/50"
                        title="그룹방 신고하기"
                      >
                        <Flag className="w-3 h-3" />
                        신고
                      </button>
                    )}
                    {isAdmin && onAdminForceDeleteRoom && (
                      <button
                        type="button"
                        onClick={() => onAdminForceDeleteRoom(room)}
                        className="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/60 dark:hover:bg-rose-900/80 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800 text-[11px] font-bold rounded-xl transition-all flex items-center gap-1 cursor-pointer"
                        title="관리자 권한으로 방 강제 삭제"
                      >
                        <ShieldAlert className="w-3 h-3" />
                        강제 삭제
                      </button>
                    )}
                    <button
                      onClick={() => onOpenPasswordModal(room)}
                      className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold rounded-xl transition-all flex items-center gap-1.5 shadow-xs cursor-pointer"
                    >
                      <Lock className="w-3 h-3" />
                      입장
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* 개설 그룹방 탐색 아래 신고 및 관리자 버튼 */}
            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11px] text-slate-400">
                부적절한 그룹방이나 불건전한 행위가 발견되었나요?
              </p>
              <div className="flex items-center gap-2">
                {isAdmin && onOpenAdminReportsModal && (
                  <button
                    type="button"
                    onClick={onOpenAdminReportsModal}
                    className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/60 dark:hover:bg-rose-900/80 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 text-[11px] font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs"
                  >
                    <ShieldAlert className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                    신고 명단 보기
                    {reportsCount > 0 && (
                      <span className="px-1.5 py-0.2 bg-rose-600 text-white rounded-full text-[10px] font-black">
                        {reportsCount}
                      </span>
                    )}
                  </button>
                )}
                {isAdmin && onOpenTeacherVerificationsModal && (
                  <button
                    type="button"
                    onClick={onOpenTeacherVerificationsModal}
                    className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:hover:bg-indigo-900/80 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 text-[11px] font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs"
                  >
                    <GraduationCap className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                    선생님 인증
                    {pendingTeacherCount > 0 && (
                      <span className="px-1.5 py-0.2 bg-indigo-600 text-white rounded-full text-[10px] font-black">
                        {pendingTeacherCount}
                      </span>
                    )}
                  </button>
                )}
                {onOpenReportModal && (
                  <button
                    type="button"
                    onClick={() => onOpenReportModal()}
                    className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/50 dark:hover:bg-amber-900/60 text-amber-700 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800 text-[11px] font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs"
                  >
                    <Flag className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                    그룹방 신고하기
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* 활성화된 그룹방 */
        <div className="space-y-5">
          <div className="p-5 md:p-6 rounded-lg border bg-white dark:bg-[#111827] border-[#E4E7EC] dark:border-[#1F2937] flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <span className="text-xs text-[#667085] dark:text-[#9CA3AF] font-medium">
                {activeRoom.category}
              </span>
              <h3 className="text-lg font-semibold mt-0.5 text-[#20242C] dark:text-white">{activeRoom.name}</h3>
              <p className="text-xs text-[#667085] dark:text-[#9CA3AF] mt-0.5">
                개설자: {activeRoom.creatorName} · 참여 인원 <span className="font-mono tabular-nums">{totalRoomMembersCount}</span>명
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {onOpenReportModal && (
                <button
                  type="button"
                  onClick={() => onOpenReportModal(activeRoom)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#E4E7EC] dark:border-[#1F2937] text-xs font-medium text-[#667085] hover:text-[#20242C] dark:text-[#9CA3AF] dark:hover:text-white bg-white dark:bg-[#151d30] hover:bg-slate-50 transition-colors"
                  title="이 방 신고하기"
                >
                  <Flag className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>신고</span>
                </button>
              )}
              {isAdmin && onAdminForceDeleteRoom ? (
                <button
                  type="button"
                  onClick={() => onAdminForceDeleteRoom(activeRoom)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border border-rose-200 dark:border-rose-800 hover:bg-rose-100 transition-colors"
                  title="관리자 권한으로 사유를 입력하여 강제 삭제"
                >
                  <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>강제 삭제</span>
                </button>
              ) : activeRoom.creatorId === currentUserId && (
                <button
                  type="button"
                  onClick={onDeleteRoomConfirm}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border border-rose-200 dark:border-rose-800 hover:bg-rose-100 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>방 삭제</span>
                </button>
              )}
              <button
                type="button"
                onClick={onExitActiveRoom}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#E4E7EC] dark:border-[#1F2937] text-xs font-medium text-[#20242C] dark:text-slate-200 bg-white dark:bg-[#151d30] hover:bg-slate-50 transition-colors"
              >
                <DoorOpen className="w-3.5 h-3.5" aria-hidden="true" />
                <span>퇴장</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
            {/* 멤버 내신 GPA 현황 */}
            <div className="lg:col-span-3 p-5 rounded-xl border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-xs">
              <h4 className="text-sm font-bold border-b border-slate-100 dark:border-slate-800 pb-3 mb-3 text-slate-900 dark:text-white flex items-center gap-2">
                <Users className="w-4 h-4 text-slate-700 dark:text-slate-300" />
                실시간 그룹 성적표 (멤버 내신 공유)
              </h4>
              <div className="overflow-x-auto">
                <table className="w-full text-left min-w-[450px]">
                  <thead>
                    <tr className="border-b text-[11px] font-semibold text-slate-400 border-slate-100 dark:border-slate-800">
                      <th className="py-2">멤버 프로필</th>
                      <th className="py-2 text-center">고1 GPA</th>
                      <th className="py-2 text-center">고2 GPA</th>
                      <th className="py-2 text-center">고3 GPA</th>
                    </tr>
                  </thead>
                  <tbody>
                    {roomMembers.map((member, idx) => (
                      <tr
                        key={idx}
                        className="border-b text-xs border-slate-100 dark:border-slate-800/80"
                      >
                        <td className="py-2.5 font-semibold text-slate-800 dark:text-slate-200">
                          <div className="flex items-center gap-2">
                            <UserAvatar
                              avatarUrl={member.avatarUrl}
                              name={member.customId}
                              size="xs"
                            />
                            <span>{member.customId}</span>
                            {member.userId === currentUserId && (
                              <span className="text-[10px] text-slate-400 font-normal">
                                (나)
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-2.5 text-center font-mono tabular-nums font-semibold text-slate-800 dark:text-slate-200">
                          {member.gpa1 ? member.gpa1.toFixed(2) : '-'}
                        </td>
                        <td className="py-2.5 text-center font-mono tabular-nums font-semibold text-slate-800 dark:text-slate-200">
                          {member.gpa2 ? member.gpa2.toFixed(2) : '-'}
                        </td>
                        <td className="py-2.5 text-center font-mono tabular-nums font-semibold text-slate-800 dark:text-slate-200">
                          {member.gpa3 ? member.gpa3.toFixed(2) : '-'}
                        </td>
                      </tr>
                    ))}
                    {roomMembers.length === 0 && (
                      <tr>
                        <td colSpan={4} className="py-6 text-center text-xs text-slate-400 font-medium">
                          공개 설정된 멤버 성적 데이터가 아직 없습니다.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* 실시간 채팅 */}
            <div className="lg:col-span-2 p-5 rounded-xl border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between h-[500px]">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-slate-700 dark:text-slate-300" />
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-100">실시간 대화</span>
                </div>
                <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  실시간 연결됨
                </span>
              </div>

              <div ref={chatContainerRef} className="overflow-y-auto space-y-3 flex-1 my-3 pr-1">
                {chatMessages.length === 0 && (
                  <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 py-12">
                    <MessageSquare className="w-8 h-8 mb-2 opacity-30 text-indigo-400" />
                    <p className="text-xs font-bold">아직 주고받은 메시지가 없습니다.</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">첫 메시지를 남겨 대화를 시작해보세요!</p>
                  </div>
                )}
                {chatMessages.map((msg, idx) => {
                  const isMe = msg.senderId === currentUserId;
                  const prevMsg = idx > 0 ? chatMessages[idx - 1] : null;
                  const currentDateKey = getChatDateKey(msg.createdAt);
                  const prevDateKey = prevMsg ? getChatDateKey(prevMsg.createdAt) : '';
                  const showDateDivider = currentDateKey && currentDateKey !== prevDateKey;

                  const readList = Array.isArray(msg.readBy) ? msg.readBy : [msg.senderId];
                  // Unread count is members in room who haven't read this message
                  const unreadCount = Math.max(0, totalRoomMembersCount - readList.length);

                  // Always resolve latest profile so past messages reflect updated profile
                  const memberProfile = memberProfileMap.get(msg.senderId);
                  const senderName = isMe
                    ? (customId || '나')
                    : (memberProfile?.name || msg.senderName || '익명');
                  const senderAvatar = isMe
                    ? (avatarUrl !== undefined ? avatarUrl : (memberProfile?.avatar !== undefined ? memberProfile.avatar : msg.senderAvatar))
                    : (memberProfile?.avatar !== undefined ? memberProfile.avatar : msg.senderAvatar);

                  return (
                    <React.Fragment key={msg.id || idx}>
                      {showDateDivider && (
                        <div className="flex items-center justify-center my-2.5">
                          <div className="px-3 py-1 rounded-full bg-slate-100/90 dark:bg-slate-800/90 border border-slate-200/50 dark:border-slate-700/50 text-[10px] font-bold text-slate-500 dark:text-slate-400 select-none shadow-2xs flex items-center gap-1.5">
                            <Calendar className="w-3 h-3 text-indigo-500" />
                            {formatChatDateHeader(msg.createdAt)}
                          </div>
                        </div>
                      )}

                      {isMe ? (
                        /* 내 메시지 (우측) */
                        <div className="flex items-start gap-2 ml-auto flex-row-reverse max-w-[85%]">
                          <UserAvatar
                            avatarUrl={senderAvatar}
                            name={senderName}
                            size="sm"
                            className="mt-0.5 shrink-0"
                          />
                          <div className="flex flex-col items-end min-w-0">
                            <span className="text-[10.5px] font-bold text-blue-600 dark:text-blue-400 mb-1 px-0.5 truncate">
                              {senderName} (나)
                            </span>
                            <div className="flex items-end gap-1 flex-row-reverse">
                              {msg.emoticonUrl ? (
                                <div className="flex flex-col items-end">
                                  <img
                                    src={msg.emoticonUrl}
                                    alt="끄적이 이모티콘"
                                    className="w-24 h-24 sm:w-28 sm:h-28 object-contain select-none transition-transform hover:scale-105 filter drop-shadow-sm"
                                    loading="lazy"
                                  />
                                  {msg.text && msg.text !== '(이모티콘)' && (
                                    <div className="mt-1 px-3.5 py-2 rounded-2xl rounded-tr-xs text-xs font-medium leading-relaxed bg-blue-600 text-white shadow-xs break-words max-w-full">
                                      {msg.text}
                                    </div>
                                  )}
                                </div>
                              ) : (
                                <div className="px-3.5 py-2.5 rounded-2xl rounded-tr-xs text-xs font-medium leading-relaxed bg-blue-600 text-white shadow-xs break-words max-w-full">
                                  {msg.text}
                                </div>
                              )}

                              {/* 읽음 상태 & 타임스탬프 */}
                              <div className="flex flex-col items-end leading-none shrink-0 mb-0.5">
                                {unreadCount > 0 ? (
                                  <span
                                    className="text-[10px] font-black text-amber-500 dark:text-amber-400 select-none tracking-tight"
                                    title={`안 읽은 인원: ${unreadCount}명`}
                                  >
                                    {unreadCount}
                                  </span>
                                ) : totalRoomMembersCount > 1 ? (
                                  <span
                                    className="text-[9px] font-bold text-blue-500 dark:text-blue-400 flex items-center gap-0.5 select-none"
                                    title="모두 읽음"
                                  >
                                    <CheckCheck className="w-3 h-3 inline" />
                                  </span>
                                ) : null}
                                <span className="text-[9px] font-medium text-slate-400 dark:text-slate-500 whitespace-nowrap mt-0.5 select-none">
                                  {formatChatTime(msg.createdAt)}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      ) : (
                        /* 상대방 메시지 (좌측) */
                        <div className="flex items-start gap-2 mr-auto max-w-[85%]">
                          <UserAvatar
                            avatarUrl={senderAvatar}
                            name={senderName}
                            size="sm"
                            className="mt-0.5 shrink-0"
                          />
                          <div className="flex flex-col items-start min-w-0">
                            <span className="text-[10.5px] font-bold text-slate-500 dark:text-slate-400 mb-1 px-0.5 truncate">
                              {senderName}
                            </span>
                            <div className="flex items-end gap-1">
                              {msg.emoticonUrl ? (
                                <div className="flex flex-col items-start">
                                  <img
                                    src={msg.emoticonUrl}
                                    alt="끄적이 이모티콘"
                                    className="w-24 h-24 sm:w-28 sm:h-28 object-contain select-none transition-transform hover:scale-105 filter drop-shadow-sm"
                                    loading="lazy"
                                  />
                                  {msg.text && msg.text !== '(이모티콘)' && (
                                    <div className="mt-1 px-3.5 py-2 rounded-2xl rounded-tl-xs text-xs font-medium leading-relaxed bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 shadow-xs break-words">
                                      {msg.text}
                                    </div>
                                  )}
                                </div>
                              ) : (
                                <div className="px-3.5 py-2.5 rounded-2xl rounded-tl-xs text-xs font-medium leading-relaxed bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 shadow-xs break-words">
                                  {msg.text}
                                </div>
                              )}

                              {/* 상대방 메시지의 읽음 카운트 & 타임스탬프 */}
                              <div className="flex flex-col items-start leading-none shrink-0 mb-0.5">
                                {unreadCount > 0 && (
                                  <span
                                    className="text-[10px] font-black text-amber-500 dark:text-amber-400 select-none tracking-tight"
                                    title={`안 읽은 인원: ${unreadCount}명`}
                                  >
                                    {unreadCount}
                                  </span>
                                )}
                                <span className="text-[9px] font-medium text-slate-400 dark:text-slate-500 whitespace-nowrap mt-0.5 select-none">
                                  {formatChatTime(msg.createdAt)}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </React.Fragment>
                  );
                })}
              </div>

              <form onSubmit={handleChatSubmit} className="relative flex items-center gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                {/* 이모티콘 선택기 팝오버 */}
                <div className="relative" ref={emoticonPickerRef}>
                  <button
                    type="button"
                    onClick={() => setIsEmoticonPickerOpen((prev) => !prev)}
                    className={`p-2 rounded-lg border transition-all flex items-center justify-center shrink-0 cursor-pointer ${
                      isEmoticonPickerOpen
                        ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                        : 'bg-slate-50 dark:bg-[#0c1322] border-slate-200 dark:border-[#243350] text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50/50 dark:hover:bg-blue-950/30'
                    }`}
                    title="끄적이 이모티콘 (끄적이1 / 끄적이2)"
                  >
                    <Smile className="w-4 h-4" />
                  </button>

                  {isEmoticonPickerOpen && (
                    <div className="absolute bottom-full left-0 mb-2 w-72 sm:w-84 bg-white dark:bg-[#131b2c] border border-blue-100 dark:border-[#1e2a42] rounded-2xl shadow-xl z-50 p-3 select-none animate-in fade-in zoom-in-95 duration-150">
                      {/* 탭 헤더: 끄적이1 / 끄적이2 & 닫기 */}
                      <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100 dark:border-slate-800">
                        <div className="flex items-center gap-1 bg-slate-100 dark:bg-[#0c1322] p-0.5 rounded-xl">
                          <button
                            type="button"
                            onClick={() => setActivePackTab('pack1')}
                            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                              activePackTab === 'pack1'
                                ? 'bg-white dark:bg-blue-600 text-blue-600 dark:text-white shadow-xs'
                                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                            }`}
                          >
                            <img src="/assets/emoticons/pack1/kkeujeok_1_01.png" alt="" className="w-4 h-4 object-contain" />
                            <span>끄적이1</span>
                            <span className="text-[10px] opacity-75 font-normal">(16)</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setActivePackTab('pack2')}
                            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                              activePackTab === 'pack2'
                                ? 'bg-white dark:bg-blue-600 text-blue-600 dark:text-white shadow-xs'
                                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                            }`}
                          >
                            <img src="/assets/emoticons/pack2/kkeujeok_2_01.png" alt="" className="w-4 h-4 object-contain" />
                            <span>끄적이2</span>
                            <span className="text-[10px] opacity-75 font-normal">(16)</span>
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => setIsEmoticonPickerOpen(false)}
                          className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg transition-colors cursor-pointer"
                          title="닫기"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      {/* 이모티콘 16개 그리드 */}
                      <div className="grid grid-cols-4 gap-1.5 max-h-60 overflow-y-auto pr-0.5">
                        {ALL_EMOTICONS[activePackTab].items.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => handleSelectEmoticon(item)}
                            className="p-1 rounded-xl hover:bg-blue-50/80 dark:hover:bg-blue-950/50 border border-transparent hover:border-blue-200 dark:hover:border-blue-900/60 transition-all flex flex-col items-center justify-center group cursor-pointer"
                            title={`${item.packName}: ${item.name} (클릭하여 전송)`}
                          >
                            <img
                              src={item.url}
                              alt={item.name}
                              className="w-13 h-13 object-contain group-hover:scale-110 transition-transform select-none filter drop-shadow-2xs"
                              loading="lazy"
                            />
                            <span className="text-[9.5px] text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 truncate max-w-full font-medium mt-0.5">
                              {item.name}
                            </span>
                          </button>
                        ))}
                      </div>

                      {/* 하단 안내 문구 */}
                      <div className="mt-2 pt-1.5 border-t border-slate-100 dark:border-slate-800 text-[10px] text-slate-400 text-center font-medium flex items-center justify-center gap-1">
                        <Sparkles className="w-3 h-3 text-amber-500 inline" />
                        <span>클릭하면 채팅방에 바로 전송됩니다</span>
                      </div>
                    </div>
                  )}
                </div>

                <input
                  type="text"
                  value={inputChat}
                  onChange={(e) => setInputChat(e.target.value)}
                  placeholder="메시지를 입력하세요..."
                  className="flex-1 px-3 py-2 border rounded-lg text-xs font-medium bg-slate-50 dark:bg-[#0c1322] border-slate-200 dark:border-[#243350] text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
                <button
                  type="submit"
                  className="p-2 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white rounded-lg transition-colors flex items-center justify-center shrink-0 shadow-xs cursor-pointer"
                  title="메시지 전송"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};


