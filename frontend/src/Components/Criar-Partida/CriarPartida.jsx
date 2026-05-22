import { useState } from "react";
import "./CriarPartida.css";

const CriarPartida = () => {
  const [sport, setSport] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [isOpen, setIsOpen] = useState(false); // para controlar qual botão está ativo

  // Data mínima = hoje
  const today = new Date().toISOString().split("T")[0];

  const handleSubmit = (isOpenEvent) => {
    if (!sport || !date || !time) {
      alert("Por favor, preencha todos os campos!");
      return;
    }

    console.log("Partida Criada:", {
      sport,
      date,
      time,
      type: isOpenEvent ? "Aberta" : "Fechada"
    });

    alert(`Partida ${isOpenEvent ? "Aberta" : "Fechada"} criada com sucesso!`);
  };

  return (
    <div className="create-match-container">
      <div className="create-match-box">
        <h1>Criar Nova Partida</h1>

        {/* Esporte */}
        <div className="form-group">
          <label>Esporte</label>
          <select 
            value={sport} 
            onChange={(e) => setSport(e.target.value)}
            required
          >
            <option value="">Selecione o esporte</option>
            <option value="Futebol">Futebol</option>
            <option value="Vôlei">Vôlei</option>
            <option value="Beach Tennis">Beach Tennis</option>
            <option value="Basquete">Basquete</option>
            <option value="Handball">Handball</option>
          </select>
        </div>

        {/* Data */}
        <div className="form-group">
          <label>Data do Evento</label>
          <input 
            type="date" 
            value={date} 
            onChange={(e) => setDate(e.target.value)}
            min={today}
            required 
          />
        </div>

        {/* Horário */}
        <div className="form-group">
          <label>Horário</label>
          <input 
            type="time" 
            value={time} 
            onChange={(e) => setTime(e.target.value)}
            required 
          />
        </div>

        {/* Botões de Confirmação */}
        <div className="buttons-container">
          <button 
            className={`btn closed ${isOpen === false ? 'active' : ''}`}
            onClick={() => handleSubmit(false)}
          >
            Criar Partida Fechada<br />
            <span className="btn-subtitle">Só amigos podem entrar</span>
          </button>

          <button 
            className={`btn open ${isOpen === true ? 'active' : ''}`}
            onClick={() => handleSubmit(true)}
          >
            Criar Partida Aberta<br />
            <span className="btn-subtitle">Qualquer um pode entrar</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default CriarPartida;