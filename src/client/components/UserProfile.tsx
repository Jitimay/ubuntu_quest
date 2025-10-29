import { User } from '../../shared/types/api';
import { ACHIEVEMENTS } from '../../shared/types/achievements';
import { ProgressRing } from './ProgressRing';

import { VillageStats, Mission, UbuntuToken } from '../../shared/types/api';
import { ImpactDashboard } from './ImpactDashboard';
import { MissionHistory } from './MissionHistory';

interface UserProfileProps {
  user: User;
  villages?: VillageStats[];
  allMissions?: Mission[];
  userTokens?: UbuntuToken[];
}

export const UserProfile = ({
  user,
  villages = [],
  allMissions = [],
  userTokens = [],
}: UserProfileProps) => {
  const villageInfo = {
    hope: {
      name: 'Hope Village',
      emoji: '🌱',
      color: 'from-green-400 to-emerald-600',
      focus: 'Education & Knowledge Sharing',
    },
    'green-earth': {
      name: 'Green Earth Village',
      emoji: '🌍',
      color: 'from-emerald-400 to-teal-600',
      focus: 'Environment & Sustainability',
    },
    wisdom: {
      name: 'Wisdom Village',
      emoji: '💡',
      color: 'from-blue-400 to-indigo-600',
      focus: 'Technology & Innovation',
    },
  };

  const village = user.village ? villageInfo[user.village] : null;
  const joinDate = new Date(user.joinDate).toLocaleDateString();
  const tokensToNextLevel = user.level * 100 - user.tokens;
  const progressToNextLevel = ((user.tokens % 100) / 100) * 100;
  const currentStreak = user.streak || 0;
  const streakEmoji = currentStreak >= 7 ? '🔥' : currentStreak >= 3 ? '⚡' : '📅';

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const checkAchievement = (achievement: any) => {
    switch (achievement.requirement.type) {
      case 'missions':
        return user.completedMissions.length >= achievement.requirement.value;
      case 'tokens':
        return user.tokens >= achievement.requirement.value;
      case 'streak':
        return (user.streak || 0) >= achievement.requirement.value;
      case 'village_rank':
        // This would need village ranking data - simplified for now
        return false;
      default:
        return false;
    }
  };

  const achievements = ACHIEVEMENTS.map((achievement) => ({
    ...achievement,
    unlocked: checkAchievement(achievement),
  }));

  return (
    <div className="max-w-4xl mx-auto">
      {/* Impact Dashboard */}
      {villages.length > 0 && <ImpactDashboard user={user} villages={villages} />}
      {/* Profile Header */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden mb-8">
        {village && (
          <div className={`bg-gradient-to-r ${village.color} p-6 text-white`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center text-3xl">
                  {village.emoji}
                </div>
                <div>
                  <h1 className="text-3xl font-bold">{user.username}</h1>
                  <p className="text-xl opacity-90">{village.name}</p>
                  <p className="opacity-75">{village.focus}</p>
                </div>
              </div>

              <div className="text-right">
                <div className="text-4xl font-bold mb-1">Level {user.level}</div>
                <div className="text-sm opacity-90">Ubuntu Warrior</div>
              </div>
            </div>
          </div>
        )}

        <div className="p-6">
          <div className="grid md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-orange-500 mb-2">{user.tokens}</div>
              <div className="text-gray-600">Ubuntu Tokens</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-500 mb-2">
                {user.completedMissions.length}
              </div>
              <div className="text-gray-600">Missions Completed</div>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center text-3xl font-bold text-purple-500 mb-2">
                <span className="mr-2">{streakEmoji}</span>
                {currentStreak}
              </div>
              <div className="text-gray-600">Day Streak</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-500 mb-2">{joinDate}</div>
              <div className="text-gray-600">Member Since</div>
            </div>
          </div>
        </div>
      </div>

      {/* Level Progress */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Level Progress</h2>
        <div className="flex items-center justify-center mb-6">
          <ProgressRing progress={progressToNextLevel} color="#3B82F6" size={150}>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">Level {user.level}</div>
              <div className="text-sm text-gray-600">{user.tokens % 100}/100</div>
            </div>
          </ProgressRing>
        </div>
        <p className="text-center text-sm text-gray-600">
          {tokensToNextLevel > 0
            ? `${tokensToNextLevel} more tokens needed for next level`
            : 'Ready to level up!'}
        </p>
      </div>

      {/* Mission History */}
      <MissionHistory
        completedMissions={user.completedMissions}
        allMissions={allMissions}
        tokens={userTokens}
      />

      {/* Achievements */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Achievements</h2>
        <div className="grid md:grid-cols-2 gap-4">
          {achievements.map((achievement) => (
            <div
              key={achievement.id}
              className={`p-4 rounded-lg border-2 transition-all duration-200 ${
                achievement.unlocked
                  ? 'border-green-200 bg-green-50'
                  : 'border-gray-200 bg-gray-50 opacity-60'
              }`}
            >
              <div className="flex items-center space-x-3">
                <div className={`text-2xl ${achievement.unlocked ? '' : 'grayscale'}`}>
                  {achievement.icon}
                </div>
                <div className="flex-1">
                  <h3
                    className={`font-semibold ${
                      achievement.unlocked ? 'text-green-800' : 'text-gray-600'
                    }`}
                  >
                    {achievement.title}
                  </h3>
                  <p
                    className={`text-sm ${
                      achievement.unlocked ? 'text-green-600' : 'text-gray-500'
                    }`}
                  >
                    {achievement.description}
                  </p>
                </div>
                {achievement.unlocked && (
                  <div className="text-green-600">
                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Ubuntu Philosophy */}
      <div className="bg-gradient-to-r from-gray-800 to-gray-900 text-white rounded-xl p-8 text-center">
        <h3 className="text-2xl font-bold mb-4">Your Ubuntu Journey</h3>
        <p className="text-lg mb-4">
          "I am because we are" - Your individual actions strengthen the entire community.
        </p>
        <p className="text-gray-300">
          Every mission you complete, every token you earn, and every good deed you do contributes
          to the collective well-being of all villages.
        </p>
      </div>
    </div>
  );
};
