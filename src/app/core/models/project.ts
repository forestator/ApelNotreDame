import { Tone } from './tone';

export interface Project {
  id: string;
  name: string;
  description: string;
  color?: Tone;
  dueDate: string | null;
  // Absent = actif : les projets existants n'ont rien à migrer.
  archived?: boolean;
}

export type NewProject = Omit<Project, 'id'>;
