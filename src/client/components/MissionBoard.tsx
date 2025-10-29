import { useState, useEffect } from 'react';
import { Mission, Village } from '../../shared/types/api';
import { useUbuntuGame } from '../hooks/useUbuntuGame';
import { MissionTimer } from './MissionTimer';
import { MissionFilters } from './MissionFilters';
import { DailyChallenge } from './DailyChallenge';
import { UbuntuWisdom } from './UbuntuWisdom';

interface MissionBoardProps {
  missions: Mission[];
  userVillage: Village;
  completedMissions: string[];
}

const villageColors = {
  'hope': 'from-green-400 to-emerald-600',
  'green-earth': 'from-blue-400 to-green-600',
  'wisdom': 'from-purple-400 to-blue-600',
};

const villageEmojis = {
  'hope': '🌱',
  'green-earth': '🌍',
  'wisdom': '💡',
};

export const MissionBoard = ({ missions, userVillage, completedMissions }: MissionBoardProps) => {
  const [selectedMission, setSelectedMission] = useState<Mission | null>(null);
  const [proofText, setProofText] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [filteredMissions, setFilteredMissions] = useState<Mission[]>([]);
  const { submitProof, refreshGameState } = useUbuntuGame();

  // Count words in proof text
  const wordCount = proofText.trim().split(/\s+/).filter(word => word.length > 0).length;
  const hasMinimumWords = wordCount >= 25;

  // Filter missions for user's village
  const villageMissions = missions.filter((mission) => mission.village === userVillage);
  const allAvailableMissions = villageMissions.filter(
    (mission) => !completedMissions.includes(mission.id)
  );
  const availableMissions =
    filteredMissions.length > 0
      ? filteredMissions.filter((mission) => !completedMissions.includes(mission.id))
      : allAvailableMissions;
  const completedMissionsList = villageMissions.filter((mission) =>
    completedMissions.includes(mission.id)
  );

  // Auto-dismiss notification after 6 seconds
  useEffect(() => {
    if (submitMessage) {
      const timer = setTimeout(() => {
        setSubmitMessage(null);
      }, 6000);
      return () => clearTimeout(timer);
    }
  }, [submitMessage]);

  const handleSubmitProof = async () => {
    if (!selectedMission || !proofText.trim() || !hasMinimumWords) return;

    try {
      setIsSubmitting(true);
      setSubmitMessage(null);

      const result = await submitProof(selectedMission.id, proofText.trim());

      if (result.success) {
        // Show detailed success notification
        const tokenInfo = result.token
          ? `\n🪙 Ubuntu Token mined!\n⚡ ${result.token.validationScore.toFixed(2)} validation score\n🎯 ${selectedMission.points} tokens earned`
          : '';
        setSubmitMessage({
          type: 'success',
          text: `${result.message}${tokenInfo}`,
        });
        setSelectedMission(null);
        setProofText('');

        // Refresh game state to show updated tokens and progress
        await refreshGameState();
      } else {
        setSubmitMessage({ type: 'error', text: result.message });
      }
    } catch (error) {
      setSubmitMessage({
        type: 'error',
        text: error instanceof Error ? error.message : 'Failed to submit proof',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const getProofTypeIcon = (proofType: string) => {
    switch (proofType) {
      case 'comment':
        return '💬';
      case 'photo':
        return '📸';
      case 'link':
        return '🔗';
      default:
        return '📝';
    }
  };

  const getProofTypeLabel = (proofType: string) => {
    switch (proofType) {
      case 'comment':
        return 'Text Description';
      case 'photo':
        return 'Photo Evidence';
      case 'link':
        return 'Link/Resource';
      default:
        return 'Proof';
    }
  };

  const getDifficultyInfo = (points: number) => {
    if (points <= 20) return { level: 'Easy', color: 'bg-green-100 text-green-800', emoji: '🟢' };
    if (points <= 35)
      return { level: 'Medium', color: 'bg-yellow-100 text-yellow-800', emoji: '🟡' };
    return { level: 'Hard', color: 'bg-red-100 text-red-800', emoji: '🔴' };
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Success/Error Notification Popup */}
      {submitMessage && (
        <div
          className={`fixed top-4 left-1/2 transform -translate-x-1/2 z-50 max-w-md w-full mx-4 p-4 rounded-lg shadow-lg ${
            submitMessage.type === 'success'
              ? 'bg-green-100 border border-green-400 text-green-800'
              : 'bg-red-100 border border-red-400 text-red-800'
          }`}
        >
          <div className="flex items-start">
            <div className="flex-shrink-0">{submitMessage.type === 'success' ? '✅' : '❌'}</div>
            <div className="ml-3 flex-1">
              <p className="text-sm font-medium whitespace-pre-line">{submitMessage.text}</p>
            </div>
            <button
              onClick={() => setSubmitMessage(null)}
              className="ml-4 text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="text-center mb-8">
        <div
          className={`inline-flex items-center px-6 py-3 rounded-full bg-gradient-to-r ${villageColors[userVillage]} text-white mb-4`}
        >
          <span className="text-2xl mr-3">{villageEmojis[userVillage]}</span>
          <span className="font-bold text-lg capitalize">
            {userVillage.replace('-', ' ')} Village
          </span>
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Daily Missions</h1>
        <p className="text-gray-600 mb-3">
          Complete missions to earn Ubuntu Tokens and strengthen your community
        </p>
        <MissionTimer className="justify-center" />
      </div>

      {/* Ubuntu Wisdom */}
      <UbuntuWisdom />

      {/* Daily Challenge */}
      <DailyChallenge
        userVillage={userVillage}
        completedMissions={completedMissions}
        onMissionSelect={setSelectedMission}
      />

      {/* Mission Filters */}
      <MissionFilters missions={allAvailableMissions} onFilteredMissions={setFilteredMissions} />

      {/* Available Missions */}
      <div className="mb-12">
        <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
          <span className="mr-2">🎯</span>
          Available Missions ({availableMissions.length})
        </h2>

        {availableMissions.length === 0 ? (
          <div className="bg-gray-50 rounded-lg p-8 text-center">
            <div className="text-4xl mb-4">🎉</div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">All missions completed!</h3>
            <p className="text-gray-600">
              Check back tomorrow for new missions, or explore other villages.
            </p>
          </div>
        ) : (
          <div className="grid gap-6">
            {availableMissions.map((mission) => (
              <div
                key={mission.id}
                className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden"
              >
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">{mission.title}</h3>
                      <p className="text-gray-600 mb-3">{mission.description}</p>

                      {mission.culturalElement && (
                        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-3">
                          <div className="flex items-center text-amber-800">
                            <span className="mr-2">🌟</span>
                            <span className="font-medium text-sm">Cultural Element:</span>
                          </div>
                          <p className="text-amber-700 text-sm mt-1">{mission.culturalElement}</p>
                        </div>
                      )}
                    </div>

                    <div className="ml-6 text-right">
                      <div className="flex flex-col space-y-2 mb-2">
                        <div className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
                          {mission.points} tokens
                        </div>
                        <div
                          className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyInfo(mission.points).color}`}
                        >
                          <span className="mr-1">{getDifficultyInfo(mission.points).emoji}</span>
                          {getDifficultyInfo(mission.points).level}
                        </div>
                      </div>
                      <div className="text-xs text-gray-500 flex items-center">
                        <span className="mr-1">{getProofTypeIcon(mission.proofType)}</span>
                        {getProofTypeLabel(mission.proofType)}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => setSelectedMission(mission)}
                    className="w-full bg-gradient-to-r from-green-500 to-blue-600 text-white py-2 px-4 rounded-lg font-medium hover:from-green-600 hover:to-blue-700 transition-all duration-200"
                  >
                    Start Mission
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Completed Missions */}
      {completedMissionsList.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
            <span className="mr-2">✅</span>
            Completed Missions ({completedMissionsList.length})
          </h2>

          <div className="grid gap-4">
            {completedMissionsList.map((mission) => (
              <div
                key={mission.id}
                className="bg-gray-50 rounded-lg border border-gray-200 p-4 opacity-75"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium text-gray-900">{mission.title}</h3>
                    <p className="text-sm text-gray-600">{mission.description}</p>
                  </div>
                  <div className="flex items-center text-green-600">
                    <span className="mr-2">✓</span>
                    <span className="text-sm font-medium">{mission.points} tokens earned</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Mission Submission Modal */}
      {selectedMission && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900">Submit Mission Proof</h2>
                <button
                  onClick={() => {
                    setSelectedMission(null);
                    setProofText('');
                    setSubmitMessage(null);
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>

              <div className="mb-6">
                <h3 className="font-semibold text-gray-900 mb-2">{selectedMission.title}</h3>
                <p className="text-gray-600 mb-4">{selectedMission.description}</p>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                  <div className="flex items-center text-blue-800 mb-2">
                    <span className="mr-2">{getProofTypeIcon(selectedMission.proofType)}</span>
                    <span className="font-medium">
                      Required: {getProofTypeLabel(selectedMission.proofType)}
                    </span>
                  </div>
                  <p className="text-blue-700 text-sm">
                    Describe your good deed in detail. Include what you did, who it helped, and how
                    it embodies the Ubuntu spirit.
                  </p>
                </div>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Proof of Completion
                </label>
                <textarea
                  value={proofText}
                  onChange={(e) => setProofText(e.target.value)}
                  placeholder="Describe your good deed and its impact on the community..."
                  className="w-full h-32 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                  disabled={isSubmitting}
                />
                <div className="flex justify-between items-center mt-1">
                  <div className="text-xs text-gray-500">
                    Minimum 25 words. Be specific about your actions and their community impact.
                  </div>
                  <div className={`text-xs font-medium ${hasMinimumWords ? 'text-green-600' : 'text-gray-400'}`}>
                    {wordCount}/25 words
                  </div>
                </div>
              </div>

              {submitMessage && (
                <div
                  className={`mb-4 p-3 rounded-lg ${
                    submitMessage.type === 'success'
                      ? 'bg-green-50 border border-green-200 text-green-800'
                      : 'bg-red-50 border border-red-200 text-red-800'
                  }`}
                >
                  {submitMessage.text}
                </div>
              )}

              <div className="flex space-x-3">
                <button
                  onClick={() => {
                    setSelectedMission(null);
                    setProofText('');
                    setSubmitMessage(null);
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                {hasMinimumWords ? (
                  <button
                    onClick={handleSubmitProof}
                    disabled={isSubmitting}
                    className="flex-1 bg-gradient-to-r from-green-500 to-blue-600 text-white py-2 px-4 rounded-lg font-medium hover:from-green-600 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                  >
                    {isSubmitting ? (
                      <div className="flex items-center justify-center">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Submitting...
                      </div>
                    ) : (
                      `Submit for ${selectedMission.points} tokens`
                    )}
                  </button>
                ) : (
                  <div className="flex-1 bg-gray-300 text-gray-500 py-2 px-4 rounded-lg font-medium text-center cursor-not-allowed">
                    Write {25 - wordCount} more words to submit
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
