export const games = {
  choices: {
    title: 'This or that',
    instructions: 'Count to three and say your pick together.',
    questions: ['Sunrise hike or midnight swim?', 'Cook together or order in?', 'A year on the road or a year by the sea?', 'Plan every detail or follow your nose?', 'Slow dance or karaoke duet?'],
  },
  guesses: {
    title: 'Who’s more likely?',
    instructions: 'Point to your pick at the same time. Tell the story behind your vote.',
    questions: ['Who would befriend a stranger on a train?', 'Who would secretly learn a whole dance routine?', 'Who would bring home a stray kitten?', 'Who would pack snacks for a ten-minute walk?', 'Who would get lost in their own neighborhood?'],
  },
  stories: {
    title: 'Just us',
    instructions: 'Take turns answering. Give each other a minute to listen.',
    questions: ['What tiny moment made you feel close to me this week?', 'Which of our dates would you relive?', 'What would our perfect lazy day look like?', 'What did you notice about me first?', 'What tradition should we start together?'],
  },
};
export const daily = Object.values(games).flatMap(game => game.questions);
export function questionFor(date: string) {
  return daily[Math.abs(Date.parse(date) / 86400000) % daily.length];
}
