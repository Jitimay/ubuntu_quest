import { useState } from 'react';
import { Village, VillageStats } from '../../shared/types/api';
import { useUbuntuGame } from '../hooks/useUbuntuGame';

interface VillageSelectionProps {
  villages: VillageStats[];
  onVillageSelect: (villages: Village[]) => void;
}

const villageInfo = {
  'hope': {
    name: 'Hope Village',
    emoji: '🌱',
    color: 'from-green-400 to-emerald-600',
    description: 'Education & Knowledge Sharing',
    mission: 'Preserve wisdom, teach skills, and build learning communities',
    values: ['Cultural Heritage', 'Digital Literacy', 'Mentorship'],
  },
  'green-earth': {
    name: 'Green Earth Village',
    emoji: '🌍',
    color: 'from-blue-400 to-green-600',
    description: 'Environment & Sustainability',
    mission: 'Protect our planet through collective environmental action',
    values: ['Conservation', 'Renewable Energy', 'Community Clean-up'],
  },
  'wisdom': {
    name: 'Wisdom Village',
    emoji: '💡',
    color: 'from-purple-400 to-blue-600',
    description: 'Technology & Innovation',
    mission: 'Bridge digital divides and foster technological solutions',
    values: ['Innovation', 'Digital Inclusion', 'Rural Technology'],
  },
};

