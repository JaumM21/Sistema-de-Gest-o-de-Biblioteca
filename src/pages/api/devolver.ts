import fs from 'fs';
import path from 'path';

const filePath = path.join(process.cwd(), 'src', 'pages', 'api', 'bd.json');

export default function handler(req, res) {
	if (req.method !== 'POST') {
		return res.status(405).json({ mensagem: 'Método não permitido' });
	}

	const { emprestimoId, livrosIds } = req.body;
	if (!emprestimoId || !Array.isArray(livrosIds) || livrosIds.length === 0) {
		return res.status(400).json({ mensagem: 'emprestimoId e livrosIds são obrigatórios.' });
	}

	const jsonData = fs.readFileSync(filePath, 'utf-8');
	const parsed = JSON.parse(jsonData);
	const livros = parsed.livros || [];
	const emprestimos = parsed.emprestimos || [];

	// Localiza o empréstimo ativo
	const emprestimo = emprestimos.find(e => e.id === emprestimoId && e.status === 'ativo');
	if (!emprestimo) {
		return res.status(400).json({ mensagem: 'Empréstimo ativo não encontrado.' });
	}

	// Valida se todos os livrosIds pertencem ao empréstimo
	for (const livroId of livrosIds) {
		if (!emprestimo.livrosIds.includes(livroId)) {
			return res.status(400).json({ mensagem: `Livro de id ${livroId} não pertence a este empréstimo.` });
		}
	}

	// Atualiza qtdEmprestados apenas dos livros devolvidos
	for (const livroId of livrosIds) {
		const livro = livros.find(l => l.id === livroId);
		if (livro && livro.qtdEmprestados > 0) {
			livro.qtdEmprestados -= 1;
		}
	}

	// Marca os livros devolvidos
	if (!emprestimo.livrosDevolvidos) {
		emprestimo.livrosDevolvidos = [];
	}
	for (const livroId of livrosIds) {
		if (!emprestimo.livrosDevolvidos.includes(livroId)) {
			emprestimo.livrosDevolvidos.push(livroId);
		}
	}

	// Se todos os livros do empréstimo foram devolvidos, conclui o empréstimo
	const todosDevolvidos = emprestimo.livrosIds.every(livroId => emprestimo.livrosDevolvidos.includes(livroId));
	if (todosDevolvidos) {
		emprestimo.status = 'concluido';
		emprestimo.dataDevolucao = new Date().toISOString();
	}

	// Salva alterações
	fs.writeFileSync(filePath, JSON.stringify({ ...parsed, livros, emprestimos }, null, 2));

	res.status(200).json({ mensagem: 'Devolução realizada com sucesso!', emprestimo });
}
