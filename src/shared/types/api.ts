// UbuntuQuest Game Types

export type Village = 'hope' | 'green-earth' | 'wisdom';

export type ProofType = 'comment' | 'photo' | 'link';

export interface User {
  id: string;
  username: string;
  village?: Village;
  tokens: number;
  completedMissions: string[];
  joinDate: Date;
  level: number;
  streak: number;
  lastActiveDate: Date;
  achievements: string[];
  title?: string;
}

export interface Mission {
  id: string;
  village: Village;
  title: string;
  description: string;
  points: number;
  proofType: ProofType;
  culturalElement?: string;
  expiresAt: Date;
  isActive: boolean;
}

export interface UbuntuToken {
  id: string;
  userId: string;
  missionId: string;
  mintDate: Date;
  validationScore: number;
  proofText?: string;
  // Blockchain simulation
  blockHash: string;
  nonce: number;
  previousHash: string;
  difficulty: number;
  miningTime: number;
}

export interface VillageStats {
  village: Village;
  totalMembers: number;
  totalTokens: number;
  completedMissions: number;
  level: number;
}

// API Response Types
export type InitResponse = {
  type: 'init';
  postId: string;
  user: User | null;
  villages: VillageStats[];
  activeMissions: Mission[];
};

export type JoinVillageResponse = {
  type: 'join-village';
  success: boolean;
  user: User;
  message: string;
};

export type SubmitProofResponse = {
  type: 'submit-proof';
  success: boolean;
  token?: UbuntuToken;
  message: string;
};

export type LeaderboardResponse = {
  type: 'leaderboard';
  villages: VillageStats[];
  topUsers: Array<{
    username: string;
    village: Village;
    tokens: number;
    level: number;
  }>;
};
