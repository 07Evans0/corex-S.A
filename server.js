const express = require('express');
const path = require('path');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const sqlite3 = require('sqlite3');
const { open } = require('sqlite');

const app = express();
const PORT = 3000;
const saltRounds = 10;
const JWT_SECRET = 'SUA_CHAVE_SECRETA_MUITO_SEGURA';

app.use(express.json());
app.use(express.static(__dirname));

let db;

async function initializeDatabase() {
  db = await open({
    filename: './database.sqlite',
    driver: sqlite3.Database
  });

  console.log('Conectado ao banco de dados SQLite.');

  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL
    )
  `);

  await db.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      price REAL NOT NULL,
      image TEXT NOT NULL
    )
  `);

  await populateProducts();
}

async function populateProducts() {
  const productCount = await db.get('SELECT COUNT(*) as count FROM products');
  if (productCount.count === 0) {
    console.log('Populando a tabela de produtos...');
    const products = [
      { name: 'Garrafa Térmica', price: 39.00, image: 'img/Garrafa de Agua.png' },
      { name: 'Cafeína', price: 31.90, image: 'img/Cafeína.png' },
      { name: 'Whey Protein Chocolate', price: 79.99, image: 'img/whey protein chocolate.png' },
      { name: 'Whey Protein Morango', price: 78.99, image: 'img/whey protein strawberry2.png' },
      { name: 'Toalha', price: 34.40, image: 'img/toalha.png' },
      { name: 'Camiseta Aluno', price: 99.99, image: 'img/camisa.png' },
      { name: 'Whey Protein Sachê', price: 67.90, image: 'img/sache.png' },
      { name: 'Creatina', price: 87.90, image: 'img/creatina.png' }
    ];
    const stmt = await db.prepare('INSERT INTO products (name, price, image) VALUES (?, ?, ?)');
    for (const p of products) {
      await stmt.run(p.name, p.price, p.image);
    }
    await stmt.finalize();
    console.log('Produtos inseridos com sucesso.');
  }
}


app.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const userExists = await db.get('SELECT * FROM users WHERE email = ?', email);
    if (userExists) {
      return res.status(400).send({ message: 'Este e-mail já está cadastrado.' });
    }
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    await db.run('INSERT INTO users (name, email, password) VALUES (?, ?, ?)', [name, email, hashedPassword]);
    res.status(201).send({ message: 'Usuário cadastrado com sucesso!' });
  } catch (error) {
    console.error('Erro no cadastro:', error);
    res.status(500).send({ message: 'Erro interno do servidor.' });
  }
});

app.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await db.get('SELECT * FROM users WHERE email = ?', email);
    if (!user) {
      return res.status(401).send({ message: 'E-mail ou senha inválidos.' });
    }
    const passwordMatch = await bcrypt.compare(password, user.password);
    if (passwordMatch) {
      const token = jwt.sign({ id: user.id, name: user.name }, JWT_SECRET, { expiresIn: '1h' });
      res.status(200).send({ message: 'Login bem-sucedido!', token: token });
    } else {
      res.status(401).send({ message: 'E-mail ou senha inválidos.' });
    }
  } catch (error) {
    console.error('Erro no login:', error);
    res.status(500).send({ message: 'Erro interno do servidor.' });
  }
});

app.get('/api/products', async (req, res) => {
  try {
    const products = await db.all('SELECT * FROM products');
    res.status(200).json(products);
  } catch (error) {
    console.error('Erro ao buscar produtos:', error);
    res.status(500).send({ message: 'Erro ao buscar produtos.' });
  }
});

initializeDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
  });
}).catch(err => {
  console.error("Falha ao inicializar o banco de dados:", err);
  process.exit(1);
});