import "./App.css";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Login from "./Components/Login/Login";
import Home from "./Components/Home/Home";
import CriarPartida from "./Components/Criar-Partida/CriarPartida";
import BuscarPartida from "./Components/Buscar-Partida/BuscarPartida";

function App() {
  return (
    <Router>
      <Routes>
        {/* Página inicial redireciona para login */}
        <Route path="/" element={<Navigate to="/login" replace />} />

        {/* Login envolto no div.App para ter o fundo */}
        <Route path="/login" element={<div className="App"><Login /></div>} />

        {/* Home após o login */}
        <Route path="/home" element={<Home />} />

        <Route path="/buscar-partida" element={<BuscarPartida />} />
        <Route path="/criar-partida" element={<CriarPartida />} />
      </Routes>
    </Router>
  );
}

export default App;
