import { useState, useEffect } from "react";
import { Label, Input, Help } from "../components/Field";
import { ContaTvProvedor, IptvDns } from "../services/store";
import { useToast } from "../components/Toast";

export default function AtivacaoTvTab() {
  const toast = useToast();
  const [clientes, setClientes] = useState(null);

  const [urlDns, setUrlDns] = useState("");
  const [carregandoDns, setCarregandoDns] = useState(true);
  const [salvandoDns, setSalvandoDns] = useState(false);

  useEffect(() => {
    ContaTvProvedor.listar().then(setClientes).catch(() => setClientes([]));
  }, []);

  useEffect(() => {
    IptvDns.obter()
      .then(setUrlDns)
      .catch(() => {})
      .finally(() => setCarregandoDns(false));
  }, []);

  const salvarDns = async () => {
    setSalvandoDns(true);
    try {
      const salvo = await IptvDns.definir(urlDns.trim());
      setUrlDns(salvo || "");
      toast(salvo ? "Servidor Xtream salvo" : "Voltou a usar o servidor padrão do admin");
    } catch (err) {
      toast(err.message || "Erro ao salvar o servidor");
    } finally {
      setSalvandoDns(false);
    }
  };

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="bg-surface rounded-2xl border border-border p-5 space-y-4">
        <div>
          <h3 className="text-sm text-text font-display">Servidor Xtream (DNS)</h3>
          <p className="text-xs text-text-dim mt-1">
            Se você tem seu próprio servidor de lista, informe o endereço aqui — os clientes do seu
            app Synk TV vão usar ele automaticamente. Deixe em branco pra usar o servidor padrão do Synk.
          </p>
        </div>

        {carregandoDns ? (
          <div className="text-xs text-text-dim py-2">Carregando…</div>
        ) : (
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-end">
            <div className="w-full sm:max-w-sm">
              <Label>Endereço do servidor</Label>
              <Input value={urlDns} onChange={(e) => setUrlDns(e.target.value)} placeholder="http://seuservidor.com:8080" />
              <Help>Vazio = usa o servidor padrão do Synk.</Help>
            </div>
            <button
              onClick={salvarDns}
              disabled={salvandoDns}
              className="px-6 py-2.5 rounded-xl bg-accent text-white text-sm
                hover:bg-accent-hover transition-colors duration-200 disabled:opacity-50 shrink-0"
            >
              {salvandoDns ? "Salvando…" : "Salvar"}
            </button>
          </div>
        )}
      </div>

      <div className="bg-surface rounded-2xl border border-border p-5 space-y-4">
        <div>
          <h3 className="text-sm text-text font-display">Clientes Synk TV</h3>
          <p className="text-xs text-text-dim mt-1">
            Clientes que criaram conta no app Synk TV informando o código do seu provedor — cadastro
            por email, sem código de ativação. Nome, usuário/senha e vencimento do IPTV ficam aqui só
            pra consulta e suporte.
          </p>
        </div>

        {!clientes ? (
          <div className="text-xs text-text-dim py-4">Carregando…</div>
        ) : clientes.length === 0 ? (
          <div className="text-xs text-text-dim py-4">Nenhum cliente ainda.</div>
        ) : (
          <div className="divide-y divide-border">
            {clientes.map((c) => (
              <div key={c.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3 flex-wrap sm:flex-nowrap">
                <div className="min-w-0">
                  <div className="text-sm text-text truncate">{c.nome}</div>
                  <div className="text-xs text-text-dim truncate">{c.email}</div>
                </div>
                <div className="text-xs text-text-dim font-mono tracking-wide shrink-0">
                  {c.iptvUsuario} / {c.iptvSenha}
                </div>
                <div className="text-xs text-text-dim shrink-0">
                  vence {c.iptvVencimento ? new Date(c.iptvVencimento).toLocaleString("pt-BR") : "—"}
                </div>
                <span className={`text-[11px] px-2 py-0.5 rounded-full shrink-0 ${
                  c.statusPagamento === "pago" ? "bg-accent/10 text-accent"
                    : c.statusPagamento === "expirado" ? "bg-danger/10 text-danger"
                    : "bg-text-dim/10 text-text-dim"
                }`}>
                  {c.statusPagamento}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
