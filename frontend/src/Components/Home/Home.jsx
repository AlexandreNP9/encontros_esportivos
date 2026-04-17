import { useState } from "react";
import "./Home.css";
import leftImage from "../../assets/neymar.webp";
import rightImage from "../../assets/treinador.jpg"

const Home = () => {
  const [hovered, setHovered] = useState(null);

  const handleLeftClick = () => {
    console.log("🟢 Clicou no lado ESQUERDO");

  };

  const handleRightClick = () => {
    console.log("🔵 Clicou no lado DIREITO");

  };

  return (
    <div className={`split-screen ${hovered === "left" ? "left-hovered" : ""} ${hovered === "right" ? "right-hovered" : ""}`}>
      {/* === LADO ESQUERDO === */}
      <div
        className={`split-section left 
          ${hovered === "left" ? "hovered" : ""} 
          ${hovered === "right" ? "dimmed" : ""}`}
        onMouseEnter={() => setHovered("left")}
        onMouseLeave={() => setHovered(null)}
        onClick={handleLeftClick}
      >
        <img
          src={leftImage}
          alt="Lado Esquerdo"
          className="bg-image"
        />
        <div className="bottom-bar">
          <div className="bar-left">
            BUSCAR PARTIDA
          </div>
        </div>
      </div>

      {/* === LADO DIREITO === */}
      <div
        className={`split-section right 
          ${hovered === "right" ? "hovered" : ""} 
          ${hovered === "left" ? "dimmed" : ""}`}
        onMouseEnter={() => setHovered("right")}
        onMouseLeave={() => setHovered(null)}
        onClick={handleRightClick}

      >
        <img
          src={rightImage}
          alt="Lado Direito"
          className="bg-image"
        />
        <div className="bottom-bar">
          <div className="bar-right">
            CRIAR EVENTO
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;