import { Component } from '@angular/core';
import { LearningPathService } from '../../services/learning-path';
import { ActivityType } from '../../models/activity-type';

@Component({
  selector: 'app-activity-editor',
  standalone: false,
  templateUrl: './activity-editor.html',
  styleUrl: './activity-editor.scss',
})
export class ActivityEditor {
  readonly ActivityType = ActivityType;

  constructor(public lp: LearningPathService) {}

  get activity() { return this.lp.selectedActivity(); }
  get li() { return this.lp.selection().levelIndex!; }
  get si() { return this.lp.selection().sectionIndex!; }
  get lsi() { return this.lp.selection().lessonIndex!; }
  get ai() { return this.lp.selection().activityIndex!; }
  get cfg(): Record<string, any> { return this.activity?.config ?? {}; }

  updateField(field: string, value: any): void { this.lp.updateActivity(this.li, this.si, this.lsi, this.ai, { [field]: value }); }
  updateConfig(field: string, value: any): void {
    this.lp.updateActivityConfig(this.li, this.si, this.lsi, this.ai, { ...this.cfg, [field]: value });
  }
  updateConfigNested(path: string[], value: any): void {
    const config = structuredClone(this.cfg);
    let obj: any = config;
    for (let i = 0; i < path.length - 1; i++) obj = obj[path[i]];
    obj[path[path.length - 1]] = value;
    this.lp.updateActivityConfig(this.li, this.si, this.lsi, this.ai, config);
  }

  // Template helpers for inline page word editing
  replaceInArr(arr: any[], index: number, value: any): any[] {
    const copy = [...arr]; copy[index] = value; return copy;
  }
  removeFromArr(arr: any[], index: number): any[] {
    const copy = [...arr]; copy.splice(index, 1); return copy;
  }

  // Supports dot-path keys e.g. 'options.items', 'sprites.basket'
  private resolveDotPath(config: Record<string, any>, field: string): { obj: any; key: string } {
    const parts = field.split('.');
    let obj: any = config;
    for (let i = 0; i < parts.length - 1; i++) { obj[parts[i]] ??= {}; obj = obj[parts[i]]; }
    return { obj, key: parts[parts.length - 1] };
  }

  addToArray(field: string, item: any): void {
    const config = structuredClone(this.cfg);
    const { obj, key } = this.resolveDotPath(config, field);
    obj[key] = [...(obj[key] ?? []), item];
    this.lp.updateActivityConfig(this.li, this.si, this.lsi, this.ai, config);
  }

  removeFromArray(field: string, index: number): void {
    const config = structuredClone(this.cfg);
    const { obj, key } = this.resolveDotPath(config, field);
    const arr = [...(obj[key] ?? [])]; arr.splice(index, 1); obj[key] = arr;
    this.lp.updateActivityConfig(this.li, this.si, this.lsi, this.ai, config);
  }

  updateArrayItem(field: string, index: number, value: any): void {
    const config = structuredClone(this.cfg);
    const { obj, key } = this.resolveDotPath(config, field);
    const arr = [...(obj[key] ?? [])]; arr[index] = value; obj[key] = arr;
    this.lp.updateActivityConfig(this.li, this.si, this.lsi, this.ai, config);
  }
}
