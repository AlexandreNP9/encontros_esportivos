import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { buscarEventos } from "../../services/eventoService";
import BotaoHome from "../BotaoHome/BotaoHome";
import "./BuscarPartida.css";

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

const BuscarPartida = () => {
  const navigate = useNavigate();
  const [partidas, setPartidas] = useState([]);
  const [filtroEsporte, setFiltroEsporte] = useState("");
  const [filtroLocalidade, setFiltroLocalidade] = useState("");
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState("");

  const carregarEventos = async (filtros = {}) => {
    setLoading(true);
    setErro("");
    try {
      const data = await buscarEventos(filtros);
      setPartidas(data.eventos || []);
    } catch (err) {
      setErro(err.mensagem || "Erro ao carregar eventos.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregarEventos();
  }, []);

  const handleBuscar = (e) => {
    e.preventDefault();
    const filtros = {};
    if (filtroEsporte.trim()) filtros.esporte = filtroEsporte.trim();
    if (filtroLocalidade.trim()) filtros.localidade = filtroLocalidade.trim();
    carregarEventos(filtros);
  };

  const handleLimpar = () => {
    setFiltroEsporte("");
    setFiltroLocalidade("");
    carregarEventos();
  };

  return (
    <div className="buscar-container">
      <BotaoHome />
      <div className="buscar-header">
        <h1>Buscar Partidas</h1>
        <p>Encontre eventos esportivos próximos a você</p>
      </div>

      <form className="buscar-filtros" onSubmit={handleBuscar}>
        <div className="filtro-field">
          <input
            type="text"
            placeholder="Esporte (ex: Futebol)"
            value={filtroEsporte}
            onChange={(e) => setFiltroEsporte(e.target.value)}
          />
        </div>
        <div className="filtro-field">
          <input
            type="text"
            placeholder="Localidade (ex: São Paulo)"
            value={filtroLocalidade}
            onChange={(e) => setFiltroLocalidade(e.target.value)}
          />
        </div>
        <button type="submit" className="btn-buscar">Buscar</button>
        <button type="button" className="btn-limpar" onClick={handleLimpar}>Limpar</button>
      </form>

      {erro && <p className="buscar-feedback erro">{erro}</p>}

      {loading ? (
        <p className="buscar-feedback">Carregando eventos...</p>
      ) : (
        <>
          <div className="partidas-grid">
            {partidas.map((partida) => {
              const { data, horario } = formatarDataHora(partida.dat_hora);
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
                    <p><strong>Vagas:</strong> {partida.qtde_pessoas}</p>
                  </div>

                  <button
                    className="btn-entrar"
                    onClick={() => navigate(`/eventos/${partida.id}`)}
                  >
                    Ver Detalhes
                  </button>
                </div>
              );
            })}
          </div>

          {partidas.length === 0 && (
            <p className="no-matches">Nenhuma partida disponível no momento.</p>
          )}
        </>
      )}
    </div>
  );
};

export default BuscarPartida;
