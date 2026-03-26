import { useState } from "react";

export default function CadastroUsuario() {
  const [usuario, setUsuario] = useState({ nome: "", email: "", telefone: "" });
  const [mensagem, setMensagem] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUsuario({ ...usuario, [e.target.name]: e.target.value });
  };

  async function cadastrarUsuario(e: React.FormEvent) {
    e.preventDefault();
    setMensagem("");
    const res = await fetch("/api/create/usuarios", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(usuario),
    });
    const data = await res.json();
    setMensagem(data.mensagem);
  }

  return (
    <div style={{ maxWidth: 400, margin: "0 auto", fontFamily: "sans-serif" }}>
      <h1>Cadastro de Usuário</h1>
      <form onSubmit={cadastrarUsuario}>
        <input name="nome" placeholder="Nome" value={usuario.nome} onChange={handleChange} required /> <br />
        <input name="email" placeholder="Email" value={usuario.email} onChange={handleChange} required /> <br />
        <input name="telefone" placeholder="Telefone" value={usuario.telefone} onChange={handleChange} required /> <br />
        <button type="submit">Cadastrar</button>
      </form>
      {mensagem && <div style={{ background: "#eee", padding: 10, borderRadius: 4, marginTop: 10 }}>{mensagem}</div>}
    </div>
  );
}
