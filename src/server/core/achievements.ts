import { User } from '../../shared/types/api';
import { ACHIEVEMENTS, Achievement } from '../../shared/types/achievements';

export function checkAchievements(user: User): string[] {
  const newAchievements: string[] = [];

  for (const achievement of ACHIEVEMENTS) {
    // Skip if already unlocked
    if (user.achievements?.includes(achievement.id)) {
      continue;
    }

    let unlocked = false;

    switch (achievement.requirement.type) {
      case 'missions':
        unlocked = user.completedMissions.length >= achievement.requirement.value;
        break;
      case 'tokens':
        unlocked = user.tokens >= achievement.requirement.value;
        break;
      case 'streak':
        unlocked = (user.streak || 0) >= achievement.requirement.value;
        break;
      case 'village_rank':
        // This would need village ranking data - simplified for now
        unlocked = false;
        break;
    }

    if (unlocked) {
      newAchievements.push(achievement.id);
    }
  }

  return newAchievements;
}

export function updateUserStreak(user: User): User {
  const today = new Date();
  const lastActive = new Date(user.lastActiveDate);
  
  // Check if it's a new day
  const isNewDay = today.toDateString() !== lastActive.toDateString();
  
  if (isNewDay) {
    const daysDiff = Math.floor((today.getTime() - lastActive.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysDiff === 1) {
      // Consecutive day - increment streak
      user.streak = (user.streak || 0) + 1;
    } else if (daysDiff > 1) {
      // Missed days - reset streak
      user.streak = 1;
    }
    
    user.lastActiveDate = today;
  }
  
  return user;
}