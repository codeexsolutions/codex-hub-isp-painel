import { useState, useEffect, useCallback } from "react";
import { CheckCircle2, XCircle, Tv, Trash2 } from "lucide-react";
import { Label, Input } from "../../components/Field";
import { Admin } from "../../services/store";
import { useToast } from "../../components/Toast";
import { brl, dataBR } from "../../utils/faturamento";

const LABEL_STATUS = {
  pendente: "Aguardando pagamento",
  teste: "Em teste (7 dias)",
  ativa: "Ativa",
  vencida: "Vencida",
  cancelada: "Cancelada",
};

const COR_STATUS = {
  pendente: "border-warning/30 bg-warning/10 text-warning",
  teste: "border-accent/30 bg-accent/10 text-accent",
  ativa: "border-success/30 bg-success/10 text-success",
  vencida: "border-danger/30 bg-danger/10 text-danger",
  cancelada: "border-border bg-surface-2 text-text-dim",
};

const CONFIG_VAZIA = { valor_anual: "", chave_pix: "", nome_recebedor: "", cidade: "" };

export default function AdminLicencasTvPage() {
  const toast = useToast();
  const [config, setConfig] = useState(CONFIG_VAZIA);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [licencas, setLicencas] = useState([]);
  const [loadingLicencas, setLoadingLicencas] = useState(true);
  const [salvandoId, setSalvandoId] = useState(null);
  const [linkEditando, setLinkEditando] = useState({});
  const [salvandoLinkId, setSalvandoLinkId] = useState(null);

  const [criarNome, setCriarNome] = useState("");
  const [criarTelefone, setCriarTelefone] = useState("");
  const [criando, setCriando] = useState(false);

  const [revendedores, setRevendedores] = useState([]);
  const [loadingRevendedores, setLoadingRevendedores] = useState(true);
  const [novoRevendedor, setNovoRevendedor] = useState({ nome: "", usuario: "", senha: "" });
  const [criandoRevendedor, setCriandoRevendedor] = useState(false);
  const [salvandoRevendedorId, setSalvandoRevendedorId] = useState(null);

  // Links do chatbot de teste IPTV (múltiplos tipos — com/sem adultos,
  // jogos, apps parceiros) e clientes synk-tv (cadastro estilo Netflix).
  const [linksTeste, setLinksTeste] = useState([]);
  const [loadingLinksTeste, setLoadingLinksTeste] = useState(true);
  const [novoLinkTeste, setNovoLinkTeste] = useState({ rotulo: "", url: "" });
  const [criandoLinkTeste, setCriandoLinkTeste] = useState(false);
  const [valorMensalEdicao, setValorMensalEdicao] = useState({});
  const [salvandoParceiroId, setSalvandoParceiroId] = useState(null);
  const [definindoPadraoId, setDefinindoPadraoId] = useState(null);

  const [contasTv, setContasTv] = useState([]);
  const [loadingContasTv, setLoadingContasTv] = useState(true);
  const [salvandoContaId, setSalvandoContaId] = useState(null);
  const [edicaoIptv, setEdicaoIptv] = useState({});
  const [edicaoLink, setEdicaoLink] = useState({});
  const [gerandoCobrancaId, setGerandoCobrancaId] = useState(null);
  const [sincronizandoVencimentos, setSincronizandoVencimentos] = useState(false);
  // Cadastro manual — enquanto o app não está nas lojas, o cliente não
  // consegue se cadastrar sozinho pelo app; o admin cadastra aqui. Só nome/
  // email são obrigatórios — o resto é opcional: sem credencial IPTV
  // informada, gera um teste automático; com ela, usa a informada direto
  // (ex.: migrando um cliente que já tinha lista de outro sistema).
  const NOVA_CONTA_VAZIA = {
    nome: "", email: "", senha: "", codigoProvedor: "",
    iptvUsuario: "", iptvSenha: "", iptvDns: "", vencimento: "",
    statusPagamento: "pendente", linkPagamento: "",
  };
  const [novaConta, setNovaConta] = useState(NOVA_CONTA_VAZIA);
  const [criandoContaTv, setCriandoContaTv] = useState(false);
  // Vincular/trocar o provedor de um cliente já existente (cadastros antes
  // desse campo existir, ou sem código por engano, ficam invisíveis pro
  // provedor até isso ser preenchido).
  const [edicaoProvedor, setEdicaoProvedor] = useState({});
  // Busca/filtro na lista — por nome, email, provedor ou usuário IPTV.
  const [buscaContaTv, setBuscaContaTv] = useState("");
  const [filtroStatusContaTv, setFiltroStatusContaTv] = useState("todos");
  const [ordenacaoContaTv, setOrdenacaoContaTv] = useState({ campo: "vencimento", direcao: "desc" });

  const load = useCallback(async () => {
    try {
      const dados = await Admin.obterConfigLicencaTv();
      setConfig({
        valor_anual: String(dados?.valor_anual ?? ""),
        chave_pix: dados?.chave_pix ?? "",
        nome_recebedor: dados?.nome_recebedor ?? "",
        cidade: dados?.cidade ?? "",
      });
    } catch (err) {
      toast(err.message || "Erro ao carregar configuração de licença");
    } finally {
      setLoading(false);
    }
  }, []);

  const loadLicencas = useCallback(async () => {
    try {
      setLicencas(await Admin.listarLicencasTv());
    } catch (err) {
      toast(err.message || "Erro ao carregar licenças");
    } finally {
      setLoadingLicencas(false);
    }
  }, []);

  const loadRevendedores = useCallback(async () => {
    try {
      setRevendedores(await Admin.listarRevendedores());
    } catch (err) {
      toast(err.message || "Erro ao carregar revendedores");
    } finally {
      setLoadingRevendedores(false);
    }
  }, []);

  const loadLinksTeste = useCallback(async () => {
    try {
      setLinksTeste(await Admin.listarLinksTesteIptv());
    } catch (err) {
      toast(err.message || "Erro ao carregar links de teste");
    } finally {
      setLoadingLinksTeste(false);
    }
  }, []);

  const loadContasTv = useCallback(async () => {
    try {
      setContasTv(await Admin.listarContasTv());
    } catch (err) {
      toast(err.message || "Erro ao carregar clientes synk-tv");
    } finally {
      setLoadingContasTv(false);
    }
  }, []);

  useEffect(() => {
    load(); loadLicencas(); loadRevendedores(); loadLinksTeste(); loadContasTv();
  }, [load, loadLicencas, loadRevendedores, loadLinksTeste, loadContasTv]);

  const criarRevendedor = async () => {
    if (!novoRevendedor.nome.trim() || !novoRevendedor.usuario.trim() || !novoRevendedor.senha.trim()) {
      toast("Informe nome, usuário e senha");
      return;
    }
    setCriandoRevendedor(true);
    try {
      await Admin.criarRevendedor(novoRevendedor.nome.trim(), novoRevendedor.usuario.trim(), novoRevendedor.senha.trim());
      setNovoRevendedor({ nome: "", usuario: "", senha: "" });
      await loadRevendedores();
      toast("Revendedor criado — acesso em /revendedor");
    } catch (err) {
      toast(err.message || "Erro ao criar revendedor");
    } finally {
      setCriandoRevendedor(false);
    }
  };

  const alternarStatusRevendedor = async (revendedor) => {
    setSalvandoRevendedorId(revendedor.id);
    try {
      await Admin.definirStatusRevendedor(revendedor.id, revendedor.status !== "ATIVO");
      await loadRevendedores();
    } catch (err) {
      toast(err.message || "Erro ao atualizar status");
    } finally {
      setSalvandoRevendedorId(null);
    }
  };

  const setCampo = (campo) => (e) => setConfig((c) => ({ ...c, [campo]: e.target.value }));

  const salvar = async () => {
    setSaving(true);
    try {
      await Admin.definirConfigLicencaTv({
        valor_anual: Number(config.valor_anual),
        chave_pix: config.chave_pix.trim(),
        nome_recebedor: config.nome_recebedor.trim(),
        cidade: config.cidade.trim(),
      });
      toast("Configuração da licença salva");
    } catch (err) {
      toast(err.message || "Erro ao salvar");
    } finally {
      setSaving(false);
    }
  };

  const aprovar = async (item) => {
    setSalvandoId(item.id);
    try {
      await Admin.aprovarLicencaTv(item.id);
      await loadLicencas();
      toast("Licença aprovada — válida por 1 ano");
    } catch (err) {
      toast(err.message || "Erro ao aprovar");
    } finally {
      setSalvandoId(null);
    }
  };

  // Criação manual — usada quando o cliente pede a ativação por fora do app
  // (WhatsApp etc., já que o app não gera mais o pedido/PIX sozinho). Reaproveita
  // a mesma lógica do fluxo público antigo, só que o admin preenche os dados.
  const criarLicenca = async () => {
    if (!criarNome.trim() || !criarTelefone.trim()) {
      toast("Informe nome e telefone");
      return;
    }
    setCriando(true);
    try {
      const resultado = await Admin.criarLicencaTv(criarNome.trim(), criarTelefone.trim());
      setCriarNome("");
      setCriarTelefone("");
      await loadLicencas();
      toast(`Licença criada: ${resultado.chave} — envie essa chave pro cliente`);
    } catch (err) {
      toast(err.message || "Erro ao criar licença");
    } finally {
      setCriando(false);
    }
  };

  const salvarLinkLista = async (item) => {
    const link = (linkEditando[item.id] ?? item.link_pagamento_lista ?? "").trim();
    setSalvandoLinkId(item.id);
    try {
      await Admin.definirLinkPagamentoListaLicencaTv(item.id, link);
      await loadLicencas();
      toast("Link de renovação da lista salvo");
    } catch (err) {
      toast(err.message || "Erro ao salvar link");
    } finally {
      setSalvandoLinkId(null);
    }
  };

  const cancelar = async (item) => {
    if (!confirm(`Cancelar a licença de ${item.nome}?`)) return;
    setSalvandoId(item.id);
    try {
      await Admin.cancelarLicencaTv(item.id);
      await loadLicencas();
      toast("Licença cancelada");
    } catch (err) {
      toast(err.message || "Erro ao cancelar");
    } finally {
      setSalvandoId(null);
    }
  };

  const criarLinkTeste = async () => {
    if (!novoLinkTeste.rotulo.trim() || !novoLinkTeste.url.trim()) {
      toast("Informe rótulo e URL");
      return;
    }
    setCriandoLinkTeste(true);
    try {
      await Admin.criarLinkTesteIptv(novoLinkTeste.rotulo.trim(), novoLinkTeste.url.trim());
      setNovoLinkTeste({ rotulo: "", url: "" });
      await loadLinksTeste();
      toast("Link de teste adicionado");
    } catch (err) {
      toast(err.message || "Erro ao adicionar link");
    } finally {
      setCriandoLinkTeste(false);
    }
  };

  const definirPadrao = async (link) => {
    setDefinindoPadraoId(link.id);
    try {
      await Admin.definirLinkTestePadrao(link.id);
      await loadLinksTeste();
    } catch (err) {
      toast(err.message || "Erro ao definir padrão");
    } finally {
      setDefinindoPadraoId(null);
    }
  };

  // Vira parceiro: gera um código de 4 caracteres (letra + 3 números, fácil
  // de digitar no controle da TV) — quem criar conta com esse código usa
  // esse link de teste em vez do padrão.
  const tornarParceiro = async (link) => {
    const valor = Number(valorMensalEdicao[link.id]);
    if (!(valor > 0)) {
      toast("Informe um valor mensal válido");
      return;
    }
    setSalvandoParceiroId(link.id);
    try {
      await Admin.definirParceiroLinkTeste(link.id, valor);
      setValorMensalEdicao((f) => ({ ...f, [link.id]: "" }));
      await loadLinksTeste();
      toast("Parceiro criado");
    } catch (err) {
      toast(err.message || "Erro ao criar parceiro");
    } finally {
      setSalvandoParceiroId(null);
    }
  };

  const removerParceiro = async (link) => {
    setSalvandoParceiroId(link.id);
    try {
      await Admin.removerParceiroLinkTeste(link.id);
      await loadLinksTeste();
    } catch (err) {
      toast(err.message || "Erro ao remover parceiro");
    } finally {
      setSalvandoParceiroId(null);
    }
  };

  const alternarStatusParceiro = async (link) => {
    setSalvandoParceiroId(link.id);
    try {
      await Admin.definirStatusParceiroLinkTeste(link.id, link.status === "ativo" ? "inativo" : "ativo");
      await loadLinksTeste();
    } catch (err) {
      toast(err.message || "Erro ao atualizar status");
    } finally {
      setSalvandoParceiroId(null);
    }
  };

  const definirStatusConta = async (conta, status) => {
    setSalvandoContaId(conta.id);
    try {
      await Admin.definirStatusContaTv(conta.id, status);
      await loadContasTv();
    } catch (err) {
      toast(err.message || "Erro ao atualizar status");
    } finally {
      setSalvandoContaId(null);
    }
  };

  const excluirConta = async (conta) => {
    if (!confirm(`Excluir o cliente ${conta.nome} (${conta.email})? Essa ação não pode ser desfeita.`)) return;
    setSalvandoContaId(conta.id);
    try {
      await Admin.excluirContaTv(conta.id);
      await loadContasTv();
      toast("Cliente excluído");
    } catch (err) {
      toast(err.message || "Erro ao excluir cliente");
    } finally {
      setSalvandoContaId(null);
    }
  };

  const criarContaTv = async () => {
    if (!novaConta.nome.trim() || !novaConta.email.trim()) {
      toast("Informe nome e email do cliente");
      return;
    }
    setCriandoContaTv(true);
    try {
      await Admin.criarContaTv({
        nome: novaConta.nome.trim(),
        email: novaConta.email.trim(),
        senha: novaConta.senha.trim() || undefined,
        codigoProvedor: novaConta.codigoProvedor.trim() || undefined,
        iptvUsuario: novaConta.iptvUsuario.trim() || undefined,
        iptvSenha: novaConta.iptvSenha.trim() || undefined,
        iptvDns: novaConta.iptvDns.trim() || undefined,
        vencimento: novaConta.vencimento || undefined,
        statusPagamento: novaConta.statusPagamento !== "pendente" ? novaConta.statusPagamento : undefined,
        linkPagamento: novaConta.linkPagamento.trim() || undefined,
      });
      setNovaConta(NOVA_CONTA_VAZIA);
      await loadContasTv();
      toast("Cliente cadastrado — teste IPTV gerado");
    } catch (err) {
      toast(err.message || "Erro ao cadastrar cliente");
    } finally {
      setCriandoContaTv(false);
    }
  };

  const salvarProvedorConta = async (conta) => {
    const codigoProvedor = (edicaoProvedor[conta.id] ?? "").trim();
    setSalvandoContaId(conta.id);
    try {
      await Admin.definirProvedorContaTv(conta.id, codigoProvedor);
      setEdicaoProvedor((m) => { const n = { ...m }; delete n[conta.id]; return n; });
      await loadContasTv();
      toast(codigoProvedor ? "Provedor vinculado" : "Provedor removido");
    } catch (err) {
      toast(err.message || "Erro ao vincular provedor");
    } finally {
      setSalvandoContaId(null);
    }
  };

  const salvarIptvConta = async (conta) => {
    const dados = edicaoIptv[conta.id] ?? {
      usuario: conta.iptv_usuario || "",
      senha: conta.iptv_senha || "",
      dns: conta.iptv_dns || "",
      vencimento: conta.iptv_vencimento ? String(conta.iptv_vencimento).slice(0, 10) : "",
    };
    setSalvandoContaId(conta.id);
    try {
      await Admin.definirIptvContaTv(conta.id, dados);
      setEdicaoIptv((m) => { const n = { ...m }; delete n[conta.id]; return n; });
      await loadContasTv();
      toast("Credenciais IPTV atualizadas");
    } catch (err) {
      toast(err.message || "Erro ao salvar credenciais");
    } finally {
      setSalvandoContaId(null);
    }
  };

  // O vencimento salvo (iptv_vencimento) só muda quando alguém atualiza na
  // mão — a Deyler não avisa quando o cliente renova (sem API/webhook
  // documentado, e a tela de checkout dela é bloqueada por Cloudflare pro
  // nosso backend). A fonte real é o próprio servidor Xtream (exp_date).
  // Dispara no backend a mesma varredura que roda sozinha de 1 em 1 hora:
  // consulta o Xtream das contas perto de vencer e recalcula o status
  // (pago/pendente) de TODAS as contas pela data já salva.
  const sincronizarVencimentos = async () => {
    setSincronizandoVencimentos(true);
    try {
      await Admin.sincronizarVencimentosContaTv();
      await loadContasTv();
      toast("Vencimentos e status sincronizados com a lista");
    } catch (erro) {
      toast(erro?.message || "Falha ao sincronizar vencimentos");
    } finally {
      setSincronizandoVencimentos(false);
    }
  };

  // Gera um link de cobrança real (Mercado Pago, com external_reference +
  // metadata.dias) pra essa conta — diferente do link da Deyler, que não
  // carrega nenhuma referência de cliente e por isso não dá pra automatizar
  // (confirmado testando um pagamento real: external_reference e metadata
  // vêm vazios). Quando o cliente pagar esse link, o webhook do Mercado
  // Pago marca "pago" e estende o vencimento sozinho.
  const gerarCobranca = async (conta, plano) => {
    setGerandoCobrancaId(conta.id);
    try {
      await Admin.gerarCobrancaContaTv(conta.id, plano);
      await loadContasTv();
      toast(`Link de cobrança (${plano} dias) gerado`);
    } catch (err) {
      toast(err.message || "Erro ao gerar cobrança");
    } finally {
      setGerandoCobrancaId(null);
    }
  };

  // Só o link de pagamento (editar credenciais é um formulário à parte) — a
  // API atualiza tudo junto, então reenvia o usuário/senha/dns/vencimento
  // atuais sem mudar, só trocando o link.
  const salvarLinkConta = async (conta) => {
    const link = (edicaoLink[conta.id] ?? "").trim();
    setSalvandoContaId(conta.id);
    try {
      await Admin.definirIptvContaTv(conta.id, {
        usuario: conta.iptv_usuario || "",
        senha: conta.iptv_senha || "",
        dns: conta.iptv_dns || "",
        vencimento: conta.iptv_vencimento ? String(conta.iptv_vencimento).slice(0, 10) : "",
        linkPagamento: link,
      });
      setEdicaoLink((m) => { const n = { ...m }; delete n[conta.id]; return n; });
      await loadContasTv();
      toast("Link de pagamento atualizado");
    } catch (err) {
      toast(err.message || "Erro ao salvar link");
    } finally {
      setSalvandoContaId(null);
    }
  };

  if (loading) {
    return <div className="text-sm text-text-dim text-center py-12">Carregando…</div>;
  }

  const termoBusca = buscaContaTv.trim().toLowerCase();
  const contasTvBuscadas = !termoBusca
    ? contasTv
    : contasTv.filter((c) =>
        [c.nome, c.email, c.codigo_provedor_fk, c.iptv_usuario].some((campo) =>
          String(campo ?? "").toLowerCase().includes(termoBusca)
        )
      );
  const contasTvFiltradas = (
    filtroStatusContaTv === "todos"
      ? contasTvBuscadas
      : contasTvBuscadas.filter((c) => c.status_pagamento === filtroStatusContaTv)
  ).slice().sort((a, b) => {
    const { campo, direcao } = ordenacaoContaTv;
    const mult = direcao === "asc" ? 1 : -1;
    if (campo === "vencimento") {
      const va = a.iptv_vencimento ? new Date(a.iptv_vencimento).getTime() : 0;
      const vb = b.iptv_vencimento ? new Date(b.iptv_vencimento).getTime() : 0;
      return (va - vb) * mult;
    }
    if (campo === "status") {
      return String(a.status_pagamento ?? "").localeCompare(String(b.status_pagamento ?? "")) * mult;
    }
    return String(a.nome ?? "").localeCompare(String(b.nome ?? "")) * mult;
  });
  const ordenarPor = (campo) =>
    setOrdenacaoContaTv((o) =>
      o.campo === campo ? { campo, direcao: o.direcao === "asc" ? "desc" : "asc" } : { campo, direcao: "asc" }
    );
  const setaOrdenacao = (campo) =>
    ordenacaoContaTv.campo === campo ? (ordenacaoContaTv.direcao === "asc" ? " ▲" : " ▼") : "";

  return (
    <div className="max-w-screen-2xl space-y-6">
      <p className="text-xs text-text-dim">
        Licença anual do app Synk TV pra quem usa sem código de provedor (venda avulsa).
        Provedor com código não precisa disso — ele já paga o Synk mensal pelo faturamento normal.
      </p>

      {/* Configuração, Revendedores e Criar licença manualmente em linha
          (telas largas) — sobra muito mais espaço vertical pra tabela de
          licenças solicitadas abaixo, que antes ficava espremida com scroll. */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="bg-surface rounded-2xl border border-border p-5 space-y-4">
          <div>
            <Label>Valor da licença anual (R$)</Label>
            <Input value={config.valor_anual} onChange={setCampo("valor_anual")} inputMode="decimal" />
          </div>

          <div className="border-t border-border pt-4">
            <p className="text-[11px] text-text-dim mb-3">
              Chave PIX própria da licença — separada da chave usada em Faturamento/Comissão.
            </p>
            <Label>Chave PIX</Label>
            <Input value={config.chave_pix} onChange={setCampo("chave_pix")} placeholder="e-mail, telefone, CPF/CNPJ ou aleatória" />
          </div>

          <div>
            <Label>Nome do recebedor</Label>
            <Input value={config.nome_recebedor} onChange={setCampo("nome_recebedor")} placeholder="ex.: SYNK SOLUCOES" />
          </div>

          <div>
            <Label>Cidade</Label>
            <Input value={config.cidade} onChange={setCampo("cidade")} placeholder="ex.: FORTALEZA" />
          </div>

          <button
            onClick={salvar}
            disabled={saving}
            className="px-6 py-2.5 rounded-xl bg-accent text-white text-sm
              hover:bg-accent-hover transition-colors duration-200 disabled:opacity-50"
          >
            {saving ? "Salvando…" : "Salvar configuração"}
          </button>
        </div>

        <div className="bg-surface rounded-2xl border border-border p-5 space-y-4">
          <div>
            <h3 className="text-sm text-text font-display">Revendedores de IPTV</h3>
            <p className="text-xs text-text-dim mt-1">
              Painel básico (em /revendedor) pra cada revendedor cadastrar e gerenciar as licenças
              dos próprios clientes, sem precisar do seu acesso de admin.
            </p>
          </div>

          <div>
            <Label>Nome</Label>
            <Input value={novoRevendedor.nome} onChange={(e) => setNovoRevendedor((f) => ({ ...f, nome: e.target.value }))} placeholder="Nome do revendedor" />
          </div>

          <div>
            <Label>Usuário</Label>
            <Input value={novoRevendedor.usuario} onChange={(e) => setNovoRevendedor((f) => ({ ...f, usuario: e.target.value }))} placeholder="usuário de acesso" />
          </div>

          <div>
            <Label>Senha</Label>
            <Input value={novoRevendedor.senha} onChange={(e) => setNovoRevendedor((f) => ({ ...f, senha: e.target.value }))} type="text" placeholder="senha de acesso" />
          </div>

          <button
            onClick={criarRevendedor}
            disabled={criandoRevendedor}
            className="px-6 py-2.5 rounded-xl bg-accent text-white text-sm
              hover:bg-accent-hover transition-colors duration-200 disabled:opacity-50"
          >
            {criandoRevendedor ? "Criando…" : "Criar revendedor"}
          </button>

          {!loadingRevendedores && revendedores.length > 0 && (
            <div className="border-t border-border pt-4 space-y-2">
              {revendedores.map((r) => (
                <div key={r.id} className="flex items-center justify-between text-xs">
                  <div>
                    <span className="text-text">{r.nome}</span>
                    <span className="text-text-dim ml-2">({r.usuario})</span>
                  </div>
                  <button
                    onClick={() => alternarStatusRevendedor(r)}
                    disabled={salvandoRevendedorId === r.id}
                    className={`px-2.5 py-1 rounded-full border text-[10px] uppercase tracking-wide transition-colors disabled:opacity-50 ${
                      r.status === "ATIVO"
                        ? "border-success/30 bg-success/10 text-success"
                        : "border-border bg-surface-2 text-text-dim"
                    }`}
                  >
                    {r.status}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-surface rounded-2xl border border-border p-5 space-y-4">
          <div>
            <h3 className="text-sm text-text font-display">Criar licença manualmente</h3>
            <p className="text-xs text-text-dim mt-1">
              Pra cliente que pediu ativação por fora do app (WhatsApp, etc.). Gera a chave já —
              copie e envie pra ele digitar no app.
            </p>
          </div>

          <div>
            <Label>Nome do cliente</Label>
            <Input value={criarNome} onChange={(e) => setCriarNome(e.target.value)} placeholder="Nome" />
          </div>

          <div>
            <Label>Telefone</Label>
            <Input value={criarTelefone} onChange={(e) => setCriarTelefone(e.target.value)} placeholder="(00) 00000-0000" />
          </div>

          <button
            onClick={criarLicenca}
            disabled={criando}
            className="px-6 py-2.5 rounded-xl bg-accent text-white text-sm
              hover:bg-accent-hover transition-colors duration-200 disabled:opacity-50"
          >
            {criando ? "Criando…" : "Criar licença"}
          </button>
        </div>
      </div>

      {/* Links do bot de teste IPTV — existe mais de um tipo (com/sem
          adultos, jogos, apps parceiros); o marcado "Em uso" é o que o
          cadastro novo do synk-tv usa pra gerar o teste automaticamente. */}
      <div className="bg-surface rounded-2xl border border-border p-5 space-y-4">
        <div>
          <h3 className="text-sm text-text font-display">Links de teste IPTV</h3>
          <p className="text-xs text-text-dim mt-1">
            Cole aqui os links do bot (cada "tipo" listado na tela de configuração dele —
            ex.: com/sem adultos, jogos, apps parceiros). O marcado "Em uso" é o usado
            automaticamente quando um cliente cria conta no synk-tv.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 items-end">
          <div className="flex-1 min-w-[160px]">
            <Label>Rótulo</Label>
            <Input
              value={novoLinkTeste.rotulo}
              onChange={(e) => setNovoLinkTeste((f) => ({ ...f, rotulo: e.target.value }))}
              placeholder="ex.: TESTE PREMIUM — S/ADULTOS | 3H"
            />
          </div>
          <div className="flex-[2] min-w-[240px]">
            <Label>URL</Label>
            <Input
              value={novoLinkTeste.url}
              onChange={(e) => setNovoLinkTeste((f) => ({ ...f, url: e.target.value }))}
              placeholder="https://dashdeyler.webacess.xyz/api/chatbot/..."
              className="text-xs"
            />
          </div>
          <button
            onClick={criarLinkTeste}
            disabled={criandoLinkTeste}
            className="px-6 py-2.5 rounded-xl bg-accent text-white text-sm
              hover:bg-accent-hover transition-colors duration-200 disabled:opacity-50 whitespace-nowrap"
          >
            {criandoLinkTeste ? "Adicionando…" : "Adicionar"}
          </button>
        </div>

        {!loadingLinksTeste && linksTeste.length > 0 && (
          <div className="border-t border-border pt-4 space-y-3">
            {linksTeste.map((link) => {
              const salvandoParceiro = salvandoParceiroId === link.id;
              return (
                <div key={link.id} className="space-y-2">
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <div className="min-w-0">
                      <span className="text-text">{link.rotulo}</span>
                      <span className="text-text-dim ml-2 font-mono text-[10px] truncate">{link.url}</span>
                    </div>
                    <button
                      onClick={() => definirPadrao(link)}
                      disabled={definindoPadraoId === link.id || link.padrao}
                      className={`px-2.5 py-1 rounded-full border text-[10px] uppercase tracking-wide transition-colors disabled:opacity-50 whitespace-nowrap ${
                        link.padrao
                          ? "border-success/30 bg-success/10 text-success"
                          : "border-border bg-surface-2 text-text-dim hover:bg-surface"
                      }`}
                    >
                      {link.padrao ? "Em uso" : "Usar este"}
                    </button>
                  </div>

                  {/* Parceiro: código de 4 caracteres (letra + 3 números) que o
                      cliente usa na hora de criar conta, pra puxar esse link de
                      teste em vez do padrão — e cobrar o parceiro por volume. */}
                  <div className="flex items-center gap-2 pl-1 text-[11px]">
                    {link.codigo_parceiro ? (
                      <>
                        <span className="text-text-dim">Parceiro:</span>
                        <span className="font-mono tracking-wider text-accent">{link.codigo_parceiro}</span>
                        <span className="text-text-dim">
                          {link.valor_mensal != null ? `· ${brl(link.valor_mensal)}/mês` : ""}
                        </span>
                        <button
                          onClick={() => alternarStatusParceiro(link)}
                          disabled={salvandoParceiro}
                          className={`px-2 py-0.5 rounded-full border uppercase tracking-wide transition-colors disabled:opacity-50 ${
                            link.status === "ativo"
                              ? "border-success/30 bg-success/10 text-success"
                              : "border-border bg-surface-2 text-text-dim"
                          }`}
                        >
                          {link.status === "ativo" ? "Ativo" : "Inativo"}
                        </button>
                        <button
                          onClick={() => removerParceiro(link)}
                          disabled={salvandoParceiro}
                          className="text-danger/80 hover:text-danger disabled:opacity-50"
                        >
                          Remover parceiro
                        </button>
                      </>
                    ) : (
                      <>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={valorMensalEdicao[link.id] ?? ""}
                          onChange={(e) => setValorMensalEdicao((f) => ({ ...f, [link.id]: e.target.value }))}
                          placeholder="Valor mensal (R$)"
                          className="w-32 px-2 py-1 rounded-lg bg-surface-2 border border-border text-text text-[11px]"
                        />
                        <button
                          onClick={() => tornarParceiro(link)}
                          disabled={salvandoParceiro}
                          className="px-2.5 py-1 rounded-full border border-border bg-surface-2 text-text-dim hover:bg-surface uppercase tracking-wide transition-colors disabled:opacity-50"
                        >
                          {salvandoParceiro ? "Criando…" : "Tornar parceiro"}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div>
        <p className="text-xs text-text-dim mb-2 font-medium">Licenças solicitadas</p>
        {loadingLicencas ? (
          <div className="text-sm text-text-dim text-center py-8">Carregando…</div>
        ) : !licencas.length ? (
          <div className="text-center py-12">
            <Tv size={32} className="mx-auto text-text-dim mb-3 opacity-40" />
            <p className="text-sm text-text-dim">Nenhuma licença solicitada ainda.</p>
          </div>
        ) : (
          <div className="bg-surface rounded-2xl border border-border overflow-hidden overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs text-text-dim uppercase tracking-wide">
                  <th className="px-4 py-3 font-normal">Nome</th>
                  <th className="px-4 py-3 font-normal">Telefone</th>
                  <th className="px-4 py-3 font-normal">Chave</th>
                  <th className="px-4 py-3 font-normal">Valor</th>
                  <th className="px-4 py-3 font-normal">Vencimento</th>
                  <th className="px-4 py-3 font-normal">Status</th>
                  <th className="px-4 py-3 font-normal">Link renovação da lista (Mercado Pago)</th>
                  <th className="px-4 py-3 font-normal"></th>
                </tr>
              </thead>
              <tbody>
                {licencas.map((item) => {
                  const salvando = salvandoId === item.id;
                  const salvandoLink = salvandoLinkId === item.id;
                  const linkAtual = linkEditando[item.id] ?? item.link_pagamento_lista ?? "";
                  return (
                    <tr key={item.id} className="border-b border-border last:border-0 hover:bg-surface-2/50 transition-colors">
                      <td className="px-4 py-3 text-text">{item.nome}</td>
                      <td className="px-4 py-3 text-text-sub">{item.telefone}</td>
                      <td className="px-4 py-3 text-text-sub font-mono text-xs">{item.chave}</td>
                      <td className="px-4 py-3 text-text-sub">{brl(item.valor)}</td>
                      <td className="px-4 py-3 text-text-sub">{item.vencimento ? dataBR(item.vencimento) : "-"}</td>
                      <td className="px-4 py-3">
                        <span className={`text-[10px] px-2 py-0.5 rounded-full border ${COR_STATUS[item.status]}`}>
                          {LABEL_STATUS[item.status]}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2 min-w-[220px]">
                          <Input
                            value={linkAtual}
                            onChange={(e) => setLinkEditando((m) => ({ ...m, [item.id]: e.target.value }))}
                            placeholder="https://mpago.la/..."
                            className="text-xs"
                          />
                          <button
                            onClick={() => salvarLinkLista(item)}
                            disabled={salvandoLink}
                            className="text-[11px] px-2.5 py-1.5 rounded-lg bg-accent/10 text-accent border border-accent/30 hover:bg-accent/20 transition-colors disabled:opacity-50 whitespace-nowrap"
                          >
                            {salvandoLink ? "..." : "Salvar"}
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        {(item.status === "pendente" || item.status === "teste") && (
                          <div className="flex items-center gap-2 justify-end">
                            <button
                              onClick={() => aprovar(item)}
                              disabled={salvando}
                              className="text-[11px] px-2.5 py-1 rounded-lg bg-success/10 text-success border border-success/30 hover:bg-success/20 transition-colors disabled:opacity-50 flex items-center gap-1"
                            >
                              <CheckCircle2 size={12} /> Aprovar
                            </button>
                            <button
                              onClick={() => cancelar(item)}
                              disabled={salvando}
                              className="text-[11px] px-2.5 py-1 rounded-lg bg-danger/10 text-danger border border-danger/30 hover:bg-danger/20 transition-colors disabled:opacity-50 flex items-center gap-1"
                            >
                              <XCircle size={12} /> Cancelar
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Clientes synk-tv — cadastro estilo Netflix (nome/email/senha), com
          teste IPTV automático no cadastro. Status de pagamento é manual
          por enquanto (o fornecedor do teste não avisa quando o cliente
          paga a lista) — o admin acompanha aqui e atualiza quando confirmar. */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs text-text-dim font-medium">Clientes Synk TV</p>
          <button
            onClick={sincronizarVencimentos}
            disabled={sincronizandoVencimentos || !contasTv.length}
            className="text-[11px] px-3 py-1.5 rounded-lg bg-accent/10 text-accent border border-accent/30 hover:bg-accent/20 transition-colors disabled:opacity-50"
            title="Consulta o vencimento real direto no servidor Xtream de cada cliente e corrige no banco se tiver renovado"
          >
            {sincronizandoVencimentos ? "Sincronizando…" : "Sincronizar vencimentos com a lista"}
          </button>
        </div>

        {/* Cadastro manual: enquanto o app não está nas lojas, o cliente não
            se cadastra sozinho pelo app — o admin cadastra aqui com nome,
            email e (se for de um provedor parceiro) o código dele, pra
            aparecer no painel do provedor e ele conseguir validar a fatura. */}
        <div className="bg-surface rounded-2xl border border-border p-4 mb-3">
          <p className="text-xs text-text-dim mb-1">Cadastrar cliente manualmente</p>
          <p className="text-[11px] text-text-dim mb-3">
            Só nome e email são obrigatórios. Sem credencial IPTV informada, gera um teste
            automático; informando usuário/senha/DNS, usa essa credencial direto (sem gerar teste) —
            útil pra migrar um cliente que já tinha lista de outro sistema.
          </p>
          <div className="flex flex-wrap gap-2 items-end">
            <div className="w-full sm:w-[160px]">
              <Input className="text-xs" value={novaConta.nome} placeholder="Nome *"
                onChange={(e) => setNovaConta((v) => ({ ...v, nome: e.target.value }))} />
            </div>
            <div className="w-full sm:w-[200px]">
              <Input className="text-xs" value={novaConta.email} placeholder="Email *" type="email"
                onChange={(e) => setNovaConta((v) => ({ ...v, email: e.target.value }))} />
            </div>
            <div className="w-full sm:w-[120px]">
              <Input className="text-xs" value={novaConta.senha} placeholder="Senha (opcional)"
                onChange={(e) => setNovaConta((v) => ({ ...v, senha: e.target.value }))} />
            </div>
            <div className="w-full sm:w-[110px]">
              <Input className="text-xs" value={novaConta.codigoProvedor} placeholder="Provedor"
                onChange={(e) => setNovaConta((v) => ({ ...v, codigoProvedor: e.target.value.replace(/[^0-9]/g, "") }))} />
            </div>
            <div className="w-full sm:w-[130px]">
              <Input className="text-xs" value={novaConta.iptvUsuario} placeholder="Usuário IPTV"
                onChange={(e) => setNovaConta((v) => ({ ...v, iptvUsuario: e.target.value }))} />
            </div>
            <div className="w-full sm:w-[130px]">
              <Input className="text-xs" value={novaConta.iptvSenha} placeholder="Senha IPTV"
                onChange={(e) => setNovaConta((v) => ({ ...v, iptvSenha: e.target.value }))} />
            </div>
            <div className="w-full sm:w-[180px]">
              <Input className="text-xs" value={novaConta.iptvDns} placeholder="DNS (http://servidor:porta)"
                onChange={(e) => setNovaConta((v) => ({ ...v, iptvDns: e.target.value }))} />
            </div>
            <div className="w-full sm:w-[140px]">
              <Input className="text-xs" type="date" value={novaConta.vencimento} placeholder="Vencimento"
                onChange={(e) => setNovaConta((v) => ({ ...v, vencimento: e.target.value }))} />
            </div>
            <div className="w-full sm:w-[120px]">
              <select
                className="w-full text-xs bg-surface-2 border border-border rounded-lg px-2 py-2 text-text"
                value={novaConta.statusPagamento}
                onChange={(e) => setNovaConta((v) => ({ ...v, statusPagamento: e.target.value }))}
              >
                <option value="pendente">Pendente</option>
                <option value="pago">Pago</option>
                <option value="expirado">Expirado</option>
              </select>
            </div>
            <div className="w-full sm:w-[200px]">
              <Input className="text-xs" value={novaConta.linkPagamento} placeholder="Link de pagamento"
                onChange={(e) => setNovaConta((v) => ({ ...v, linkPagamento: e.target.value }))} />
            </div>
            <button onClick={criarContaTv} disabled={criandoContaTv}
              className="text-[11px] px-3 py-2 rounded-lg bg-accent/10 text-accent border border-accent/30 hover:bg-accent/20 transition-colors disabled:opacity-50 shrink-0">
              {criandoContaTv ? "Cadastrando…" : "Cadastrar"}
            </button>
          </div>
        </div>

        <div className="mb-3 flex flex-wrap items-center gap-2">
          <Input
            className="text-xs max-w-sm"
            value={buscaContaTv}
            placeholder="Buscar por nome, email, provedor ou usuário IPTV…"
            onChange={(e) => setBuscaContaTv(e.target.value)}
          />
          <select
            className="text-xs bg-surface-2 border border-border rounded-lg px-2 py-2 text-text"
            value={filtroStatusContaTv}
            onChange={(e) => setFiltroStatusContaTv(e.target.value)}
          >
            <option value="todos">Todos os status</option>
            <option value="pendente">Pendente</option>
            <option value="pago">Pago</option>
            <option value="expirado">Expirado</option>
          </select>
          <span className="text-xs text-text-dim ml-auto">
            {contasTvFiltradas.length === contasTv.length
              ? `${contasTv.length} licença${contasTv.length === 1 ? "" : "s"}`
              : `${contasTvFiltradas.length} de ${contasTv.length} licenças`}
          </span>
        </div>

        {loadingContasTv ? (
          <div className="text-sm text-text-dim text-center py-8">Carregando…</div>
        ) : !contasTv.length ? (
          <div className="text-center py-12">
            <Tv size={32} className="mx-auto text-text-dim mb-3 opacity-40" />
            <p className="text-sm text-text-dim">Nenhum cliente cadastrado ainda.</p>
          </div>
        ) : !contasTvFiltradas.length ? (
          <div className="text-center py-12">
            <p className="text-sm text-text-dim">
              {termoBusca
                ? `Nenhum cliente encontrado pra "${buscaContaTv}".`
                : "Nenhum cliente com esse status."}
            </p>
          </div>
        ) : (
          <div className="bg-surface rounded-2xl border border-border overflow-hidden overflow-x-auto">
            <table className="w-full min-w-[1180px] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs text-text-dim uppercase tracking-wide">
                  <th className="px-4 py-3 font-normal whitespace-nowrap cursor-pointer select-none hover:text-text" onClick={() => ordenarPor("nome")}>
                    Nome{setaOrdenacao("nome")}
                  </th>
                  <th className="px-4 py-3 font-normal whitespace-nowrap">Email</th>
                  <th className="px-4 py-3 font-normal whitespace-nowrap">Provedor</th>
                  <th className="px-4 py-3 font-normal whitespace-nowrap">Credenciais IPTV</th>
                  <th className="px-4 py-3 font-normal whitespace-nowrap cursor-pointer select-none hover:text-text" onClick={() => ordenarPor("vencimento")}>
                    Vencimento{setaOrdenacao("vencimento")}
                  </th>
                  <th className="px-4 py-3 font-normal whitespace-nowrap">Link de pagamento</th>
                  <th className="px-4 py-3 font-normal whitespace-nowrap cursor-pointer select-none hover:text-text" onClick={() => ordenarPor("status")}>
                    Status{setaOrdenacao("status")}
                  </th>
                  <th className="px-4 py-3 font-normal"></th>
                </tr>
              </thead>
              <tbody>
                {contasTvFiltradas.map((conta) => {
                  const salvando = salvandoContaId === conta.id;
                  const edicao = edicaoIptv[conta.id];
                  const editando = edicao !== undefined;
                  const valores = edicao ?? {
                    usuario: conta.iptv_usuario || "",
                    senha: conta.iptv_senha || "",
                    dns: conta.iptv_dns || "",
                    vencimento: conta.iptv_vencimento ? String(conta.iptv_vencimento).slice(0, 10) : "",
                  };
                  return (
                    <tr key={conta.id} className="border-b border-border last:border-0 hover:bg-surface-2/50 transition-colors align-top">
                      <td className="px-4 py-3 text-text">{conta.nome}</td>
                      <td className="px-4 py-3 text-text-sub">{conta.email}</td>
                      <td className="px-4 py-3">
                        {edicaoProvedor[conta.id] !== undefined ? (
                          <div className="flex items-center gap-1 min-w-[100px]">
                            <Input className="text-xs w-16" value={edicaoProvedor[conta.id]} placeholder="código"
                              onChange={(e) => setEdicaoProvedor((m) => ({ ...m, [conta.id]: e.target.value.replace(/[^0-9]/g, "") }))} />
                            <button onClick={() => salvarProvedorConta(conta)} disabled={salvando}
                              className="text-[10px] px-1.5 py-1 rounded-lg bg-accent/10 text-accent border border-accent/30">✓</button>
                            <button onClick={() => setEdicaoProvedor((m) => { const n = { ...m }; delete n[conta.id]; return n; })}
                              className="text-[10px] px-1.5 py-1 rounded-lg bg-surface-2 text-text-dim border border-border">✕</button>
                          </div>
                        ) : (
                          <button onClick={() => setEdicaoProvedor((m) => ({ ...m, [conta.id]: conta.codigo_provedor_fk ? String(conta.codigo_provedor_fk) : "" }))}
                            className="text-xs text-text-sub hover:underline">
                            {conta.codigo_provedor_fk || <span className="text-text-dim">— vincular</span>}
                          </button>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {editando ? (
                          <div className="flex flex-col gap-1 min-w-[200px]">
                            <Input className="text-xs" value={valores.usuario} placeholder="usuário"
                              onChange={(e) => setEdicaoIptv((m) => ({ ...m, [conta.id]: { ...valores, usuario: e.target.value } }))} />
                            <Input className="text-xs" value={valores.senha} placeholder="senha"
                              onChange={(e) => setEdicaoIptv((m) => ({ ...m, [conta.id]: { ...valores, senha: e.target.value } }))} />
                            <Input className="text-xs" value={valores.dns} placeholder="dns"
                              onChange={(e) => setEdicaoIptv((m) => ({ ...m, [conta.id]: { ...valores, dns: e.target.value } }))} />
                            <Input className="text-xs" type="date" value={valores.vencimento} placeholder="vencimento"
                              onChange={(e) => setEdicaoIptv((m) => ({ ...m, [conta.id]: { ...valores, vencimento: e.target.value } }))} />
                            <div className="flex gap-2 mt-1">
                              <button onClick={() => salvarIptvConta(conta)} disabled={salvando}
                                className="text-[11px] px-2.5 py-1 rounded-lg bg-accent/10 text-accent border border-accent/30 hover:bg-accent/20 transition-colors disabled:opacity-50">
                                {salvando ? "..." : "Salvar"}
                              </button>
                              <button onClick={() => setEdicaoIptv((m) => { const n = { ...m }; delete n[conta.id]; return n; })}
                                className="text-[11px] px-2.5 py-1 rounded-lg bg-surface-2 text-text-dim border border-border">
                                Cancelar
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="text-text-sub font-mono text-[11px] leading-5">
                            {conta.status_pagamento !== "pago" && (
                              <div className="text-accent/70 uppercase tracking-wide text-[9px] font-sans mb-0.5">teste</div>
                            )}
                            <div>{conta.iptv_usuario} / {conta.iptv_senha}</div>
                            <div className="truncate max-w-[220px]">{conta.iptv_dns}</div>
                            <button onClick={() => setEdicaoIptv((m) => ({ ...m, [conta.id]: valores }))}
                              className="mt-1 text-[10px] text-accent hover:underline font-sans">
                              Editar credenciais
                            </button>
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-text-sub text-xs">{conta.iptv_vencimento ? dataBR(conta.iptv_vencimento) : "-"}</td>
                      <td className="px-4 py-3">
                        {edicaoLink[conta.id] !== undefined ? (
                          <div className="flex items-center gap-1 min-w-[140px]">
                            <Input className="text-xs" value={edicaoLink[conta.id]} placeholder="https://..."
                              onChange={(e) => setEdicaoLink((m) => ({ ...m, [conta.id]: e.target.value }))} />
                            <button onClick={() => salvarLinkConta(conta)} disabled={salvando}
                              className="text-[10px] px-1.5 py-1 rounded-lg bg-accent/10 text-accent border border-accent/30">✓</button>
                            <button onClick={() => setEdicaoLink((m) => { const n = { ...m }; delete n[conta.id]; return n; })}
                              className="text-[10px] px-1.5 py-1 rounded-lg bg-surface-2 text-text-dim border border-border">✕</button>
                          </div>
                        ) : (
                          <div className="flex flex-col gap-1 min-w-[160px]">
                            <div className="flex items-center gap-2">
                              {conta.link_pagamento ? (
                                <a href={conta.link_pagamento} target="_blank" rel="noreferrer" className="text-[11px] text-accent hover:underline break-all">
                                  abrir link
                                </a>
                              ) : (
                                <span className="text-text-dim text-xs">-</span>
                              )}
                              <button onClick={() => setEdicaoLink((m) => ({ ...m, [conta.id]: conta.link_pagamento || "" }))}
                                className="text-[10px] text-text-dim hover:underline">
                                editar
                              </button>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => gerarCobranca(conta, "30")}
                                disabled={gerandoCobrancaId === conta.id}
                                className="text-[10px] px-2 py-0.5 rounded-full border border-accent/30 bg-accent/10 text-accent hover:bg-accent/20 transition-colors disabled:opacity-50 whitespace-nowrap"
                              >
                                {gerandoCobrancaId === conta.id ? "..." : "Gerar 30d (R$25)"}
                              </button>
                              <button
                                onClick={() => gerarCobranca(conta, "90")}
                                disabled={gerandoCobrancaId === conta.id}
                                className="text-[10px] px-2 py-0.5 rounded-full border border-accent/30 bg-accent/10 text-accent hover:bg-accent/20 transition-colors disabled:opacity-50 whitespace-nowrap"
                              >
                                {gerandoCobrancaId === conta.id ? "..." : "Gerar 90d (R$75)"}
                              </button>
                            </div>
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5 flex-nowrap whitespace-nowrap">
                          {["pendente", "pago", "expirado"].map((s) => (
                            <button
                              key={s}
                              onClick={() => definirStatusConta(conta, s)}
                              disabled={salvando || conta.status_pagamento === s}
                              className={`text-[10px] px-2 py-0.5 rounded-full border uppercase tracking-wide transition-colors disabled:opacity-100 whitespace-nowrap shrink-0 ${
                                conta.status_pagamento === s ? COR_STATUS[s === "pago" ? "ativa" : s === "expirado" ? "vencida" : "pendente"] : "border-border bg-surface-2 text-text-dim hover:bg-surface"
                              }`}
                            >
                              {s}
                            </button>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => excluirConta(conta)}
                          disabled={salvando}
                          title="Excluir cliente"
                          className="text-[11px] px-2.5 py-1 rounded-lg bg-danger/10 text-danger border border-danger/30 hover:bg-danger/20 transition-colors disabled:opacity-50 flex items-center gap-1 whitespace-nowrap shrink-0"
                        >
                          <Trash2 size={12} /> Excluir
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
