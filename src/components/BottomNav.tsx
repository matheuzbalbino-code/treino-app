import { Home, History, Settings, Dumbbell, TrendingUp, UtensilsCrossed } from "lucide-react";

interface BottomNavProps {
  activeTab: "treinos" | "exercicios" | "dieta" | "evolucao" | "historico" | "config";
  setActiveTab: (tab: "treinos" | "exercicios" | "dieta" | "evolucao" | "historico" | "config") => void;
}

export const BottomNav = ({ activeTab, setActiveTab }: BottomNavProps) => {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-[var(--card)] border-t border-[var(--card-border)] p-3">
      <div className="flex justify-around items-center max-w-md mx-auto">
        <button
          onClick={() => setActiveTab("treinos")}
          className={`flex flex-col items-center gap-1.5 text-xs font-semibold transition-colors ${
            activeTab === "treinos"
              ? "text-[var(--accent)]"
              : "text-[var(--muted)] hover:text-[var(--foreground)]"
          }`}
          aria-label="Treinos"
        >
          <Home className="w-5 h-5" />
          <span>Treinos</span>
        </button>

        <button
          onClick={() => setActiveTab("exercicios")}
          className={`flex flex-col items-center gap-1.5 text-xs font-semibold transition-colors ${
            activeTab === "exercicios"
              ? "text-[var(--accent)]"
              : "text-[var(--muted)] hover:text-[var(--foreground)]"
          }`}
          aria-label="Exercícios"
        >
          <Dumbbell className="w-5 h-5" />
          <span>Exercícios</span>
        </button>

                <button
          onClick={() => setActiveTab("dieta")}
          className={`flex flex-col items-center gap-1.5 text-xs font-semibold transition-colors ${
            activeTab === "dieta"
              ? "text-[var(--accent)]"
              : "text-[var(--muted)] hover:text-[var(--foreground)]"
          }`}
          aria-label="Dieta"
        >
          <UtensilsCrossed className="w-5 h-5" />
          <span>Dieta</span>
        </button>

        <button
          onClick={() => setActiveTab("historico")}
          className={`flex flex-col items-center gap-1.5 text-xs font-semibold transition-colors ${
            activeTab === "historico"
              ? "text-[var(--accent)]"
              : "text-[var(--muted)] hover:text-[var(--foreground)]"
          }`}
          aria-label="Histórico"
        >
          <History className="w-5 h-5" />
          <span>Histórico</span>
        </button>

                <button
          onClick={() => setActiveTab("evolucao")}
          className={`flex flex-col items-center gap-1.5 text-xs font-semibold transition-colors ${
            activeTab === "evolucao"
              ? "text-[var(--accent)]"
              : "text-[var(--muted)] hover:text-[var(--foreground)]"
          }`}
          aria-label="Evolução"
        >
          <TrendingUp className="w-5 h-5" />
          <span>Evolução</span>
        </button>

        <button
          onClick={() => setActiveTab("config")}
          className={`flex flex-col items-center gap-1.5 text-xs font-semibold transition-colors ${
            activeTab === "config"
              ? "text-[var(--accent)]"
              : "text-[var(--muted)] hover:text-[var(--foreground)]"
          }`}
          aria-label="Configurações"
        >
          <Settings className="w-5 h-5" />
          <span>Config</span>
        </button>
      </div>
    </nav>
  );
};