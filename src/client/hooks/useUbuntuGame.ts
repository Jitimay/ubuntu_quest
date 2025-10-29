import { useState, useEffect } from 'react';
import {
  InitResponse,
  JoinVillageResponse,
  SubmitProofResponse,
  LeaderboardResponse,
  User,
  Mission,
  Village,
  VillageStats,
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
    activeMissions: [],
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchGameState = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch('/api/init');
      if (!response.ok) {
        let errorMessage = 'Failed to load game. Please refresh the page.';
        
        try {
          const errorData = await response.json();
          if (errorData.message) {
            errorMessage = errorData.message;
          }
        } catch {
          if (response.status === 400) {
            errorMessage = 'Game initialization failed. Please refresh the page.';
          } else if (response.status === 500) {
            errorMessage = 'Server error. Please try refreshing the page.';
          }
        }
        
        throw new Error(errorMessage);
      }
      const data: InitResponse = await response.json();
      setGameState({
        user: data.user,
        villages: data.villages,
        activeMissions: data.activeMissions,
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
        body: JSON.stringify({ village }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: JoinVillageResponse = await response.json();
      if (data.success) {
        setGameState((prev) => ({ ...prev, user: data.user }));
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
      
      // Note: Word count validation is handled by UI (button disabled state)
      // Only validate if somehow an empty submission gets through

      const response = await fetch('/api/submit-proof', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ missionId, proofText }),
      });

      if (!response.ok) {
        let errorMessage = 'Something went wrong. Please try again.';
        
        try {
          const errorData = await response.json();
          if (errorData.message) {
            errorMessage = errorData.message;
          } else if (response.status === 400) {
            errorMessage = 'Please check your input and try again.';
          } else if (response.status === 401) {
            errorMessage = 'Please make sure you are logged into Reddit.';
          } else if (response.status === 500) {
            errorMessage = 'Server error. Please try again in a moment.';
          }
        } catch {
          // If we can't parse the error response, use status-based messages
          if (response.status === 400) {
            errorMessage = 'Invalid request. Please check your input.';
          } else if (response.status === 401) {
            errorMessage = 'Authentication required. Please log into Reddit.';
          } else if (response.status === 500) {
            errorMessage = 'Server error. Please try again later.';
          }
        }
        
        throw new Error(errorMessage);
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
      setGameState((prev) => ({ ...prev, villages: data.villages }));
      return data;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load leaderboard');
      throw err;
    }
  };

  useEffect(() => {
    void fetchGameState();
  }, []);

  return {
    gameState,
    loading,
    error,
    joinVillage,
    submitProof,
    fetchLeaderboard,
    refreshGameState: fetchGameState,
  };
};
