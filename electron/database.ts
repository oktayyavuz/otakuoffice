import { join } from 'path';
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'fs';


let electronApp: any = null;


export function initializeDatabaseModule(app: any) {
  electronApp = app;
}


function getDbDir(): string {
  if (process.env.NODE_ENV === 'development') {
    return join(__dirname, '../data');
  } else {
    
    if (electronApp) {
      try {
        const userDataPath = electronApp.getPath('userData');
        return join(userDataPath, 'data');
      } catch (e) {
        console.warn('Could not get userData path:', e);
      }
    }
    
    
    try {
      const os = require('os');
      const platform = process.platform;
      if (platform === 'win32') {
        return join(os.homedir(), 'AppData', 'Roaming', 'Otaku Office', 'data');
      } else if (platform === 'darwin') {
        return join(os.homedir(), 'Library', 'Application Support', 'Otaku Office', 'data');
      } else {
        return join(os.homedir(), '.config', 'Otaku Office', 'data');
      }
    } catch (e) {
      
      return join(__dirname, 'data');
    }
  }
}


function getDbFiles() {
  const dbDir = getDbDir();
  
  
  if (!existsSync(dbDir)) {
    mkdirSync(dbDir, { recursive: true });
  }
  
  return {
    dir: dbDir,
    notes: join(dbDir, 'notes.json'),
    todos: join(dbDir, 'todos.json'),
    preferences: join(dbDir, 'preferences.json'),
    emailTemplates: join(dbDir, 'email-templates.json'),
  };
}




function readJsonFile<T>(filePath: string, defaultValue: T[] = []): T[] {
  try {
    if (existsSync(filePath)) {
      const content = readFileSync(filePath, 'utf-8');
      return JSON.parse(content);
    }
  } catch (error) {
    console.error(`Error reading ${filePath}:`, error);
  }
  return defaultValue;
}

function writeJsonFile<T>(filePath: string, data: T[]): void {
  try {
    writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
  } catch (error) {
    console.error(`Error writing ${filePath}:`, error);
    throw error;
  }
}


