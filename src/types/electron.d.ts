export interface ElectronAPI {
  minimize: () => Promise<void>;
  maximize: () => Promise<void>;
  close: () => Promise<void>;
  showOpenDialog: (options: Electron.OpenDialogOptions) => Promise<Electron.OpenDialogReturnValue>;
  showSaveDialog: (options: Electron.SaveDialogOptions) => Promise<Electron.SaveDialogReturnValue>;
  openExternal: (url: string) => Promise<{ success: boolean; error?: string }>;
  notes: {
    getAll: () => Promise<Note[]>;
    create: (data: { title: string; content: string; category?: string; tags?: string }) => Promise<Note>;
    update: (id: string, data: Partial<Note>) => Promise<Note>;
    delete: (id: string) => Promise<Note>;
  };
  todos: {
    getAll: () => Promise<Todo[]>;
    create: (data: { title: string; completed?: boolean; priority?: 'low' | 'medium' | 'high'; deadline?: Date | null; reminder?: Date | null }) => Promise<Todo>;
    update: (id: string, data: Partial<Todo>) => Promise<Todo>;
    delete: (id: string) => Promise<Todo>;
  };
  preferences: {
    get: () => Promise<Record<string, string>>;
    set: (key: string, value: string) => Promise<void>;
  };
  emailTemplates: {
    getAll: () => Promise<EmailTemplate[]>;
    create: (data: { title: string; subject: string; body: string; category?: string; variables?: string }) => Promise<EmailTemplate>;
    update: (id: string, data: Partial<EmailTemplate>) => Promise<EmailTemplate>;
    delete: (id: string) => Promise<EmailTemplate>;
    createExamples: () => Promise<EmailTemplate[]>;
  };
  stats: {
    get: () => Promise<{ totalNotes: number; totalTodos: number; completedTodos: number; totalTemplates: number }>;
  };
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}

export interface Note {
  id: string;
  title: string;
  content: string;
  category?: string | null;
  tags?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Todo {
  id: string;
  title: string;
  completed: boolean;
  priority?: 'low' | 'medium' | 'high';
  deadline?: Date | null;
  reminder?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface EmailTemplate {
  id: string;
  title: string;
  subject: string;
  body: string;
  category?: string | null;
  variables?: string | null;
  createdAt: Date;
  updatedAt: Date;
}


