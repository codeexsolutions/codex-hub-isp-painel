import { useEffect, useState } from "react";
import { ToastProvider } from "./components/Toast";
import { Admin, NotificacoesSynkTv } from "./services/store";
import { useSessaoExpirada } from "./hooks/useSessaoExpirada";
import { useDocumentTitle } from "./hooks/useDocumentTitle";
import AdminLoginPage from "./pages/admin/AdminLoginPage";
import PainelShell from "./components/PainelShell";
import AdminLicencasTvPage from "./pages/admin/AdminLicencasTvPage";
import AdminIptvPage from "./pages/admin/AdminIptvPage";
import AdminServidoresParceirosPage from "./pages/admin/AdminServidoresParceirosPage";

const ABAS = [
  { key: "clientes", label: "Clientes" },
  { key: "iptv", label: "IPTV & Servidores Parceiros" },
];

// Painel próprio do Synk TV, separado do painel do SynkISP (/admin) mas
// reaproveitando o mesmo login/token de admin (mesmo localStorage,
// hubisp_admin_token) — quem já está logado em /admin entra direto aqui
// também. Hospedado no mesmo projeto/deploy, só numa rota diferente.
export default function SynkTvApp() {
  const [logado, setLogado] = useState(() => !!Admin.atual());
  const [aba, setAba] = useState("clientes");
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
        <PainelShell marca="Synk TV" abas={ABAS} aba={aba} onAbaChange={setAba} onLogout={handleLogout} notificationStore={NotificacoesSynkTv}>
          {aba === "clientes" && <AdminLicencasTvPage />}
          {aba === "iptv" && (
            <div className="space-y-8">
              <AdminIptvPage />
              <AdminServidoresParceirosPage />
            </div>
          )}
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
