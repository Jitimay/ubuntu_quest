import { useState, useEffect } from 'react';
import { Mission, Village } from '../../shared/types/api';

interface DailyChallengeProps {
  userVillage: Village;
  completedMissions: string[];
  onMissionSelect: (mission: Mission) => void;
}

export const DailyChallenge = ({
  userVillage,
  completedMissions,
  onMissionSelect,
}: DailyChallengeProps) => {
  const [timeLeft, setTimeLeft] = useState<string>('');
  const [dailyChallenge, setDailyChallenge] = useState<Mission | null>(null);

  // Generate daily challenge based on date and village
  useEffect(() => {
    const today = new Date().toDateString();
    const challengeId = `daily_${userVillage}_${today}`;

    const challenges = {
      hope: {
        id: challengeId,
        village: userVillage,
        title: 'Daily Wisdom Share',
        description:
          'Share a piece of knowledge or teach someone something new today. Document how you helped someone learn.',
        points: 30,
        proofType: 'comment' as const,
        culturalElement: 'Ubuntu principle: Knowledge shared multiplies wisdom',
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        isActive: true,
      },
      'green-earth': {
        id: challengeId,
        village: userVillage,
        title: 'Daily Earth Action',
        description:
          'Take one action to help the environment today - plant, clean, conserve, or educate others about sustainability.',
        points: 30,
        proofType: 'photo' as const,
        culturalElement: 'Burundian wisdom: The earth feeds those who feed it',
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        isActive: true,
      },
      wisdom: {
        id: challengeId,
        village: userVillage,
        title: 'Daily Tech Bridge',
        description:
          'Help someone with technology today - teach a digital skill, fix a problem, or share a useful resource.',
        points: 30,
        proofType: 'comment' as const,
        culturalElement: 'Technology as extension of Ubuntu philosophy',
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        isActive: true,
      },
    };

    setDailyChallenge(challenges[userVillage]);
  }, [userVillage]);

  // Update countdown timer
  useEffect(() => {
    const updateTimer = () => {
      const now = new Date();
      const tomorrow = new Date(now);
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(0, 0, 0, 0);

      const diff = tomorrow.getTime() - now.getTime();
      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

      setTimeLeft(`${hours}h ${minutes}m`);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 60000); // Update every minute

    return () => clearInterval(interval);
  }, []);

  if (!dailyChallenge) return null;

  const isCompleted = completedMissions.includes(dailyChallenge.id);
  const villageColors = {
    hope: 'from-green-400 to-emerald-600',
    'green-earth': 'from-blue-400 to-green-600',
    wisdom: 'from-purple-400 to-blue-600',
  };

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden mb-6 border-2 border-yellow-300">
      {/* Header */}
      <div className={`bg-gradient-to-r ${villageColors[userVillage]} p-4 text-white`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="text-2xl">⭐</div>
            <div>
              <h3 className="text-lg font-bold">Daily Challenge</h3>
              <p className="text-sm opacity-90">Special mission for today</p>
            </div>
          </div>

          <div className="text-right">
            <div className="text-sm opacity-90">Resets in</div>
            <div className="text-lg font-bold">{timeLeft}</div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        <h4 className="text-xl font-semibold text-gray-900 mb-3">{dailyChallenge.title}</h4>
        <p className="text-gray-600 mb-4">{dailyChallenge.description}</p>

        {dailyChallenge.culturalElement && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-4">
            <div className="flex items-center text-amber-800 mb-1">
              <span className="mr-2">🌟</span>
              <span className="font-medium text-sm">Cultural Element</span>
            </div>
            <p className="text-amber-700 text-sm">{dailyChallenge.culturalElement}</p>
          </div>
        )}

        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-sm font-medium">
              +{dailyChallenge.points} tokens
            </div>
            <div className="text-sm text-gray-500">
              {dailyChallenge.proofType === 'comment' && '💬 Text proof'}
              {dailyChallenge.proofType === 'photo' && '📸 Photo proof'}
              {dailyChallenge.proofType === 'link' && '🔗 Link proof'}
            </div>
          </div>

          {isCompleted ? (
            <div className="flex items-center text-green-600">
              <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                  clipRule="evenodd"
                />
              </svg>
              <span className="font-medium">Completed!</span>
            </div>
          ) : (
            <button
              onClick={() => onMissionSelect(dailyChallenge)}
              className="bg-gradient-to-r from-yellow-500 to-orange-600 text-white px-6 py-2 rounded-lg font-medium hover:from-yellow-600 hover:to-orange-700 transition-all duration-200"
            >
              Accept Challenge
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
