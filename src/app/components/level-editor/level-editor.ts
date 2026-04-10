import { Component, computed } from '@angular/core';
import { LearningPathService } from '../../services/learning-path';

@Component({
  selector: 'app-level-editor',
  standalone: false,
  templateUrl: './level-editor.html',
  styleUrl: './level-editor.scss',
})
export class LevelEditor {
  constructor(public lp: LearningPathService) {}

  get level() { return this.lp.selectedLevel(); }
  get li() { return this.lp.selection().levelIndex!; }

  update(field: string, value: any): void { this.lp.updateLevel(this.li, { [field]: value }); }

  addCharacter(): void {
    const id = prompt('Enter dictionary ID (e.g. URDU-1):');
    if (id) this.lp.updateLevel(this.li, { characters: [...(this.level?.characters ?? []), id] });
  }
  removeCharacter(i: number): void {
    const chars = [...(this.level?.characters ?? [])];
    chars.splice(i, 1);
    this.lp.updateLevel(this.li, { characters: chars });
  }
}
