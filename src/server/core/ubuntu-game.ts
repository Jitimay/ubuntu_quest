import { Mission, User, UbuntuToken, Village, VillageStats } from '../../shared/types/api';
import { redis } from '@devvit/web/server';

// Validate proof submission (simplified version for MVP)
export async function validateProof(proofText: string, mission: Mission): Promise<number> {
  // Simple validation logic - in a real app, this would use AI
  const minLength = 20;
  const hasKeywords = /community|help|share|teach|learn|ubuntu/i.test(proofText);
  
  let score = 0.3; // Base score
  
  if (proofText.length < minLength) {
    return 0.2; // Below threshold
  }
  
  // Basic scoring
  score += Math.min(proofText.length / 200, 0.3); // Length bonus (max 0.3)
  if (hasKeywords) score += 0.2; // Keyword bonus
  
  return Math.min(score, 1.0); // Cap at 1.0
}

// Get village statistics (single village)
export async function getVillageStats(village: Village): Promise<VillageStats> {
  try {
    const [members, tokens, missions] = await Promise.all([
      redis.get(`village:${village}:members`),
      redis.get(`village:${village}:tokens`),
      redis.get(`village:${village}:missions`)
    ]);
    
    const totalTokens = parseInt(tokens || '0');
    return {
      village,
      totalMembers: parseInt(members || '0'),
      totalTokens,
      completedMissions: parseInt(missions || '0'),
      level: Math.floor(totalTokens / 1000) + 1 // Village level based on total tokens
    };
  } catch (error) {
    console.error('Error getting village stats:', error);
    return {
      village,
      totalMembers: 0,
      totalTokens: 0,
      completedMissions: 0,
      level: 1
    };
  }
}

// Generate missions (placeholder for AI integration)
export async function generateMissions(village: Village, count: number = 3): Promise<Mission[]> {
  // For now, return empty array - would integrate with AI service
  // In a real implementation, this would call an AI service to generate contextual missions
  return [];
}