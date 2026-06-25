import { useNavigate } from "react-router-dom";
import { logout } from "../../services/authService";
import "./Header.css";

const Header = () => {
  const navigate = useNavigate();
  const usuario = JSON.parse(localStorage.getItem("usuario") || "{}");

  const handleLogout = async () => {
    try {
      await logout();
    } catch {
      localStorage.removeItem("token");
      localStorage.removeItem("usuario");
    }
    navigate("/login");
  };

  return (
    <header className="app-header">
      <button className="header-home-btn" onClick={() => navigate("/home")}>
        🏟️ Início
      </button>
      {usuario.nome && (
        <span className="header-usuario">Olá, {usuario.nome}</span>
      )}
      <button className="header-logout-btn" onClick={handleLogout}>
        Sair
      </button>
    </header>
  );
};

export default Header;
