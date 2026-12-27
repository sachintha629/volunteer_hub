import { OpportunityCategory, UserStats, VolunteerOpportunity } from '../types/navigation';

export const DEFAULT_USER_PROFILE = {
  fullName: 'K. M. G. S. Dilshan',
  shortName: 'Dilshan',
  email: 's26000865@ousl.lk',
  district: 'Colombo District, Sri Lanka',
  studentId: 'S26000865',
};

export const INITIAL_USER_STATS: UserStats = {
  hoursLogged: 48,
  eventsJoined: 12,
  badgesWon: 5,
  impactLevel: 'Impact Level 4 Champion',
};

export const OPPORTUNITY_CATEGORIES: OpportunityCategory[] = [
  'All',
  'Environment',
  'Disaster Relief',
  'Elder Care',
  'Education',
  'Healthcare',
];

export const SKILL_OPTIONS: string[] = [
  'First Aid',
  'IT & Coding',
  'Food Relief',
  'Youth Tutoring',
  'Eco Clean-up',
  'Logistics',
];

export const INITIAL_OPPORTUNITIES: VolunteerOpportunity[] = [
  {
    id: 'opp-1',
    title: 'Mount Lavinia Beach Clean-up',
    organizer: 'Green Earth Sri Lanka',
    category: 'Environment',
    dateLabel: 'Sat, 14 Dec • 8:00 AM',
    location: 'Mount Lavinia Beach',
    joinedCount: 18,
    totalSlots: 30,
    creditHours: 4,
    isUrgent: false,
    isJoined: true,
    description:
      'Restore coastal marine turtle habitats along Mount Lavinia shoreline. Gloves, biodegradable bags, and QR-verified e-certificates provided.',
  },
  {
    id: 'opp-2',
    title: 'Flood Relief Dry Rations Pack',
    organizer: 'Red Cross Colombo',
    category: 'Disaster Relief',
    dateLabel: 'Sun, 15 Dec • 10:00 AM',
    location: 'Colombo Town Hall',
    joinedCount: 24,
    totalSlots: 30,
    creditHours: 5,
    isUrgent: true,
    isJoined: false,
    description:
      'Urgent community response packing 500 emergency dry-ration and clean-water kits for flood-affected families in Colombo suburbs.',
  },
  {
    id: 'opp-3',
    title: 'Weekend Senior Care & Meals',
    organizer: 'Sarvodaya Community',
    category: 'Elder Care',
    dateLabel: 'Tue, 17 Dec • 4:00 PM',
    location: 'Nugegoda Center',
    joinedCount: 8,
    totalSlots: 12,
    creditHours: 3,
    isUrgent: false,
    isJoined: false,
    description:
      'Prepare warm evening meals and assist elderly residents with wellness checks and companionship activities.',
  },
  {
    id: 'opp-4',
    title: 'Youth Coding & IT Mentorship',
    organizer: 'STEM Bridge LK',
    category: 'Education',
    dateLabel: 'Thu, 19 Dec • 2:00 PM',
    location: 'Maharagama Youth Hub',
    joinedCount: 11,
    totalSlots: 15,
    creditHours: 4,
    isUrgent: false,
    isJoined: false,
    description:
      'Mentor school students in basic web development, digital safety, and programming fundamentals.',
  },
  {
    id: 'opp-5',
    title: 'Elderly Prescription Delivery SOS',
    organizer: 'Colombo Community Desk',
    category: 'Healthcare',
    dateLabel: 'Today • 3:00 PM',
    location: 'Colombo 08 (Borella)',
    joinedCount: 3,
    totalSlots: 6,
    creditHours: 2,
    isUrgent: true,
    isJoined: false,
    description:
      'Deliver essential hospital prescriptions to mobility-impaired senior households within Borella.',
  },
];
