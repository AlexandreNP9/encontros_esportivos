import { useState, useEffect } from "react";
import "./BuscarPartida.css";

const BuscarPartida = () => {
  // Mock de partidas (depois você vai puxar da API ou Context)
  const [partidas, setPartidas] = useState([
    {
      id: 1,
      esporte: "Futebol",
      data: "2026-05-28",
      horario: "19:30",
      tipo: "Aberta",
      local: "Quadra do JK",
      jogadores: 12,
    },
    {
      id: 2,
      esporte: "Basquete",
      data: "2026-05-29",
      horario: "20:00",
      tipo: "Fechada",
      local: "Ginásio UTFR",
      jogadores: 8,
    },
    {
      id: 3,
      esporte: "Beach Tennis",
      data: "2026-05-30",
      horario: "17:00",
      tipo: "Aberta",
      local: "Não sei onde tem Beach Tennis nessa cidade",
      jogadores: 6,
    },
  ]);

  const getSportIcon = (esporte) => {
    switch (esporte) {
      case "Futebol": return "⚽";
      case "Basquete": return "🏀";
      case "Vôlei": return "🏐";
      case "Beach Tennis": return "🎾";
      case "Handball": return "🤾";
      default: return "🏅";
    }
  };

  return (
    <div className="buscar-container">
      <div className="buscar-header">
        <h1>Buscar Partidas</h1>
      </div>

      <div className="partidas-grid">
        {partidas.map((partida) => (
          <div key={partida.id} className="partida-card">
            <div className="card-header">
              <span className="sport-icon">{getSportIcon(partida.esporte)}</span>
              <span className="tipo-partida">{partida.tipo}</span>
            </div>

            <h2>{partida.esporte}</h2>
            
            <div className="info">
              <p><strong>Data:</strong> {new Date(partida.data).toLocaleDateString('pt-BR')}</p>
              <p><strong>Horário:</strong> {partida.horario}</p>
              <p><strong>Local:</strong> {partida.local}</p>
              <p><strong>Jogadores:</strong> {partida.jogadores} / 20</p>
            </div>

            <button className="btn-entrar">Entrar na Partida</button>
          </div>
        ))}
      </div>

      {partidas.length === 0 && (
        <p className="no-matches">Nenhuma partida disponível no momento.</p>
      )}
    </div>
  );
};

export default BuscarPartida;