import { useNavigate } from "react-router-dom";

function Login() {
    const navigate = useNavigate();

    function login(){
        navigate("/products");
    }
  return (
    <div className="login-container">
      <div className="login-card">
        <h1 className="login-title">Bem-vindo</h1>
        
        <div className="login-form">
          <div className="input-group">
            <label htmlFor="username">Usuário</label>
            <input 
              type="text" 
              id="username" 
              placeholder="Digite seu usuário" 
              autoComplete="off"
            />
          </div>

          <div className="input-group">
            <label htmlFor="password">Senha</label>
            <input 
              type="password" 
              id="password" 
              placeholder="Digite sua senha" 
            />
          </div>

          <button type="button" 
            className="login-button"
            onClick={login}
            >
            Entrar
          </button>
        </div>
      </div>
    </div>
  );
}

export default Login;