export interface Note {
  id: string;
  title: string;
  content: string;
  category?: string;
  tags?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Todo {
  id: string;
  title: string;
  completed: boolean;
  priority?: string;
  deadline?: string;
  reminder?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Preference {
  id: string;
  key: string;
  value: string;
  createdAt: string;
  updatedAt: string;
}

export interface EmailTemplate {
  id: string;
  title: string;
  subject: string;
  body: string;
  category?: string | null;
  variables?: string | null;
  createdAt: string;
  updatedAt: string;
}

export type EmailTemplateInput = Omit<EmailTemplate, 'id' | 'createdAt' | 'updatedAt'>;


export const notesDb = {
  getAll: (): Note[] => {
    const files = getDbFiles();
    return readJsonFile<Note>(files.notes);
  },
  
  create: (data: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>): Note => {
    const files = getDbFiles();
    const notes = readJsonFile<Note>(files.notes);
    const now = new Date().toISOString();
    const note: Note = {
      id: `note-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      ...data,
      createdAt: now,
      updatedAt: now,
    };
    notes.push(note);
    writeJsonFile(files.notes, notes);
    return note;
  },
  
  update: (id: string, data: Partial<Omit<Note, 'id' | 'createdAt'>>): Note | null => {
    const files = getDbFiles();
    const notes = readJsonFile<Note>(files.notes);
    const index = notes.findIndex(n => n.id === id);
    if (index === -1) return null;
    
    notes[index] = {
      ...notes[index],
      ...data,
      updatedAt: new Date().toISOString(),
    };
    writeJsonFile(files.notes, notes);
    return notes[index];
  },
  
  delete: (id: string): boolean => {
    const files = getDbFiles();
    const notes = readJsonFile<Note>(files.notes);
    const filtered = notes.filter(n => n.id !== id);
    if (filtered.length === notes.length) return false;
    
    writeJsonFile(files.notes, filtered);
    return true;
  },
};


export const todosDb = {
  getAll: (): Todo[] => {
    const files = getDbFiles();
    return readJsonFile<Todo>(files.todos);
  },
  
  create: (data: Omit<Todo, 'id' | 'createdAt' | 'updatedAt'>): Todo => {
    const files = getDbFiles();
    const todos = readJsonFile<Todo>(files.todos);
    const now = new Date().toISOString();
    const todo: Todo = {
      id: `todo-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      priority: 'medium',
      ...data,
      completed: data.completed ?? false,
      createdAt: now,
      updatedAt: now,
    };
    todos.push(todo);
    writeJsonFile(files.todos, todos);
    return todo;
  },
  
  update: (id: string, data: Partial<Omit<Todo, 'id' | 'createdAt'>>): Todo | null => {
    const files = getDbFiles();
    const todos = readJsonFile<Todo>(files.todos);
    const index = todos.findIndex(t => t.id === id);
    if (index === -1) return null;
    
    todos[index] = {
      ...todos[index],
      ...data,
      updatedAt: new Date().toISOString(),
    };
    writeJsonFile(files.todos, todos);
    return todos[index];
  },
  
  delete: (id: string): boolean => {
    const files = getDbFiles();
    const todos = readJsonFile<Todo>(files.todos);
    const filtered = todos.filter(t => t.id !== id);
    if (filtered.length === todos.length) return false;
    
    writeJsonFile(files.todos, filtered);
    return true;
  },
};


export const preferencesDb = {
  getAll: (): Record<string, string> => {
    const files = getDbFiles();
    const prefs = readJsonFile<Preference>(files.preferences);
    return prefs.reduce((acc, pref) => {
      acc[pref.key] = pref.value;
      return acc;
    }, {} as Record<string, string>);
  },
  
  set: (key: string, value: string): Preference => {
    const files = getDbFiles();
    const prefs = readJsonFile<Preference>(files.preferences);
    const now = new Date().toISOString();
    const index = prefs.findIndex(p => p.key === key);
    
    if (index === -1) {
      const pref: Preference = {
        id: `pref-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        key,
        value,
        createdAt: now,
        updatedAt: now,
      };
      prefs.push(pref);
      writeJsonFile(files.preferences, prefs);
      return pref;
    } else {
      prefs[index] = {
        ...prefs[index],
        value,
        updatedAt: now,
      };
      writeJsonFile(files.preferences, prefs);
      return prefs[index];
    }
  },
};


export const emailTemplatesDb = {
  getAll: (): EmailTemplate[] => {
    const files = getDbFiles();
    return readJsonFile<EmailTemplate>(files.emailTemplates);
  },
  
  create: (data: EmailTemplateInput): EmailTemplate => {
    const files = getDbFiles();
    const templates = readJsonFile<EmailTemplate>(files.emailTemplates);
    const now = new Date().toISOString();
    const template: EmailTemplate = {
      id: `template-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      ...data,
      createdAt: now,
      updatedAt: now,
    };
    templates.push(template);
    writeJsonFile(files.emailTemplates, templates);
    return template;
  },
  
  update: (id: string, data: Partial<Omit<EmailTemplate, 'id' | 'createdAt'>>): EmailTemplate | null => {
    const files = getDbFiles();
    const templates = readJsonFile<EmailTemplate>(files.emailTemplates);
    const index = templates.findIndex(t => t.id === id);
    if (index === -1) return null;
    
    templates[index] = {
      ...templates[index],
      ...data,
      updatedAt: new Date().toISOString(),
    };
    writeJsonFile(files.emailTemplates, templates);
    return templates[index];
  },
  
  delete: (id: string): boolean => {
    const files = getDbFiles();
    const templates = readJsonFile<EmailTemplate>(files.emailTemplates);
    const filtered = templates.filter(t => t.id !== id);
    if (filtered.length === templates.length) return false;
    
    writeJsonFile(files.emailTemplates, filtered);
    return true;
  },
};


export const getStats = () => {
  const notes = notesDb.getAll();
  const todos = todosDb.getAll();
  const templates = emailTemplatesDb.getAll();
  
  return {
    totalNotes: notes.length,
    totalTodos: todos.length,
    completedTodos: todos.filter(t => t.completed).length,
    totalTemplates: templates.length,
  };
};

