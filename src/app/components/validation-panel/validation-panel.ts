import { Component } from '@angular/core';
import { ValidationService } from '../../services/validation';
import { ValidationIssue } from '../../models/validation-issue';

@Component({
  selector: 'app-validation-panel',
  standalone: false,
  templateUrl: './validation-panel.html',
  styleUrl: './validation-panel.scss',
})
export class ValidationPanel {
  filter: 'all' | 'error' | 'warning' | 'info' = 'all';

  constructor(public validation: ValidationService) {}

  get filtered(): ValidationIssue[] {
    const all = this.validation.issues();
    return this.filter === 'all' ? all : all.filter(i => i.severity === this.filter);
  }
  get errors(): number { return this.validation.issues().filter(i => i.severity === 'error').length; }
  get warnings(): number { return this.validation.issues().filter(i => i.severity === 'warning').length; }
}
