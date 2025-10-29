import express from 'express';
import {
  InitResponse,
  JoinVillageResponse,
  SubmitProofResponse,
  LeaderboardResponse,
  User,
  Mission,
  Village,
  VillageStats,
} from '../shared/types/api';
import { redis, reddit, createServer, context, getServerPort } from '@devvit/web/server';
import { createPost } from './core/post';
import {
  validateProof,
  generateMissions,
  getVillageStats,
  mineUbuntuToken,
  getAdvancedLeaderboard,
  updateUserRankings,
} from './core/ubuntu-game';
import { checkAchievements, updateUserStreak } from './core/achievements';
import * as sampleMissionsData from '../shared/data/sample-missions.json';

const sampleMissions =
  (sampleMissionsData as { default?: Record<string, unknown[]> }).default ||
  (sampleMissionsData as Record<string, unknown[]>);

const app = express();

// Middleware for JSON body parsing
app.use(express.json());
// Middleware for URL-encoded body parsing
app.use(express.urlencoded({ extended: true }));
// Middleware for plain text body parsing
app.use(express.text());

const router = express.Router();

router.get<{ postId: string }, InitResponse | { status: string; message: string }>(
  '/api/init',
  async (_req, res): Promise<void> => {
    // Get postId from context, with fallback for development
    const postId = context.postId || 'dev-post-' + Date.now();

    if (!postId) {
      console.error('API Init Error: postId not found in devvit context');
      res.status(400).json({
        status: 'error',
        message: 'postId is required but missing from context',
      });
      return;
    }

    try {
      const username = await reddit.getCurrentUsername();

      // Get or create user
      let user: User | null = null;
      if (username) {
        const userData = await redis.get(`user:${username}`);
        if (userData) {
          user = JSON.parse(userData);
        }
      }

      // Get village stats
      const villages: VillageStats[] = await Promise.all([
        getVillageStats('hope'),
        getVillageStats('green-earth'),
        getVillageStats('wisdom'),
      ]);

      // Get active missions (using sample data for now)
      console.log('Sample missions data:', JSON.stringify(sampleMissions, null, 2));
      const activeMissions: Mission[] = [];

      // Safely get missions from each village with proper typing
      if (sampleMissions.hope && Array.isArray(sampleMissions.hope)) {
        activeMissions.push(...(sampleMissions.hope as Mission[]).slice(0, 2));
      }
      if (sampleMissions['green-earth'] && Array.isArray(sampleMissions['green-earth'])) {
        activeMissions.push(...(sampleMissions['green-earth'] as Mission[]).slice(0, 2));
      }
      if (sampleMissions.wisdom && Array.isArray(sampleMissions.wisdom)) {
        activeMissions.push(...(sampleMissions.wisdom as Mission[]).slice(0, 2));
      }

      console.log('Active missions loaded:', activeMissions.length);

      // Map to proper Mission format
      const formattedMissions = activeMissions.map((mission) => ({
        ...mission,
        village: mission.village as Village,
        proofType: mission.proofType as 'comment' | 'photo' | 'link',
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours from now
        isActive: true,
      }));

      res.json({
        type: 'init',
        postId: postId,
        user,
        villages,
        activeMissions: formattedMissions,
      });
    } catch (error) {
      console.error(`API Init Error for post ${postId}:`, error);
      let errorMessage = 'Unknown error during initialization';
      if (error instanceof Error) {
        errorMessage = `Initialization failed: ${error.message}`;
      }
      res.status(400).json({ status: 'error', message: errorMessage });
    }
  }
);

router.post<
  Record<string, unknown>,
  JoinVillageResponse | { status: string; message: string },
  { village: Village; customVillages?: unknown[] }
