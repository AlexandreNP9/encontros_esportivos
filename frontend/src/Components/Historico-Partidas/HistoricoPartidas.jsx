import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { buscarEventosParticipando, buscarParticipantes } from "../../services/eventoService";
import Header from "../Header/Header";
import "./HistoricoPartidas.css";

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

const HistoricoPartidas = () => {
  const navigate = useNavigate();
  const [partidas, setPartidas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    const carregar = async () => {
      try {
        const data = await buscarEventosParticipando();
        const lista = data.eventos || [];

        const vagasResults = await Promise.all(
          lista.map((e) => buscarParticipantes(e.id).catch(() => null))
        );

        setPartidas(
          lista.map((e, i) => ({ ...e, vagasInfo: vagasResults[i] || null }))
        );
      } catch (err) {
        setErro(err.mensagem || "Erro ao carregar seu histórico.");
      } finally {
        setLoading(false);
      }
    };
    carregar();
  }, []);

  return (
    <>
    <Header/>
    <div className="historico-container">
      <div className="historico-header">
        <button className="btn-voltar" onClick={() => navigate("/home")}>
          ← Voltar
        </button>
        <h1>Histórico de Partidas</h1>
        <p>Partidas em que você participou</p>
      </div>

      {erro && <p className="historico-feedback erro">{erro}</p>}

      {loading ? (
        <p className="historico-feedback">Carregando seu histórico...</p>
      ) : (
        <>
          <div className="partidas-grid">
            {partidas.map((partida) => {
              const { data, horario } = formatarDataHora(partida.dat_hora);
              const ehPassado = new Date(partida.dat_hora) < new Date();
              const vagasInfo = partida.vagasInfo;
              const participantes = vagasInfo?.participantes || [];
              return (
                <div key={partida.id} className="partida-card">
                  <div className="card-header">
                    <span className="sport-icon">{getSportIcon(partida.esporte)}</span>
                    <div className="card-badges">
                      <span className="tipo-partida">{partida.esporte}</span>
                      <span className={`status-badge ${ehPassado ? "realizado" : "agendado"}`}>
                        {ehPassado
                          ? partida.placar_time_a !== null && partida.placar_time_b !== null
                            ? `Realizado: ${partida.placar_time_a} x ${partida.placar_time_b}`
                            : "Realizado"
                          : "Agendado"}
                      </span>
                    </div>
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

                  {participantes.length > 0 && (
                    <div className="card-participantes">
                      {participantes.slice(0, 6).map((p) => (
                        <div key={p.id} className="card-part-avatar" title={`${p.nome} ${p.sobrenome}`}>
                          {p.foto_perfil
                            ? <img src={p.foto_perfil} alt={p.nome} className="card-part-avatar-img" />
                            : <span>{(p.nome || "?")[0].toUpperCase()}</span>
                          }
                        </div>
                      ))}
                      {participantes.length > 6 && (
                        <div className="card-part-avatar card-part-mais">
                          +{participantes.length - 6}
                        </div>
                      )}
                    </div>
                  )}

                  <button
                    className="btn-entrar"
                    onClick={() => navigate(`/eventos/${partida.id}`)}
                  >
                    Ver Evento
                  </button>
                </div>
              );
            })}
          </div>

          {partidas.length === 0 && !erro && (
            <p className="no-matches">Você ainda não participou de nenhuma partida.</p>
          )}
        </>
      )}
    </div>
    </>
  );
};

export default HistoricoPartidas;
