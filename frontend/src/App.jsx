import "./App.css";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Login from "./Components/Login/Login";
import Home from "./Components/Home/Home";
import CriarPartida from "./Components/Criar-Partida/CriarPartida";
import BuscarPartida from "./Components/Buscar-Partida/BuscarPartida";
import DetalheEvento from "./Components/DetalheEvento/DetalheEvento";
import Perfil from "./Components/Perfil/Perfil";
import BuscarUsuario from "./Components/Buscar-Usuario/BuscarUsuario";
import PartidasCriadas from "./Components/Partidas-Criadas/PartidasCriadas";
import HistoricoPartidas from "./Components/Historico-Partidas/HistoricoPartidas";

const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem("token");
  if (!token) return <Navigate to="/login" replace />;
  return children;
};

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<div className="App"><Login /></div>} />
        <Route path="/home" element={<ProtectedRoute><Home /></ProtectedRoute>} />
        <Route path="/buscar-partida" element={<ProtectedRoute><BuscarPartida /></ProtectedRoute>} />
        <Route path="/criar-partida" element={<ProtectedRoute><CriarPartida /></ProtectedRoute>} />
        <Route path="/eventos/:id" element={<ProtectedRoute><DetalheEvento /></ProtectedRoute>} />
        <Route path="/perfil" element={<ProtectedRoute><Perfil /></ProtectedRoute>} />
        <Route path="/buscar-usuario" element={<ProtectedRoute><BuscarUsuario /></ProtectedRoute>} />
        <Route path="/partidas-criadas" element={<ProtectedRoute><PartidasCriadas /></ProtectedRoute>} />
        <Route path="/historico" element={<ProtectedRoute><HistoricoPartidas /></ProtectedRoute>} />
      </Routes>
    </Router>
  );
}

export default App;
