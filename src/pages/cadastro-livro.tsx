import { useState } from "react";

export default function CadastroLivro() {
  const [livro, setLivro] = useState({ titulo: "", autor: "", genero: "", quantidade: 1 });
  const [mensagem, setMensagem] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLivro({ ...livro, [e.target.name]: e.target.value });
  };

  async function cadastrarLivro(e: React.FormEvent) {
    e.preventDefault();
    setMensagem("");
    const res = await fetch("/api/create/livros", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...livro, quantidade: Number(livro.quantidade) }),
    });
    const data = await res.json();
    setMensagem(data.mensagem);
  }

  return (
    <div style={{ maxWidth: 400, margin: "0 auto", fontFamily: "sans-serif" }}>
      <h1>Cadastro de Livro</h1>
      <form onSubmit={cadastrarLivro}>
        <input name="titulo" placeholder="Título" value={livro.titulo} onChange={handleChange} required /> <br />
        <input name="autor" placeholder="Autor" value={livro.autor} onChange={handleChange} required /> <br />
        <input name="genero" placeholder="Gênero" value={livro.genero} onChange={handleChange} required /> <br />
        <input name="quantidade" type="number" min="1" placeholder="Quantidade" value={livro.quantidade} onChange={handleChange} required /> <br />
        <button type="submit">Cadastrar</button>
      </form>
      {mensagem && <div style={{ background: "#eee", padding: 10, borderRadius: 4, marginTop: 10 }}>{mensagem}</div>}
    </div>
  );
}
