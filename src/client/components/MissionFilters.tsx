import { useState } from 'react';
import { Mission, ProofType } from '../../shared/types/api';

interface MissionFiltersProps {
  missions: Mission[];
  onFilteredMissions: (filtered: Mission[]) => void;
}

export const MissionFilters = ({ missions, onFilteredMissions }: MissionFiltersProps) => {
  const [selectedType, setSelectedType] = useState<ProofType | 'all'>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<'easy' | 'medium' | 'hard' | 'all'>(
    'all'
  );

  const getDifficulty = (points: number): 'easy' | 'medium' | 'hard' => {
    if (points <= 20) return 'easy';
    if (points <= 35) return 'medium';
    return 'hard';
  };

  const applyFilters = (
    type: ProofType | 'all',
    difficulty: 'easy' | 'medium' | 'hard' | 'all'
  ) => {
    let filtered = missions;

    if (type !== 'all') {
      filtered = filtered.filter((mission) => mission.proofType === type);
    }

    if (difficulty !== 'all') {
      filtered = filtered.filter((mission) => getDifficulty(mission.points) === difficulty);
    }

    onFilteredMissions(filtered);
  };

  const handleTypeChange = (type: ProofType | 'all') => {
    setSelectedType(type);
    applyFilters(type, selectedDifficulty);
  };

  const handleDifficultyChange = (difficulty: 'easy' | 'medium' | 'hard' | 'all') => {
    setSelectedDifficulty(difficulty);
    applyFilters(selectedType, difficulty);
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-4 mb-6">
      <h3 className="font-semibold text-gray-900 mb-4">Filter Missions</h3>

      <div className="grid md:grid-cols-2 gap-4">
        {/* Proof Type Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Proof Type</label>
          <select
            value={selectedType}
            onChange={(e) => handleTypeChange(e.target.value as ProofType | 'all')}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Types</option>
            <option value="comment">💬 Text Description</option>
            <option value="photo">📸 Photo Evidence</option>
            <option value="link">🔗 Link/Resource</option>
          </select>
        </div>

        {/* Difficulty Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Difficulty</label>
          <select
            value={selectedDifficulty}
            onChange={(e) =>
              handleDifficultyChange(e.target.value as 'easy' | 'medium' | 'hard' | 'all')
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Difficulties</option>
            <option value="easy">🟢 Easy (≤20 tokens)</option>
            <option value="medium">🟡 Medium (21-35 tokens)</option>
            <option value="hard">🔴 Hard (36+ tokens)</option>
          </select>
        </div>
      </div>

      <div className="mt-4 text-sm text-gray-600">Showing {missions.length} missions</div>
    </div>
  );
};
