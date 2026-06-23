import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { buscarEventoPorId, deletarEvento, inscreverParticipante, cancelarInscricao, buscarParticipantes } from "../../services/eventoService";
import "./DetalheEvento.css";

const formatarDataHora = (dat_hora) => {
  const d = new Date(dat_hora);
  return d.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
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
        <p className="detalhe-feedback">Carregando...</p>
      </div>
    );
  }

  if (!evento) {
    return (
      <div className="detalhe-container">
        <p className="detalhe-feedback erro">{erro || "Evento não encontrado."}</p>
        <div style={{ textAlign: "center", marginTop: "20px" }}>
          <button className="btn-voltar" onClick={() => navigate("/buscar-partida")}>
            ← Voltar
          </button>
        </div>
      </div>
    );
  }

  const ehCriador = !!usuario.id && String(evento.criador_id) === String(usuario.id);
  const eventoLotado = vagasInfo && vagasInfo.vagas_disponiveis === 0;

  const textoVagas = token && vagasInfo
    ? `${vagasInfo.total_inscritos}/${vagasInfo.vagas_total} vagas preenchidas (${vagasInfo.vagas_disponiveis} disponíveis)`
    : evento.qtde_pessoas;

  return (
    <div className="detalhe-container">
      <div className="detalhe-box">
        <button className="btn-voltar" onClick={() => navigate("/buscar-partida")}>
          ← Voltar
        </button>

        <h1>{evento.titulo}</h1>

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
                  {p.nome} {p.sobrenome}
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

            {ehCriador && (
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
