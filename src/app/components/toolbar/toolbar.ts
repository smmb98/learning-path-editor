import { Component, Output, EventEmitter } from '@angular/core';
import { LearningPathService } from '../../services/learning-path';
import { ValidationService } from '../../services/validation';

@Component({
  selector: 'app-toolbar',
  standalone: false,
  templateUrl: './toolbar.html',
  styleUrl: './toolbar.scss',
})
export class Toolbar {
  @Output() panelChange = new EventEmitter<'editor' | 'yaml' | 'validation'>();

  constructor(
    public lp: LearningPathService,
    public validation: ValidationService
  ) {}

  get errorCount(): number { return this.validation.issues().filter(i => i.severity === 'error').length; }
  get warnCount(): number { return this.validation.issues().filter(i => i.severity === 'warning').length; }

  onFileSelected(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = e => this.lp.loadFromYaml(e.target!.result as string);
    reader.readAsText(file);
  }

  download(): void {
    const blob = new Blob([this.lp.toYaml()], { type: 'text/yaml' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'learning_path.yaml';
    a.click();
    URL.revokeObjectURL(a.href);
  }

  newPath(): void {
    if (this.lp.dirty() && !confirm('Discard unsaved changes?')) return;
    this.lp.loadFromYaml('version: "1.0"\nlevels: []');
  }
}
