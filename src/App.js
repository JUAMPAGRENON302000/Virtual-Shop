import React, { useState, useEffect } from 'react';

const API_URL = 'http://localhost:5000/api';

export default function App() {
  const [pagina, setPagina] = useState('productos'); // productos, carrito, checkout, confirmacion
  const [productos, setProductos] = useState([]);
  const [carrito, setCarrito] = useState([]);
  const [cliente, setCliente] = useState('');
  const [email, setEmail] = useState('');
  const [ordenConfirmada, setOrdenConfirmada] = useState(null);
  const [loading, setLoading] = useState(true);

  // Cargar productos al montar
  useEffect(() => {
    fetch(`${API_URL}/productos`)
      .then(res => res.json())
      .then(data => {
        setProductos(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error cargando productos:', err);
        setLoading(false);
      });
  }, []);

  // Agregar producto al carrito
  const agregarAlCarrito = (producto) => {
    const existente = carrito.find(item => item.id === producto.id);
    if (existente) {
      setCarrito(carrito.map(item =>
        item.id === producto.id ? { ...item, cantidad: item.cantidad + 1 } : item
      ));
    } else {
      setCarrito([...carrito, { ...producto, cantidad: 1 }]);
    }
  };

  // Eliminar del carrito
  const eliminarDelCarrito = (id) => {
    setCarrito(carrito.filter(item => item.id !== id));
  };

  // Actualizar cantidad
  const actualizarCantidad = (id, cantidad) => {
    if (cantidad <= 0) {
      eliminarDelCarrito(id);
    } else {
      setCarrito(carrito.map(item =>
        item.id === id ? { ...item, cantidad } : item
      ));
    }
  };

  // Calcular total
  const total = carrito.reduce((sum, item) => sum + item.precio * item.cantidad, 0);

  // Procesar compra
  const procesarCompra = async (e) => {
    e.preventDefault();
    if (!cliente || !email || carrito.length === 0) {
      alert('Por favor completa todos los datos');
      return;
    }

    try {
      const response = await fetch(`${API_URL}/ordenes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cliente,
          email,
          carrito: carrito.map(({ cantidad, precio, nombre, id }) => ({ id, nombre, cantidad, precio })),
          total: parseFloat(total.toFixed(2)),
        }),
      });

      if (response.ok) {
        const orden = await response.json();
        setOrdenConfirmada(orden);
        setCarrito([]);
        setCliente('');
        setEmail('');
        setPagina('confirmacion');
      }
    } catch (err) {
      alert('Error procesando compra: ' + err.message);
    }
  };

  // Volver al inicio
  const volverAlInicio = () => {
    setPagina('productos');
    setOrdenConfirmada(null);
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <header style={styles.header}>
        <h1 style={styles.titulo}>🛍️ TechStore</h1>
        <nav style={styles.nav}>
          <button
            style={{
              ...styles.navBtn,
              backgroundColor: pagina === 'productos' ? '#007bff' : '#6c757d',
            }}
            onClick={() => setPagina('productos')}
          >
            Productos
          </button>
          <button
            style={{
              ...styles.navBtn,
              backgroundColor: pagina === 'carrito' ? '#007bff' : '#6c757d',
            }}
            onClick={() => setPagina('carrito')}
          >
            Carrito ({carrito.length})
          </button>
        </nav>
      </header>

      {/* Contenido */}
      <main style={styles.main}>
        {loading ? (
          <p style={styles.loading}>Cargando productos...</p>
        ) : pagina === 'productos' ? (
          <PaginaProductos productos={productos} agregarAlCarrito={agregarAlCarrito} />
        ) : pagina === 'carrito' ? (
          <PaginaCarrito
            carrito={carrito}
            total={total}
            eliminarDelCarrito={eliminarDelCarrito}
            actualizarCantidad={actualizarCantidad}
            setPagina={setPagina}
          />
        ) : pagina === 'checkout' ? (
          <PaginaCheckout
            carrito={carrito}
            total={total}
            cliente={cliente}
            setCliente={setCliente}
            email={email}
            setEmail={setEmail}
            procesarCompra={procesarCompra}
            setPagina={setPagina}
          />
        ) : pagina === 'confirmacion' ? (
          <PaginaConfirmacion orden={ordenConfirmada} volverAlInicio={volverAlInicio} />
        ) : null}
      </main>

      {/* Footer */}
      <footer style={styles.footer}>
        <p>© 2024 TechStore. Todos los derechos reservados.</p>
      </footer>
    </div>
  );
}

// Componente: Página de Productos
function PaginaProductos({ productos, agregarAlCarrito }) {
  return (
    <div>
      <h2 style={styles.seccionTitulo}>Nuestros Productos</h2>
      <div style={styles.productosGrid}>
        {productos.map(producto => (
          <div key={producto.id} style={styles.productoCard}>
            <div style={styles.productoImagen}>{producto.imagen}</div>
            <h3 style={styles.productoNombre}>{producto.nombre}</h3>
            <p style={styles.productoDescripcion}>{producto.descripcion}</p>
            <p style={styles.productoPrecio}>${producto.precio.toFixed(2)}</p>
            <button
              style={styles.btnAgregar}
              onClick={() => agregarAlCarrito(producto)}
            >
              Agregar al carrito
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// Componente: Página del Carrito
function PaginaCarrito({ carrito, total, eliminarDelCarrito, actualizarCantidad, setPagina }) {
  if (carrito.length === 0) {
    return (
      <div style={styles.carritoVacio}>
        <h2>Tu carrito está vacío</h2>
        <p>Agrega productos para comenzar tu compra</p>
        <button style={styles.btnPrimario} onClick={() => setPagina('productos')}>
          Continuar comprando
        </button>
      </div>
    );
  }

  return (
    <div>
      <h2 style={styles.seccionTitulo}>Tu Carrito</h2>
      <div style={styles.carritoContenedor}>
        <div style={styles.carritoItems}>
          {carrito.map(item => (
            <div key={item.id} style={styles.carritoItem}>
              <div style={styles.carritoItemInfo}>
                <div style={styles.carritoItemImagen}>{item.imagen}</div>
                <div>
                  <h4 style={styles.carritoItemNombre}>{item.nombre}</h4>
                  <p style={styles.carritoItemPrecio}>${item.precio.toFixed(2)}</p>
                </div>
              </div>
              <div style={styles.carritoItemControles}>
                <button
                  style={styles.btnCantidad}
                  onClick={() => actualizarCantidad(item.id, item.cantidad - 1)}
                >
                  −
                </button>
                <input
                  type="number"
                  min="1"
                  value={item.cantidad}
                  onChange={(e) => actualizarCantidad(item.id, parseInt(e.target.value) || 1)}
                  style={styles.inputCantidad}
                />
                <button
                  style={styles.btnCantidad}
                  onClick={() => actualizarCantidad(item.id, item.cantidad + 1)}
                >
                  +
                </button>
                <p style={styles.carritoItemSubtotal}>
                  ${(item.precio * item.cantidad).toFixed(2)}
                </p>
                <button
                  style={styles.btnEliminar}
                  onClick={() => eliminarDelCarrito(item.id)}
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>
        <div style={styles.resumenCompra}>
          <h3>Resumen</h3>
          <div style={styles.resumenFila}>
            <span>Subtotal:</span>
            <span>${total.toFixed(2)}</span>
          </div>
          <div style={styles.resumenFila}>
            <span>Envío:</span>
            <span>Gratis</span>
          </div>
          <div style={styles.resumenTotal}>
            <span>Total:</span>
            <span>${total.toFixed(2)}</span>
          </div>
          <button
            style={styles.btnPrimario}
            onClick={() => setPagina('checkout')}
          >
            Ir al Checkout
          </button>
          <button
            style={styles.btnSecundario}
            onClick={() => setPagina('productos')}
          >
            Continuar comprando
          </button>
        </div>
      </div>
    </div>
  );
}

// Componente: Página de Checkout
function PaginaCheckout({
  carrito,
  total,
  cliente,
  setCliente,
  email,
  setEmail,
  procesarCompra,
  setPagina,
}) {
  return (
    <div>
      <h2 style={styles.seccionTitulo}>Checkout</h2>
      <div style={styles.checkoutContenedor}>
        <form onSubmit={procesarCompra} style={styles.checkoutForm}>
          <div style={styles.formGrupo}>
            <label style={styles.label}>Nombre Completo</label>
            <input
              type="text"
              value={cliente}
              onChange={(e) => setCliente(e.target.value)}
              placeholder="Juan Pérez"
              style={styles.input}
              required
            />
          </div>
          <div style={styles.formGrupo}>
            <label style={styles.label}>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="juan@ejemplo.com"
              style={styles.input}
              required
            />
          </div>

          <h3 style={styles.subtitulo}>Resumen de orden</h3>
          <div style={styles.resumenOrden}>
            {carrito.map(item => (
              <div key={item.id} style={styles.resumenItem}>
                <span>{item.nombre} x{item.cantidad}</span>
                <span>${(item.precio * item.cantidad).toFixed(2)}</span>
              </div>
            ))}
            <div style={styles.resumenLinea}></div>
            <div style={styles.resumenTotal}>
              <span>Total a pagar:</span>
              <span>${total.toFixed(2)}</span>
            </div>
          </div>

          <p style={styles.notaSeguridad}>
            ✓ Tu compra está protegida y es segura
          </p>

          <button type="submit" style={styles.btnPrimario}>
            Confirmar Compra
          </button>
          <button
            type="button"
            style={styles.btnSecundario}
            onClick={() => setPagina('carrito')}
          >
            Volver al carrito
          </button>
        </form>
      </div>
    </div>
  );
}

// Componente: Página de Confirmación
function PaginaConfirmacion({ orden, volverAlInicio }) {
  return (
    <div style={styles.confirmacionContenedor}>
      <div style={styles.confirmacionCard}>
        <h2 style={styles.confirmacionTitulo}>✓ ¡Compra Confirmada!</h2>
        <p style={styles.confirmacionMensaje}>
          Tu orden ha sido procesada exitosamente
        </p>

        <div style={styles.confirmacionDetalles}>
          <div style={styles.detalleRow}>
            <strong>Número de orden:</strong>
            <span>#{orden.id}</span>
          </div>
          <div style={styles.detalleRow}>
            <strong>Cliente:</strong>
            <span>{orden.cliente}</span>
          </div>
          <div style={styles.detalleRow}>
            <strong>Email:</strong>
            <span>{orden.email}</span>
          </div>
          <div style={styles.detalleRow}>
            <strong>Fecha:</strong>
            <span>{orden.fecha}</span>
          </div>
          <div style={styles.detalleRow}>
            <strong>Total:</strong>
            <span>${orden.total.toFixed(2)}</span>
          </div>
        </div>

        <h3 style={styles.subtitulo}>Productos comprados:</h3>
        <ul style={styles.listaProductos}>
          {orden.carrito.map((item, idx) => (
            <li key={idx} style={styles.itemLista}>
              {item.nombre} x{item.cantidad} - ${(item.precio * item.cantidad).toFixed(2)}
            </li>
          ))}
        </ul>

        <p style={styles.confirmacionNota}>
          📧 Se ha enviado un email de confirmación a <strong>{orden.email}</strong>
        </p>

        <button style={styles.btnPrimario} onClick={volverAlInicio}>
          Volver a la tienda
        </button>
      </div>
    </div>
  );
}

// Estilos
const styles = {
  container: {
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    display: 'flex',
    flexDirection: 'column',
    minHeight: '100vh',
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#282c34',
    color: 'white',
    padding: '20px 40px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.1)',
  },
  titulo: {
    margin: 0,
    fontSize: '28px',
  },
  nav: {
    display: 'flex',
    gap: '10px',
  },
  navBtn: {
    padding: '10px 20px',
    border: 'none',
    borderRadius: '5px',
    color: 'white',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: 'bold',
    transition: 'background-color 0.3s',
  },
  main: {
    flex: 1,
    padding: '40px',
    maxWidth: '1200px',
    margin: '0 auto',
    width: '100%',
  },
  seccionTitulo: {
    fontSize: '24px',
    marginBottom: '30px',
    color: '#282c34',
  },
  productosGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
    gap: '20px',
  },
  productoCard: {
    backgroundColor: 'white',
    borderRadius: '8px',
    padding: '20px',
    textAlign: 'center',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
    transition: 'transform 0.3s, box-shadow 0.3s',
    cursor: 'pointer',
  },
  productoImagen: {
    fontSize: '60px',
    marginBottom: '10px',
  },
  productoNombre: {
    margin: '10px 0 5px 0',
    fontSize: '18px',
  },
  productoDescripcion: {
    fontSize: '12px',
    color: '#666',
    margin: '5px 0',
  },
  productoPrecio: {
    fontSize: '20px',
    fontWeight: 'bold',
    color: '#007bff',
    margin: '10px 0',
  },
  btnAgregar: {
    backgroundColor: '#28a745',
    color: 'white',
    border: 'none',
    padding: '10px 20px',
    borderRadius: '5px',
    cursor: 'pointer',
    fontSize: '14px',
    width: '100%',
    transition: 'background-color 0.3s',
  },
  carritoVacio: {
    textAlign: 'center',
    padding: '40px',
    backgroundColor: 'white',
    borderRadius: '8px',
  },
  carritoContenedor: {
    display: 'grid',
    gridTemplateColumns: '2fr 1fr',
    gap: '20px',
  },
  carritoItems: {
    backgroundColor: 'white',
    borderRadius: '8px',
    padding: '20px',
  },
  carritoItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: '20px',
    borderBottom: '1px solid #eee',
    marginBottom: '20px',
  },
  carritoItemInfo: {
    display: 'flex',
    gap: '15px',
    flex: 1,
  },
  carritoItemImagen: {
    fontSize: '40px',
  },
  carritoItemNombre: {
    margin: '0',
    fontSize: '16px',
  },
  carritoItemPrecio: {
    margin: '5px 0 0 0',
    color: '#666',
  },
  carritoItemControles: {
    display: 'flex',
    gap: '10px',
    alignItems: 'center',
  },
  btnCantidad: {
    border: '1px solid #ddd',
    padding: '5px 10px',
    backgroundColor: 'white',
    cursor: 'pointer',
    borderRadius: '3px',
  },
  inputCantidad: {
    width: '50px',
    padding: '5px',
    border: '1px solid #ddd',
    borderRadius: '3px',
    textAlign: 'center',
  },
  carritoItemSubtotal: {
    fontWeight: 'bold',
    minWidth: '80px',
    textAlign: 'right',
  },
  btnEliminar: {
    backgroundColor: '#dc3545',
    color: 'white',
    border: 'none',
    padding: '5px 10px',
    borderRadius: '3px',
    cursor: 'pointer',
  },
  resumenCompra: {
    backgroundColor: 'white',
    borderRadius: '8px',
    padding: '20px',
    height: 'fit-content',
  },
  resumenFila: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '10px',
    fontSize: '14px',
  },
  resumenTotal: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '18px',
    fontWeight: 'bold',
    paddingTop: '10px',
    borderTop: '2px solid #eee',
    marginBottom: '20px',
  },
  checkoutContenedor: {
    backgroundColor: 'white',
    borderRadius: '8px',
    padding: '30px',
    maxWidth: '600px',
  },
  checkoutForm: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  formGrupo: {
    display: 'flex',
    flexDirection: 'column',
  },
  label: {
    marginBottom: '5px',
    fontWeight: 'bold',
  },
  input: {
    padding: '10px',
    border: '1px solid #ddd',
    borderRadius: '5px',
    fontSize: '14px',
  },
  subtitulo: {
    marginTop: '20px',
    marginBottom: '15px',
    fontSize: '16px',
  },
  resumenOrden: {
    backgroundColor: '#f9f9f9',
    padding: '15px',
    borderRadius: '5px',
    marginBottom: '20px',
  },
  resumenItem: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '10px',
    fontSize: '14px',
  },
  resumenLinea: {
    borderTop: '1px solid #ddd',
    margin: '10px 0',
  },
  notaSeguridad: {
    color: '#28a745',
    fontSize: '12px',
    marginBottom: '20px',
  },
  btnPrimario: {
    padding: '12px 20px',
    backgroundColor: '#007bff',
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    fontSize: '16px',
    fontWeight: 'bold',
    transition: 'background-color 0.3s',
  },
  btnSecundario: {
    padding: '12px 20px',
    backgroundColor: '#6c757d',
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    fontSize: '16px',
    transition: 'background-color 0.3s',
  },
  confirmacionContenedor: {
    display: 'flex',
    justifyContent: 'center',
    padding: '40px 20px',
  },
  confirmacionCard: {
    backgroundColor: 'white',
    borderRadius: '8px',
    padding: '40px',
    maxWidth: '500px',
    textAlign: 'center',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
  },
  confirmacionTitulo: {
    color: '#28a745',
    fontSize: '28px',
    marginBottom: '10px',
  },
  confirmacionMensaje: {
    color: '#666',
    marginBottom: '30px',
  },
  confirmacionDetalles: {
    backgroundColor: '#f9f9f9',
    padding: '20px',
    borderRadius: '5px',
    marginBottom: '20px',
  },
  detalleRow: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '10px',
    fontSize: '14px',
  },
  listaProductos: {
    textAlign: 'left',
    marginBottom: '20px',
    paddingLeft: '20px',
  },
  itemLista: {
    marginBottom: '8px',
    fontSize: '14px',
  },
  confirmacionNota: {
    color: '#666',
    fontSize: '12px',
    marginBottom: '20px',
  },
  footer: {
    backgroundColor: '#282c34',
    color: 'white',
    textAlign: 'center',
    padding: '20px',
    fontSize: '12px',
  },
  loading: {
    textAlign: 'center',
    fontSize: '18px',
    color: '#666',
  },
};
