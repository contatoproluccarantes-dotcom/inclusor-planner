import { backend } from "@/api/client";

export const PERMISSION_LEVELS = {
  somente_visualizacao: { label: "Somente visualização", desc: "Pode ver o painel, sem editar", color: "bg-blue-100 text-blue-700" },
  visualizacao_comentarios: { label: "Visualização + comentários", desc: "Pode ver e deixar comentários", color: "bg-purple-100 text-purple-700" },
  edicao_limitada: { label: "Edição limitada", desc: "Pode editar despesas e marcos", color: "bg-orange-100 text-orange-700" },
  edicao_completa: { label: "Edição completa", desc: "Pode editar todo o plano", color: "bg-green-100 text-green-700" },
};

export const RELATIONS = ["Mãe", "Pai", "Avó", "Avô", "Tia", "Tio", "Irmã", "Irmão", "Parceira", "Parceiro", "Responsável", "Cuidador", "Outro"];

export function generateInviteCode() {
  return "CG-" + Math.random().toString(36).substring(2, 10).toUpperCase();
}

export function getInviteLink(code) {
  return `${window.location.origin}/planner?caregiver_invite=${code}`;
}

export async function syncCaregiverFromChat(userId, update) {
  if (!userId || !update) return null;
  try {
    const name = update.name || update.relation || "Cuidador";
    const existing = await backend.entities.Caregiver.filter(
      { plan_owner_id: userId, name },
      "-created_date",
      1
    );
    if (existing && existing.length > 0) {
      const perm = update.permission_level || existing[0].permission_level;
      if (perm !== existing[0].permission_level) {
        await backend.entities.Caregiver.update(existing[0].id, {
          permission_level: perm,
          notes: update.note || existing[0].notes,
        });
      }
      return existing[0];
    }
    const code = generateInviteCode();
    const caregiver = await backend.entities.Caregiver.create({
      name,
      email: update.email || "",
      relation: update.relation || "outro",
      permission_level: update.permission_level || "somente_visualizacao",
      invite_code: code,
      invite_status: "pendente",
      invited_by_id: userId,
      plan_owner_id: userId,
      notes: update.note || "",
    });
    await logCaregiverActivity(userId, "caregiver_invited", `Cuidador identificado no chat: ${caregiver.name}`, caregiver.name, "painel");
    return caregiver;
  } catch (e) {
    console.error("[caregiverSync] Erro:", e);
    return null;
  }
}

export async function createInvite(userId, data) {
  if (!userId) return null;
  const code = generateInviteCode();
  const caregiver = await backend.entities.Caregiver.create({
    name: data.name,
    email: data.email || "",
    relation: data.relation || "Outro",
    permission_level: data.permission_level || "somente_visualizacao",
    invite_code: code,
    invite_status: "pendente",
    invited_by_id: userId,
    plan_owner_id: userId,
    expires_at: data.expires_at || null,
    notes: data.notes || "",
  });
  await logCaregiverActivity(userId, "caregiver_invited", `Convite enviado para ${caregiver.name}`, caregiver.name, "painel");
  return caregiver;
}

export async function revokeCaregiver(caregiverId, userId, caregiverName) {
  await backend.entities.Caregiver.update(caregiverId, { invite_status: "revogado" });
  await logCaregiverActivity(userId, "access_revoked", `Acesso revogado: ${caregiverName}`, caregiverName, "painel");
}

export async function updatePermission(caregiverId, permission, userId, caregiverName) {
  await backend.entities.Caregiver.update(caregiverId, { permission_level: permission });
  await logCaregiverActivity(
    userId,
    "permission_changed",
    `Permissão alterada para ${caregiverName}: ${PERMISSION_LEVELS[permission]?.label || permission}`,
    caregiverName,
    "painel"
  );
}

export async function logCaregiverActivity(userId, actionType, description, caregiverName, module) {
  try {
    await backend.entities.CaregiverActivity.create({
      action_type: actionType,
      description: description,
      caregiver_name: caregiverName || "",
      module: module || "painel",
    });
  } catch (e) {
    console.error("[caregiverSync] Erro ao logar atividade:", e);
  }
}