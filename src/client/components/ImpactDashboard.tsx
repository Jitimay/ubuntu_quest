import { VillageStats, User } from '../../shared/types/api';
import { ProgressRing } from './ProgressRing';

interface ImpactDashboardProps {
    user: User;
    villages: VillageStats[];
}

export const ImpactDashboard = ({ user, villages }: ImpactDashboardProps) => {
    const totalCommunityTokens = villages.reduce((sum, village) => sum + village.totalTokens, 0);
    const totalCommunityMembers = villages.reduce((sum, village) => sum + village.totalMembers, 0);
    const totalCommunityMissions = villages.reduce((sum, village) => sum + village.completedMissions, 0);

    const userContribution = totalCommunityTokens > 0 ? (user.tokens / totalCommunityTokens) * 100 : 0;
    const userVillage = villages.find(v => v.village === user.village);
    const villageRank = villages.sort((a, b) => b.totalTokens - a.totalTokens).findIndex(v => v.village === user.village) + 1;

    const impactMetrics = [
        {
            label: 'Your Impact',
            value: `${userContribution.toFixed(1)}%`,
            description: 'of community tokens',
            color: '#3B82F6',
            progress: Math.min(userContribution * 2, 100) // Scale for visibility
        },
        {
            label: 'Village Rank',
            value: `#${villageRank}`,
            description: 'out of 3 villages',
            color: villageRank === 1 ? '#10B981' : villageRank === 2 ? '#F59E0B' : '#EF4444',
            progress: villageRank === 1 ? 100 : villageRank === 2 ? 66 : 33
        },
        {
            label: 'Mission Streak',
            value: `${user.streak || 0}`,
            description: 'consecutive days',
            color: '#8B5CF6',
            progress: Math.min((user.streak || 0) * 10, 100)
        }
    ];

    return (
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                <span className="mr-2">📊</span>
                Your Ubuntu Impact
            </h2>

            {/* Personal Impact Metrics */}
            <div className="grid md:grid-cols-3 gap-6 mb-8">
                {impactMetrics.map((metric, index) => (
                    <div key={index} className="text-center">
                        <ProgressRing
                            progress={metric.progress}
                            color={metric.color}
                            size={100}
                        >
                            <div className="text-center">
                                <div className="text-lg font-bold text-gray-900">{metric.value}</div>
                            </div>
                        </ProgressRing>
                        <div className="mt-3">
                            <div className="font-medium text-gray-900">{metric.label}</div>
                            <div className="text-sm text-gray-500">{metric.description}</div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Community Stats */}
            <div className="border-t pt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Global Ubuntu Community</h3>
                <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                        <div className="text-2xl font-bold text-blue-600">{totalCommunityMembers}</div>
                        <div className="text-sm text-gray-600">Ubuntu Warriors</div>
                    </div>
                    <div>
                        <div className="text-2xl font-bold text-green-600">{totalCommunityTokens}</div>
                        <div className="text-sm text-gray-600">Tokens Earned</div>
                    </div>
                    <div>
                        <div className="text-2xl font-bold text-purple-600">{totalCommunityMissions}</div>
                        <div className="text-sm text-gray-600">Good Deeds Done</div>
                    </div>
                </div>
            </div>

            {/* Village Contribution */}
            {userVillage && (
                <div className="mt-6 pt-6 border-t">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Village Impact</h3>
                    <div className="bg-gray-50 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                            <span className="font-medium text-gray-700">Your contribution to village</span>
                            <span className="font-bold text-gray-900">
                                {userVillage.totalTokens > 0 ? ((user.tokens / userVillage.totalTokens) * 100).toFixed(1) : 0}%
                            </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                                className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full transition-all duration-300"
                                style={{
                                    width: `${userVillage.totalTokens > 0 ? Math.min((user.tokens / userVillage.totalTokens) * 100, 100) : 0}%`
                                }}
                            ></div>
                        </div>
                        <div className="text-sm text-gray-600 mt-2">
                            {user.tokens} of {userVillage.totalTokens} village tokens
                        </div>
                    </div>
                </div>
            )}

            {/* Ubuntu Quote */}
            <div className="mt-6 pt-6 border-t text-center">
                <p className="text-gray-600 italic">
                    "A person is a person through other people"
                </p>
                <p className="text-sm text-gray-500 mt-1">
                    Your individual actions strengthen the entire Ubuntu community
                </p>
            </div>
        </div>
    );
};