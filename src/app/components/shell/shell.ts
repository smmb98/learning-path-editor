import { Component } from '@angular/core';
import { LearningPathService } from '../../services/learning-path';
import { ValidationService } from '../../services/validation';

@Component({
  selector: 'app-shell',
  standalone: false,
  templateUrl: './shell.html',
  styleUrl: './shell.scss',
})
export class Shell {
  activePanel: 'editor' | 'yaml' | 'validation' = 'editor';

  constructor(
    public lp: LearningPathService,
    public validation: ValidationService
  ) {}

  get errorCount(): number { return this.validation.issues().filter(i => i.severity === 'error').length; }
  get warnCount(): number { return this.validation.issues().filter(i => i.severity === 'warning').length; }
}
