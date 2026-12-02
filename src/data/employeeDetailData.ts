export type ApplicationCategory = "productive" | "neutral" | "unproductive";

export interface ApplicationUsage {
  id: string;
  name: string;
  icon: string; // emoji
  category: ApplicationCategory;
  duration: number; // minutes
  lastUsed: string;
}

export interface TimelineActivity {
  id: string;
  timestamp: string;
  application: string;
  title: string;
  duration: number; // seconds
}
