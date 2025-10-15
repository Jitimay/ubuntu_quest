import { context, reddit } from '@devvit/web/server';

export const createPost = async () => {
  const { subredditName } = context;
  if (!subredditName) {
    throw new Error('subredditName is required');
  }

  return await reddit.submitCustomPost({
    splash: {
      // Ubuntu Quest Splash Screen
      appDisplayName: 'UbuntuQuest',
      backgroundUri: 'default-splash.png',
      buttonLabel: '🌍 Join the Ubuntu Journey',
      description: '"I am because we are" - Build community through collective good deeds. Join a village, complete missions, earn Ubuntu Tokens, and make a real-world impact together.',
      entryUri: 'index.html',
      heading: 'UbuntuQuest: Community Impact Game',
      appIconUri: 'default-icon.png',
    },
    postData: {
      gameState: 'village-selection',
      totalPlayers: 0,
      totalGoodDeeds: 0,
    },
    subredditName: subredditName,
    title: '🌍 UbuntuQuest: "I am because we are" - Community Impact Game',
  });
};
