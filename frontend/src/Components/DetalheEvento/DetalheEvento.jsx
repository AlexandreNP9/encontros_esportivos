import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { buscarEventoPorId, deletarEvento, inscreverParticipante, cancelarInscricao, buscarParticipantes, registrarPlacar, atualizarEvento } from "../../services/eventoService";
import Header from "../Header/Header";
import "./DetalheEvento.css";

const formatarParaInput = (dat_hora) => {
  const d = new Date(dat_hora);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const formatarDataHora = (dat_hora) => {
  const d = new Date(dat_hora);
  return d.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
};

const DetalheEvento = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [evento, setEvento] = useState(null);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [inscrevendo, setInscrevendo] = useState(false);
  const [cancelando, setCancelando] = useState(false);
  const [deletando, setDeletando] = useState(false);
  const [inscrito, setInscrito] = useState(false);
  const [participantes, setParticipantes] = useState([]);
  const [vagasInfo, setVagasInfo] = useState(null);
  const [showPlacarForm, setShowPlacarForm] = useState(false);
  const [placarA, setPlacarA] = useState("");
  const [placarB, setPlacarB] = useState("");
  const [registrandoPlacar, setRegistrandoPlacar] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [editDados, setEditDados] = useState({});
  const [salvando, setSalvando] = useState(false);

  const token = localStorage.getItem("token");
  const usuario = JSON.parse(localStorage.getItem("usuario") || "{}");

  const atualizarParticipantes = async () => {
    const data = await buscarParticipantes(id);
    setVagasInfo({
      total_inscritos: data.total_inscritos,
      vagas_total: data.vagas_total,
      vagas_disponiveis: data.vagas_disponiveis,
    });
    setParticipantes(data.participantes || []);
    if (usuario.id) {
      const jaInscrito = (data.participantes || []).some(
        (p) => String(p.id) === String(usuario.id)
      );
      setInscrito(jaInscrito);
    }
  };

  useEffect(() => {
    const carregar = async () => {
      try {
        const data = await buscarEventoPorId(id);
        setEvento(data.evento);
        if (token) {
          await atualizarParticipantes();
        }
      } catch (err) {
        setErro(err.mensagem || "Erro ao carregar evento.");
      } finally {
        setLoading(false);
      }
    };
    carregar();
  }, [id]);

  const handleInscrever = async () => {
    setInscrevendo(true);
    setErro("");
    setMensagem("");
    try {
      const data = await inscreverParticipante(id);
      setMensagem(data.mensagem || "Inscrição realizada com sucesso!");
      await atualizarParticipantes();
    } catch (err) {
      setErro(err.mensagem || "Erro ao realizar inscrição.");
    } finally {
      setInscrevendo(false);
    }
  };

  const handleCancelarInscricao = async () => {
    if (!window.confirm("Tem certeza que deseja cancelar sua inscrição?")) return;
    setCancelando(true);
    setErro("");
    setMensagem("");
    try {
      await cancelarInscricao(id);
      setMensagem("Inscrição cancelada com sucesso.");
      await atualizarParticipantes();
    } catch (err) {
      setErro(err.mensagem || "Erro ao cancelar inscrição.");
    } finally {
      setCancelando(false);
    }
  };

  const handleRegistrarPlacar = async () => {
    const a = parseInt(placarA, 10);
    const b = parseInt(placarB, 10);
    if (placarA === "" || placarB === "" || isNaN(a) || isNaN(b) || a < 0 || b < 0) {
      setErro("Informe valores inteiros não negativos para ambos os times.");
      return;
    }
    setRegistrandoPlacar(true);
    setErro("");
    setMensagem("");
    try {
      const data = await registrarPlacar(id, a, b);
      setEvento((prev) => ({ ...prev, ...data.evento }));
      setMensagem(data.mensagem || "Placar registrado com sucesso!");
      setShowPlacarForm(false);
      setPlacarA("");
      setPlacarB("");
    } catch (err) {
      setErro(err.mensagem || "Erro ao registrar placar.");
    } finally {
      setRegistrandoPlacar(false);
    }
  };

  const handleAbrirEdicao = () => {
    setEditDados({
      titulo: evento.titulo,
      localidade: evento.localidade,
      esporte: evento.esporte,
      qtde_pessoas: evento.qtde_pessoas,
      dat_hora: formatarParaInput(evento.dat_hora),
    });
    setShowEditForm(true);
    setErro("");
    setMensagem("");
  };

  const handleSalvarEdicao = async () => {
    const qtde = Number(editDados.qtde_pessoas);
    if (!editDados.titulo.trim() || !editDados.localidade.trim() || !editDados.esporte.trim()) {
      setErro("Título, localidade e esporte são obrigatórios.");
      return;
    }
    if (!Number.isInteger(qtde) || qtde <= 0) {
      setErro("Quantidade de pessoas deve ser um número inteiro positivo.");
      return;
    }
    setSalvando(true);
    setErro("");
    setMensagem("");
    try {
      const data = await atualizarEvento(id, { ...editDados, qtde_pessoas: qtde });
      setEvento((prev) => ({ ...prev, ...data.evento }));
      setMensagem(data.mensagem || "Evento atualizado com sucesso!");
      setShowEditForm(false);
    } catch (err) {
      setErro(err.mensagem || "Erro ao atualizar evento.");
    } finally {
      setSalvando(false);
    }
  };

  const handleDeletar = async () => {
    if (!window.confirm("Tem certeza que deseja cancelar este evento?")) return;
    setDeletando(true);
    setErro("");
    try {
      await deletarEvento(id);
      navigate("/buscar-partida");
    } catch (err) {
      setErro(err.mensagem || "Erro ao cancelar evento.");
      setDeletando(false);
    }
  };

  if (loading) {
    return (
      <div className="detalhe-container">
        <Header />
        <p className="detalhe-feedback">Carregando...</p>
      </div>
    );
  }

  if (!evento) {
    return (
      <><Header/>
      <div className="detalhe-container">
        <p className="detalhe-feedback erro">{erro || "Evento não encontrado."}</p>
        <div style={{ textAlign: "center", marginTop: "20px" }}>
          <button className="btn-voltar" onClick={() => navigate("/buscar-partida")}>
            ← Voltar
          </button>
        </div>
      </div>
      </>
    );
  }

  const ehCriador = !!usuario.id && String(evento.criador_id) === String(usuario.id);
  const eventoLotado = vagasInfo && vagasInfo.vagas_disponiveis === 0;
  const eventoPassado = new Date(evento.dat_hora) < new Date();
  const placarRegistrado = evento.placar_time_a !== null && evento.placar_time_b !== null;
  const podeCriarPlacar = ehCriador && eventoPassado && !placarRegistrado;

  const textoVagas = token && vagasInfo
    ? `${vagasInfo.total_inscritos}/${vagasInfo.vagas_total} vagas preenchidas (${vagasInfo.vagas_disponiveis} disponíveis)`
    : evento.qtde_pessoas;

  return (
    <div className="detalhe-container">
      <Header />
      <div className="detalhe-box">
        <button className="btn-voltar" onClick={() => navigate("/buscar-partida")}>
          ← Voltar
        </button>

        <h1>{evento.titulo}</h1>

        {placarRegistrado && (
          <div className="placar-badge">
            Resultado: {evento.placar_time_a} x {evento.placar_time_b}
          </div>
        )}

        {erro && <p className="detalhe-feedback erro">{erro}</p>}
        {mensagem && <p className="detalhe-feedback sucesso">{mensagem}</p>}

        <div className="detalhe-info">
          <div className="detalhe-row">
            <span className="detalhe-label">Esporte</span>
            <span className="detalhe-valor">{evento.esporte}</span>
          </div>
          <div className="detalhe-row">
            <span className="detalhe-label">Localidade</span>
            <span className="detalhe-valor">{evento.localidade}</span>
          </div>
          <div className="detalhe-row">
            <span className="detalhe-label">Data e Hora</span>
            <span className="detalhe-valor">{formatarDataHora(evento.dat_hora)}</span>
          </div>
          <div className="detalhe-row">
            <span className="detalhe-label">Vagas</span>
            <span className="detalhe-valor">{textoVagas}</span>
          </div>
        </div>

        {token && participantes.length > 0 && (
          <div className="detalhe-participantes">
            <h3 className="participantes-titulo">Participantes</h3>
            <ul className="participantes-lista">
              {participantes.map((p) => (
                <li key={p.id} className="participante-item">
                  <div className="participante-avatar">
                    {p.foto_perfil
                      ? <img src={p.foto_perfil} alt={p.nome} className="participante-avatar-img" />
                      : <span>{(p.nome || "?")[0].toUpperCase()}</span>
                    }
                  </div>
                  <span>{p.nome} {p.sobrenome}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {token && (
          <div className="detalhe-acoes">
            {!ehCriador && eventoLotado && !inscrito && (
              <p className="detalhe-feedback erro">Evento lotado</p>
            )}

            {!ehCriador && !inscrito && (
              <button
                className="btn-inscrever"
                onClick={handleInscrever}
                disabled={inscrevendo || !!eventoLotado}
              >
                {inscrevendo ? "Inscrevendo..." : "Inscrever-se"}
              </button>
            )}

            {!ehCriador && inscrito && (
              <button
                className="btn-cancelar-evento"
                onClick={handleCancelarInscricao}
                disabled={cancelando}
              >
                {cancelando ? "Cancelando..." : "Cancelar Inscrição"}
              </button>
            )}

            {podeCriarPlacar && !showPlacarForm && !showEditForm && (
              <button
                className="btn-registrar-placar"
                onClick={() => setShowPlacarForm(true)}
              >
                Registrar Placar
              </button>
            )}

            {podeCriarPlacar && showPlacarForm && (
              <div className="placar-form">
                <div className="placar-inputs">
                  <div className="placar-input-group">
                    <label>Time A</label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={placarA}
                      onChange={(e) => setPlacarA(e.target.value)}
                      placeholder="0"
                    />
                  </div>
                  <span className="placar-vs">x</span>
                  <div className="placar-input-group">
                    <label>Time B</label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={placarB}
                      onChange={(e) => setPlacarB(e.target.value)}
                      placeholder="0"
                    />
                  </div>
                </div>
                <div className="placar-form-acoes">
                  <button
                    className="btn-inscrever"
                    onClick={handleRegistrarPlacar}
                    disabled={registrandoPlacar}
                  >
                    {registrandoPlacar ? "Salvando..." : "Confirmar"}
                  </button>
                  <button
                    className="btn-cancelar-evento"
                    onClick={() => { setShowPlacarForm(false); setErro(""); setPlacarA(""); setPlacarB(""); }}
                    disabled={registrandoPlacar}
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            )}

            {ehCriador && !showEditForm && !showPlacarForm && (
              <button
                className="btn-editar-evento"
                onClick={handleAbrirEdicao}
              >
                Editar Evento
              </button>
            )}

            {ehCriador && showEditForm && (
              <div className="edit-form">
                <p className="edit-form-titulo">Editar Evento</p>

                <div className="edit-campo">
                  <label>Título</label>
                  <input
                    type="text"
                    value={editDados.titulo || ""}
                    onChange={(e) => setEditDados((p) => ({ ...p, titulo: e.target.value }))}
                  />
                </div>
                <div className="edit-campo">
                  <label>Esporte</label>
                  <input
                    type="text"
                    value={editDados.esporte || ""}
                    onChange={(e) => setEditDados((p) => ({ ...p, esporte: e.target.value }))}
                  />
                </div>
                <div className="edit-campo">
                  <label>Localidade</label>
                  <input
                    type="text"
                    value={editDados.localidade || ""}
                    onChange={(e) => setEditDados((p) => ({ ...p, localidade: e.target.value }))}
                  />
                </div>
                <div className="edit-campo">
                  <label>Vagas</label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={editDados.qtde_pessoas || ""}
                    onChange={(e) => setEditDados((p) => ({ ...p, qtde_pessoas: e.target.value }))}
                  />
                </div>
                <div className="edit-campo">
                  <label>Data e Hora</label>
                  <input
                    type="datetime-local"
                    value={editDados.dat_hora || ""}
                    onChange={(e) => setEditDados((p) => ({ ...p, dat_hora: e.target.value }))}
                  />
                </div>

                <div className="edit-form-acoes">
                  <button
                    className="btn-inscrever"
                    onClick={handleSalvarEdicao}
                    disabled={salvando}
                  >
                    {salvando ? "Salvando..." : "Salvar"}
                  </button>
                  <button
                    className="btn-cancelar-evento"
                    onClick={() => { setShowEditForm(false); setErro(""); }}
                    disabled={salvando}
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            )}

            {ehCriador && !showEditForm && (
              <button
                className="btn-cancelar-evento"
                onClick={handleDeletar}
                disabled={deletando}
              >
                {deletando ? "Cancelando..." : "Cancelar Evento"}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default DetalheEvento;
