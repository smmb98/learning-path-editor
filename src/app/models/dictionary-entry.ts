export interface DictionaryEntry {
  id: string;
  text: string;
  transliteration: string;
  audioPath: string;
}

export interface DictionarySource {
  name: string;
  entries: Record<string, DictionaryEntry>;
}
