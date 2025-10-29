import { Mission, Village, VillageStats, UbuntuToken } from '../../shared/types/api';
import { redis } from '@devvit/web/server';
import crypto from 'crypto';

/**
 * AI-powered proof validation using Kiro AI
 */
export async function validateProof(proofText: string, mission: Mission): Promise<number> {
  if (!proofText || proofText.trim().length < 10) {
    return 0.1;
  }

  // Feature flag for AI validation (disabled until domain approved)
  const useAIValidation =
    process.env.ENABLE_AI_VALIDATION === 'true' && process.env.NODE_ENV === 'production';

  if (useAIValidation) {
    try {
      // AI validation (when domain is approved)
      const aiResponse = await fetch('https://api.kiro.ai/validate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.KIRO_API_KEY}`,
        },
        body: JSON.stringify({
          text: proofText,
          context: {
            mission: mission.title,
            village: mission.village,
            culturalElement: mission.culturalElement,
          },
          criteria: [
            'cultural_authenticity',
            'ubuntu_philosophy',
            'community_impact',
            'proof_quality',
          ],
        }),
        signal: AbortSignal.timeout(8000), // 8 second timeout
      });

      if (aiResponse.ok) {
        const aiResult = (await aiResponse.json()) as { confidence?: number };
        console.log('🤖 AI Validation successful:', aiResult);
        return Math.min(aiResult.confidence || 0.5, 1.0);
      } else {
        console.warn(
          `🚫 AI validation HTTP error: ${aiResponse.status} - Domain may not be approved for Devvit`
        );
      }
    } catch (error) {
      if (error instanceof TypeError && error.message.includes('fetch')) {
        console.error(
          '🚫 AI validation failed - Domain not approved for Devvit external requests:',
          error
        );
      } else {
        console.error('🚫 AI validation failed, using enhanced fallback:', error);
      }
    }
  }

  // Enhanced rule-based validation (primary method for now)
  const score = fallbackValidation(proofText, mission);
  console.log(
    '📊 Enhanced validation score:',
    score,
    'for proof:',
    proofText.substring(0, 50) + '...'
  );
  return score;
}

function fallbackValidation(proofText: string, mission: Mission): number {
  let score = 0.4; // Base score for any submission

  // Length-based scoring (more detailed proof = higher score)
  if (proofText.length > 30) score += 0.1;
  if (proofText.length > 80) score += 0.1;
  if (proofText.length > 150) score += 0.1;

  // Village-specific keyword matching
  const missionKeywords = {
    hope: [
      'teach',
      'learn',
      'share',
      'education',
      'knowledge',
      'mentor',
      'help',
      'wisdom',
      'skill',
      'tutorial',
      'explain',
    ],
    'green-earth': [
      'plant',
      'clean',
      'environment',
      'sustainable',
      'recycle',
      'nature',
      'conservation',
      'tree',
      'garden',
      'water',
      'energy',
    ],
    wisdom: [
      'technology',
      'code',
      'digital',
      'innovation',
      'solution',
      'app',
      'programming',
      'computer',
      'software',
      'tech',
    ],
  };

  const keywords = missionKeywords[mission.village] || [];
  const foundKeywords = keywords.filter((keyword) => proofText.toLowerCase().includes(keyword));

  score += Math.min(foundKeywords.length * 0.08, 0.2); // Cap keyword bonus

  // Ubuntu philosophy indicators
  const ubuntuIndicators = [
    'ubuntu',
    'community',
    'together',
    'help',
    'share',
    'collective',
    'we',
    'us',
    'others',
  ];
  const ubuntuMatches = ubuntuIndicators.filter((word) => proofText.toLowerCase().includes(word));
  score += Math.min(ubuntuMatches.length * 0.05, 0.15);

  // Cultural element bonus
  if (mission.culturalElement) {
    const culturalWords = [
      'culture',
      'tradition',
      'kirundi',
      'burundi',
      'african',
      'proverb',
      'wisdom',
    ];
    const culturalMatches = culturalWords.filter((word) => proofText.toLowerCase().includes(word));
    score += culturalMatches.length * 0.05;
  }

  // Quality indicators (detailed descriptions)
  const qualityIndicators = [
    'because',
    'helped',
    'impact',
    'result',
    'learned',
    'improved',
    'benefit',
  ];
  const qualityMatches = qualityIndicators.filter((word) => proofText.toLowerCase().includes(word));
  score += Math.min(qualityMatches.length * 0.03, 0.1);

  // Bonus for detailed descriptions (length-based quality)
  if (proofText.length > 200) score += 0.05;
  if (proofText.length > 300) score += 0.05;

  // Penalty for very short or generic responses
  if (proofText.length < 50) score *= 0.8;
  if (proofText.toLowerCase().includes('i did') && proofText.length < 100) score *= 0.9;

  return Math.min(score, 1.0);
}

