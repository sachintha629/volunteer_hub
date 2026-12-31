export type UserRole = 'Volunteer' | 'Organization';

export type OpportunityCategory =
  | 'All'
  | 'Environment'
  | 'Disaster Relief'
  | 'Elder Care'
  | 'Education'
  | 'Healthcare';

export type MainTabKey = 'Home' | 'Explore' | 'Activity' | 'Chat' | 'Profile';

export interface VolunteerOpportunity {
  id: string;
  title: string;
  subtitle?: string;
  organizer: string;
  category: Exclude<OpportunityCategory, 'All'>;
  dateLabel: string;
  fullDateLabel?: string;
  location: string;
  meetingPoint?: string;
  distanceLabel?: string;
  joinedCount: number;
  totalSlots: number;
  creditHours: number;
  isUrgent: boolean;
  isJoined?: boolean;
  isHostedByUser?: boolean;
  roleLabel?: string;
  skillsNeeded?: string[];
  description: string;
  coordinates?: { latitude: number; longitude: number; color?: string };
  mapCoords?: { xPercent: number; yPercent: number; color: string };
}

export interface UserProfile {
  fullName: string;
  initials: string;
  email: string;
  phone: string;
  role: UserRole;
  district: string;
  studentId: string;
  skills: string[];
  preferredSchedule: string;
  sosAlertsEnabled: boolean;
  bio: string;
}

export interface UserStats {
  hoursLogged: number;
  eventsJoined: number;
  badgesWon: number;
  hostedCount: number;
  impactLevel: string;
}

export interface ChatMessage {
  id: string;
  sender: string;
  text: string;
  time: string;
  isOutgoing: boolean;
}

export interface ChatThread {
  id: string;
  initials: string;
  title: string;
  time: string;
  subtitle: string;
  linkedOpportunityId?: string;
  linkedEventTitle?: string;
  isCertificateThread?: boolean;
  messages: ChatMessage[];
}

export interface AppNotification {
  id: string;
  initials: string;
  title: string;
  time: string;
  subtitle: string;
  isUrgent?: boolean;
  isRead?: boolean;
  targetRoute:
    | 'OpportunityDetails'
    | 'QRAttendancePass'
    | 'Profile'
    | 'VerifiedCertificate';
  targetOpportunityId?: string;
}

export interface EarnedBadge {
  id: string;
  shortCode: string;
  title: string;
  bgColor: string;
}

export type RootStackParamList = {
  Welcome: undefined;
  Login: undefined;
  Signup: { preselectedRole?: UserRole } | undefined;
  ProfileSetup: undefined;
  Home:
    | {
        userName?: string;
        userEmail?: string;
        userRole?: UserRole;
        district?: string;
      }
    | undefined;
  Explore: { initialCategory?: OpportunityCategory } | undefined;
  OpportunityDetails: { opportunityId?: string } | undefined;
  PostHelpRequest: { initialMode?: 'request' | 'event' } | undefined;
  MyActivities:
    | { initialTab?: 'Upcoming' | 'Completed' | 'Hosted' }
    | undefined;
  Messages: undefined;
  Notifications: undefined;
  Profile: undefined;
  ChatConversation: { threadId?: string } | undefined;
  QRAttendancePass: { opportunityId?: string } | undefined;
  VerifiedCertificate: undefined;
};
