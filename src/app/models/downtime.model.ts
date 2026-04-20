export interface Downtime {
  id?: number;
  forkliftId?: number;
  startDate: string;
  endDate?: string;
  description: string;
  downtimeDuration?: string;
}
