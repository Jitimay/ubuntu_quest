import { useState, useEffect } from 'react';
import { 
  InitResponse, 
  JoinVillageResponse, 
  SubmitProofResponse, 
  LeaderboardResponse,
  User,
  Mission,
  Village,
  VillageStats 
} from '../../shared/types/api';

interface GameState {
  user: User | null;
  villages: VillageStats[];
  activeMissions: Mission[];
}

export const useUbuntuGame = () => {
  const [gameState, setGameState] = useState<GameState>({
    user: null,
    villages: [],
    activeMissions: []
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchGameState = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch('/api/init');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data: InitResponse = await response.json();
      setGameState({
        user: data.user,
        villages: data.villages,
        activeMissions: data.activeMissions
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load game');
    } finally {
      setLoading(false);
    }
  };

  const joinVillage = async (village: Village) => {
    try {
      setError(null);
      const response = await fetch('/api/join-village', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ village })
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data: JoinVillageResponse = await response.json();
      if (data.success) {
        setGameState(prev => ({ ...prev, user: data.user }));
      }
      return data;
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to join village';
      setError(errorMsg);
      throw new Error(errorMsg);
    }
  };

  const submitProof = async (missionId: string, proofText: string) => {
    try {
      setError(null);
      const response = await fetch('/api/submit-proof', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ missionId, proofText })
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data: SubmitProofResponse = await response.json();
      
      if (data.success && data.token) {
        // Refresh game state to get updated user data
        await fetchGameState();
      }
      
      return data;
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to submit proof';
      setError(errorMsg);
      throw new Error(errorMsg);
    }
  };

  const fetchLeaderboard = async () => {
    try {
      const response = await fetch('/api/leaderboard');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data: LeaderboardResponse = await response.json();
      setGameState(prev => ({ ...prev, villages: data.villages }));
      return data;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load leaderboard');
      throw err;
    }
  };

  useEffect(() => {
    fetchGameState();
  }, []);

  return { 
    gameState, 
    loading, 
    error, 
    joinVillage, 
    submitProof, 
    fetchLeaderboard,
    refreshGameState: fetchGameState
  };
};