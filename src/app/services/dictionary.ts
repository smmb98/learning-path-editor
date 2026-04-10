import { Injectable, signal } from '@angular/core';
import { DictionaryEntry, DictionarySource } from '../models/dictionary-entry';

@Injectable({ providedIn: 'root' })
export class DictionaryService {
  private _sources = signal<DictionarySource[]>([]);
  readonly sources = this._sources.asReadonly();

  loadFromObject(name: string, raw: Record<string, { text: string; transliteration: string; audioPath: string }>): void {
    const entries: Record<string, DictionaryEntry> = {};
    for (const [id, val] of Object.entries(raw)) entries[id] = { id, ...val };
    this._sources.update(s => {
      const updated = [...s];
      const idx = updated.findIndex(x => x.name === name);
      if (idx >= 0) updated[idx] = { name, entries };
      else updated.push({ name, entries });
      return updated;
    });
  }

  resolve(id: string): DictionaryEntry | null {
    for (const src of this._sources()) if (src.entries[id]) return src.entries[id];
    return null;
  }

  search(query: string, limit = 60): DictionaryEntry[] {
    const q = query.toLowerCase();
    const results: DictionaryEntry[] = [];
    for (const src of this._sources()) {
      for (const entry of Object.values(src.entries)) {
        if (entry.id.toLowerCase().includes(q) || entry.text.includes(query) || entry.transliteration.toLowerCase().includes(q)) {
          results.push(entry);
          if (results.length >= limit) return results;
        }
      }
    }
    return results;
  }

  isValidId(id: string): boolean { return this.resolve(id) !== null; }

  getAllIds(): string[] {
    const ids = new Set<string>();
    for (const src of this._sources()) Object.keys(src.entries).forEach(id => ids.add(id));
    return [...ids];
  }
}
