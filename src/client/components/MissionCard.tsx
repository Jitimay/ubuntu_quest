import { useState } from 'react';
import { Mission } from '../../shared/types/api';
import { useUbuntuGame } from '../hooks/useUbuntuGame';

interface MissionCardProps {
  mission: Mission;
  isCompleted: boolean;
  isMyVillage: boolean;
}

export const MissionCard = ({ mission, isCompleted, isMyVillage }: MissionCardProps) => {
  const [showProofModal, setShowProofModal] = useState(false);
  const [proofText, setProofText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { submitProof } = useUbuntuGame();

  const villageInfo = {
    hope: { name: 'Hope Village', emoji: '🌱', color: 'bg-green-100 text-green-800' },
    'green-earth': {
      name: 'Green Earth Village',
      emoji: '🌍',
      color: 'bg-emerald-100 text-emerald-800',
    },
    wisdom: { name: 'Wisdom Village', emoji: '💡', color: 'bg-blue-100 text-blue-800' },
  };

  const handleSubmitProof = async () => {
    if (!proofText.trim()) return;

    setIsSubmitting(true);
    const success = await submitProof(mission.id, proofText);
    if (success) {
      setShowProofModal(false);
      setProofText('');
    }
    setIsSubmitting(false);
  };

  const getProofTypeLabel = (type: string) => {
    switch (type) {
      case 'comment':
        return 'Text Description';
      case 'photo':
        return 'Photo Evidence';
      case 'link':
        return 'Link/URL';
      default:
        return 'Proof';
    }
  };

  return (
    <>
      <div
        className={`bg-white rounded-xl shadow-lg overflow-hidden transition-all duration-200 hover:shadow-xl ${
          isCompleted ? 'opacity-75' : 'hover:scale-105'
        }`}
      >
        {/* Header */}
        <div className="p-6 pb-4">
          <div className="flex items-start justify-between mb-3">
            <span
              className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${villageInfo[mission.village].color}`}
            >
              {villageInfo[mission.village].emoji} {villageInfo[mission.village].name}
            </span>
            <div className="flex items-center space-x-2">
              <span className="text-2xl font-bold text-orange-500">{mission.points}</span>
              <span className="text-sm text-gray-500">tokens</span>
            </div>
          </div>

          <h3 className="text-xl font-bold text-gray-900 mb-2">{mission.title}</h3>
          <p className="text-gray-600 leading-relaxed">{mission.description}</p>
        </div>

        {/* Cultural Element */}
        {mission.culturalElement && (
          <div className="px-6 pb-4">
            <div className="bg-amber-50 border-l-4 border-amber-400 p-3 rounded-r-lg">
              <div className="flex items-center">
                <span className="text-amber-600 mr-2">🌟</span>
                <p className="text-sm text-amber-800 italic">{mission.culturalElement}</p>
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="px-6 pb-6">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-500">
              Proof: {getProofTypeLabel(mission.proofType)}
            </div>

            {isCompleted ? (
              <div className="flex items-center text-green-600">
                <svg className="w-5 h-5 mr-1" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
                Completed
              </div>
            ) : (
              <button
                onClick={() => setShowProofModal(true)}
                disabled={!isMyVillage}
                className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
                  isMyVillage
                    ? 'bg-blue-600 text-white hover:bg-blue-700'
                    : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                }`}
              >
                {isMyVillage ? 'Complete Mission' : 'Join Village First'}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Proof Submission Modal */}
      {showProofModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900">Submit Proof</h3>
              <button
                onClick={() => setShowProofModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <div className="mb-4">
              <h4 className="font-medium text-gray-900 mb-2">{mission.title}</h4>
              <p className="text-sm text-gray-600 mb-4">{mission.description}</p>

              <label className="block text-sm font-medium text-gray-700 mb-2">
                Describe your good deed ({getProofTypeLabel(mission.proofType)})
              </label>
              <textarea
                value={proofText}
                onChange={(e) => setProofText(e.target.value)}
                placeholder="Describe what you did, how it helped others, and any Ubuntu principles you applied..."
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={4}
              />
            </div>

            <div className="flex space-x-3">
              <button
                onClick={() => setShowProofModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmitProof}
                disabled={!proofText.trim() || isSubmitting}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Submitting...
                  </div>
                ) : (
                  'Submit Proof'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