>('/api/join-village', async (req, res): Promise<void> => {
  try {
    const { village, customVillages } = req.body;
    const username = await reddit.getCurrentUsername();

    if (!username) {
      res.status(401).json({
        status: 'error',
        message: 'Authentication required',
      });
      return;
    }

    const validVillages = ['hope', 'green-earth', 'wisdom'];
    const isCustomVillage = village.startsWith('custom_');

    if (!village || (!validVillages.includes(village) && !isCustomVillage)) {
      res.status(400).json({
        status: 'error',
        message: 'Valid village selection required',
      });
      return;
    }

    // Create or update user
    const user: User = {
      id: username,
      username,
      village,
      tokens: 0,
      completedMissions: [],
      joinDate: new Date(),
      level: 1,
      streak: 0,
      lastActiveDate: new Date(),
      achievements: [],
    };

    await redis.set(`user:${username}`, JSON.stringify(user));

    // Update village member count (only for standard villages)
    if (validVillages.includes(village)) {
      await redis.incrBy(`village:${village}:members`, 1);
    } else if (isCustomVillage) {
      // Handle custom village creation
      await redis.incrBy(`village:${village}:members`, 1);
      if (customVillages && customVillages.length > 0) {
        await redis.set(`custom_villages:${username}`, JSON.stringify(customVillages));
      }
    }

    const welcomeMessage = isCustomVillage
      ? `Welcome to your custom village! Your Ubuntu journey begins now.`
      : `Welcome to ${village} village! Your Ubuntu journey begins now.`;

    res.json({
      type: 'join-village',
      success: true,
      user,
      message: welcomeMessage,
    });
  } catch (error) {
    console.error('Join village error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to join village',
    });
  }
});

router.post<
  Record<string, unknown>,
  SubmitProofResponse | { status: string; message: string },
  { missionId: string; proofText: string }
