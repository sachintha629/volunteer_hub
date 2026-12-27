export type UserRole = 'Volunteer' | 'Organization';

export type OpportunityCategory =
  | 'All'
  | 'Environment'
  | 'Disaster Relief'
  | 'Elder Care'
  | 'Education'
  | 'Healthcare';

export interface VolunteerOpportunity {
  id: string;
  title: string;
  organizer: string;
  category: Exclude<OpportunityCategory, 'All'>;
  dateLabel: string;
  location: string;
  joinedCount: number;
  totalSlots: number;
  creditHours: number;
  isUrgent: boolean;
  isJoined?: boolean;
  description: string;
}

export interface UserStats {
  hoursLogged: number;
  eventsJoined: number;
  badgesWon: number;
  impactLevel: string;
}

export type RootStackParamList = {
  Login: undefined;
  Signup: { preselectedRole?: UserRole } | undefined;
  Home:
    | {
        userName?: string;
        userEmail?: string;
        userRole?: UserRole;
        district?: string;
      }
    | undefined;
};
