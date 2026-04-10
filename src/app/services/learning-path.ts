import { Injectable, signal, computed } from '@angular/core';
import * as yaml from 'js-yaml';
import { LearningPath, Level, Section, Lesson, Activity } from '../models/learning-path';
import { SelectionState } from '../models/selection-state';
import { ActivityType } from '../models/activity-type';

const EMPTY: LearningPath = { version: '1.0', levels: [] };

@Injectable({ providedIn: 'root' })
export class LearningPathService {
  private _path = signal<LearningPath>(structuredClone(EMPTY));
  private _sel = signal<SelectionState>({ levelIndex: null, sectionIndex: null, lessonIndex: null, activityIndex: null });
  private _dirty = signal(false);

  readonly path = this._path.asReadonly();
  readonly selection = this._sel.asReadonly();
  readonly dirty = this._dirty.asReadonly();

  readonly selectedLevel = computed(() => {
    const { levelIndex: li } = this._sel();
    return li !== null ? (this._path().levels[li] ?? null) : null;
  });
  readonly selectedSection = computed(() => {
    const { levelIndex: li, sectionIndex: si } = this._sel();
    return li !== null && si !== null ? (this._path().levels[li]?.sections[si] ?? null) : null;
  });
  readonly selectedLesson = computed(() => {
    const { levelIndex: li, sectionIndex: si, lessonIndex: lsi } = this._sel();
    return li !== null && si !== null && lsi !== null ? (this._path().levels[li]?.sections[si]?.lessons[lsi] ?? null) : null;
  });
  readonly selectedActivity = computed(() => {
    const { levelIndex: li, sectionIndex: si, lessonIndex: lsi, activityIndex: ai } = this._sel();
    return li !== null && si !== null && lsi !== null && ai !== null
      ? (this._path().levels[li]?.sections[si]?.lessons[lsi]?.activities[ai] ?? null) : null;
  });

  loadFromYaml(text: string): void {
    this._path.set(yaml.load(text) as LearningPath);
    this._sel.set({ levelIndex: null, sectionIndex: null, lessonIndex: null, activityIndex: null });
    this._dirty.set(false);
  }

  toYaml(): string {
    return yaml.dump(this._path(), { indent: 2, lineWidth: 120, noRefs: true });
  }

  select(patch: Partial<SelectionState>): void {
    this._sel.update(s => ({ ...s, ...patch }));
  }

  private mutate(fn: (p: LearningPath) => void): void {
    this._path.update(p => { const c = structuredClone(p); fn(c); return c; });
    this._dirty.set(true);
  }

  addLevel(): void {
    this.mutate(p => p.levels.push({ ref: String(p.levels.length + 1), title: 'New Level', description: '', color: '0xFF2196F3', characters: [], sections: [] }));
  }
  updateLevel(i: number, patch: Partial<Level>): void { this.mutate(p => Object.assign(p.levels[i], patch)); }
  deleteLevel(i: number): void {
    this.mutate(p => p.levels.splice(i, 1));
    this._sel.set({ levelIndex: null, sectionIndex: null, lessonIndex: null, activityIndex: null });
  }
  moveLevel(from: number, to: number): void { this.mutate(p => { const [x] = p.levels.splice(from, 1); p.levels.splice(to, 0, x); }); }

  addSection(li: number): void {
    this.mutate(p => { const lvl = p.levels[li]; lvl.sections.push({ ref: `${lvl.ref}.${lvl.sections.length + 1}`, title: 'New Section', description: '', color: '0xFF81C784', lessons: [] }); });
  }
  updateSection(li: number, si: number, patch: Partial<Section>): void { this.mutate(p => Object.assign(p.levels[li].sections[si], patch)); }
  deleteSection(li: number, si: number): void {
    this.mutate(p => p.levels[li].sections.splice(si, 1));
    this._sel.update(s => ({ ...s, sectionIndex: null, lessonIndex: null, activityIndex: null }));
  }

