import { useState } from "react";
import "./Home.css";
import leftImage from "../../assets/neymar.webp";
import rightImage from "../../assets/treinador.jpg"
import { Navigate } from "react-router-dom";
import { useNavigate } from "react-router-dom";


const Home = () => {
  const navigate = useNavigate();
  const [hovered, setHovered] = useState(null);
  const [selected, setSelected] = useState(null);

  const handleLeftClick = () => {
    setSelected(selected === "left" ? null : "left");
  };

  const handleRightClick = () => {
    setSelected(selected === "right" ? null : "right");
  };

  const resetSelection = () => setSelected(null);


  return (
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
        <div className="overlay">
        </div>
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
        <div className="overlay">
        </div>
      </div>

      {selected === "left" && (
        <div className="side-menu right-menu" onClick={(e) => e.stopPropagation()}>
          <button className="menu-close" onClick={resetSelection}>✕</button>
          <h2>Jogador</h2>
          <ul>
            <li onClick={() => navigate('/buscar-partida')}>Buscar Partida</li>
            <li onClick={() => { console.log("Perfil"); resetSelection(); }}>Perfil</li>
            <li onClick={() => { console.log("Histórico de Partidas"); resetSelection(); }}>Histórico de Partidas</li>
          </ul>
        </div>
      )}

      {selected === "right" && (
        <div className="side-menu left-menu" onClick={(e) => e.stopPropagation()}>
          <button className="menu-close" onClick={resetSelection}>✕</button>
          <h2>Moderador</h2>
          <ul>
            <li onClick={() => navigate('/criar-partida') }>Criar Partida</li>
            <li onClick={() => { console.log("Partidas Criadas"); resetSelection(); }}>Partidas Criadas</li>
            <li onClick={() => { console.log("Avaliação de Jogadores"); resetSelection(); }}>Avaliação de Jogadores</li>
          </ul>
        </div>
      )}

      {/* FAIXA INFERIOR 
       <div className="bottom-bar">
        <div className="bar-left">BUSCAR PARTIDA</div>
        <div className="bar-right">CRIAR EVENTO</div>
      </div> */}
    </div>
  );
};


export default Home;