import { useState } from 'react';
import { Village, VillageStats } from '../../shared/types/api';
import { useUbuntuGame } from '../hooks/useUbuntuGame';

interface VillageSelectionProps {
  villages: VillageStats[];
  onVillageSelect: (village: Village) => void;
}

const villageInfo = {
  'hope': {
    name: 'Hope Village',
    emoji: '🌱',
    color: 'from-green-400 to-emerald-600',
    description: 'Education & Knowledge Sharing',
    mission: 'Preserve wisdom, teach skills, and build learning communities',
    values: ['Cultural Heritage', 'Digital Literacy', 'Mentorship']
  },
  'green-earth': {
    name: 'Green Earth Village',
    emoji: '🌍',
    color: 'from-blue-400 to-green-600',
    description: 'Environment & Sustainability',
    mission: 'Protect our planet through collective environmental action',
    values: ['Conservation', 'Renewable Energy', 'Community Clean-up']
  },
  'wisdom': {
    name: 'Wisdom Village',
    emoji: '💡',
    color: 'from-purple-400 to-blue-600',
    description: 'Technology & Innovation',
    mission: 'Bridge digital divides and foster technological solutions',
    values: ['Innovation', 'Digital Inclusion', 'Rural Technology']
  }
};

export const VillageSelection = ({ villages, onVillageSelect }: VillageSelectionProps) => {
  const [selectedVillage, setSelectedVillage] = useState<Village | null>(null);
  const [isJoining, setIsJoining] = useState(false);
  const { joinVillage } = useUbuntuGame();

  const handleJoinVillage = async () => {
    if (!selectedVillage) return;
    
    try {
      setIsJoining(true);
      await joinVillage(selectedVillage);
      onVillageSelect(selectedVillage);
    } catch (error) {
      console.error('Failed to join village:', error);
    } finally {
      setIsJoining(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Choose Your Village
        </h1>
        <p className="text-xl text-gray-600 mb-2">
          "Ubuntu: I am because we are"
        </p>
        <p className="text-gray-500 max-w-2xl mx-auto">
          Join a village that resonates with your values. Each village focuses on different aspects 
          of community building through the Ubuntu philosophy.
        </p>
      </div>

      {/* Village Cards */}
      <div className="grid md:grid-cols-3 gap-8 mb-12">
        {Object.entries(villageInfo).map(([villageId, info]) => {
          const village = villageId as Village;
          const stats = villages.find(v => v.village === village);
          const isSelected = selectedVillage === village;
          
          return (
            <div
              key={village}
              onClick={() => setSelectedVillage(village)}
              className={`relative cursor-pointer transform transition-all duration-200 hover:scale-105 ${
                isSelected ? 'ring-4 ring-blue-500 scale-105' : ''
              }`}
            >
              <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                {/* Village Header */}
                <div className={`bg-gradient-to-r ${info.color} p-6 text-white`}>
                  <div className="text-center">
                    <div className="text-4xl mb-2">{info.emoji}</div>
                    <h3 className="text-xl font-bold">{info.name}</h3>
                    <p className="text-sm opacity-90">{info.description}</p>
                  </div>
                </div>

                {/* Village Content */}
                <div className="p-6">
                  <p className="text-gray-600 mb-4 text-sm leading-relaxed">
                    {info.mission}
                  </p>

                  {/* Values */}
                  <div className="mb-4">
                    <h4 className="font-semibold text-gray-800 mb-2 text-sm">Core Values:</h4>
                    <div className="space-y-1">
                      {info.values.map((value, index) => (
                        <div key={index} className="flex items-center text-sm text-gray-600">
                          <div className="w-1.5 h-1.5 bg-gray-400 rounded-full mr-2"></div>
                          {value}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="border-t pt-4">
                    <div className="grid grid-cols-2 gap-4 text-center">
                      <div>
                        <div className="text-lg font-bold text-gray-900">
                          {stats?.totalMembers || 0}
                        </div>
                        <div className="text-xs text-gray-500">Members</div>
                      </div>
                      <div>
                        <div className="text-lg font-bold text-gray-900">
                          {stats?.totalTokens || 0}
                        </div>
                        <div className="text-xs text-gray-500">Tokens</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Selection Indicator */}
                {isSelected && (
                  <div className="absolute top-4 right-4 bg-blue-500 text-white rounded-full w-6 h-6 flex items-center justify-center">
                    ✓
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Join Button */}
      {selectedVillage && (
        <div className="text-center">
          <button
            onClick={handleJoinVillage}
            disabled={isJoining}
            className="bg-gradient-to-r from-green-500 to-blue-600 text-white px-8 py-3 rounded-lg font-semibold text-lg hover:from-green-600 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transform transition-all duration-200 hover:scale-105"
          >
            {isJoining ? (
              <div className="flex items-center">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                Joining Village...
              </div>
            ) : (
              `Join ${villageInfo[selectedVillage].name}`
            )}
          </button>
          
          <p className="text-sm text-gray-500 mt-3">
            You can change villages later, but your progress will reset
          </p>
        </div>
      )}

      {/* Ubuntu Philosophy */}
      <div className="mt-16 bg-gray-900 text-white rounded-xl p-8 text-center">
        <h3 className="text-xl font-bold mb-3">The Ubuntu Philosophy</h3>
        <p className="text-gray-300 italic mb-2">"Umuntu ngumuntu ngabantu"</p>
        <p className="text-gray-400 text-sm">
          A person is a person through other people. Your individual actions strengthen the entire community.
        </p>
      </div>
    </div>
  );
};