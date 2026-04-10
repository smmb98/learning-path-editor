import { Component } from '@angular/core';
import { LearningPathService } from '../../services/learning-path';

@Component({
  selector: 'app-yaml-preview',
  standalone: false,
  templateUrl: './yaml-preview.html',
  styleUrl: './yaml-preview.scss',
})
export class YamlPreview {
  constructor(public lp: LearningPathService) {}
  get yaml(): string { return this.lp.toYaml(); }

  copy(): void { navigator.clipboard.writeText(this.yaml); }
}
