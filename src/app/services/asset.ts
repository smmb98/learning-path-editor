import { Injectable, signal } from '@angular/core';
import { AssetSource } from '../models/asset-source';

@Injectable({ providedIn: 'root' })
export class AssetService {
  private _sources = signal<AssetSource[]>([]);
  readonly sources = this._sources.asReadonly();

  addSource(source: AssetSource): void {
    this._sources.update(s => {
      const updated = [...s];
      const idx = updated.findIndex(x => x.name === source.name);
      if (idx >= 0) updated[idx] = source;
      else updated.push(source);
      return updated;
    });
  }

  searchImages(query: string, limit = 50): string[] {
    return this.search(query, limit, p => /\.(svg|png|jpg|jpeg|gif|webp)$/i.test(p));
  }

  searchAudio(query: string, limit = 50): string[] {
    return this.search(query, limit, p => /\.(mp3|opus|ogg|wav|m4a)$/i.test(p));
  }

  private search(query: string, limit: number, filter: (p: string) => boolean): string[] {
    const q = query.toLowerCase();
    const results: string[] = [];
    for (const src of this._sources()) {
      for (const file of src.files) {
        if (filter(file) && file.toLowerCase().includes(q)) {
          results.push(file);
          if (results.length >= limit) return results;
        }
      }
    }
    return results;
  }

  exists(path: string): boolean {
    return this._sources().some(src => src.files.includes(path));
  }

  getAllFiles(): string[] {
    return this._sources().flatMap(s => s.files);
  }
}
