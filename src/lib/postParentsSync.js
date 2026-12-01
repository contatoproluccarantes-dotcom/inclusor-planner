import { backend } from "@/api/client";
import { CHECKLIST_ITEMS, STATUS_WEIGHTS } from "@/data/postParentsItems";

export async function syncPostParentsFromChat(userId, update) {
  if (!userId || !update || !update.item_id) return;
  try {
    const existing = await backend.entities.PostParentsPlan.filter({ created_by_id: userId }, "-created_date", 1);
    const plan = existing?.[0];

    const items = plan?.checklist_items ? [...plan.checklist_items] : [];
    const idx = items.findIndex((i) => i.item_id === update.item_id);

    if (idx >= 0) {
      const newStatus = STATUS_WEIGHTS[update.status] > STATUS_WEIGHTS[items[idx].status]
        ? update.status
        : items[idx].status;
      const newNotes = update.note
        ? (items[idx].notes ? `${items[idx].notes}\n${update.note}` : update.note)
        : items[idx].notes;
      items[idx] = {
        item_id: update.item_id,
        status: newStatus,
        notes: newNotes,
        updated_date: new Date().toISOString(),
      };
    } else {
      items.push({
        item_id: update.item_id,
        status: update.status || "em_andamento",
        notes: update.note || "",
        updated_date: new Date().toISOString(),
      });
    }

    const progress = Math.round(
      CHECKLIST_ITEMS.reduce((sum, item) => {
        const saved = items.find((i) => i.item_id === item.id);
        return sum + (STATUS_WEIGHTS[saved?.status || "nao_iniciado"] || 0);
      }, 0) / CHECKLIST_ITEMS.length
    );

    const data = {
      checklist_items: items,
      progress,
      last_updated: new Date().toISOString(),
    };

    if (plan) {
      await backend.entities.PostParentsPlan.update(plan.id, data);
    } else {
      await backend.entities.PostParentsPlan.create(data);
    }
  } catch (e) {
    console.error("[postParentsSync] Erro:", e);
  }
}