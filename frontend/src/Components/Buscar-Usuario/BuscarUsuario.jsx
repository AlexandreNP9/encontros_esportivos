import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { buscarUsuarios } from "../../services/usuarioService";
import Header from "../Header/Header";
import "./BuscarUsuario.css";

const BuscarUsuario = () => {
  const navigate = useNavigate();
  const [filtroNome, setFiltroNome] = useState("");
  const [filtroSobrenome, setFiltroSobrenome] = useState("");
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState("");
  const [buscaFeita, setBuscaFeita] = useState(false);

  const handleBuscar = async (e) => {
    e.preventDefault();
    setErro("");
    setBuscaFeita(true);
    setLoading(true);

    const filtros = {};
    if (filtroNome.trim()) filtros.nome = filtroNome.trim();
    if (filtroSobrenome.trim()) filtros.sobrenome = filtroSobrenome.trim();

    try {
      const data = await buscarUsuarios(filtros);
      setUsuarios(data.usuarios || []);
    } catch (err) {
      setErro(err.mensagem || "Erro ao buscar usuários.");
    } finally {
      setLoading(false);
    }
  };

  const handleLimpar = () => {
    setFiltroNome("");
    setFiltroSobrenome("");
    setUsuarios([]);
    setErro("");
    setBuscaFeita(false);
  };

  const getIniciais = (nome, sobrenome) => {
    const n = (nome || "?")[0].toUpperCase();
    const s = (sobrenome || "?")[0].toUpperCase();
    return `${n}${s}`;
  };

  return (
    <>
    <Header/>
    <div className="buscar-usuario-container">
      <div className="buscar-usuario-header">
        <button className="bu-btn-voltar" onClick={() => navigate("/home")}>
          ← Voltar
        </button>
        <h1>Buscar Jogadores</h1>
        <p>Encontre outros usuários pelo nome ou sobrenome</p>
      </div>

      <form className="bu-filtros" onSubmit={handleBuscar}>
        <div className="bu-filtro-field">
          <input
            type="text"
            placeholder="Nome"
            value={filtroNome}
            onChange={(e) => setFiltroNome(e.target.value)}
          />
        </div>
        <div className="bu-filtro-field">
          <input
            type="text"
            placeholder="Sobrenome"
            value={filtroSobrenome}
            onChange={(e) => setFiltroSobrenome(e.target.value)}
          />
        </div>
        <button type="submit" className="bu-btn-buscar">Buscar</button>
        <button type="button" className="bu-btn-limpar" onClick={handleLimpar}>
          Limpar
        </button>
      </form>

      {erro && <p className="bu-feedback erro">{erro}</p>}

      {loading && <p className="bu-feedback">Buscando usuários...</p>}

      {!loading && buscaFeita && (
        <>
          {usuarios.length > 0 ? (
            <div className="bu-grid">
              {usuarios.map((u) => (
                <div key={u.id} className="bu-card">
                  <div className="bu-avatar">
                    {u.foto_perfil
                      ? <img src={u.foto_perfil} alt={u.nome} className="bu-avatar-img" />
                      : getIniciais(u.nome, u.sobrenome)
                    }
                  </div>
                  <div className="bu-dados">
                    <p className="bu-nome">
                      {u.nome} {u.sobrenome}
                    </p>
                    <p className="bu-email">{u.email}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="bu-feedback">Nenhum usuário encontrado.</p>
          )}
        </>
      )}
    </div>
    </>
  );
};

export default BuscarUsuario;
