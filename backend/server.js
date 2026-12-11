// ============================================================
// API REST de Livros — Atividade Guiada (Parte 1)
// CRUD em memória com Node.js + Express
// ============================================================
const express = require("express");
const path = require("path");
const app = express();

// ------------------------------------------------------------
// Middlewares globais
// ------------------------------------------------------------
app.use(express.json()); // permite ler JSON no req.body
app.use(express.static(path.join(__dirname, "../frontend"))); // serve o frontend

// ------------------------------------------------------------
// Dados em memória (o "banco" da Parte 1)
// ------------------------------------------------------------
let livros = [
  { id: 1, titulo: "Dom Casmurro",      autor: "Machado de Assis", ano: 1899, lido: true  },
  { id: 2, titulo: "Capitães da Areia", autor: "Jorge Amado",      ano: 1937, lido: false },
  { id: 3, titulo: "O Cortiço",         autor: "Aluísio Azevedo",  ano: 1890, lido: false }
];

let proximoId = 4;

// ------------------------------------------------------------
// Função de validação
// Devolve uma mensagem de erro (string) ou null se estiver ok.
// No modo parcial (PATCH), só os campos enviados são conferidos.
// ------------------------------------------------------------
function validar(dados, parcial = false) {
  const { titulo, autor, ano, lido } = dados;

  if (!parcial || titulo !== undefined) {
    if (typeof titulo !== "string" || titulo.trim() === "") {
      return "O título é obrigatório e deve ser um texto";
    }
  }

  if (!parcial || autor !== undefined) {
    if (typeof autor !== "string" || autor.trim() === "") {
      return "O autor é obrigatório e deve ser um texto";
    }
  }

  if (!parcial || ano !== undefined) {
    if (!Number.isInteger(ano) || ano < 1) {
      return "O ano é obrigatório e deve ser um número inteiro";
    }
  }

  if (lido !== undefined && typeof lido !== "boolean") {
    return "O campo lido deve ser true ou false";
  }

  return null;
}

// ============================================================
// GET /livros — lista (com filtro opcional ?lido=true|false)
// ============================================================
app.get("/livros", (req, res) => {
  let resultado = livros;

  if (req.query.lido !== undefined) {
    // req.query.lido chega como texto — comparamos com String(lido)
    resultado = resultado.filter((l) => String(l.lido) === req.query.lido);
  }

  res.json(resultado);
});

// ============================================================
// GET /livros/:id — um livro pelo id
// ============================================================
app.get("/livros/:id", (req, res) => {
  const id = parseInt(req.params.id);

  if (isNaN(id)) {
    return res.status(400).json({ erro: "O id deve ser um número" });
  }

  const livro = livros.find((l) => l.id === id);

  if (!livro) {
    return res.status(404).json({ erro: "Livro não encontrado" });
  }

  res.json(livro);
});

// ============================================================
// POST /livros — cadastrar (201 com Location)
// ============================================================
app.post("/livros", (req, res) => {
  const erro = validar(req.body);
  if (erro) {
    return res.status(400).json({ erro });
  }

  const { titulo, autor, ano, lido = false } = req.body;

  const novo = {
    id: proximoId++,
    titulo: titulo.trim(),
    autor: autor.trim(),
    ano,
    lido
  };

  livros.push(novo);
  res.status(201).location(`/livros/${novo.id}`).json(novo);
});

// ============================================================
// PUT /livros/:id — substitui o livro inteiro
// ============================================================
app.put("/livros/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const indice = livros.findIndex((l) => l.id === id);

  if (indice === -1) {
    return res.status(404).json({ erro: "Livro não encontrado" });
  }

  const erro = validar(req.body);
  if (erro) {
    return res.status(400).json({ erro });
  }

  const { titulo, autor, ano, lido = false } = req.body;

  livros[indice] = {
    id,
    titulo: titulo.trim(),
    autor: autor.trim(),
    ano,
    lido
  };

  res.json(livros[indice]);
});

// ============================================================
// PATCH /livros/:id — altera só os campos enviados
// ============================================================
app.patch("/livros/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const livro = livros.find((l) => l.id === id);

  if (!livro) {
    return res.status(404).json({ erro: "Livro não encontrado" });
  }

  const erro = validar(req.body, true);
  if (erro) {
    return res.status(400).json({ erro });
  }

  const { titulo, autor, ano, lido } = req.body;
  if (titulo !== undefined) livro.titulo = titulo.trim();
  if (autor !== undefined) livro.autor = autor.trim();
  if (ano !== undefined) livro.ano = ano;
  if (lido !== undefined) livro.lido = lido;

  res.json(livro);
});

// ============================================================
// DELETE /livros/:id — remove (204, 404)
// ============================================================
app.delete("/livros/:id", (req, res) => {
  const id = parseInt(req.params.id);

  if (!livros.some((l) => l.id === id)) {
    return res.status(404).json({ erro: "Livro não encontrado" });
  }

  livros = livros.filter((l) => l.id !== id);
  res.status(204).send();
});

// ============================================================
// Inicialização
// ============================================================
app.listen(3000, () => {
  console.log("Servidor rodando em http://localhost:3000");
});
