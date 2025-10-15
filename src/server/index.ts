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
  UbuntuToken
} from '../shared/types/api';
import { redis, reddit, createServer, context, getServerPort } from '@devvit/web/server';
import { createPost } from './core/post';
import { validateProof, generateMissions, getVillageStats } from './core/ubuntu-game';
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
        level: 1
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

      // Create Ubuntu Token
      const token: UbuntuToken = {
        id: `token_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        userId: username,
        missionId,
        mintDate: new Date(),
        validationScore,
        proofText
      };

      // Update user
      user.tokens += mission.points;
      user.completedMissions.push(missionId);
      user.level = Math.floor(user.tokens / 100) + 1;

      // Save updates
      await Promise.all([
        redis.set(`user:${username}`, JSON.stringify(user)),
        redis.set(`token:${token.id}`, JSON.stringify(token)),
        redis.incrBy(`village:${user.village}:tokens`, mission.points),
        redis.incrBy(`village:${user.village}:missions`, 1)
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
