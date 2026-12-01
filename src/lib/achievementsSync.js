import { backend } from "@/api/client";
import { ACHIEVEMENTS } from "@/data/achievements";

export async function checkAndUnlockAchievements(userId) {
  if (!userId) return null;
  try {
    const [userPlans, expenses, scenarios, milestones, postParentsPlans, existingAchievements] = await Promise.all([
      backend.entities.UserPlan.filter({ created_by_id: userId }, "-created_date", 1),
      backend.entities.Expense.filter({ created_by_id: userId }, "-created_date", 1),
      backend.entities.Scenario.filter({ created_by_id: userId }, "-created_date", 1),
      backend.entities.Milestone.filter({ created_by_id: userId }, "-created_date", 1),
      backend.entities.PostParentsPlan.filter({ created_by_id: userId }, "-created_date", 1),
      backend.entities.Achievement.filter({ created_by_id: userId }, "-created_date", 1),
    ]);

    const data = {
      userPlan: userPlans?.[0] || null,
      expensesCount: expenses?.length || 0,
      scenariosCount: scenarios?.length || 0,
      milestonesCount: milestones?.length || 0,
      postParentsExists: !!(postParentsPlans?.[0]),
    };

    const alreadyUnlocked = (existingAchievements?.[0]?.unlocked_badges || []).map((b) => b.badge_id);
    const now = new Date().toISOString();
    const newBadges = [];

    ACHIEVEMENTS.forEach((badge) => {
      if (!alreadyUnlocked.includes(badge.id) && badge.check(data)) {
        newBadges.push({ badge_id: badge.id, unlocked_date: now });
      }
    });

    const allBadges = [...(existingAchievements?.[0]?.unlocked_badges || []), ...newBadges];

    if (newBadges.length > 0) {
      const payload = {
        unlocked_badges: allBadges,
        last_checked: now,
      };
      if (existingAchievements?.[0]) {
        await backend.entities.Achievement.update(existingAchievements[0].id, payload);
      } else {
        await backend.entities.Achievement.create(payload);
      }
    }

    return { newBadges: newBadges.map((b) => b.badge_id), allBadges };
  } catch (e) {
    console.error("[achievementsSync] Erro:", e);
    return null;
  }
}

export async function getUnlockedAchievements(userId) {
  if (!userId) return [];
  try {
    const existing = await backend.entities.Achievement.filter({ created_by_id: userId }, "-created_date", 1);
    return existing?.[0]?.unlocked_badges || [];
  } catch {
    return [];
  }
}