

import { useState } from "react";

export default function Home() {
  // States para formulários
  const [emprestimo, setEmprestimo] = useState({ usuarioId: "", livrosIds: "" });
  const [devolucao, setDevolucao] = useState({ emprestimoId: "", livrosIds: "" });
  const [mensagem, setMensagem] = useState("");

  // Handlers
  const handleEmprestimo = (e) => setEmprestimo({ ...emprestimo, [e.target.name]: e.target.value });
  const handleDevolucao = (e) => setDevolucao({ ...devolucao, [e.target.name]: e.target.value });

  // Funções de submit
  async function realizarEmprestimo(e) {
    e.preventDefault();
    setMensagem("");
    const livrosIdsArr = emprestimo.livrosIds.split(",").map((id) => id.trim()).filter(Boolean);
    const res = await fetch("/api/emprestar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ usuarioId: emprestimo.usuarioId, livrosIds: livrosIdsArr }),
    });
    const data = await res.json();
    setMensagem(data.mensagem);
  }

  async function realizarDevolucao(e) {
    e.preventDefault();
    setMensagem("");
    const livrosIdsArr = devolucao.livrosIds.split(",").map((id) => id.trim()).filter(Boolean);
    const res = await fetch("/api/devolver", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ emprestimoId: devolucao.emprestimoId, livrosIds: livrosIdsArr }),
    });
    const data = await res.json();
    setMensagem(data.mensagem);
  }

  return (
    <div style={{ maxWidth: 600, margin: "0 auto", fontFamily: "sans-serif" }}>
      <h1>Sistema Biblioteca - Empréstimo e Devolução</h1>

      <h2>Realizar Empréstimo</h2>
      <form onSubmit={realizarEmprestimo} style={{ marginBottom: 20 }}>
        <input name="usuarioId" placeholder="ID do Usuário" value={emprestimo.usuarioId} onChange={handleEmprestimo} required /> <br />
        <input name="livrosIds" placeholder="IDs dos Livros (separados por vírgula)" value={emprestimo.livrosIds} onChange={handleEmprestimo} required /> <br />
        <button type="submit">Emprestar</button>
      </form>

      <h2>Realizar Devolução</h2>
      <form onSubmit={realizarDevolucao} style={{ marginBottom: 20 }}>
        <input name="emprestimoId" placeholder="ID do Empréstimo" value={devolucao.emprestimoId} onChange={handleDevolucao} required /> <br />
        <input name="livrosIds" placeholder="IDs dos Livros a Devolver (separados por vírgula)" value={devolucao.livrosIds} onChange={handleDevolucao} required /> <br />
        <button type="submit">Devolver</button>
      </form>

      {mensagem && <div style={{ background: "#eee", padding: 10, borderRadius: 4 }}>{mensagem}</div>}
    </div>
  );
}
