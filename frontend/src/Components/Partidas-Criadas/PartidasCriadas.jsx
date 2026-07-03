import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { buscarEventosCriados, buscarParticipantes } from "../../services/eventoService";
import { buscarUsuarios } from "../../services/usuarioService";
import Header from "../Header/Header";
import "./PartidasCriadas.css";
import api from "../../services/api";

const getSportIcon = (esporte = "") => {
  const e = esporte.toLowerCase();
  if (e.includes("futebol")) return "⚽";
  if (e.includes("basquete") || e.includes("basketball")) return "🏀";
  if (e.includes("vôlei") || e.includes("volei") || e.includes("volleyball")) return "🏐";
  if (e.includes("tennis") || e.includes("tênis")) return "🎾";
  if (e.includes("handball")) return "🤾";
  if (e.includes("natação") || e.includes("natacao")) return "🏊";
  if (e.includes("ciclismo")) return "🚴";
  if (e.includes("corrida")) return "🏃";
  return "🏅";
};

const formatarDataHora = (dat_hora) => {
  const d = new Date(dat_hora);
  return {
    data: d.toLocaleDateString("pt-BR"),
    horario: d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", hour12: false }),
  };
};

const PartidasCriadas = () => {
  const navigate = useNavigate();
  const [partidas, setPartidas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState("");

  // Modal
  const [modalAberto, setModalAberto] = useState(false);
  const [eventoSelecionado, setEventoSelecionado] = useState(null);
  const [participantes, setParticipantes] = useState([]);
  const [busca, setBusca] = useState("");
  const [usuariosEncontrados, setUsuariosEncontrados] = useState([]);
  const [carregandoBusca, setCarregandoBusca] = useState(false);

  useEffect(() => {
    const carregar = async () => {
      try {
        const data = await buscarEventosCriados();
        setPartidas(data.eventos || []);
      } catch (err) {
        setErro(err.mensagem || "Erro ao carregar eventos.");
      } finally {
        setLoading(false);
      }
    };
    carregar();
  }, []);

  const abrirGerenciar = async (partida) => {
    setEventoSelecionado(partida);
    setModalAberto(true);
    setBusca("");
    setUsuariosEncontrados([]);

    // Busca participantes de forma segura
    try {
      const data = await buscarParticipantes(partida.id);
      setParticipantes(data.participantes || []);
    } catch {
      setParticipantes([]);
    }
  };

  const fecharModal = () => {
    setModalAberto(false);
    setEventoSelecionado(null);
    setParticipantes([]);
    setUsuariosEncontrados([]);
    setBusca("");
  };

  const handleBuscarUsuarios = async (termo) => {
    setBusca(termo);
    if (termo.length < 2) {
      setUsuariosEncontrados([]);
      return;
    }

    setCarregandoBusca(true);
    try {
      const data = await buscarUsuarios({ nome: termo });
      const idsInscritos = participantes.map(p => p.id);
      const filtrados = (data.usuarios || []).filter(u => !idsInscritos.includes(u.id));
      setUsuariosEncontrados(filtrados);
    } catch (err) {
      console.error(err);
    } finally {
      setCarregandoBusca(false);
    }
  };

const handleConvidar = async (usuario) => {
  if (!eventoSelecionado) return;

  try {
    // Usando a função do service (recomendado)
    await api.post(`/eventos/${eventoSelecionado.id}/participantes/adicionar`, {
      usuario_id: usuario.id
    });

    alert(`${usuario.nome} foi convidado com sucesso!`);

    const data = await buscarParticipantes(eventoSelecionado.id);
    setParticipantes(data.participantes || []);
    setUsuariosEncontrados(prev => prev.filter(u => u.id !== usuario.id));

  } catch (err) {
    console.error("Erro completo ao convidar:", err);
    const mensagem = err.response?.data?.mensagem || "Erro ao convidar usuário.";
    alert(mensagem);
  }
};

  if (loading) return <p className="criadas-feedback">Carregando...</p>;

  return (
    <>
      <Header />
      <div className="criadas-container">
        <div className="criadas-header">
          <button className="btn-voltar" onClick={() => navigate("/home")}>← Voltar</button>
          <h1>Partidas Criadas</h1>
          <p>Eventos que você organizou</p>
        </div>

        {erro && <p className="criadas-feedback erro">{erro}</p>}

        <div className="partidas-grid">
          {partidas.map((partida) => {
            const { data, horario } = formatarDataHora(partida.dat_hora);
            const vagasInfo = partida.vagasInfo;
            const part = vagasInfo?.participantes || [];

            return (
              <div key={partida.id} className="partida-card">
                <div className="card-header">
                  <span className="sport-icon">{getSportIcon(partida.esporte)}</span>
                  <span className="tipo-partida">{partida.esporte}</span>
                </div>

                <h2>{partida.titulo}</h2>

                <div className="info">
                  <p><strong>Data:</strong> {data}</p>
                  <p><strong>Horário:</strong> {horario}</p>
                  <p><strong>Local:</strong> {partida.localidade}</p>
                  <p><strong>Vagas:</strong>{" "}
                    {vagasInfo
                      ? `${vagasInfo.total_inscritos}/${vagasInfo.vagas_total} (${vagasInfo.vagas_disponiveis} disponíveis)`
                      : partida.qtde_pessoas}
                  </p>
                </div>

                {part.length > 0 && (
                  <div className="card-participantes">
                    {part.slice(0, 6).map((p) => (
                      <div key={p.id} className="card-part-avatar" title={`${p.nome} ${p.sobrenome}`}>
                        {p.foto_perfil 
                          ? <img src={p.foto_perfil} alt={p.nome} className="card-part-avatar-img" />
                          : <span>{(p.nome || "?")[0].toUpperCase()}</span>
                        }
                      </div>
                    ))}
                    {part.length > 6 && (
                      <div className="card-part-avatar card-part-mais">
                        +{part.length - 6}
                      </div>
                    )}
                  </div>
                )}

                <button 
                  className="btn-entrar"
                  onClick={() => abrirGerenciar(partida)}
                >
                  Gerenciar Evento
                </button>
              </div>
            );
          })}
        </div>

        {partidas.length === 0 && !erro && (
          <p className="no-matches">Você ainda não criou nenhum evento.</p>
        )}
      </div>

      {modalAberto && eventoSelecionado && (
  <div 
    className={`modal-overlay ${modalAberto ? 'show' : ''}`} 
    onClick={fecharModal}
  >
    <div className="modal-content" onClick={e => e.stopPropagation()}>
      <button className="close-btn" onClick={fecharModal}>×</button>

      <h2>Gerenciar: {eventoSelecionado.titulo}</h2>

      <div className="modal-section">
        <h4>Participantes ({participantes.length})</h4>
        {participantes.length > 0 ? (
          <ul>
            {participantes.map(p => (
              <li key={p.id}>{p.nome} {p.sobrenome}</li>
            ))}
          </ul>
        ) : (
          <p>Nenhum participante ainda.</p>
        )}
      </div>

      <div className="modal-section">
        <h4>Convidar Usuário</h4>
        <input
          type="text"
          placeholder="Buscar usuário pelo nome..."
          value={busca}
          onChange={(e) => handleBuscarUsuarios(e.target.value)}
        />

        {carregandoBusca && <p>Buscando...</p>}

        {usuariosEncontrados.length > 0 && (
          <div className="usuarios-lista">
            {usuariosEncontrados.map(usuario => (
              <div key={usuario.id} className="usuario-item">
                <span>{usuario.nome} {usuario.sobrenome}</span>
                <button 
                  className="btn-convidar"
                  onClick={() => handleConvidar(usuario)}
                >
                  Convidar
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  </div>
)}
    </>
  );
};

export default PartidasCriadas;