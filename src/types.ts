export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp?: number;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  updatedAt: number;
  isProject?: boolean;
  projectGoal?: string;
}

export interface Alarm {
  id: string;
  time: number;
  label: string;
  active: boolean;
}
