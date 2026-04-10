import { Injectable, computed } from '@angular/core';
import { LearningPathService } from './learning-path';
import { DictionaryService } from './dictionary';
import { AssetService } from './asset';
import { LearningPath } from '../models/learning-path';
import { ValidationIssue } from '../models/validation-issue';
import { ActivityType } from '../models/activity-type';

const PUNCT = new Set(['۔', '،', '…', '...']);

@Injectable({ providedIn: 'root' })
export class ValidationService {
  constructor(
    private lp: LearningPathService,
    private dict: DictionaryService,
    private asset: AssetService
  ) {}

  readonly issues = computed<ValidationIssue[]>(() => this.run(this.lp.path()));

  private run(path: LearningPath): ValidationIssue[] {
    const issues: ValidationIssue[] = [];
    const hasDicts = this.dict.sources().length > 0;
    const hasAssets = this.asset.sources().length > 0;

    const dictId = (id: string, p: string) => {
      if (hasDicts && id && !this.dict.isValidId(id))
        issues.push({ path: p, message: `Unknown dict ID: ${id}`, severity: 'warning' });
    };
    const assetPath = (v: string, p: string) => {
      if (hasAssets && v && !this.asset.exists(v))
        issues.push({ path: p, message: `Asset not found: ${v}`, severity: 'warning' });
    };

    if (!path?.version) issues.push({ path: 'version', message: 'Version is required', severity: 'error' });

    path?.levels?.forEach((level, li) => {
      const lp = `levels[${li}]`;
      if (!level.ref) issues.push({ path: `${lp}.ref`, message: 'Level ref required', severity: 'error' });
      if (!level.title) issues.push({ path: `${lp}.title`, message: 'Level title required', severity: 'error' });
      level.characters?.forEach((c, ci) => dictId(c, `${lp}.characters[${ci}]`));

      level.sections?.forEach((sec, si) => {
        const sp = `${lp}.sections[${si}]`;
        if (!sec.ref) issues.push({ path: `${sp}.ref`, message: 'Section ref required', severity: 'error' });
        if (!sec.title) issues.push({ path: `${sp}.title`, message: 'Section title required', severity: 'error' });
        if (level.ref && sec.ref && !sec.ref.startsWith(level.ref + '.'))
          issues.push({ path: `${sp}.ref`, message: `Should start with "${level.ref}."`, severity: 'warning' });

        sec.lessons?.forEach((lesson, lsi) => {
          const lsp = `${sp}.lessons[${lsi}]`;
          if (!lesson.ref) issues.push({ path: `${lsp}.ref`, message: 'Lesson ref required', severity: 'error' });
          if (!lesson.title) issues.push({ path: `${lsp}.title`, message: 'Lesson title required', severity: 'error' });

          lesson.activities?.forEach((act, ai) => {
            const ap = `${lsp}.activities[${ai}]`;
            const cp = `${ap}.config`;
            const cfg = act.config ?? {};
            if (!act.ref) issues.push({ path: `${ap}.ref`, message: 'Activity ref required', severity: 'error' });
            if (!act.type) issues.push({ path: `${ap}.type`, message: 'Activity type required', severity: 'error' });

            switch (act.type) {
              case ActivityType.Tracing:
                if (!cfg['svgPath']) issues.push({ path: `${cp}.svgPath`, message: 'svgPath required', severity: 'error' });
                else assetPath(cfg['svgPath'], `${cp}.svgPath`);
                if (!cfg['requiredAudio']) issues.push({ path: `${cp}.requiredAudio`, message: 'requiredAudio required', severity: 'error' });
                else dictId(cfg['requiredAudio'], `${cp}.requiredAudio`);
                break;
              case ActivityType.BubblePopper:
                if (!cfg['bubbleLetters']?.length) issues.push({ path: `${cp}.bubbleLetters`, message: 'bubbleLetters required', severity: 'error' });
                cfg['bubbleLetters']?.forEach((l: string, i: number) => dictId(l, `${cp}.bubbleLetters[${i}]`));
                dictId(cfg['requiredLetter'], `${cp}.requiredLetter`);
                break;
              case ActivityType.Introduction:
              case ActivityType.DragLetter:
                if (!cfg['imagePath']) issues.push({ path: `${cp}.imagePath`, message: 'imagePath required', severity: 'error' });
                else assetPath(cfg['imagePath'], `${cp}.imagePath`);
                dictId(cfg['letter'], `${cp}.letter`);
                break;
              case ActivityType.Colouring:
                if (!cfg['imagePath']) issues.push({ path: `${cp}.imagePath`, message: 'imagePath required', severity: 'error' });
                else assetPath(cfg['imagePath'], `${cp}.imagePath`);
                if (!cfg['colours']?.length) issues.push({ path: `${cp}.colours`, message: 'At least one colour required', severity: 'error' });
                cfg['colours']?.forEach((c: string, i: number) => {
                  if (!/^#[0-9A-Fa-f]{6}$/.test(c)) issues.push({ path: `${cp}.colours[${i}]`, message: `Invalid hex: ${c}`, severity: 'error' });
                });
                dictId(cfg['objectId'], `${cp}.objectId`);
                break;
              case ActivityType.PickCorrectObject: {
                const items = cfg['options']?.items ?? [];
                if (!items.length) issues.push({ path: `${cp}.options.items`, message: 'At least one option required', severity: 'error' });
                if (!items.some((i: any) => i.isCorrect)) issues.push({ path: `${cp}.options.items`, message: 'At least one correct option required', severity: 'error' });
                items.forEach((item: any, i: number) => {
                  if (cfg['options']?.type === 'image') assetPath(item.content, `${cp}.options.items[${i}].content`);
                  else dictId(item.content, `${cp}.options.items[${i}].content`);
                  dictId(item.audio, `${cp}.options.items[${i}].audio`);
                });
                break;
              }
              case ActivityType.Story:
              case ActivityType.Conversation:
              case ActivityType.SpotLetterIntro:
                if (!cfg['pages']?.length) issues.push({ path: `${cp}.pages`, message: 'At least one page required', severity: 'error' });
                cfg['pages']?.forEach((page: any, pi: number) => {
                  assetPath(page.image, `${cp}.pages[${pi}].image`);
                  page.words?.forEach((w: string, wi: number) => { if (w && !PUNCT.has(w)) dictId(w, `${cp}.pages[${pi}].words[${wi}]`); });
                });
                break;
              case ActivityType.Maze:
                if (!cfg['targetLetter']) issues.push({ path: `${cp}.targetLetter`, message: 'targetLetter required', severity: 'error' });
                else dictId(cfg['targetLetter'], `${cp}.targetLetter`);
                cfg['letters']?.forEach((l: any, i: number) => { if (l.text) dictId(l.text, `${cp}.letters[${i}].text`); });
                break;
              case ActivityType.TapFish:
                if (!cfg['labels']?.length) issues.push({ path: `${cp}.labels`, message: 'labels required', severity: 'error' });
                cfg['labels']?.forEach((l: string, i: number) => dictId(l, `${cp}.labels[${i}]`));
                dictId(cfg['correctLabel'], `${cp}.correctLabel`);
                break;
              case ActivityType.MatchColumn:
                if (!cfg['items']?.length) issues.push({ path: `${cp}.items`, message: 'items required', severity: 'error' });
                cfg['items']?.forEach((item: any, i: number) => { assetPath(item.imagePath, `${cp}.items[${i}].imagePath`); dictId(item.word, `${cp}.items[${i}].word`); });
                break;
              case ActivityType.CompleteSentence:
                if (!cfg['words']?.length) issues.push({ path: `${cp}.words`, message: 'words required', severity: 'error' });
                cfg['words']?.forEach((w: string, i: number) => dictId(w, `${cp}.words[${i}]`));
                if (cfg['image']) assetPath(cfg['image'], `${cp}.image`);
                break;
              case ActivityType.ListenCompleteWord:
                dictId(cfg['instruction']?.text, `${cp}.instruction.text`);
                dictId(cfg['word']?.text, `${cp}.word.text`);
                cfg['letterOptions']?.options?.forEach((o: any, i: number) => dictId(o.text, `${cp}.letterOptions.options[${i}].text`));
                break;
              case ActivityType.SpotLetter:
                dictId(cfg['expectedLetter'], `${cp}.expectedLetter`);
                if (cfg['imagePath']) assetPath(cfg['imagePath'], `${cp}.imagePath`);
                cfg['words']?.forEach((w: string, i: number) => { if (w && !PUNCT.has(w)) dictId(w, `${cp}.words[${i}]`); });
                break;
              case ActivityType.WordJoin:
                if (!cfg['words']?.length) issues.push({ path: `${cp}.words`, message: 'words required', severity: 'error' });
                cfg['words']?.forEach((w: string, i: number) => dictId(w, `${cp}.words[${i}]`));
                break;
            }
          });
        });
      });
    });
    return issues;
  }
}
