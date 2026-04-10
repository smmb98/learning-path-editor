import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { DictionaryService } from '../../services/dictionary';
import { DictionaryEntry } from '../../models/dictionary-entry';

@Component({
  selector: 'app-dict-picker',
  standalone: false,
  templateUrl: './dict-picker.html',
  styleUrl: './dict-picker.scss',
})
export class DictPicker implements OnInit {
  @Input() value = '';
  @Input() label = 'Dictionary ID';
  @Output() valueChange = new EventEmitter<string>();

  query = '';
  results: DictionaryEntry[] = [];
  showDropdown = false;

  constructor(private dict: DictionaryService) {}

  ngOnInit(): void { this.query = this.value; }

  get resolved() { return this.dict.resolve(this.value); }
  get hasDicts() { return this.dict.sources().length > 0; }

  onQueryChange(): void {
    this.results = this.query.length >= 1 ? this.dict.search(this.query, 40) : [];
    this.showDropdown = this.results.length > 0;
  }

  select(entry: DictionaryEntry): void {
    this.value = entry.id;
    this.query = entry.id;
    this.showDropdown = false;
    this.valueChange.emit(entry.id);
  }

  onBlur(): void { setTimeout(() => this.showDropdown = false, 200); }

  onManualInput(): void {
    this.value = this.query;
    this.valueChange.emit(this.query);
  }
}
