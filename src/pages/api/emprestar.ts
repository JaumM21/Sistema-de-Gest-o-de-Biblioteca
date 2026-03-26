import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

const filePath = path.join(process.cwd(), 'src', 'pages', 'api', 'bd.json');

export default function handler(req, res) {
	if (req.method !== 'POST') {
		return res.status(405).json({ mensagem: 'Método não permitido' });
	}

	const { usuarioId, livrosIds } = req.body;
	if (!usuarioId || !Array.isArray(livrosIds) || livrosIds.length === 0) {
		return res.status(400).json({ mensagem: 'usuarioId e livrosIds são obrigatórios.' });
	}

	const jsonData = fs.readFileSync(filePath, 'utf-8');
	const parsed = JSON.parse(jsonData);
	const usuarios = parsed.usuarios || [];
	const livros = parsed.livros || [];
	const emprestimos = parsed.emprestimos || [];

	// Verifica se o usuário existe
	const usuario = usuarios.find(u => u.id === usuarioId);
	if (!usuario) {
		return res.status(400).json({ mensagem: 'Usuário não encontrado.' });
	}

	// Verifica se todos os livros existem e se há unidades disponíveis
	const livrosEmprestados = [];
	for (const livroId of livrosIds) {
		const livro = livros.find(l => l.id === livroId);
		if (!livro) {
			return res.status(400).json({ mensagem: `Livro com id ${livroId} não encontrado.` });
		}
		if (livro.quantidade <= livro.qtdEmprestados) {
			return res.status(400).json({ mensagem: `Livro '${livro.titulo}' não possui unidades disponíveis.` });
		}
		livrosEmprestados.push(livro);
	}

	// Atualiza qtdEmprestados dos livros
	for (const livro of livrosEmprestados) {
		livro.qtdEmprestados += 1;
	}

	// Cria o empréstimo
	const novoEmprestimo = {
		id: uuidv4(),
		usuarioId,
		livrosIds,
		dataEmprestimo: new Date().toISOString(),
		status: 'ativo'
	};
	emprestimos.push(novoEmprestimo);

	// Salva alterações
	fs.writeFileSync(filePath, JSON.stringify({ ...parsed, livros, emprestimos }, null, 2));

	res.status(200).json({ mensagem: 'Empréstimo realizado com sucesso!', emprestimo: novoEmprestimo });
}
