import { useNavigate } from "react-router-dom";
import "./BotaoHome.css";

const BotaoHome = () => {
  const navigate = useNavigate();
  return (
    <button className="btn-home" onClick={() => navigate("/home")} title="Página inicial">
      🏟️
    </button>
  );
};

export default BotaoHome;
