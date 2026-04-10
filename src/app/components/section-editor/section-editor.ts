import { Component } from '@angular/core';
import { LearningPathService } from '../../services/learning-path';

@Component({
  selector: 'app-section-editor',
  standalone: false,
  templateUrl: './section-editor.html',
  styleUrl: './section-editor.scss',
})
export class SectionEditor {
  constructor(public lp: LearningPathService) {}

  get section() { return this.lp.selectedSection(); }
  get li() { return this.lp.selection().levelIndex!; }
  get si() { return this.lp.selection().sectionIndex!; }

  update(field: string, value: any): void { this.lp.updateSection(this.li, this.si, { [field]: value }); }
  addLesson(): void { this.lp.addLesson(this.li, this.si); }
}
