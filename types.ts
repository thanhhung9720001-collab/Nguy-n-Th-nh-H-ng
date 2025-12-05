export enum Feature {
  HOME = 'HOME',
  DISTILLER = 'DISTILLER',
  MENTOR = 'MENTOR',
  NAVIGATOR = 'NAVIGATOR',
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswerIndex: number;
}

export interface DistillerResult {
  summary: string;
  quiz: QuizQuestion[];
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  image?: string; // base64
  isErrorExplanation?: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: 'High' | 'Medium' | 'Low';
  estimatedTime: string;
  status: 'Todo' | 'InProgress' | 'Done';
}

export interface NavigatorResult {
  projectName: string;
  tasks: Task[];
}