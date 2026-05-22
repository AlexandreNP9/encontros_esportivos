import "./App.css";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./Components/Login/Login";
import Home from "./Components/Home/Home";
import CriarPartida from "./Components/Criar-Partida/CriarPartida";
import BuscarPartida from "./Components/Buscar-Partida/BuscarPartida";

function App() {
  return (
    <Router>
          <Routes>
            <Route path="/" element={<Home />} />

            <Route path="/buscar-partida" element={<BuscarPartida />} />

            <Route path="/login" element={<Login />} />

            <Route path="/criar-partida" element={<CriarPartida />} />

          </Routes>
    </Router>
  );
}

export default App;
