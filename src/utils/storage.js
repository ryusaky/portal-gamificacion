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
export const checkAchievements = (userName, context = {}) => {
  const progress = getProgress();
  const allScores = getAllScores();
  const userScores = allScores.filter(s => s.userName === userName);
  const unlockedAchievements = [];
  const now = new Date();

  // Helper to unlock if not already unlocked
  const tryUnlock = (id) => {
    if (unlockAchievement(id)) {
      unlockedAchievements.push(id);
    }
  };

  // 1. First course completed
  if (userScores.length === 1) {
    tryUnlock('first-course');
  }

  // 2. Perfect score
  const latestScore = context.percentage || (userScores.length > 0 ? userScores[userScores.length - 1].percentage : 0);
  if (latestScore === 100) {
    tryUnlock('perfect-score');
  }

  // 3. All soft skills modules
  const softSkillsModules = ['communication', 'teamwork', 'leadership'];
  const completedSoftSkills = progress['soft-skills'] || {};
  const allSoftSkillsComplete = softSkillsModules.every(
    module => completedSoftSkills[module]?.completed
  );
  if (allSoftSkillsComplete) {
    tryUnlock('all-soft-skills');
  }

  // 4. All security modules
  const securityModules = ['passwords', 'phishing', 'data-protection'];
  const completedSecurity = progress['info-security'] || {};
  const allSecurityComplete = securityModules.every(
    module => completedSecurity[module]?.completed
  );
  if (allSecurityComplete) {
    tryUnlock('all-security');
  }

  // 5. Top 3 in leaderboard
  const rank = getUserRank(userName);
  if (rank && rank <= 3) {
    tryUnlock('top-scorer');
  }

  // 6. All courses completed
  if (allSoftSkillsComplete && allSecurityComplete) {
    tryUnlock('all-courses');
  }

  // --- NEW ACHIEVEMENTS ---

  // 7. Speed Demon (100% in < 60 seconds)
  if (latestScore === 100 && context.durationSeconds && context.durationSeconds < 60) {
    tryUnlock('speed-demon');
  }

  // 8. Dedicated Student (5 modules completed)
  const totalCompleted = Object.values(progress).reduce(
    (acc, course) => acc + Object.keys(course).length,
    0
  );
  if (totalCompleted >= 5) {
    tryUnlock('dedicated-student');
  }

  // 9. Night Owl (Completion between 10 PM and 5 AM)
  const hour = now.getHours();
  if (hour >= 22 || hour < 5) {
    tryUnlock('night-owl');
  }

  // 10. Early Bird (Completion between 5 AM and 9 AM)
  if (hour >= 5 && hour < 9) {
    tryUnlock('early-bird');
  }

  // 11. Bronze Streak (3 consecutive days)
  // We look at the unique dates in the scores
  const uniqueDates = [...new Set(userScores.map(s => s.timestamp.split('T')[0]))].sort();
  if (uniqueDates.length >= 3) {
    // Check if last 3 are consecutive
    let streak = 1;
    for (let i = uniqueDates.length - 1; i > 0; i--) {
      const d1 = new Date(uniqueDates[i]);
      const d2 = new Date(uniqueDates[i - 1]);
      const diffTime = Math.abs(d1 - d2);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      if (diffDays === 1) {
        streak++;
      } else {
        break;
      }
    }
    if (streak >= 3) {
      tryUnlock('streak-3');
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
