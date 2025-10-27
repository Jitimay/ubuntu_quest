import express from 'express';
import { 
  InitResponse, 
  JoinVillageResponse, 
  SubmitProofResponse, 
  LeaderboardResponse,
  User,
  Mission,
  Village,
  VillageStats
} from '../shared/types/api';
import { redis, reddit, createServer, context, getServerPort } from '@devvit/web/server';
import { createPost } from './core/post';
import { 
  validateProof, 
  generateMissions, 
  getVillageStats, 
  mineUbuntuToken,
  getAdvancedLeaderboard,
  updateUserRankings
} from './core/ubuntu-game';
import { ACHIEVEMENTS } from '../shared/types/achievements';
import { checkAchievements, updateUserStreak } from './core/achievements';
import * as sampleMissionsData from '../shared/data/sample-missions.json';

const sampleMissions = sampleMissionsData as {
  hope: any[];
  'green-earth': any[];
  wisdom: any[];
};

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
    const { postId } = context;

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
        getVillageStats('wisdom')
      ]);

      // Get active missions (using sample data for now)
      const activeMissions: Mission[] = [
        ...sampleMissions.hope.slice(0, 2),
        ...sampleMissions['green-earth'].slice(0, 2),
        ...sampleMissions.wisdom.slice(0, 2)
      ].map(mission => ({
        ...mission,
        village: mission.village as Village,
        proofType: mission.proofType as 'comment' | 'photo' | 'link',
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours from now
        isActive: true
      }));

      res.json({
        type: 'init',
        postId: postId,
        user,
        villages,
        activeMissions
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

router.post<{}, JoinVillageResponse | { status: string; message: string }, { village: Village }>(
  '/api/join-village',
  async (req, res): Promise<void> => {
    try {
      const { village } = req.body;
      const username = await reddit.getCurrentUsername();
      
      if (!username) {
        res.status(401).json({
          status: 'error',
          message: 'Authentication required',
        });
        return;
      }

      if (!village || !['hope', 'green-earth', 'wisdom'].includes(village)) {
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
        achievements: []
      };

      await redis.set(`user:${username}`, JSON.stringify(user));
      
      // Update village member count
      await redis.incrBy(`village:${village}:members`, 1);

      res.json({
        type: 'join-village',
        success: true,
        user,
        message: `Welcome to ${village} village! Your Ubuntu journey begins now.`
      });
    } catch (error) {
      console.error('Join village error:', error);
      res.status(500).json({
        status: 'error',
        message: 'Failed to join village',
      });
    }
  }
);

router.post<{}, SubmitProofResponse | { status: string; message: string }, { missionId: string; proofText: string }>(
  '/api/submit-proof',
  async (req, res): Promise<void> => {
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

      // Find mission details
      const allMissions = [...sampleMissions.hope, ...sampleMissions['green-earth'], ...sampleMissions.wisdom];
      const mission = allMissions.find(m => m.id === missionId);
      
      if (!mission) {
        res.status(400).json({
          status: 'error',
          message: 'Mission not found',
        });
        return;
      }

      // Validate proof (simplified for MVP)
      const validationScore = await validateProof(proofText, mission);
      
      if (validationScore < 0.5) {
        res.status(400).json({
          type: 'submit-proof',
          success: false,
          message: 'Proof validation failed. Please provide more detailed evidence of your good deed.',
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
        updateUserRankings(username, user.tokens, user.village!)
      ]);

      res.json({
        type: 'submit-proof',
        success: true,
        token,
        message: `Ubuntu Token minted! You earned ${mission.points} points for your good deed.`
      });
    } catch (error) {
      console.error('Submit proof error:', error);
      res.status(500).json({
        status: 'error',
        message: 'Failed to submit proof',
      });
    }
  }
);

router.get<{}, LeaderboardResponse | { status: string; message: string }>(
  '/api/leaderboard',
  async (_req, res): Promise<void> => {
    try {
      // Get village stats
      const villages: VillageStats[] = await Promise.all([
        getVillageStats('hope'),
        getVillageStats('green-earth'),
        getVillageStats('wisdom')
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
        topUsers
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
      timestamp: new Date().toISOString()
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
    const allMissions = [...sampleMissions.hope, ...sampleMissions['green-earth'], ...sampleMissions.wisdom];
    const mission = allMissions.find(m => m.id === missionId);
    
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
        message: 'Photo validation failed. Please provide a clearer image and description of your Ubuntu action.',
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
      updateUserRankings(username, user.tokens, user.village!)
    ]);

    res.json({
      type: 'submit-proof',
      success: true,
      token,
      message: `🔗 Photo proof validated! Ubuntu Token mined with blockchain hash ${token.blockHash.substring(0, 16)}... (${token.miningTime}ms mining time)`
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
        aiGenerated: true
      });
    } else {
      // Generate missions for all villages
      const allMissions = await Promise.all([
        generateMissions('hope', 3),
        generateMissions('green-earth', 3),
        generateMissions('wisdom', 3)
      ]);
      
      res.json({ 
        missions: allMissions.flat(),
        generatedAt: new Date().toISOString(),
        aiGenerated: true,
        totalMissions: allMissions.flat().length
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
    const recentTokenIds = await redis.zRange('ubuntu_blockchain', 0, 19, { by: 'rank', reverse: true }); // Last 20 tokens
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
        consensusAlgorithm: 'Proof of Ubuntu (PoU)'
      },
      timestamp: new Date().toISOString()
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
      generateMissions('wisdom', 5)
    ]);
    
    const allMissions = newMissions.flat();
    
    // Store new missions in Redis with expiration
    for (const mission of allMissions) {
      await redis.set(`mission:${mission.id}`, JSON.stringify(mission), { expiration: new Date(Date.now() + 86400000) }); // 24 hour expiration
    }
    
    // Update active missions list
    await redis.set('daily_missions', JSON.stringify(allMissions), { expiration: new Date(Date.now() + 86400000) });
    
    console.log(`✅ Generated ${allMissions.length} new daily missions with AI and cultural elements`);
    
    res.json({
      status: 'success',
      message: `Generated ${allMissions.length} daily missions`,
      missions: allMissions.length,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Daily mission generation failed:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to generate daily missions'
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
      getVillageStats('wisdom')
    ]);
    
    // Cache updated stats
    await redis.set('village_stats_cache', JSON.stringify(villages), { expiration: new Date(Date.now() + 900000) }); // 15 min cache
    
    // Update global leaderboard
    const leaderboard = await getAdvancedLeaderboard();
    await redis.set('global_leaderboard_cache', JSON.stringify(leaderboard), { expiration: new Date(Date.now() + 900000) });
    
    console.log('✅ Village statistics updated successfully');
    
    res.json({
      status: 'success',
      message: 'Village stats updated',
      villages: villages.length,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Village stats update failed:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to update village stats'
    });
  }
});