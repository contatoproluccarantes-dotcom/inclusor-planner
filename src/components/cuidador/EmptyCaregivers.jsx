import { Users } from "lucide-react";

export default function EmptyCaregivers() {
  return (
    <div className="flex flex-col items-center justify-center text-center py-10 px-4">
      <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-3 bg-purple-50">
        <Users className="w-7 h-7 text-purple-400" />
      </div>
      <h3 className="text-sm font-bold text-foreground mb-1">Nenhum cuidador convidado ainda</h3>
      <p className="text-xs text-muted-foreground max-w-xs leading-relaxed">
        Convide familiares para compartilhar o cuidado do plano. Cada um pode ver ou editar conforme você permitir.
      </p>
    </div>
  );
}