import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { criarEvento } from "../../services/eventoService";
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

  const today = new Date().toISOString().split("T")[0];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro("");
    setMensagem("");

    if (!titulo || !sport || !localidade || !qtdePessoas || !date || !time) {
      setErro("Por favor, preencha todos os campos.");
      return;
    }

    const usuario = JSON.parse(localStorage.getItem("usuario") || "{}");
    const dat_hora = `${date}T${time}:00`;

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
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              min={today}
              required
            />
          </div>

          <div className="form-group">
            <label>Horário</label>
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              required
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
