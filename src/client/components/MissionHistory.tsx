import { useState } from 'react';
import { Mission, UbuntuToken } from '../../shared/types/api';

interface MissionHistoryProps {
  completedMissions: string[];
  allMissions: Mission[];
  tokens?: UbuntuToken[];
}

export const MissionHistory = ({
  completedMissions,
  allMissions,
  tokens = [],
}: MissionHistoryProps) => {
  const [selectedMission, setSelectedMission] = useState<string | null>(null);

  const completedMissionDetails = allMissions.filter((mission) =>
    completedMissions.includes(mission.id)
  );

  const getMissionToken = (missionId: string) => {
    return tokens.find((token) => token.missionId === missionId);
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
        <span className="mr-2">📚</span>
        Mission History ({completedMissions.length})
      </h2>

      {completedMissionDetails.length === 0 ? (
        <div className="text-center py-8">
          <div className="text-4xl mb-4">🎯</div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No missions completed yet</h3>
          <p className="text-gray-600">
            Start your Ubuntu journey by completing your first mission!
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {completedMissionDetails.map((mission) => {
            const token = getMissionToken(mission.id);
            const isExpanded = selectedMission === mission.id;

            return (
              <div key={mission.id} className="border border-gray-200 rounded-lg overflow-hidden">
                <div
                  className="p-4 cursor-pointer hover:bg-gray-50 transition-colors"
                  onClick={() => setSelectedMission(isExpanded ? null : mission.id)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900 mb-1">{mission.title}</h3>
                      <p className="text-sm text-gray-600">{mission.description}</p>
                    </div>

                    <div className="ml-4 text-right">
                      <div className="flex items-center space-x-2 mb-1">
                        <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-medium">
                          +{mission.points} tokens
                        </span>
                        {token && (
                          <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-medium">
                            Validated
                          </span>
                        )}
                      </div>
                      {token && (
                        <div className="text-xs text-gray-500">{formatDate(token.mintDate)}</div>
                      )}
                    </div>
                  </div>
                </div>

                {isExpanded && token && (
                  <div className="border-t border-gray-200 p-4 bg-gray-50">
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <h4 className="font-medium text-gray-900 mb-2">Your Impact Story</h4>
                        <p className="text-sm text-gray-700 bg-white p-3 rounded border">
                          {token.proofText || 'No proof text available'}
                        </p>
                      </div>

                      <div>
                        <h4 className="font-medium text-gray-900 mb-2">Ubuntu Token Details</h4>
                        <div className="bg-white p-3 rounded border text-xs space-y-1">
                          <div>
                            <strong>Token ID:</strong> {token.id}
                          </div>
                          <div>
                            <strong>Validation Score:</strong>{' '}
                            {(token.validationScore * 100).toFixed(1)}%
                          </div>
                          <div>
                            <strong>Block Hash:</strong> {token.blockHash.substring(0, 16)}...
                          </div>
                          <div>
                            <strong>Mining Time:</strong> {token.miningTime}ms
                          </div>
                          <div>
                            <strong>Difficulty:</strong> {token.difficulty}/4
                          </div>
                        </div>
                      </div>
                    </div>

                    {mission.culturalElement && (
                      <div className="mt-4 bg-amber-50 border border-amber-200 rounded p-3">
                        <div className="flex items-center text-amber-800 mb-1">
                          <span className="mr-2">🌟</span>
                          <span className="font-medium text-sm">Cultural Learning</span>
                        </div>
                        <p className="text-amber-700 text-sm">{mission.culturalElement}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Impact Summary */}
      {completedMissionDetails.length > 0 && (
        <div className="mt-6 pt-6 border-t border-gray-200">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-blue-600">
                {completedMissionDetails.reduce((sum, mission) => sum + mission.points, 0)}
              </div>
              <div className="text-sm text-gray-600">Total Tokens Earned</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-600">
                {completedMissionDetails.filter((m) => m.culturalElement).length}
              </div>
              <div className="text-sm text-gray-600">Cultural Missions</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-purple-600">
                {new Set(completedMissionDetails.map((m) => m.proofType)).size}
              </div>
              <div className="text-sm text-gray-600">Proof Types Used</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
