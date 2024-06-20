import { Injectable, signal } from '@angular/core';

export interface Note {
  id: number;
  body: string;
  pinned: boolean;
  edited: number;
}

const STORAGE_KEY = 'notes-ng';

@Injectable({ providedIn: 'root' })
export class NotesService {
  readonly notes = signal<Note[]>(this.read());

  create(): number {
    const id = Date.now();
    this.write([{ id, body: '', pinned: false, edited: id }, ...this.notes()]);
    return id;
  }

  patch(id: number, change: Partial<Note>) {
    this.write(this.notes().map(note => (note.id === id ? { ...note, ...change } : note)));
  }

  remove(id: number) {
    this.write(this.notes().filter(note => note.id !== id));
  }

  private write(notes: Note[]) {
    this.notes.set(notes);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  }

  private read(): Note[] {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    } catch {
      return [];
    }
  }
}
