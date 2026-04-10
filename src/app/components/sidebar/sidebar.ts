import { Component } from '@angular/core';
import { LearningPathService } from '../../services/learning-path';
import { SelectionState } from '../../models/selection-state';

@Component({
  selector: 'app-sidebar',
  standalone: false,
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss',
})
export class Sidebar {
  constructor(public lp: LearningPathService) {}

  selectLevel(li: number): void { this.lp.select({ levelIndex: li, sectionIndex: null, lessonIndex: null, activityIndex: null }); }
  selectSection(li: number, si: number): void { this.lp.select({ levelIndex: li, sectionIndex: si, lessonIndex: null, activityIndex: null }); }
  selectLesson(li: number, si: number, lsi: number): void { this.lp.select({ levelIndex: li, sectionIndex: si, lessonIndex: lsi, activityIndex: null }); }
  selectActivity(li: number, si: number, lsi: number, ai: number): void { this.lp.select({ levelIndex: li, sectionIndex: si, lessonIndex: lsi, activityIndex: ai }); }

  isSelected(patch: Partial<SelectionState>): boolean {
    const s = this.lp.selection();
    return Object.entries(patch).every(([k, v]) => (s as any)[k] === v);
  }
}