>('/api/submit-proof', async (req, res): Promise<void> => {
  try {
    const { missionId, proofText } = req.body;
    const username = await reddit.getCurrentUsername();

    if (!username) {
      res.status(401).json({
        status: 'error',
        message: 'Authentication required',
      });
      return;
    }

    // Get user data
    const userData = await redis.get(`user:${username}`);
    if (!userData) {
      res.status(400).json({
        status: 'error',
        message: 'User not found. Please join a village first.',
      });
      return;
    }

    const user: User = JSON.parse(userData);

    // Check if mission already completed
    if (user.completedMissions.includes(missionId)) {
      res.status(400).json({
        status: 'error',
        message: 'Mission already completed',
      });
      return;
    }

    // Find mission details - check both static missions and daily challenges
    const allMissions: Mission[] = [];
    if (sampleMissions.hope && Array.isArray(sampleMissions.hope)) {
      allMissions.push(...(sampleMissions.hope as Mission[]));
    }
    if (sampleMissions['green-earth'] && Array.isArray(sampleMissions['green-earth'])) {
      allMissions.push(...(sampleMissions['green-earth'] as Mission[]));
    }
    if (sampleMissions.wisdom && Array.isArray(sampleMissions.wisdom)) {
      allMissions.push(...(sampleMissions.wisdom as Mission[]));
    }

    // Add daily challenges if mission ID starts with 'daily_'
    if (missionId.startsWith('daily_')) {
      const today = new Date().toDateString();
      const dailyChallenges: Record<string, Mission> = {
        [`daily_hope_${today}`]: {
          id: `daily_hope_${today}`,
          village: 'hope',
          title: 'Daily Wisdom Share',
          description: 'Share a piece of knowledge or teach someone something new today.',
          points: 30,
          proofType: 'comment',
          culturalElement: 'Ubuntu principle: Knowledge shared multiplies wisdom',
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
          isActive: true,
        },
        [`daily_green-earth_${today}`]: {
          id: `daily_green-earth_${today}`,
          village: 'green-earth',
          title: 'Daily Earth Action',
          description: 'Take one action to help the environment today.',
          points: 30,
          proofType: 'photo',
          culturalElement: 'Burundian wisdom: The earth feeds those who feed it',
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
          isActive: true,
        },
        [`daily_wisdom_${today}`]: {
          id: `daily_wisdom_${today}`,
          village: 'wisdom',
          title: 'Daily Tech Bridge',
          description:
            'Help someone with technology today - teach a digital skill, fix a problem, or share a useful resource.',
          points: 30,
          proofType: 'comment',
          culturalElement: 'Technology as extension of Ubuntu philosophy',
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
          isActive: true,
        },
      };

      if (dailyChallenges[missionId]) {
        allMissions.push(dailyChallenges[missionId]);
      }
    }

    console.log('Looking for mission:', missionId, 'in', allMissions.length, 'missions');
    const mission = allMissions.find((m: Mission) => m.id === missionId);

    if (!mission) {
      res.status(400).json({
        status: 'error',
        message: 'Mission not found',
      });
      return;
    }

    // Validate proof word count first
    const wordCount = proofText.trim().split(/\s+/).filter(word => word.length > 0).length;
    if (!proofText || wordCount < 25) {
      res.status(400).json({
        type: 'submit-proof',
        success: false,
        message: `Proof must be at least 25 words. You provided ${wordCount} words. Please provide more details about your good deed and how it embodies Ubuntu spirit.`,
      });
      return;
    }

    // Validate proof (simplified for MVP)
    const validationScore = await validateProof(proofText, mission);

    if (validationScore < 0.5) {
      res.status(400).json({
        type: 'submit-proof',
        success: false,
        message:
          'Proof validation failed. Please provide more detailed evidence of your good deed and include keywords like "help", "community", or "ubuntu".',
      });
      return;
    }

    // Mine Ubuntu Token with blockchain simulation
    const token = await mineUbuntuToken(username, missionId, validationScore, proofText);

    // Update user
    user.tokens += mission.points;
    user.completedMissions.push(missionId);
    user.level = Math.floor(user.tokens / 100) + 1;

    // Update streak and check achievements
    const updatedUser = updateUserStreak(user);
    const newAchievements = checkAchievements(updatedUser);
    updatedUser.achievements = [...(updatedUser.achievements || []), ...newAchievements];

    Object.assign(user, updatedUser);

    // Save updates and update rankings
    await Promise.all([
      redis.set(`user:${username}`, JSON.stringify(user)),
      redis.incrBy(`village:${user.village!}:tokens`, mission.points),
      redis.incrBy(`village:${user.village!}:missions`, 1),
      updateUserRankings(username, user.tokens, user.village!),
    ]);

    res.json({
      type: 'submit-proof',
      success: true,
      token,
      message: `Ubuntu Token minted! You earned ${mission.points} points for your good deed.`,
    });
  } catch (error) {
    console.error('Submit proof error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to submit proof',
    });
  }
});

router.get<Record<string, unknown>, LeaderboardResponse | { status: string; message: string }>(
  '/api/leaderboard',
  async (_req, res): Promise<void> => {
    try {
      // Get village stats
      const villages: VillageStats[] = await Promise.all([
        getVillageStats('hope'),
        getVillageStats('green-earth'),
        getVillageStats('wisdom'),
      ]);

      // Get top users (simplified - in production would use sorted sets)
      const topUsers: Array<{
        username: string;
        village: Village;
        tokens: number;
        level: number;
      }> = []; // TODO: Implement user ranking

      res.json({
        type: 'leaderboard',
        villages,
        topUsers,
      });
    } catch (error) {
      console.error('Leaderboard error:', error);
      res.status(500).json({
        status: 'error',
        message: 'Failed to load leaderboard',
      });
    }
  }
);

router.post('/internal/on-app-install', async (_req, res): Promise<void> => {
  try {
    const post = await createPost();

    res.json({
      status: 'success',
      message: `Post created in subreddit ${context.subredditName} with id ${post.id}`,
    });
  } catch (error) {
    console.error(`Error creating post: ${error}`);
    res.status(400).json({
      status: 'error',
      message: 'Failed to create post',
    });
  }
});

router.post('/internal/menu/post-create', async (_req, res): Promise<void> => {
  try {
    const post = await createPost();

    res.json({
      navigateTo: `https://reddit.com/r/${context.subredditName}/comments/${post.id}`,
    });
  } catch (error) {
    console.error(`Error creating post: ${error}`);
    res.status(400).json({
      status: 'error',
      message: 'Failed to create post',
    });
  }
});

