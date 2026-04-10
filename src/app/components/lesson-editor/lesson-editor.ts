import { Component } from '@angular/core';
import { LearningPathService } from '../../services/learning-path';
import { ALL_ACTIVITY_TYPES } from '../../models/activity-type';

@Component({
  selector: 'app-lesson-editor',
  standalone: false,
  templateUrl: './lesson-editor.html',
  styleUrl: './lesson-editor.scss',
})
export class LessonEditor {
  readonly activityTypes = ALL_ACTIVITY_TYPES;

  constructor(public lp: LearningPathService) {}

  get lesson() { return this.lp.selectedLesson(); }
  get li() { return this.lp.selection().levelIndex!; }
  get si() { return this.lp.selection().sectionIndex!; }
  get lsi() { return this.lp.selection().lessonIndex!; }

  update(field: string, value: any): void { this.lp.updateLesson(this.li, this.si, this.lsi, { [field]: value }); }
  addActivity(type: string): void { this.lp.addActivity(this.li, this.si, this.lsi, type); }
  deleteActivity(ai: number): void { this.lp.deleteActivity(this.li, this.si, this.lsi, ai); }
  selectActivity(ai: number): void { this.lp.select({ activityIndex: ai }); }
  moveActivity(from: number, to: number): void { this.lp.moveActivity(this.li, this.si, this.lsi, from, to); }
}
