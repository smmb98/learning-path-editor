export enum ActivityType {
  WordJoin = 'WordJoinActivity',
  Introduction = 'IntroductionOfLetterAndObjectActivity',
  DragLetter = 'DragTheLetterToTheObjectActivity',
  BubblePopper = 'BubblePopperActivity',
  PickCorrectObject = 'PickTheCorrectObjectActivity',
  Tracing = 'TracingActivity',
  Colouring = 'ColouringActivity',
  Story = 'StoryActivity',
  Conversation = 'ConversationActivity',
  Maze = 'MazeActivity',
  TapFish = 'TapTheFishActivity',
  MatchColumn = 'MatchTheColumnActivity',
  CompleteSentence = 'CompleteTheSentenceActivity',
  ListenCompleteWord = 'ListenAndCompleteTheWordActivity',
  SpotLetter = 'SpotTheLetterInTheSentenceActivity',
  SpotLetterIntro = 'SpotTheLetterIntroPage',
  CatchObject = 'CatchTheObjectActivity',
}

export const ALL_ACTIVITY_TYPES = Object.values(ActivityType);
