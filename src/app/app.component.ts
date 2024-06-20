import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Note, NotesService } from './notes.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [DatePipe],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {
  private readonly service = inject(NotesService);
  readonly query = signal('');
  readonly openId = signal<number | null>(null);

  readonly visible = computed(() => {
    const query = this.query().toLowerCase();
    return this.service
      .notes()
      .filter(note => note.body.toLowerCase().includes(query))
      .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.edited - a.edited);
  });
  readonly open = computed(() => this.service.notes().find(note => note.id === this.openId()) ?? null);

  title(note: Note) {
    return note.body.split('\n')[0].trim() || 'Untitled';
  }

  create() {
    this.query.set('');
    this.openId.set(this.service.create());
  }

  edit(note: Note, event: Event) {
    this.service.patch(note.id, { body: (event.target as HTMLTextAreaElement).value, edited: Date.now() });
  }

  pin(note: Note) {
    this.service.patch(note.id, { pinned: !note.pinned });
  }

  remove(note: Note) {
    this.service.remove(note.id);
    this.openId.set(null);
  }

  search(event: Event) {
    this.query.set((event.target as HTMLInputElement).value);
  }
}
