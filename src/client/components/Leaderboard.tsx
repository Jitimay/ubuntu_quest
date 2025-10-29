import { VillageStats } from '../../shared/types/api';

interface LeaderboardProps {
  villages: VillageStats[];
  topUsers?: Array<{
    username: string;
    village: 'hope' | 'green-earth' | 'wisdom';
    tokens: number;
    level: number;
  }>;
}

export const Leaderboard = ({ villages, topUsers = [] }: LeaderboardProps) => {
  const sortedVillages = [...villages].sort((a, b) => b.totalTokens - a.totalTokens);

  const villageInfo = {
    hope: {
      name: 'Hope Village',
      emoji: '🌱',
      color: 'from-green-400 to-emerald-600',
      focus: 'Education & Knowledge',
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

  const getRankEmoji = (index: number) => {
    switch (index) {
      case 0:
        return '🥇';
      case 1:
        return '🥈';
      case 2:
        return '🥉';
      default:
        return `#${index + 1}`;
    }
  };

  const getTotalStats = () => {
    return villages.reduce(
      (acc, village) => ({
        totalMembers: acc.totalMembers + village.totalMembers,
        totalTokens: acc.totalTokens + village.totalTokens,
        totalMissions: acc.totalMissions + village.completedMissions,
      }),
      { totalMembers: 0, totalTokens: 0, totalMissions: 0 }
    );
  };

  const totalStats = getTotalStats();

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Village Leaderboard</h1>
        <p className="text-gray-600">
          See how villages are working together to build a better world
        </p>
      </div>

      {/* Global Stats */}
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-lg p-6 text-center">
          <div className="text-3xl font-bold text-blue-600 mb-2">{totalStats.totalMembers}</div>
          <div className="text-gray-600">Total Ubuntu Warriors</div>
        </div>
        <div className="bg-white rounded-xl shadow-lg p-6 text-center">
          <div className="text-3xl font-bold text-green-600 mb-2">{totalStats.totalTokens}</div>
          <div className="text-gray-600">Ubuntu Tokens Earned</div>
        </div>
        <div className="bg-white rounded-xl shadow-lg p-6 text-center">
          <div className="text-3xl font-bold text-purple-600 mb-2">{totalStats.totalMissions}</div>
          <div className="text-gray-600">Good Deeds Completed</div>
        </div>
      </div>

      {/* Village Rankings */}
      <div className="space-y-6">
        {sortedVillages.map((village, index) => {
          const info = villageInfo[village.village];
          const isFirst = index === 0;
          const maxMembers = Math.max(...villages.map((v) => v.totalMembers), 1);
          const maxTokens = Math.max(...villages.map((v) => v.totalTokens), 1);
          const maxMissions = Math.max(...villages.map((v) => v.completedMissions), 1);

          return (
            <div
              key={village.village}
              className={`bg-white rounded-xl shadow-lg overflow-hidden transition-all duration-200 hover:shadow-xl ${
                isFirst ? 'ring-4 ring-yellow-400' : ''
              }`}
            >
              <div className={`bg-gradient-to-r ${info.color} p-6 text-white`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="text-4xl">{getRankEmoji(index)}</div>
                    <div>
                      <div className="flex items-center space-x-2 mb-1">
                        <span className="text-2xl">{info.emoji}</span>
                        <h3 className="text-2xl font-bold">{info.name}</h3>
                      </div>
                      <p className="opacity-90">{info.focus}</p>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-3xl font-bold mb-1">{village.level}</div>
                    <div className="text-sm opacity-90">Village Level</div>
                  </div>
                </div>
              </div>

              <div className="p-6">
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-gray-900 mb-1">
                      {village.totalMembers}
                    </div>
                    <div className="text-sm text-gray-500">Members</div>
                    <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full"
                        style={{
                          width: `${Math.min((village.totalMembers / maxMembers) * 100, 100)}%`,
                        }}
                      ></div>
                    </div>
                  </div>

                  <div className="text-center">
                    <div className="text-2xl font-bold text-gray-900 mb-1">
                      {village.totalTokens}
                    </div>
                    <div className="text-sm text-gray-500">Ubuntu Tokens</div>
                    <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                      <div
                        className="bg-green-600 h-2 rounded-full"
                        style={{
                          width: `${Math.min((village.totalTokens / maxTokens) * 100, 100)}%`,
                        }}
                      ></div>
                    </div>
                  </div>

                  <div className="text-center">
                    <div className="text-2xl font-bold text-gray-900 mb-1">
                      {village.completedMissions}
                    </div>
                    <div className="text-sm text-gray-500">Missions Completed</div>
                    <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                      <div
                        className="bg-purple-600 h-2 rounded-full"
                        style={{
                          width: `${Math.min((village.completedMissions / maxMissions) * 100, 100)}%`,
                        }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Top Users */}
      {topUsers.length > 0 && (
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">Top Ubuntu Warriors</h2>
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            <div className="p-6">
              <div className="space-y-4">
                {topUsers.map((user, index) => {
                  const villageInfo = {
                    hope: { emoji: '🌱', color: 'text-green-600' },
                    'green-earth': { emoji: '🌍', color: 'text-blue-600' },
                    wisdom: { emoji: '💡', color: 'text-purple-600' },
                  };
                  const info = villageInfo[user.village];

                  return (
                    <div
                      key={user.username}
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                    >
                      <div className="flex items-center space-x-4">
                        <div className="text-2xl font-bold text-gray-400">{index + 1}</div>
                        <div className={`text-2xl ${info.color}`}>{info.emoji}</div>
                        <div>
                          <div className="font-semibold text-gray-900">{user.username}</div>
                          <div className="text-sm text-gray-600 capitalize">
                            {user.village.replace('-', ' ')} Village
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-gray-900">{user.tokens}</div>
                        <div className="text-sm text-gray-600">Level {user.level}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Ubuntu Message */}
      <div className="mt-12 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl p-8 text-center">
        <h3 className="text-2xl font-bold mb-4">Ubuntu in Action</h3>
        <p className="text-lg mb-4">
          Every village success strengthens the entire community. When one village grows, we all
          grow.
        </p>
        <p className="opacity-90">
          If you want to go fast, go alone. If you want to go far, go together. - African Proverb
        </p>
      </div>
    </div>
  );
};
