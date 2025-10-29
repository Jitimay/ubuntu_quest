export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  requirement: {
    type: 'missions' | 'tokens' | 'streak' | 'village_rank';
    value: number;
  };
  reward: {
    tokens: number;
    title?: string;
  };
}

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first_mission',
    title: 'Ubuntu Beginner',
    description: 'Complete your first mission',
    icon: '🌱',
    requirement: { type: 'missions', value: 1 },
    reward: { tokens: 10, title: 'Community Helper' },
  },
  {
    id: 'mission_streak_7',
    title: 'Weekly Warrior',
    description: 'Complete missions for 7 days in a row',
    icon: '🔥',
    requirement: { type: 'streak', value: 7 },
    reward: { tokens: 50, title: 'Dedicated Ubuntu' },
  },
  {
    id: 'village_champion',
    title: 'Village Champion',
    description: 'Help your village reach #1 on leaderboard',
    icon: '👑',
    requirement: { type: 'village_rank', value: 1 },
    reward: { tokens: 100, title: 'Ubuntu Champion' },
  },
  {
    id: 'token_collector_100',
    title: 'Token Collector',
    description: 'Earn 100 Ubuntu Tokens',
    icon: '💰',
    requirement: { type: 'tokens', value: 100 },
    reward: { tokens: 25, title: 'Token Master' },
  },
  {
    id: 'cultural_learner',
    title: 'Cultural Bridge',
    description: 'Complete 5 missions with cultural elements',
    icon: '🌍',
    requirement: { type: 'missions', value: 5 },
    reward: { tokens: 30, title: 'Culture Keeper' },
  },
];
