import { Component, OnInit } from '@angular/core';
import { LearningPathService } from './services/learning-path';
import { DictionaryService } from './services/dictionary';
import { AssetService } from './services/asset';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  standalone: false,
  styleUrl: './app.scss'
})
export class App implements OnInit {
  constructor(
    private lp: LearningPathService,
    private dict: DictionaryService,
    private asset: AssetService
  ) {}

  ngOnInit(): void {
    this.loadDictionaries();
    this.loadAssets();
  }

  private async loadDictionaries(): Promise<void> {
    try {
      const [urdu, english] = await Promise.all([
        fetch('external_storage/urdu_dictionary.json').then(r => r.ok ? r.json() : null),
        fetch('external_storage/english_dictionary.json').then(r => r.ok ? r.json() : null),
      ]);
      if (urdu) this.dict.loadFromObject('URDU', urdu);
      if (english) this.dict.loadFromObject('ENGLISH', english);
    } catch { /* dictionaries optional */ }
  }

  private async loadAssets(): Promise<void> {
    try {
      const manifest = await fetch('external_storage/asset_manifest.json').then(r => r.ok ? r.json() : null);
      if (manifest) this.asset.addSource({ name: 'default', files: manifest });
    } catch { /* assets optional */ }
  }
}
