const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Base de datos simulada
const productos = [
  { id: 1, nombre: 'Laptop', precio: 999.99, imagen: '💻', descripcion: 'Laptop de alta performance' },
  { id: 2, nombre: 'Mouse', precio: 29.99, imagen: '🖱️', descripcion: 'Mouse inalámbrico' },
  { id: 3, nombre: 'Teclado', precio: 79.99, imagen: '⌨️', descripcion: 'Teclado mecánico RGB' },
  { id: 4, nombre: 'Monitor', precio: 299.99, imagen: '🖥️', descripcion: 'Monitor 4K 27 pulgadas' },
  { id: 5, nombre: 'Headphones', precio: 149.99, imagen: '🎧', descripcion: 'Auriculares inalámbricos' },
  { id: 6, nombre: 'Webcam', precio: 89.99, imagen: '📹', descripcion: 'Webcam Full HD' },
];

let ordenes = [];
let ordenCounter = 1;

// ENDPOINTS

// 1. Obtener todos los productos
app.get('/api/productos', (req, res) => {
  res.json(productos);
});

// 2. Obtener un producto por ID
app.get('/api/productos/:id', (req, res) => {
  const producto = productos.find(p => p.id === parseInt(req.params.id));
  if (!producto) {
    return res.status(404).json({ error: 'Producto no encontrado' });
  }
  res.json(producto);
});

// 3. Crear una orden
app.post('/api/ordenes', (req, res) => {
  const { cliente, email, carrito, total } = req.body;

  if (!cliente || !email || !carrito || carrito.length === 0) {
    return res.status(400).json({ error: 'Datos incompletos' });
  }

  const orden = {
    id: ordenCounter++,
    cliente,
    email,
    carrito,
    total,
    fecha: new Date().toLocaleDateString('es-ES'),
    estado: 'Confirmada',
  };

  ordenes.push(orden);
  res.status(201).json(orden);
});

// 4. Obtener todas las órdenes
app.get('/api/ordenes', (req, res) => {
  res.json(ordenes);
});

// 5. Obtener una orden por ID
app.get('/api/ordenes/:id', (req, res) => {
  const orden = ordenes.find(o => o.id === parseInt(req.params.id));
  if (!orden) {
    return res.status(404).json({ error: 'Orden no encontrada' });
  }
  res.json(orden);
});

// Inicia el servidor
app.listen(PORT, () => {
  console.log(`🚀 Servidor ejecutándose en http://localhost:${PORT}`);
});
