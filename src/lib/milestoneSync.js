import { backend } from "@/api/client";
import { COST_FIELD_MAP } from "@/data/milestoneTypes";

// Sum all recurring milestone costs by plan field and update UserPlan.
// Only updates fields that have at least one milestone with cost — doesn't zero out
// fields that the chat set without a corresponding milestone.
export async function syncMilestonesToPlan(userId) {
  if (!userId) return;
  try {
    const [milestones, plans] = await Promise.all([
      backend.entities.Milestone.filter({ created_by_id: userId }, "-created_date", 200),
      backend.entities.UserPlan.filter({ created_by_id: userId }, "-created_date", 1),
    ]);
    if (!plans || plans.length === 0) return;
    const plan = plans[0];

    const fieldSums = {};
    milestones.forEach((m) => {
      if (!m.is_recurring_cost || !m.monthly_cost) return;
      const field = COST_FIELD_MAP[m.milestone_type];
      if (!field) return;
      fieldSums[field] = (fieldSums[field] || 0) + m.monthly_cost;
    });

    const updates = {};
    Object.entries(fieldSums).forEach(([field, sum]) => {
      if (sum > 0) updates[field] = sum;
    });

    if (Object.keys(updates).length > 0) {
      await backend.entities.UserPlan.update(plan.id, updates);
    }
  } catch (e) {
    console.error("[milestoneSync] Erro ao sincronizar marcos com plano:", e);
  }
}