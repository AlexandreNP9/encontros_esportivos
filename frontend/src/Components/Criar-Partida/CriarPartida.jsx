import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { criarEvento } from "../../services/eventoService";
import BotaoHome from "../BotaoHome/BotaoHome";
import "./CriarPartida.css";

const CriarPartida = () => {
  const navigate = useNavigate();
  const [titulo, setTitulo] = useState("");
  const [sport, setSport] = useState("");
  const [localidade, setLocalidade] = useState("");
  const [qtdePessoas, setQtdePessoas] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [erro, setErro] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [loading, setLoading] = useState(false);

  const handleDateChange = (e) => {
    let v = e.target.value.replace(/\D/g, "");
    if (v.length > 2) v = v.slice(0, 2) + "/" + v.slice(2);
    if (v.length > 5) v = v.slice(0, 5) + "/" + v.slice(5);
    setDate(v.slice(0, 10));
  };

  const handleTimeChange = (e) => {
    let v = e.target.value.replace(/\D/g, "");
    if (v.length > 2) v = v.slice(0, 2) + ":" + v.slice(2);
    setTime(v.slice(0, 5));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro("");
    setMensagem("");

    if (!titulo || !sport || !localidade || !qtdePessoas || !date || !time) {
      setErro("Por favor, preencha todos os campos.");
      return;
    }

    const partesData = date.split("/");
    if (partesData.length !== 3 || partesData[0].length !== 2 || partesData[1].length !== 2 || partesData[2].length !== 4) {
      setErro("Data inválida. Use o formato DD/MM/AAAA.");
      return;
    }
    const [dia, mes, ano] = partesData;
    const isoDate = `${ano}-${mes}-${dia}`;

    const partesTime = time.split(":");
    if (partesTime.length !== 2 || partesTime[0].length !== 2 || partesTime[1].length !== 2) {
      setErro("Horário inválido. Use o formato HH:MM.");
      return;
    }
    const hh = Number(partesTime[0]);
    const mm = Number(partesTime[1]);
    if (hh < 0 || hh > 23 || mm < 0 || mm > 59) {
      setErro("Horário inválido.");
      return;
    }

    const dat_hora = `${isoDate}T${time}:00`;
    if (isNaN(new Date(dat_hora).getTime())) {
      setErro("Data inválida.");
      return;
    }
    if (new Date(dat_hora) <= new Date()) {
      setErro("A data e hora do evento devem ser no futuro.");
      return;
    }

    const usuario = JSON.parse(localStorage.getItem("usuario") || "{}");


    setLoading(true);
    try {
      await criarEvento({
        titulo,
        esporte: sport,
        localidade,
        qtde_pessoas: Number(qtdePessoas),
        dat_hora,
        criador_id: usuario.id,
      });
      setMensagem("Evento criado com sucesso!");
      setTitulo("");
      setSport("");
      setLocalidade("");
      setQtdePessoas("");
      setDate("");
      setTime("");
    } catch (err) {
      setErro(err.mensagem || "Erro ao criar evento.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-match-container">
      <BotaoHome />
      <div className="create-match-box">
        <button className="btn-voltar-criar" onClick={() => navigate("/home")}>
          ← Voltar
        </button>

        <h1>Criar Nova Partida</h1>

        {erro && <p className="criar-feedback erro">{erro}</p>}
        {mensagem && <p className="criar-feedback sucesso">{mensagem}</p>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Título</label>
            <input
              type="text"
              placeholder="Ex: Pelada do Bairro"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              required
            />
          </div>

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

          <div className="form-group">
            <label>Localidade</label>
            <input
              type="text"
              placeholder="Ex: Quadra do Parque, São Paulo"
              value={localidade}
              onChange={(e) => setLocalidade(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Vagas (número de pessoas)</label>
            <input
              type="number"
              placeholder="Ex: 20"
              min="1"
              value={qtdePessoas}
              onChange={(e) => setQtdePessoas(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Data do Evento</label>
            <input
              type="text"
              placeholder="DD/MM/AAAA"
              value={date}
              onChange={handleDateChange}
              maxLength={10}
              inputMode="numeric"
            />
          </div>

          <div className="form-group">
            <label>Horário</label>
            <input
              type="text"
              placeholder="HH:MM"
              value={time}
              onChange={handleTimeChange}
              maxLength={5}
              inputMode="numeric"
            />
          </div>

          <div className="buttons-container">
            <button type="submit" className="btn open" disabled={loading}>
              {loading ? "Criando..." : "Criar Evento"}
              <span className="btn-subtitle">Qualquer um pode entrar</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CriarPartida;