export const VillageSelection = ({ villages, onVillageSelect }: VillageSelectionProps) => {
  const [selectedVillages, setSelectedVillages] = useState<Village[]>([]);
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customVillage, setCustomVillage] = useState({
    name: '',
    description: '',
    emoji: '🏘️',
    focus: '',
  });
  const [isJoining, setIsJoining] = useState(false);
  const { joinVillage } = useUbuntuGame();

  const toggleVillageSelection = (village: Village) => {
    setSelectedVillages((prev) =>
      prev.includes(village) ? prev.filter((v) => v !== village) : [...prev, village]
    );
  };

  const handleJoinVillages = async () => {
    if (selectedVillages.length === 0) return;

    try {
      setIsJoining(true);
      // Join primary village (first selected) - ensure it exists
      const primaryVillage = selectedVillages[0];
      if (primaryVillage) {
        await joinVillage(primaryVillage);
        onVillageSelect(selectedVillages);
      }
    } catch (error) {
      console.error('Failed to join villages:', error);
    } finally {
      setIsJoining(false);
    }
  };

  const handleCreateCustomVillage = () => {
    if (!customVillage.name.trim()) return;

    // Add custom village to selection
    const customId = `custom_${customVillage.name.toLowerCase().replace(/\s+/g, '-')}` as Village;
    setSelectedVillages((prev) => [...prev, customId]);
    setShowCustomForm(false);
    setCustomVillage({ name: '', description: '', emoji: '🏘️', focus: '' });
  };

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Choose Your Village(s)</h1>
        <p className="text-xl text-gray-600 mb-2">"Ubuntu: I am because we are"</p>
        <p className="text-gray-500 max-w-2xl mx-auto">
          Join one or multiple villages that resonate with your values. You can also create your own
          village community.
        </p>
      </div>

      {/* Village Cards */}
      <div className="grid md:grid-cols-3 gap-8 mb-8">
        {Object.entries(villageInfo).map(([villageId, info]) => {
          const village = villageId as Village;
          const stats = villages.find((v) => v.village === village);
          const isSelected = selectedVillages.includes(village);

          return (
            <div
              key={village}
              onClick={() => toggleVillageSelection(village)}
              className={`relative cursor-pointer transform transition-all duration-200 hover:scale-105 ${
                isSelected ? 'ring-4 ring-blue-500 ring-opacity-50' : ''
              }`}
            >
              {isSelected && (
                <div className="absolute -top-2 -right-2 z-10 bg-blue-500 text-white rounded-full w-8 h-8 flex items-center justify-center">
                  ✓
                </div>
              )}

              <div className="bg-white rounded-xl shadow-lg overflow-hidden border-2 border-gray-100 hover:border-gray-200">
                <div
                  className={`h-32 bg-gradient-to-r ${info.color} flex items-center justify-center`}
                >
                  <div className="text-center text-white">
                    <div className="text-4xl mb-2">{info.emoji}</div>
                    <h3 className="text-xl font-bold">{info.name}</h3>
                  </div>
                </div>

                <div className="p-6">
                  <p className="text-gray-600 font-medium mb-3">{info.description}</p>
                  <p className="text-sm text-gray-500 mb-4">{info.mission}</p>

                  <div className="space-y-2 mb-4">
                    <h4 className="font-semibold text-gray-700">Core Values:</h4>
                    <div className="flex flex-wrap gap-1">
                      {info.values.map((value, index) => (
                        <span
                          key={index}
                          className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full"
                        >
                          {value}
                        </span>
                      ))}
                    </div>
                  </div>

                  {stats && (
                    <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                      <div>
                        <span className="font-medium">{stats.totalMembers}</span>
                        <div className="text-xs">Members</div>
                      </div>
                      <div>
                        <span className="font-medium">{stats.totalTokens}</span>
                        <div className="text-xs">Tokens</div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Create Custom Village */}
      <div className="text-center mb-8">
        <button
          onClick={() => setShowCustomForm(!showCustomForm)}
          className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
        >
          + Create Your Own Village
        </button>
      </div>

      {/* Custom Village Form */}
      {showCustomForm && (
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8 border-2 border-purple-200">
          <h3 className="text-xl font-bold mb-4">Create Custom Village</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Village Name</label>
              <input
                type="text"
                value={customVillage.name}
                onChange={(e) => setCustomVillage((prev) => ({ ...prev, name: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                placeholder="Enter village name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Focus Area</label>
              <input
                type="text"
                value={customVillage.focus}
                onChange={(e) => setCustomVillage((prev) => ({ ...prev, focus: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                placeholder="e.g., Arts & Culture"
              />
            </div>
          </div>
          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea
              value={customVillage.description}
              onChange={(e) =>
                setCustomVillage((prev) => ({ ...prev, description: e.target.value }))
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
              rows={3}
              placeholder="Describe your village's mission and values"
            />
          </div>
          <div className="flex gap-4 mt-4">
            <button
              onClick={handleCreateCustomVillage}
              disabled={!customVillage.name.trim()}
              className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50"
            >
              Create Village
            </button>
            <button
              onClick={() => setShowCustomForm(false)}
              className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Selected Villages Display */}
      {selectedVillages.length > 0 && (
        <div className="bg-blue-50 rounded-xl p-6 mb-8">
          <h3 className="text-lg font-semibold mb-4">
            Selected Villages ({selectedVillages.length})
          </h3>
          <div className="flex flex-wrap gap-2 mb-4">
            {selectedVillages.map((village) => (
              <span
                key={village}
                className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
              >
                {villageInfo[village]?.name || village}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Join Button */}
      {selectedVillages.length > 0 && (
        <div className="text-center">
          <button
            onClick={handleJoinVillages}
            disabled={isJoining}
            className="px-8 py-4 bg-gradient-to-r from-green-500 to-blue-600 text-white text-lg font-bold rounded-xl hover:from-green-600 hover:to-blue-700 disabled:opacity-50 transform transition-all duration-200 hover:scale-105"
          >
            {isJoining
              ? 'Joining...'
              : `Join ${selectedVillages.length > 1 ? 'Villages' : 'Village'}`}
          </button>
        </div>
      )}

      {/* Ubuntu Philosophy Footer */}
      <footer className="mt-16 text-center">
        <div className="bg-gray-900 text-white py-8 px-6 rounded-xl">
          <h3 className="text-lg font-semibold mb-2">Ubuntu Philosophy</h3>
          <p className="text-gray-300 italic mb-2">"Umuntu ngumuntu ngabantu"</p>
          <p className="text-gray-400 text-sm">A person is a person through other people</p>
        </div>
      </footer>
    </div>
  );
};
