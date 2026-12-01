import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, useNavigate, useLocation } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import InclusorPlanner from './pages/InclusorPlanner';
import Welcome from './pages/Welcome';
import Dashboard from './pages/Dashboard';
import MeuPlano from './pages/MeuPlano';
import SituacaoEscolar from './pages/SituacaoEscolar';
import DireitosBeneficios from './pages/DireitosBeneficios';
import DespesasEspecificas from './pages/DespesasEspecificas';
import SimulacaoCenario from './pages/SimulacaoCenario';
import QuantoGuardarHoje from './pages/QuantoGuardarHoje';
import LinhaDoTempo from './pages/LinhaDoTempo';
import PosPais from './pages/PosPais';
import Conquistas from './pages/Conquistas';
import CuidadorMultiplo from './pages/CuidadorMultiplo';
import Notificacoes from './pages/Notificacoes';
import Perfil from './pages/Perfil';
import Suporte from './pages/Suporte';
import BottomNav from '@/components/BottomNav';
import Configuracoes from './pages/Configuracoes';
import Metodologia from './pages/Metodologia';
import Privacidade from './pages/Privacidade';
import SobreProjeto from './pages/SobreProjeto';
import ExcluirConta from './pages/ExcluirConta';
import Login from './pages/Login';
import DevPreviewScreens from './pages/DevPreviewScreens';
import DevPreviewFrame from './pages/DevPreviewFrame';
import DevPreviewToggle from '@/components/DevPreviewToggle';
import AnimatedLayout from '@/components/AnimatedLayout';

const AuthenticatedApp = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const isDevFrame = location.pathname.startsWith("/dev-preview/frame");
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin, user } = useAuth();

  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-4 border-purple-200 border-t-purple-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      // Logged-out users always land on the Welcome screen first. Login is
      // only triggered by the explicit
      // "Começar"/"Entrar" buttons on the Welcome screen.
      const authAllowedPaths = ['/', '/login'];
      if (!authAllowedPaths.includes(window.location.pathname)) {
        navigate('/', { replace: true });
        return null;
      }
    }
  }

  // Dev preview (first-time / established simulation) is developer-only (admin).
  // Clear any saved dev-preview state for non-admin users so end users can never
  // activate the simulation via saved localStorage state.
  if (user?.role !== "admin") {
    localStorage.removeItem("inclusor-dev-preview");
  }

  return (
    <>
    {!isDevFrame && <DevPreviewToggle />}
    <Routes>
      <Route element={<AnimatedLayout />}>
      <Route path="/" element={<Welcome />} />
      <Route path="/login" element={<Login />} />
      <Route path="/planner" element={<InclusorPlanner />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/meu-plano" element={<MeuPlano />} />
      <Route path="/situacao-escolar" element={<SituacaoEscolar />} />
      <Route path="/direitos" element={<DireitosBeneficios />} />
      <Route path="/despesas" element={<DespesasEspecificas />} />
      <Route path="/simulacao" element={<SimulacaoCenario />} />
      <Route path="/quanto-guardar-hoje" element={<QuantoGuardarHoje />} />
      <Route path="/linha-do-tempo" element={<LinhaDoTempo />} />
      <Route path="/pos-pais" element={<PosPais />} />
      <Route path="/conquistas" element={<Conquistas />} />
      <Route path="/cuidador-multiplo" element={<CuidadorMultiplo />} />
      <Route path="/notificacoes" element={<Notificacoes />} />
      <Route path="/perfil" element={<Perfil />} />
      <Route path="/suporte" element={<Suporte />} />
      <Route path="/configuracoes" element={<Configuracoes />} />
      <Route path="/metodologia" element={<Metodologia />} />
      <Route path="/privacidade" element={<Privacidade />} />
      <Route path="/sobre" element={<SobreProjeto />} />
      <Route path="/excluir-conta" element={<ExcluirConta />} />
      <Route path="/dev-preview" element={<DevPreviewScreens />} />
      <Route path="/dev-preview/frame/:type" element={<DevPreviewFrame />} />
      <Route path="*" element={<PageNotFound />} />
      </Route>
    </Routes>
    {!isDevFrame && <BottomNav />}
    </>
  );
};

function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <AuthenticatedApp />
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App