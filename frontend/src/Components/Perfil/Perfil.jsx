import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { buscarUsuarioPorId, atualizarUsuario } from "../../services/usuarioService";
import Header from "../Header/Header";
import "./Perfil.css";

const resizarImagem = (arquivo) =>
  new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(arquivo);
    img.onload = () => {
      const SIZE = 200;
      const canvas = document.createElement("canvas");
      canvas.width = SIZE;
      canvas.height = SIZE;
      const ctx = canvas.getContext("2d");
      const menor = Math.min(img.width, img.height);
      const sx = (img.width - menor) / 2;
      const sy = (img.height - menor) / 2;
      ctx.drawImage(img, sx, sy, menor, menor, 0, 0, SIZE, SIZE);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.82));
    };
    img.src = url;
  });

const Perfil = () => {
  const navigate = useNavigate();
  const usuarioLocal = JSON.parse(localStorage.getItem("usuario") || "{}");
  const fileInputRef = useRef(null);

  const [usuario, setUsuario] = useState(null);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState("");
  const [fotoPerfil, setFotoPerfil] = useState(null);
  const [salvandoFoto, setSalvandoFoto] = useState(false);

  const [showEdit, setShowEdit] = useState(false);
  const [editNome, setEditNome] = useState("");
  const [editSobrenome, setEditSobrenome] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [erroEdit, setErroEdit] = useState("");
  const [mensagemEdit, setMensagemEdit] = useState("");
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    if (!usuarioLocal.id) {
      setErro("Usuário não identificado.");
      setLoading(false);
      return;
    }
    const carregar = async () => {
      try {
        const data = await buscarUsuarioPorId(usuarioLocal.id);
        setUsuario({ ...data.usuario, email: usuarioLocal.email || "" });
        setFotoPerfil(data.usuario.foto_perfil || null);
      } catch (err) {
        setErro(err.mensagem || "Erro ao carregar perfil.");
      } finally {
        setLoading(false);
      }
    };
    carregar();
  }, []);

  const handleFotoChange = async (e) => {
    const arquivo = e.target.files?.[0];
    if (!arquivo) return;
    e.target.value = "";

    setSalvandoFoto(true);
    setErro("");
    try {
      const base64 = await resizarImagem(arquivo);
      await atualizarUsuario(usuarioLocal.id, { foto_perfil: base64 });
      setFotoPerfil(base64);
      const novoLocal = { ...usuarioLocal, foto_perfil: base64 };
      localStorage.setItem("usuario", JSON.stringify(novoLocal));
    } catch (err) {
      setErro("Erro ao salvar foto.");
    } finally {
      setSalvandoFoto(false);
    }
  };

  const handleRemoverFoto = async () => {
    setSalvandoFoto(true);
    setErro("");
    try {
      await atualizarUsuario(usuarioLocal.id, { foto_perfil: null });
      setFotoPerfil(null);
      const novoLocal = { ...usuarioLocal, foto_perfil: null };
      localStorage.setItem("usuario", JSON.stringify(novoLocal));
    } catch (err) {
      setErro("Erro ao remover foto.");
    } finally {
      setSalvandoFoto(false);
    }
  };

  const abrirEditar = () => {
    setEditNome(usuario.nome || "");
    setEditSobrenome(usuario.sobrenome || "");
    setEditEmail(usuario.email || "");
    setErroEdit("");
    setMensagemEdit("");
    setShowEdit(true);
  };

  const handleEditar = async (e) => {
    e.preventDefault();
    setErroEdit("");
    setMensagemEdit("");

    const dados = {};
    if (editNome !== usuario.nome) dados.nome = editNome;
    if (editSobrenome !== usuario.sobrenome) dados.sobrenome = editSobrenome;
    if (editEmail !== usuario.email) dados.email = editEmail;

    if (Object.keys(dados).length === 0) {
      setErroEdit("Nenhuma alteração detectada.");
      return;
    }

    setSalvando(true);
    try {
      const data = await atualizarUsuario(usuarioLocal.id, dados);
      const atualizado = { ...data.usuario };
      setUsuario(atualizado);
      const novoLocal = { ...usuarioLocal, ...atualizado };
      localStorage.setItem("usuario", JSON.stringify(novoLocal));
      setMensagemEdit("Perfil atualizado com sucesso!");
    } catch (err) {
      setErroEdit(err.mensagem || "Erro ao atualizar perfil.");
    } finally {
      setSalvando(false);
    }
  };

  const formatarData = (criado_em) => {
    if (!criado_em) return "—";
    return new Date(criado_em).toLocaleDateString("pt-BR");
  };

  if (loading) {
    return (
      <div className="perfil-container">
        <Header />
        <p className="perfil-status">Carregando...</p>
      </div>
    );
  }

  if (!usuario) {
    return (
      <div className="perfil-container">
        <Header />
        <p className="perfil-status erro">{erro || "Perfil não encontrado."}</p>
        <div style={{ textAlign: "center", marginTop: "20px" }}>
          <button className="perfil-btn-voltar" onClick={() => navigate("/home")}>
            ← Voltar
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
    <Header />
    <div className="perfil-container">
      <div className="perfil-box">
        <button className="perfil-btn-voltar" onClick={() => navigate("/home")}>
          ← Voltar
        </button>

        <div
          className={`perfil-avatar ${salvandoFoto ? "salvando" : ""}`}
          onClick={() => !salvandoFoto && fileInputRef.current?.click()}
          title="Alterar foto de perfil"
        >
          {fotoPerfil ? (
            <img src={fotoPerfil} alt="Foto de perfil" className="perfil-avatar-img" />
          ) : (
            <span className="perfil-avatar-letra">
              {(usuario.nome || "?")[0].toUpperCase()}
            </span>
          )}
          <div className="perfil-avatar-overlay">
            {salvandoFoto ? "..." : "📷"}
          </div>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          style={{ display: "none" }}
          onChange={handleFotoChange}
        />

        {fotoPerfil && (
          <button
            className="perfil-btn-remover-foto"
            onClick={handleRemoverFoto}
            disabled={salvandoFoto}
          >
            Remover foto
          </button>
        )}

        <h1 className="perfil-nome-titulo">
          {usuario.nome} {usuario.sobrenome}
        </h1>

        {erro && <p className="perfil-status erro">{erro}</p>}

        <div className="perfil-info">
          <div className="perfil-row">
            <span className="perfil-label">Nome</span>
            <span className="perfil-valor">{usuario.nome}</span>
          </div>
          <div className="perfil-row">
            <span className="perfil-label">Sobrenome</span>
            <span className="perfil-valor">{usuario.sobrenome}</span>
          </div>
          <div className="perfil-row">
            <span className="perfil-label">E-mail</span>
            <span className="perfil-valor">{usuario.email || "—"}</span>
          </div>
          <div className="perfil-row">
            <span className="perfil-label">Membro desde</span>
            <span className="perfil-valor">{formatarData(usuario.criado_em)}</span>
          </div>
        </div>

        <div className="perfil-acoes">
          <button className="perfil-btn-editar" onClick={abrirEditar}>
            Editar Perfil
          </button>
        </div>
      </div>

      {showEdit && (
        <div className="perfil-modal-overlay show" onClick={() => setShowEdit(false)}>
          <div className="perfil-modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="perfil-modal-close" onClick={() => setShowEdit(false)}>×</button>
            <h2>Editar Perfil</h2>

            {erroEdit && <p className="perfil-status erro">{erroEdit}</p>}
            {mensagemEdit && <p className="perfil-status sucesso">{mensagemEdit}</p>}

            <form onSubmit={handleEditar}>
              <div className="perfil-form-group">
                <label>Nome</label>
                <input
                  type="text"
                  value={editNome}
                  onChange={(e) => setEditNome(e.target.value)}
                  required
                />
              </div>
              <div className="perfil-form-group">
                <label>Sobrenome</label>
                <input
                  type="text"
                  value={editSobrenome}
                  onChange={(e) => setEditSobrenome(e.target.value)}
                  required
                />
              </div>
              <div className="perfil-form-group">
                <label>E-mail</label>
                <input
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="perfil-btn-salvar" disabled={salvando}>
                {salvando ? "Salvando..." : "Salvar Alterações"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
    </>
  );
};

export default Perfil;
