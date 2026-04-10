import { useState } from "react";
import { FaUser, FaLock, FaTimes } from "react-icons/fa"; 
import "./Login.css";

const Login = () => {

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [showRegister, setShowRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [passwordReg, setPasswordReg] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleLogin = (event) => {
    event.preventDefault();
    console.log("Dados de Login:", { username, password });
  };

  const handleRegister = (event) => {
    event.preventDefault();
    if (passwordReg !== confirmPassword) {
      alert("As senhas não coincidem!");
      return;
    }
    console.log("Dados de Cadastro:", { name, email, passwordReg });
    setShowRegister(false);
  };

  return (
    <>
      {/* ==================== LOGIN (não mudou nada) ==================== */}
      <div className="container">
        <form onSubmit={handleLogin}>
          <h1>Seja Bem-vindo</h1>

          <div className="input-field">
            <input
              type="text"
              placeholder="E-mail"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
            <FaUser className="icon" />
          </div>

          <div className="input-field">
            <input
              type="password"
              placeholder="Senha"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <FaLock className="icon" />
          </div>

          <div className="recall-forget">
            <label>
              <input type="checkbox" />
              Lembre de mim
            </label>
            <a href="#">Esqueceu sua senha?</a>
          </div>

          <button type="submit">Login</button>

          <div className="signup-link">
            <p>
              Não tem uma conta?{" "}
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  setShowRegister(true);
                }}
              >
                Registar
              </a>
            </p>
          </div>
        </form>
      </div>

      {/* ==================== MODAL DE CADASTRO (atualizado) ==================== */}
      {showRegister && (
        <div
          className={`modal-overlay ${showRegister ? "show" : ""}`}
          onClick={() => setShowRegister(false)} 
        >
          <div
            className="modal-content container" 
            onClick={(e) => e.stopPropagation()} 
          >


            <form onSubmit={handleRegister}>
              <h1>Criar Conta</h1>

              <div className="input-field">
                <input
                  type="text"
                  placeholder="Nome completo"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
                <FaUser className="icon" />
              </div>

              <div className="input-field">
                <input
                  type="email"
                  placeholder="E-mail"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <FaUser className="icon" />
              </div>

              <div className="input-field">
                <input
                  type="password"
                  placeholder="Senha"
                  required
                  value={passwordReg}
                  onChange={(e) => setPasswordReg(e.target.value)}
                />
                <FaLock className="icon" />
              </div>

              <div className="input-field">
                <input
                  type="password"
                  placeholder="Confirmar senha"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
                <FaLock className="icon" />
              </div>

              <button type="submit">Cadastrar</button>

              <div className="signup-link" style={{ marginTop: "20px" }}>
                <p>
                  Já tem uma conta?{" "}
                  <a
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      setShowRegister(false);
                    }}
                  >
                    Fazer login
                  </a>
                </p>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default Login;