/**
 * Generates missions with cultural elements
 */
export async function generateMissions(village: Village, count: number = 3): Promise<Mission[]> {
  try {
    const sampleMissions = await import('../../shared/data/sample-missions.json');
    const villageMissions = sampleMissions[village] || [];

    return villageMissions.slice(0, count).map((mission) => ({
      ...mission,
      village: mission.village as Village,
      proofType: mission.proofType as 'comment' | 'photo' | 'link',
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      isActive: true,
    }));
  } catch (error) {
    console.error('Mission generation error:', error);
    return [];
  }
}

/**
 * Calculates village level based on total tokens and missions
 */
export function calculateVillageLevel(totalTokens: number, completedMissions: number): number {
  const tokenLevel = Math.floor(totalTokens / 1000);
  const missionLevel = Math.floor(completedMissions / 50);
  return Math.max(1, Math.floor((tokenLevel + missionLevel) / 2));
}

/**
 * Gets comprehensive village statistics
 */
export async function getVillageStats(village: Village): Promise<VillageStats> {
  const [members, tokens, missions] = await Promise.all([
    redis.get(`village:${village}:members`),
    redis.get(`village:${village}:tokens`),
    redis.get(`village:${village}:missions`),
  ]);

  const totalMembers = members ? parseInt(members) : 0;
  const totalTokens = tokens ? parseInt(tokens) : 0;
  const completedMissions = missions ? parseInt(missions) : 0;

  return {
    village,
    totalMembers,
    totalTokens,
    completedMissions,
    level: calculateVillageLevel(totalTokens, completedMissions),
  };
}

/**
 * Blockchain simulation - Ubuntu Token Mining
 */
export async function mineUbuntuToken(
  userId: string,
  missionId: string,
  validationScore: number,
  proofText?: string
): Promise<UbuntuToken> {
  const startTime = Date.now();

  const previousHash = (await redis.get('latest_block_hash')) || '0000000000000000';
  const difficulty = Math.max(1, 4 - Math.floor(validationScore * 3));
  const target = '0'.repeat(difficulty);

  let nonce = 0;
  let blockHash = '';

  do {
    nonce++;
    const blockData = `${userId}:${missionId}:${validationScore}:${previousHash}:${nonce}`;
    blockHash = crypto.createHash('sha256').update(blockData).digest('hex');
  } while (!blockHash.startsWith(target) && nonce < 100000);

  const miningTime = Date.now() - startTime;

  const token: UbuntuToken = {
    id: `ubuntu_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`,
    userId,
    missionId,
    mintDate: new Date(),
    validationScore,
    proofText: proofText || '',
    blockHash,
    nonce,
    previousHash,
    difficulty,
    miningTime,
  };

  await redis.set('latest_block_hash', blockHash);
  await redis.set(`token:${token.id}`, JSON.stringify(token));
  await redis.zAdd('ubuntu_blockchain', { score: Date.now(), member: token.id });

  return token;
}

/**
 * Advanced leaderboard with Redis sorted sets
 */
export async function getAdvancedLeaderboard(): Promise<{
  villages: VillageStats[];
  topUsers: Array<{ username: string; village: Village; tokens: number; level: number }>;
}> {
  try {
    const villages = await Promise.all([
      getVillageStats('hope'),
      getVillageStats('green-earth'),
      getVillageStats('wisdom'),
    ]);

    const topUserIds = await redis.zRange('user_tokens_global', 0, 9, {
      by: 'rank',
      reverse: true,
    });
    const topUsers = [];

    for (const userId of topUserIds) {
      const userData = await redis.get(`user:${userId}`);
      if (userData) {
        const user = JSON.parse(userData);
        topUsers.push({
          username: user.username,
          village: user.village,
          tokens: user.tokens,
          level: user.level,
        });
      }
    }

    return { villages: villages.sort((a, b) => b.totalTokens - a.totalTokens), topUsers };
  } catch (error) {
    console.error('Leaderboard error:', error);
    return { villages: [], topUsers: [] };
  }
}

/**
 * Update user rankings in Redis sorted sets
 */
export async function updateUserRankings(
  userId: string,
  tokens: number,
  village: Village
): Promise<void> {
  try {
    await Promise.all([
      redis.zAdd('user_tokens_global', { score: tokens, member: userId }),
      redis.zAdd(`user_tokens_${village}`, { score: tokens, member: userId }),
    ]);
  } catch (error) {
    console.error('Ranking update error:', error);
  }
}
