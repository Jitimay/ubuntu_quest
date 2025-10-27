import { useState, useEffect } from 'react';
import { VillageSelection } from './components/VillageSelection';
import { MissionBoard } from './components/MissionBoard';
import { Leaderboard } from './components/Leaderboard';
import { UserProfile } from './components/UserProfile';
import { useUbuntuGame } from './hooks/useUbuntuGame';
import { Village } from '../shared/types/api';

type GameView = 'village-selection' | 'missions' | 'leaderboard' | 'profile';

export const App = () => {
  const { gameState, loading, error } = useUbuntuGame();
  const [currentView, setCurrentView] = useState<GameView>('village-selection');

  useEffect(() => {
    if (gameState.user?.village) {
      setCurrentView('missions');
    }
  }, [gameState.user]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading Ubuntu Quest...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-red-50">
        <div className="text-center p-6">
          <div className="text-red-600 text-4xl mb-4">⚠️</div>
          <h2 className="text-xl font-bold text-red-800 mb-2">Connection Error</h2>
          <p className="text-red-600">{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="text-2xl">🌍</div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">UbuntuQuest</h1>
                <p className="text-sm text-gray-600">"I am because we are"</p>
              </div>
            </div>
            
            {gameState.user && (
              <div className="flex items-center space-x-4">
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">{gameState.user.username}</p>
                  <p className="text-xs text-gray-600">{gameState.user.tokens} Ubuntu Tokens</p>
                </div>
                <div className="w-8 h-8 bg-gradient-to-r from-green-400 to-blue-500 rounded-full flex items-center justify-center text-white font-bold">
                  {gameState.user.level}
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Navigation */}
      {gameState.user?.village && (
        <nav className="bg-white border-b border-gray-200">
          <div className="max-w-4xl mx-auto px-4">
            <div className="flex space-x-8">
              {[
                { id: 'missions', label: 'Missions', icon: '🎯' },
                { id: 'leaderboard', label: 'Villages', icon: '🏆' },
                { id: 'profile', label: 'Profile', icon: '👤' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setCurrentView(tab.id as GameView)}
                  className={`flex items-center space-x-2 py-3 px-1 border-b-2 font-medium text-sm ${
                    currentView === tab.id
                      ? 'border-green-500 text-green-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <span>{tab.icon}</span>
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>
          </div>
        </nav>
      )}

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-6">
        {!gameState.user?.village && currentView === 'village-selection' && (
          <VillageSelection 
            villages={gameState.villages}
            onVillageSelect={(village: Village) => {
              // This will be handled by the hook automatically
              console.log('Village selected:', village);
            }}
          />
        )}
        
        {gameState.user?.village && currentView === 'missions' && (
          <MissionBoard 
            missions={gameState.activeMissions}
            userVillage={gameState.user.village}
            completedMissions={gameState.user.completedMissions}
          />
        )}
        
        {currentView === 'leaderboard' && (
          <Leaderboard villages={gameState.villages} />
        )}
        
        {currentView === 'profile' && gameState.user && (
          <UserProfile user={gameState.user} />
        )}
      </main>

      {/* Ubuntu Philosophy Footer */}
      <footer className="bg-gray-900 text-white py-8 mt-12">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="mb-4">
            <h3 className="text-lg font-semibold mb-2">Ubuntu Philosophy</h3>
            <p className="text-gray-300 italic">"Umuntu ngumuntu ngabantu"</p>
            <p className="text-gray-400 text-sm">A person is a person through other people</p>
          </div>
          <div className="text-xs text-gray-500">
            Built with ❤️ for the Reddit & Kiro Community Games Challenge 2025
          </div>
        </div>
      </footer>
    </div>
  );
};
