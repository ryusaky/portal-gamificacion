// Storage keys
const STORAGE_KEYS = {
  USER: 'training_user',
  PROGRESS: 'training_progress',
  SCORES: 'training_scores',
  ACHIEVEMENTS: 'training_achievements'
};

// Get current user
export const getUser = () => {
  const user = localStorage.getItem(STORAGE_KEYS.USER);
  return user ? JSON.parse(user) : null;
};

// Set current user
export const setUser = (userData) => {
  localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(userData));
};

// Get user progress
export const getProgress = () => {
  const progress = localStorage.getItem(STORAGE_KEYS.PROGRESS);
  return progress ? JSON.parse(progress) : {};
};

// Save user progress
export const saveProgress = (courseId, moduleId, completed = true) => {
  const progress = getProgress();
  
  if (!progress[courseId]) {
    progress[courseId] = {};
  }
  
  progress[courseId][moduleId] = {
    completed,
    completedAt: new Date().toISOString()
  };
  
  localStorage.setItem(STORAGE_KEYS.PROGRESS, JSON.stringify(progress));
  return progress;
};

// Get all scores
export const getAllScores = () => {
  const scores = localStorage.getItem(STORAGE_KEYS.SCORES);
  return scores ? JSON.parse(scores) : [];
};

// Save score
export const saveScore = (userName, courseId, moduleId, score, maxScore) => {
  const scores = getAllScores();
  const percentage = Math.round((score / maxScore) * 100);
  
  const newScore = {
    id: Date.now().toString(),
    userName,
    courseId,
    moduleId,
    score,
    maxScore,
    percentage,
    timestamp: new Date().toISOString()
  };
  
  scores.push(newScore);
  localStorage.setItem(STORAGE_KEYS.SCORES, JSON.stringify(scores));
  
  return newScore;
};

// Get leaderboard (top scores)
export const getLeaderboard = (limit = 10) => {
  const scores = getAllScores();
  
  // Group by user and sum their total scores
  const userScores = scores.reduce((acc, score) => {
    if (!acc[score.userName]) {
      acc[score.userName] = {
        userName: score.userName,
        totalScore: 0,
        totalMaxScore: 0,
        completedModules: 0
      };
    }
    
    acc[score.userName].totalScore += score.score;
    acc[score.userName].totalMaxScore += score.maxScore;
    acc[score.userName].completedModules += 1;
    
    return acc;
  }, {});
  
  // Convert to array and calculate percentage
  const leaderboard = Object.values(userScores).map(user => ({
    ...user,
    percentage: Math.round((user.totalScore / user.totalMaxScore) * 100)
  }));
  
  // Sort by total score descending
  leaderboard.sort((a, b) => b.totalScore - a.totalScore);
  
  return leaderboard.slice(0, limit);
};

// Get user rank
export const getUserRank = (userName) => {
  const leaderboard = getLeaderboard(1000); // Get all users
  const rank = leaderboard.findIndex(user => user.userName === userName);
  return rank >= 0 ? rank + 1 : null;
};

// Get achievements
export const getAchievements = () => {
  const achievements = localStorage.getItem(STORAGE_KEYS.ACHIEVEMENTS);
  return achievements ? JSON.parse(achievements) : [];
};

// Unlock achievement
export const unlockAchievement = (achievementId) => {
  const achievements = getAchievements();
  
  if (!achievements.includes(achievementId)) {
    achievements.push(achievementId);
    localStorage.setItem(STORAGE_KEYS.ACHIEVEMENTS, JSON.stringify(achievements));
    return true;
  }
  
  return false;
};

// Check and unlock achievements based on progress
export const checkAchievements = (userName) => {
  const progress = getProgress();
  const scores = getAllScores().filter(s => s.userName === userName);
  const unlockedAchievements = [];
  
  // First course completed
  if (scores.length === 1) {
    if (unlockAchievement('first-course')) {
      unlockedAchievements.push('first-course');
    }
  }
  
  // Perfect score
  const hasPerfectScore = scores.some(s => s.percentage === 100);
  if (hasPerfectScore) {
    if (unlockAchievement('perfect-score')) {
      unlockedAchievements.push('perfect-score');
    }
  }
  
  // All soft skills modules
  const softSkillsModules = ['communication', 'teamwork', 'leadership'];
  const completedSoftSkills = progress['soft-skills'] || {};
  const allSoftSkillsComplete = softSkillsModules.every(
    module => completedSoftSkills[module]?.completed
  );
  if (allSoftSkillsComplete) {
    if (unlockAchievement('all-soft-skills')) {
      unlockedAchievements.push('all-soft-skills');
    }
  }
  
  // All security modules
  const securityModules = ['passwords', 'phishing', 'data-protection'];
  const completedSecurity = progress['info-security'] || {};
  const allSecurityComplete = securityModules.every(
    module => completedSecurity[module]?.completed
  );
  if (allSecurityComplete) {
    if (unlockAchievement('all-security')) {
      unlockedAchievements.push('all-security');
    }
  }
  
  // Top 3 in leaderboard
  const rank = getUserRank(userName);
  if (rank && rank <= 3) {
    if (unlockAchievement('top-scorer')) {
      unlockedAchievements.push('top-scorer');
    }
  }
  
  // All courses completed
  if (allSoftSkillsComplete && allSecurityComplete) {
    if (unlockAchievement('all-courses')) {
      unlockedAchievements.push('all-courses');
    }
  }
  
  return unlockedAchievements;
};

// Get user stats
export const getUserStats = (userName) => {
  const progress = getProgress();
  const scores = getAllScores().filter(s => s.userName === userName);
  const achievements = getAchievements();
  
  const totalModules = Object.values(progress).reduce(
    (acc, course) => acc + Object.keys(course).length,
    0
  );
  
  const totalScore = scores.reduce((acc, s) => acc + s.score, 0);
  const totalMaxScore = scores.reduce((acc, s) => acc + s.maxScore, 0);
  const averagePercentage = totalMaxScore > 0 
    ? Math.round((totalScore / totalMaxScore) * 100)
    : 0;
  
  return {
    completedModules: totalModules,
    totalScore,
    averagePercentage,
    achievementsUnlocked: achievements.length,
    rank: getUserRank(userName)
  };
};
