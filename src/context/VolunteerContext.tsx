import React, { createContext, useContext, useMemo, useState } from 'react';
import {
  AppNotification,
  ChatThread,
  UserProfile,
  UserStats,
  VolunteerOpportunity,
} from '../types/navigation';
import {
  INITIAL_CHAT_THREADS,
  INITIAL_FULL_PROFILE,
  INITIAL_NOTIFICATIONS,
  INITIAL_OPPORTUNITIES,
  INITIAL_USER_STATS,
} from '../data/mockVolunteerData';

interface VolunteerContextValue {
  userProfile: UserProfile;
  updateUserProfile: (updates: Partial<UserProfile>) => void;
  opportunities: VolunteerOpportunity[];
  toggleJoinOpportunity: (opportunityId: string) => {
    joined: boolean;
    opportunity?: VolunteerOpportunity;
  };
  addOpportunity: (newItem: VolunteerOpportunity) => void;
  getOpportunityById: (id?: string) => VolunteerOpportunity;
  chatThreads: ChatThread[];
  getThreadById: (id?: string) => ChatThread;
  sendChatMessage: (threadId: string, text: string) => void;
  notifications: AppNotification[];
  unreadNotificationCount: number;
  markAllNotificationsRead: () => void;
  checkedInMap: Record<string, string>;
  checkInOpportunity: (opportunityId: string) => {
    timestamp: string;
    opportunity: VolunteerOpportunity;
  };
  stats: UserStats;
}

const VolunteerContext = createContext<VolunteerContextValue | undefined>(
  undefined
);

export const VolunteerProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [userProfile, setUserProfile] =
    useState<UserProfile>(INITIAL_FULL_PROFILE);
  const [opportunities, setOpportunities] =
    useState<VolunteerOpportunity[]>(INITIAL_OPPORTUNITIES);
  const [chatThreads, setChatThreads] =
    useState<ChatThread[]>(INITIAL_CHAT_THREADS);
  const [notifications, setNotifications] =
    useState<AppNotification[]>(INITIAL_NOTIFICATIONS);
  const [checkedInMap, setCheckedInMap] = useState<Record<string, string>>({});

  const updateUserProfile = (updates: Partial<UserProfile>) => {
    setUserProfile((prev) => {
      const next = { ...prev, ...updates };
      if (updates.fullName) {
        const parts = updates.fullName
          .trim()
          .split(/\s+/)
          .filter((p) => p.length > 0);
        if (parts.length >= 2) {
          next.initials = (
            parts[0][0] + parts[parts.length - 1][0]
          ).toUpperCase();
        } else if (parts.length === 1) {
          next.initials = parts[0].slice(0, 2).toUpperCase();
        }
      }
      return next;
    });
  };

  const toggleJoinOpportunity = (opportunityId: string) => {
    let joinedResult = false;
    let targetOpp: VolunteerOpportunity | undefined;

    setOpportunities((prev) =>
      prev.map((item) => {
        if (item.id !== opportunityId) return item;
        joinedResult = !item.isJoined;
        const updated: VolunteerOpportunity = {
          ...item,
          isJoined: joinedResult,
          joinedCount: joinedResult
            ? Math.min(item.totalSlots, item.joinedCount + 1)
            : Math.max(0, item.joinedCount - 1),
          roleLabel: joinedResult
            ? 'Approved • QR Pass Ready'
            : 'Available Shift',
        };
        targetOpp = updated;
        return updated;
      })
    );

    return { joined: joinedResult, opportunity: targetOpp };
  };

  const addOpportunity = (newItem: VolunteerOpportunity) => {
    setOpportunities((prev) => [newItem, ...prev]);
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        initials: newItem.isUrgent ? 'SOS' : 'NEW',
        title: newItem.title,
        time: 'Just now',
        subtitle: `Published in ${newItem.location} (${newItem.totalSlots} volunteers needed).`,
        isUrgent: newItem.isUrgent,
        isRead: false,
        targetRoute: 'OpportunityDetails',
        targetOpportunityId: newItem.id,
      },
      ...prev,
    ]);
  };

  const getOpportunityById = (id?: string): VolunteerOpportunity => {
    if (!id) return opportunities[0];
    return opportunities.find((o) => o.id === id) || opportunities[0];
  };

  const getThreadById = (id?: string): ChatThread => {
    if (!id) return chatThreads[0];
    return chatThreads.find((t) => t.id === id) || chatThreads[0];
  };

  const sendChatMessage = (threadId: string, text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setChatThreads((prev) =>
      prev.map((thread) => {
        if (thread.id !== threadId) return thread;
        return {
          ...thread,
          time: 'Just now',
          subtitle: `You: ${trimmed}`,
          messages: [
            ...thread.messages,
            {
              id: `msg-${Date.now()}`,
              sender: 'Me',
              time: 'Just now • Sent',
              isOutgoing: true,
              text: trimmed,
            },
          ],
        };
      })
    );
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const checkInOpportunity = (opportunityId: string) => {
    const opp = getOpportunityById(opportunityId);
    const now = new Date();
    const timestamp = now.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });

    setCheckedInMap((prev) => ({ ...prev, [opp.id]: timestamp }));
    setOpportunities((prev) =>
      prev.map((item) =>
        item.id === opp.id
          ? {
              ...item,
              isJoined: true,
              roleLabel: `Checked In • Verified at ${timestamp}`,
            }
          : item
      )
    );
    setNotifications((prev) => [
      {
        id: `notif-checkin-${Date.now()}`,
        initials: 'QR',
        title: `Check-In Verified: ${opp.title}`,
        time: 'Just now',
        subtitle: `Gate scan logged at ${timestamp} (+${opp.creditHours}.0 verified hours queued).`,
        isRead: false,
        targetRoute: 'QRAttendancePass',
        targetOpportunityId: opp.id,
      },
      ...prev,
    ]);

    return { timestamp, opportunity: opp };
  };

  const unreadNotificationCount = useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications]
  );

  const stats: UserStats = useMemo(() => {
    const joinedItems = opportunities.filter((o) => o.isJoined);
    const dynamicHours = joinedItems.reduce(
      (acc, item) => acc + item.creditHours,
      INITIAL_USER_STATS.hoursLogged - 4
    );
    const hostedCount = opportunities.filter((o) => o.isHostedByUser).length;
    return {
      hoursLogged: Math.max(40, dynamicHours),
      eventsJoined: INITIAL_USER_STATS.eventsJoined + joinedItems.length,
      badgesWon: INITIAL_USER_STATS.badgesWon,
      hostedCount: Math.max(1, hostedCount),
      impactLevel: INITIAL_USER_STATS.impactLevel,
    };
  }, [opportunities]);

  const value: VolunteerContextValue = {
    userProfile,
    updateUserProfile,
    opportunities,
    toggleJoinOpportunity,
    addOpportunity,
    getOpportunityById,
    chatThreads,
    getThreadById,
    sendChatMessage,
    notifications,
    unreadNotificationCount,
    markAllNotificationsRead,
    checkedInMap,
    checkInOpportunity,
    stats,
  };

  return (
    <VolunteerContext.Provider value={value}>
      {children}
    </VolunteerContext.Provider>
  );
};

export const useVolunteer = (): VolunteerContextValue => {
  const ctx = useContext(VolunteerContext);
  if (!ctx) {
    throw new Error('useVolunteer must be used within a VolunteerProvider');
  }
  return ctx;
};
