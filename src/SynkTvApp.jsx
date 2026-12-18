import { useEffect, useState } from "react";
import { ToastProvider } from "./components/Toast";
import { Admin, NotificacoesSynkTv } from "./services/store";
import { useSessaoExpirada } from "./hooks/useSessaoExpirada";
import { useDocumentTitle } from "./hooks/useDocumentTitle";
import AdminLoginPage from "./pages/admin/AdminLoginPage";
import PainelShell from "./components/PainelShell";
import AdminLicencasTvPage from "./pages/admin/AdminLicencasTvPage";

// Painel próprio do Synk TV, separado do painel do SynkISP (/admin) mas
// reaproveitando o mesmo login/token de admin (mesmo localStorage,
// hubisp_admin_token) — quem já está logado em /admin entra direto aqui
// também. Hospedado no mesmo projeto/deploy, só numa rota diferente.
export default function SynkTvApp() {
  const [logado, setLogado] = useState(() => !!Admin.atual());
  const [sessaoExpirada, limparSessaoExpirada] = useSessaoExpirada("admin");

  useDocumentTitle("Synk TV · Painel");

  useEffect(() => {
    if (sessaoExpirada) setLogado(false);
  }, [sessaoExpirada]);

  const handleLogout = () => {
    Admin.sair();
    limparSessaoExpirada();
    setLogado(false);
  };

  return (
    <ToastProvider>
      {logado ? (
        <PainelShell marca="Synk TV" abas={[]} aba={null} onAbaChange={() => {}} onLogout={handleLogout} notificationStore={NotificacoesSynkTv}>
          <AdminLicencasTvPage />
        </PainelShell>
      ) : (
        <AdminLoginPage
          onLogin={() => { limparSessaoExpirada(); setLogado(true); }}
          mensagem={sessaoExpirada ? "Sessão expirada. Faça login novamente." : null}
        />
      )}
    </ToastProvider>
  );
}