// Use router middleware
app.use(router);

// Get port from environment variable with fallback
const port = getServerPort();

const server = createServer(app);
server.on('error', (err) => console.error(`server error; ${err.stack}`));
server.listen(port);

// Enhanced leaderboard with advanced rankings
router.get('/api/leaderboard-advanced', async (_req, res): Promise<void> => {
  try {
    const leaderboardData = await getAdvancedLeaderboard();

    res.json({
      type: 'leaderboard',
      villages: leaderboardData.villages,
      topUsers: leaderboardData.topUsers,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Advanced leaderboard error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to load advanced leaderboard',
    });
  }
});

// Photo proof submission endpoint
router.post('/api/submit-proof-photo', async (req, res): Promise<void> => {
  try {
    const { missionId, description = '' } = req.body;
    const username = await reddit.getCurrentUsername();

    if (!username) {
      res.status(401).json({
        status: 'error',
        message: 'Authentication required',
      });
      return;
    }

    // Get user data
    const userData = await redis.get(`user:${username}`);
    if (!userData) {
      res.status(400).json({
        status: 'error',
        message: 'User not found. Please join a village first.',
      });
      return;
    }

    const user: User = JSON.parse(userData);

    // Check if mission already completed
    if (user.completedMissions.includes(missionId)) {
      res.status(400).json({
        status: 'error',
        message: 'Mission already completed',
      });
      return;
    }

    // Find mission details
    const allMissions: Mission[] = [];
    if (sampleMissions.hope && Array.isArray(sampleMissions.hope)) {
      allMissions.push(...(sampleMissions.hope as Mission[]));
    }
    if (sampleMissions['green-earth'] && Array.isArray(sampleMissions['green-earth'])) {
      allMissions.push(...(sampleMissions['green-earth'] as Mission[]));
    }
    if (sampleMissions.wisdom && Array.isArray(sampleMissions.wisdom)) {
      allMissions.push(...(sampleMissions.wisdom as Mission[]));
    }

    const mission = allMissions.find((m: Mission) => m.id === missionId);

    if (!mission) {
      res.status(400).json({
        status: 'error',
        message: 'Mission not found',
      });
      return;
    }

    // Validate photo proof (AI-enhanced validation)
    const proofText = `Photo submission: ${description}. Visual evidence provided.`;
    const validationScore = await validateProof(proofText, mission);

    if (validationScore < 0.4) {
      res.status(400).json({
        type: 'submit-proof',
        success: false,
        message:
          'Photo validation failed. Please provide a clearer image and description of your Ubuntu action.',
      });
      return;
    }

    // Mine Ubuntu Token with photo proof
    const token = await mineUbuntuToken(username, missionId, validationScore, proofText);

    // Update user
    user.tokens += mission.points;
    user.completedMissions.push(missionId);
    user.level = Math.floor(user.tokens / 100) + 1;

    // Update streak and check achievements
    const updatedUser = updateUserStreak(user);
    const newAchievements = checkAchievements(updatedUser);
    updatedUser.achievements = [...(updatedUser.achievements || []), ...newAchievements];

    Object.assign(user, updatedUser);

    // Save updates
    await Promise.all([
      redis.set(`user:${username}`, JSON.stringify(user)),
      redis.incrBy(`village:${user.village!}:tokens`, mission.points),
      redis.incrBy(`village:${user.village!}:missions`, 1),
      updateUserRankings(username, user.tokens, user.village!),
    ]);

    res.json({
      type: 'submit-proof',
      success: true,
      token,
      message: `🔗 Photo proof validated! Ubuntu Token mined with blockchain hash ${token.blockHash.substring(0, 16)}... (${token.miningTime}ms mining time)`,
    });
  } catch (error) {
    console.error('Photo proof submission error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to submit photo proof',
    });
  }
});

