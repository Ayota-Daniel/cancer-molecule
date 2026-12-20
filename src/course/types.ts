import type { ComponentType } from 'react';
import type { Locale } from '../i18n/locales.ts';
import type { SourceId } from '../content/sources.ts';

/*
 * The course has two halves:
 * - structure (this folder): which scene each step shows, with which mode, and its sources.
 *   It does not depend on the language.
 * - content (src/content/<locale>/): titles, texts and scene labels, one file per lesson per locale.
 */

/* ---------- scenes ---------- */

/*
 * Props every scene receives.
 * - active: the scene is the one on screen.
 * - stepKey: changes on every step, so the scene can run its "enter" again.
 * - mode: step-specific settings. A hidden scene keeps the mode of the last step that showed it.
 * - labels: the scene's words, in the current locale.
 */
export interface SceneProps<Mode = Record<string, never>, Labels = Record<string, never>> {
  active: boolean;
  stepKey: string;
  mode: Mode;
  labels: Labels;
}

/*
 * The engine handles every scene the same way and does not know each scene's own
 * Mode and Labels types, hence `any` here. Content files are still type-checked
 * against each scene's Labels type.
 */
export type AnySceneComponent = ComponentType<SceneProps<any, any>>;

/* ---------- structure ---------- */

export interface StepDefinition {
  scene: string;
  mode?: object;
  sources?: SourceId[];
}

export interface LessonDefinition {
  id: string;
  scenes: Record<string, AnySceneComponent>;
  steps: StepDefinition[];
  content: Partial<Record<Locale, LessonContent>>;
}

export interface ChapterDefinition {
  id: string;
  number: number;
  lessons: LessonDefinition[];
  sources: SourceId[];
  content: Partial<Record<Locale, ChapterContent>>;
}

/* ---------- content ---------- */

export interface StepContent {
  title: string;
  /* Markdown: paragraphs, **bold**, *italic*, "- " and "1. " lists. */
  body: string;
  /* Inline Markdown, shown in the "À toi de jouer" box. */
  tryIt?: string;
  /* Inline Markdown, shown in the "À retenir" box. */
  keep?: string;
}

/*
 * Labels is the map of scene key → that scene's labels.
 * A lesson's content file declares it precisely, for example
 * LessonContent<{ zoom: ZoomLabels; tissue: TissueLabels }>.
 */
export interface LessonContent<Labels extends object = Record<string, unknown>> {
  title: string;
  steps: StepContent[];
  scenes: Labels;
}

export interface ChapterContent {
  brand: string;
  title: string;
  intro: string;
  footerNote: string;
}
