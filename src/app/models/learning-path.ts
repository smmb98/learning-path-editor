export interface StoryPage {
  words: string[];
  image: string;
  pageType: 'intro' | 'interactive';
  sentenceSound?: string;
  spotTheLetterPage?: string;
  spotTheLetterIntroSentenceSound?: string;
  conversationIntro?: string;
  conversation?: string;
  conversationPersonImage?: string;
}

export interface Activity {
  ref: string;
  type: string;
  title: string;
  config: Record<string, any>;
}

export interface Lesson {
  ref: string;
  title: string;
  description: string;
  activities: Activity[];
}

export interface Section {
  ref: string;
  title: string;
  description: string;
  color: string | number;
  lessons: Lesson[];
}

export interface Level {
  ref: string;
  title: string;
  description: string;
  color: string | number;
  characters: string[];
  sections: Section[];
}

export interface LearningPath {
  version: string;
  levels: Level[];
}