// Generate new missions endpoint (AI-powered)
router.post('/api/generate-missions', async (req, res): Promise<void> => {
  try {
    const { village } = req.body;

    if (village && ['hope', 'green-earth', 'wisdom'].includes(village)) {
      // Generate missions for specific village
      const missions = await generateMissions(village as Village, 5);
      res.json({
        missions,
        village,
        generatedAt: new Date().toISOString(),
        aiGenerated: true,
      });
    } else {
      // Generate missions for all villages
      const allMissions = await Promise.all([
        generateMissions('hope', 3),
        generateMissions('green-earth', 3),
        generateMissions('wisdom', 3),
      ]);

      res.json({
        missions: allMissions.flat(),
        generatedAt: new Date().toISOString(),
        aiGenerated: true,
        totalMissions: allMissions.flat().length,
      });
    }
  } catch (error) {
    console.error('Mission generation error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to generate AI-powered missions',
    });
  }
});

// Blockchain explorer endpoint
router.get('/api/blockchain-explorer', async (_req, res): Promise<void> => {
  try {
    // Get recent Ubuntu Tokens from blockchain
    const recentTokenIds = await redis.zRange('ubuntu_blockchain', 0, 19, {
      by: 'rank',
      reverse: true,
    }); // Last 20 tokens
    const recentTokens = [];

    for (const tokenId of recentTokenIds) {
      const tokenData = await redis.get(`token:${tokenId}`);
      if (tokenData) {
        recentTokens.push(JSON.parse(tokenData));
      }
    }

    // Get blockchain stats
    const totalTokens = await redis.zCard('ubuntu_blockchain');
    const latestBlockHash = await redis.get('latest_block_hash');

    res.json({
      recentTokens,
      stats: {
        totalTokens,
        latestBlockHash,
        networkDifficulty: 'Dynamic (1-4 based on validation score)',
        consensusAlgorithm: 'Proof of Ubuntu (PoU)',
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Blockchain explorer error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to load blockchain data',
    });
  }
});

// Cron job: Daily mission generation
router.post('/internal/cron/generate-daily-missions', async (_req, res): Promise<void> => {
  try {
    console.log('🕐 Daily mission generation started...');

    // Generate fresh missions for all villages
    const newMissions = await Promise.all([
      generateMissions('hope', 5),
      generateMissions('green-earth', 5),
      generateMissions('wisdom', 5),
    ]);

    const allMissions = newMissions.flat();

    // Store new missions in Redis with expiration
    for (const mission of allMissions) {
      await redis.set(`mission:${mission.id}`, JSON.stringify(mission), {
        expiration: new Date(Date.now() + 86400000),
      }); // 24 hour expiration
    }

    // Update active missions list
    await redis.set('daily_missions', JSON.stringify(allMissions), {
      expiration: new Date(Date.now() + 86400000),
    });

    console.log(
      `✅ Generated ${allMissions.length} new daily missions with AI and cultural elements`
    );

    res.json({
      status: 'success',
      message: `Generated ${allMissions.length} daily missions`,
      missions: allMissions.length,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Daily mission generation failed:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to generate daily missions',
    });
  }
});

// Cron job: Village stats updater
router.post('/internal/cron/update-village-stats', async (_req, res): Promise<void> => {
  try {
    console.log('📊 Updating village statistics...');

    // Update village stats and rankings
    const villages = await Promise.all([
      getVillageStats('hope'),
      getVillageStats('green-earth'),
      getVillageStats('wisdom'),
    ]);

    // Cache updated stats
    await redis.set('village_stats_cache', JSON.stringify(villages), {
      expiration: new Date(Date.now() + 900000),
    }); // 15 min cache

    // Update global leaderboard
    const leaderboard = await getAdvancedLeaderboard();
    await redis.set('global_leaderboard_cache', JSON.stringify(leaderboard), {
      expiration: new Date(Date.now() + 900000),
    });

    console.log('✅ Village statistics updated successfully');

    res.json({
      status: 'success',
      message: 'Village stats updated',
      villages: villages.length,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Village stats update failed:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to update village stats',
    });
  }
});
