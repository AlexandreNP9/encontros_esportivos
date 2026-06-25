import { useState, useEffect, useRef } from "react";
import "./Home.css";
import leftImage from "../../assets/neymar.webp";
import rightImage from "../../assets/treinador.jpg"
import { Navigate } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import Header from "../Header/Header";
import { buscarEventos, buscarParticipantes } from "../../services/eventoService";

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

const formatarDataCurta = (dat_hora) => {
  const d = new Date(dat_hora);
  return (
    d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }) +
    " às " +
    d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", hour12: false })
  );
};

const Home = () => {
  const navigate = useNavigate();
  const [hovered, setHovered] = useState(null);
  const [selected, setSelected] = useState(null);

  const [showSearch, setShowSearch] = useState(false);
  const [query, setQuery] = useState("");
  const [eventos, setEventos] = useState([]);
  const [loadingEventos, setLoadingEventos] = useState(false);
  const searchInputRef = useRef(null);

  const handleLeftClick = () => {
    setSelected(selected === "left" ? null : "left");
  };

  const handleRightClick = () => {
    setSelected(selected === "right" ? null : "right");
  };

  const resetSelection = () => setSelected(null);

  const openSearch = async () => {
    setShowSearch(true);
    if (eventos.length === 0) {
      setLoadingEventos(true);
      try {
        const data = await buscarEventos();
        const lista = data.eventos || [];

        const vagasResults = await Promise.all(
          lista.map((e) => buscarParticipantes(e.id).catch(() => null))
        );

        setEventos(
          lista.map((e, i) => ({ ...e, vagasInfo: vagasResults[i] || null }))
        );
      } catch {
        // falha silenciosa — lista fica vazia
      } finally {
        setLoadingEventos(false);
      }
    }
  };

  const closeSearch = () => {
    setShowSearch(false);
    setQuery("");
    setEventos([]);
  };

  useEffect(() => {
    if (showSearch && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [showSearch]);

  const filteredEventos = eventos.filter((e) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      e.titulo?.toLowerCase().includes(q) ||
      e.esporte?.toLowerCase().includes(q)
    );
  });

  return (
    <>
      <Header />

      {/* Overlay com blur leve */}
      <div
        className={`search-overlay ${showSearch ? "visible" : ""}`}
        onClick={closeSearch}
      />

      {/* Dropdown de busca */}
      <div className={`search-dropdown ${showSearch ? "open" : ""}`}>
        <div className="search-dropdown-header">
          <input
            ref={searchInputRef}
            type="text"
            className="search-input"
            placeholder="Nome do evento ou esporte..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button className="search-close-btn" onClick={closeSearch}>✕</button>
        </div>

        <div className="search-events-list">
          {loadingEventos && (
            <p className="search-feedback">Carregando...</p>
          )}
          {!loadingEventos && filteredEventos.length === 0 && (
            <p className="search-feedback">Nenhum evento encontrado.</p>
          )}
          {filteredEventos.map((evento) => (
            <div
              key={evento.id}
              className="search-event-item"
              onClick={() => { navigate(`/eventos/${evento.id}`); closeSearch(); }}
            >
              <span className="search-event-icon">{getSportIcon(evento.esporte)}</span>
              <div className="search-event-info">
                <p className="search-event-title">{evento.titulo}</p>
                <p className="search-event-meta">{evento.esporte} · {evento.localidade}</p>
                <p className="search-event-data">{formatarDataCurta(evento.dat_hora)}</p>
                <p className="search-event-vagas">
                  {evento.vagasInfo
                    ? `${evento.vagasInfo.total_inscritos}/${evento.vagasInfo.vagas_total} vagas preenchidas (${evento.vagasInfo.vagas_disponiveis} disponíveis)`
                    : `${evento.qtde_pessoas} vagas no total`}
                </p>
                {evento.vagasInfo?.participantes?.length > 0 && (
                  <div className="search-event-participantes">
                    {evento.vagasInfo.participantes.slice(0, 5).map((p) => (
                      <div
                        key={p.id}
                        className="search-part-avatar"
                        title={`${p.nome} ${p.sobrenome}`}
                      >
                        {p.foto_perfil
                          ? <img src={p.foto_perfil} alt={p.nome} className="search-part-avatar-img" />
                          : <span>{(p.nome || "?")[0].toUpperCase()}</span>
                        }
                      </div>
                    ))}
                    {evento.vagasInfo.participantes.length > 5 && (
                      <div className="search-part-avatar search-part-mais">
                        +{evento.vagasInfo.participantes.length - 5}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Botão de busca rápida */}
      <button
        className={`search-btn ${showSearch ? "active" : ""}`}
        onClick={showSearch ? closeSearch : openSearch}
        title="Buscar partidas"
      >
        🔎
      </button>

      <div className={`split-screen
  ${hovered === "left" ? "left-hovered" : ""}
  ${hovered === "right" ? "right-hovered" : ""}
  ${selected === "left" ? "left-selected" : ""}
  ${selected === "right" ? "right-selected" : ""}
  ${selected ? "selection-active" : ""}`}>
        <div
          className={`split-section left
          ${hovered === "left" ? "hovered" : ""}
          ${hovered === "right" ? "dimmed" : ""}
          ${selected === "right" ? "strongly-dimmed" : ""}
          ${selected === "left" ? "selected" : ""}`}
          onMouseEnter={() => !selected && setHovered("left")}
          onMouseLeave={() => !selected && setHovered(null)}
          onClick={handleLeftClick}
        >
          <img src={leftImage} alt="Neymar" className="bg-image" />
          <div className="overlay"></div>
        </div>

        <div
          className={`split-section right
          ${hovered === "right" ? "hovered" : ""}
          ${hovered === "left" ? "dimmed" : ""}
          ${selected === "left" ? "strongly-dimmed" : ""}
          ${selected === "right" ? "selected" : ""}`}
          onMouseEnter={() => !selected && setHovered("right")}
          onMouseLeave={() => !selected && setHovered(null)}
          onClick={handleRightClick}
        >
          <img src={rightImage} alt="Ancelotti" className="bg-image" />
          <div className="overlay"></div>
        </div>

        {selected === "left" && (
          <div className="side-menu right-menu" onClick={(e) => e.stopPropagation()}>
            <button className="menu-close" onClick={resetSelection}>✕</button>
            <h2>Jogador</h2>
            <ul>
              <li onClick={() => navigate('/buscar-partida')}>Buscar Partida</li>
              <li onClick={() => navigate('/perfil')}>Perfil</li>
              <li onClick={() => navigate('/historico')}>Histórico de Partidas</li>
            </ul>
          </div>
        )}

        {selected === "right" && (
          <div className="side-menu left-menu" onClick={(e) => e.stopPropagation()}>
            <button className="menu-close" onClick={resetSelection}>✕</button>
            <h2>Moderador</h2>
            <ul>
              <li onClick={() => navigate('/criar-partida')}>Criar Partida</li>
              <li onClick={() => navigate('/partidas-criadas')}>Partidas Criadas</li>
              <li onClick={() => navigate('/buscar-usuario')}>Buscar Jogadores</li>
            </ul>
          </div>
        )}
      </div>
    </>
  );
};

export default Home;