  addLesson(li: number, si: number): void {
    this.mutate(p => { const sec = p.levels[li].sections[si]; sec.lessons.push({ ref: `${sec.ref}.${sec.lessons.length + 1}`, title: 'New Lesson', description: '', activities: [] }); });
  }
  updateLesson(li: number, si: number, lsi: number, patch: Partial<Lesson>): void { this.mutate(p => Object.assign(p.levels[li].sections[si].lessons[lsi], patch)); }
  deleteLesson(li: number, si: number, lsi: number): void {
    this.mutate(p => p.levels[li].sections[si].lessons.splice(lsi, 1));
    this._sel.update(s => ({ ...s, lessonIndex: null, activityIndex: null }));
  }

  addActivity(li: number, si: number, lsi: number, type: string): void {
    this.mutate(p => { const lesson = p.levels[li].sections[si].lessons[lsi]; lesson.activities.push({ ref: `${lesson.ref}.${lesson.activities.length + 1}`, type, title: type, config: this.defaultConfig(type) }); });
  }
  updateActivity(li: number, si: number, lsi: number, ai: number, patch: Partial<Activity>): void { this.mutate(p => Object.assign(p.levels[li].sections[si].lessons[lsi].activities[ai], patch)); }
  updateActivityConfig(li: number, si: number, lsi: number, ai: number, config: Record<string, any>): void { this.mutate(p => { p.levels[li].sections[si].lessons[lsi].activities[ai].config = config; }); }
  deleteActivity(li: number, si: number, lsi: number, ai: number): void {
    this.mutate(p => p.levels[li].sections[si].lessons[lsi].activities.splice(ai, 1));
    this._sel.update(s => ({ ...s, activityIndex: null }));
  }
  moveActivity(li: number, si: number, lsi: number, from: number, to: number): void {
    this.mutate(p => { const acts = p.levels[li].sections[si].lessons[lsi].activities; const [x] = acts.splice(from, 1); acts.splice(to, 0, x); });
  }

  private defaultConfig(type: string): Record<string, any> {
    const map: Record<string, Record<string, any>> = {
      [ActivityType.Tracing]: { svgPath: '', requiredAudio: '' },
      [ActivityType.BubblePopper]: { bubbleLetters: [], requiredLetter: '', requiredLetterAudio: '', correctTaps: 3 },
      [ActivityType.Introduction]: { imagePath: '', imageAudio: '', letter: '', letterAudio: '' },
      [ActivityType.DragLetter]: { imagePath: '', imageAudio: '', letter: '', letterAudio: '', count: 3 },
      [ActivityType.Colouring]: { imagePath: '', colours: [], objectId: '', completionThreshold: 97.0 },
      [ActivityType.PickCorrectObject]: { question: { type: 'image', content: '', audio: '' }, options: { type: 'letter', items: [] }, instructionAudio: '' },
      [ActivityType.Story]: { pages: [] },
      [ActivityType.Conversation]: { pages: [] },
      [ActivityType.SpotLetterIntro]: { pages: [] },
      [ActivityType.Maze]: { letters: [], activityType: 'RTL', targetLetter: '' },
      [ActivityType.TapFish]: { labels: [], correctLabel: '', correctLabelAudio: '', targetTapsToWin: 3, totalLanes: 3 },
      [ActivityType.MatchColumn]: { items: [], activityType: 'RTL', matchingType: 'WordMatching' },
      [ActivityType.CompleteSentence]: { words: [], activity: 'complete_sentence', activityType: 'RTL' },
      [ActivityType.ListenCompleteWord]: { instruction: { text: '', audioPath: '' }, letterOptions: { options: [] }, word: { text: '', audioPath: '' }, textDirection: 'RTL' },
      [ActivityType.SpotLetter]: { words: [], expectedLetter: '', imagePath: '', activityType: 'RTL' },
      [ActivityType.WordJoin]: { words: [], activityType: 'rtl' },
      [ActivityType.CatchObject]: { sprites: { basket: [], fallingObjects: { correct: [], incorrect: {} }, startSound: '' } },
    };
    return map[type] ?? {};
  }
}
