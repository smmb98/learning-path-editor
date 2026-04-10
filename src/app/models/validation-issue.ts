export type ValidationSeverity = 'error' | 'warning' | 'info';

export interface ValidationIssue {
  path: string;
  message: string;
  severity: ValidationSeverity;
}
