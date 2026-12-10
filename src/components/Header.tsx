import { Search } from "lucide-react";
import { useStorageFichas, FichaStorage } from "../storage";
import { formatarData } from "../storage";

export interface HeaderProps {
  setFichasOpen: (open: boolean) => void;
  fichas: FichaStorage[];
}

export const Header = ({ setFichasOpen, fichas }: HeaderProps) => {
  return (
    <header className="border-b border-[var(--card-border)] bg-[var(--card)] sticky top-0 z-50 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 flex h-16 items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-md bg-[var(--accent)] flex items-center justify-center">
            <Search className="w-5 h-5 text-white" />
          </div>
          <h1 className="font-bold text-xl tracking-tight text-[var(--foreground)]">
            Meus Treinos
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setFichasOpen(true)}
            className="relative rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-hover)] transition-colors"
            aria-label="Gerenciar fichas"
          >
            + Novo Treino
          </button>
          {/* Contador de fichas */}
          {fichas.length > 0 && (
            <span className="absolute -top-1 -right-1 rounded-full bg-red-600 text-xs flex items-center justify-center w-5 h-5">
              {fichas.length}
            </span>
          )}
        </div>
      </div>
    </header>
  );
};