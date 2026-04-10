import { Component, Input, Output, EventEmitter } from '@angular/core';
import { AssetService } from '../../services/asset';

@Component({
  selector: 'app-asset-picker',
  standalone: false,
  templateUrl: './asset-picker.html',
  styleUrl: './asset-picker.scss',
})
export class AssetPicker {
  @Input() value = '';
  @Input() label = 'Asset Path';
  @Input() type: 'image' | 'audio' | 'any' = 'any';
  @Output() valueChange = new EventEmitter<string>();

  query = '';
  results: string[] = [];
  showDropdown = false;

  constructor(private asset: AssetService) {}

  get hasAssets() { return this.asset.sources().length > 0; }
  get exists() { return !this.value || this.asset.exists(this.value); }

  onQueryChange(): void {
    if (!this.query) { this.results = []; this.showDropdown = false; return; }
    this.results = this.type === 'image' ? this.asset.searchImages(this.query)
      : this.type === 'audio' ? this.asset.searchAudio(this.query)
      : [...this.asset.searchImages(this.query, 25), ...this.asset.searchAudio(this.query, 25)];
    this.showDropdown = this.results.length > 0;
  }

  select(path: string): void {
    this.value = path;
    this.query = path;
    this.showDropdown = false;
    this.valueChange.emit(path);
  }

  onBlur(): void { setTimeout(() => this.showDropdown = false, 200); }

  onManualInput(): void {
    this.value = this.query;
    this.valueChange.emit(this.query);
  }
}
