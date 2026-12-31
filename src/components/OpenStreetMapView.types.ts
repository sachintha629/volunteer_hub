import { VolunteerOpportunity } from '../types/navigation';

export interface OpenStreetMapViewProps {
  opportunities: VolunteerOpportunity[];
  selectedOpportunityId?: string;
  height?: number;
  onSelectOpportunity: (id: string) => void;
  onOpenOpportunity: (id: string) => void;
}
