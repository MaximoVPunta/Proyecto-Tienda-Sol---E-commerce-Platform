import { useState, useContext, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Header from '../../../componentes/Header';
import { UserContext } from '../../../contextoCarrito/usuarioContexto';
import { getProductById, updateProduct } from '../../../services/api';
import toastService from '../../../services/toastService';
import { useLoading } from '../../../context/LoadingContext';
import SelectorCategorias from '../../../componentes/SelectorCategorias';

const EditarProducto = () => {
  const router = useRouter();
  const { id } = router.query;
  const { user, isAuthenticated } = useContext(UserContext);
  const { showLoading, hideLoading } = useLoading();
  
  const [formData, setFormData] = useState({
    titulo: '',
    descripcion: '',
    precio: '',
    moneda: 'ARS',
    stock: '',
    categorias: [],
    fotos: [''],
    metodosPagoAceptados: [],
    activo: true
  });

  const [loading, setLoading] = useState(false);
  const [isLoadingProduct, setIsLoadingProduct] = useState(true);
  const [productoEncontrado, setProductoEncontrado] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAuthenticated || user?.tipo !== 'VENDEDOR') {
      router.push('/');
      return;
    }

    if (id) {
      setIsLoadingProduct(true);
      getProductById(id)
        .then(producto => {
          if (producto.vendedor !== user._id && producto.vendedor?._id !== user._id) {
            toastService.error('No tienes permiso para editar este producto');
            router.push('/vendedor/productos');
            return;
          }
          
          setFormData({
            titulo: producto.titulo,
            descripcion: producto.descripcion,
            precio: producto.precio.toString(),
            moneda: producto.moneda,
            stock: producto.stock.toString(),
            categorias: producto.categorias || [],
            fotos: producto.fotos && producto.fotos.length > 0 ? producto.fotos : [''],
            metodosPagoAceptados: producto.metodosPagoAceptados || [],
            activo: producto.activo
          });
          setProductoEncontrado(true);
          setIsLoadingProduct(false);
        })
        .catch(err => {
          console.error('Error al cargar producto:', err);
          setProductoEncontrado(false);
          setIsLoadingProduct(false);
        });
    }
  }, [isAuthenticated, user, router, id]);

  const metodosPago = ['Débito', 'Crédito', 'Transferencia', 'Efectivo'];

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleCategoriasChange = (nuevasCategorias) => {
    setFormData({
      ...formData,
      categorias: nuevasCategorias
    });
  };

  const handleMetodoPagoToggle = (metodo) => {
    if (formData.metodosPagoAceptados.includes(metodo)) {
      setFormData({
        ...formData,
        metodosPagoAceptados: formData.metodosPagoAceptados.filter(m => m !== metodo)
      });
    } else {
      setFormData({
        ...formData,
        metodosPagoAceptados: [...formData.metodosPagoAceptados, metodo]
      });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    showLoading('Actualizando producto...');
    setError('');

    const productoActualizado = {
      titulo: formData.titulo.trim(),
      descripcion: formData.descripcion.trim(),
      precio: parseFloat(formData.precio),
      moneda: formData.moneda,
      stock: parseInt(formData.stock),
      categorias: formData.categorias,
      fotos: formData.fotos.filter(url => url.trim() !== ''),
      activo: formData.activo
    };

    updateProduct(id, productoActualizado)
      .then(() => {
        hideLoading();
        toastService.success('¡Producto actualizado exitosamente!');
        router.push('/vendedor/productos');
      })
      .catch(err => {
        console.error('Error al actualizar producto:', err);
        hideLoading();
        toastService.error(err.response?.data?.message || 'No se pudo actualizar el producto. Intenta nuevamente.');
        setError(err.response?.data?.message || 'No se pudo actualizar el producto. Intenta nuevamente.');
      });
  };

  if (!user || user.tipo !== 'VENDEDOR') return null;

  if (isLoadingProduct) {
    return (
      <>
        <Head>
          <title>Cargando... - Tienda Sol</title>
        </Head>
        <Header />
        <main className="agregar-producto-page">
          <div className="agregar-producto-container">
            <div className="empty-state">
              <h1>⏳ Cargando producto...</h1>
            </div>
          </div>
        </main>
      </>
    );
  }

  if (!productoEncontrado) {
    return (
      <>
        <Head>
          <title>Producto no encontrado - Tienda Sol</title>
        </Head>
        <Header />
        <main className="agregar-producto-page">
          <div className="agregar-producto-container">
            <div className="empty-state">
              <h1>❌ Producto no encontrado</h1>
              <p>El producto que intentas editar no existe.</p>
              <button 
                className="btn-primary"
                onClick={() => router.push('/vendedor/productos')}
              >
                Volver a Mis Productos
              </button>
            </div>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <Head>
        <title>Editar Producto - Tienda Sol</title>
      </Head>

      <Header />

      <main className="agregar-producto-page">
        <div className="agregar-producto-container">
          <h1>✏️ Editar Producto</h1>
          <p className="page-description">Actualiza la información de tu producto</p>

          <form onSubmit={handleSubmit} className="producto-form">
            <div className="form-section">
              <h2>📝 Información Básica</h2>

              <div className="form-group">
                <label htmlFor="titulo">✏️ Título del Producto *</label>
                <input
                  type="text"
                  id="titulo"
                  name="titulo"
                  value={formData.titulo}
                  onChange={handleChange}
                  placeholder="Ej: Zapatillas Deportivas Running"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="descripcion">📄 Descripción Detallada *</label>
                <textarea
                  id="descripcion"
                  name="descripcion"
                  value={formData.descripcion}
                  onChange={handleChange}
                  placeholder="Describe las características, materiales, tallas disponibles, etc."
                  rows="4"
                  required
                />
              </div>
            </div>

            <div className="form-section">
              <h2>💰 Precio y Disponibilidad</h2>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="precio">💵 Precio *</label>
                  <input
                    type="number"
                    id="precio"
                    name="precio"
                    value={formData.precio}
                    onChange={handleChange}
                    placeholder="0.00"
                    step="0.01"
                    min="0"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="moneda">🌎 Moneda *</label>
                  <select
                    id="moneda"
                    name="moneda"
                    value={formData.moneda}
                    onChange={handleChange}
                    required
                  >
                    <option value="ARS">🇦🇷 ARS - Peso Argentino</option>
                    <option value="USD">🇺🇸 USD - Dólar Estadounidense</option>
                    <option value="REAL">🇧🇷 REAL - Real Brasileño</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="stock">📦 Stock Disponible *</label>
                  <input
                    type="number"
                    id="stock"
                    name="stock"
                    value={formData.stock}
                    onChange={handleChange}
                    placeholder="Cantidad disponible"
                    min="0"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="form-section">
              <h2>🏷️ Categorías</h2>
              <p className="form-helper">Selecciona o crea categorías para tu producto</p>
              <SelectorCategorias
                value={formData.categorias}
                onChange={handleCategoriasChange}
              />
            </div>

            <div className="form-section">
              <h2>💳 Métodos de Pago</h2>
              <p className="form-helper">¿Qué métodos de pago aceptas?</p>
              <div className="checkbox-grid">
                {metodosPago.map(metodo => (
                  <label key={metodo} className="checkbox-card">
                    <input
                      type="checkbox"
                      checked={formData.metodosPagoAceptados.includes(metodo)}
                      onChange={() => handleMetodoPagoToggle(metodo)}
                    />
                    <span>
                      {metodo === 'Débito' && '🏦'}
                      {metodo === 'Crédito' && '💳'}
                      {metodo === 'Transferencia' && '💸'}
                      {metodo === 'Efectivo' && '💵'}
                      {' '}{metodo}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div className="form-section">
              <h2>📸 Imágenes del Producto</h2>
              <div className="form-group">
                <label htmlFor="fotos">🔗 URL o Ruta de la Imagen</label>
                <input
                  type="text"
                  id="fotos"
                  name="fotos"
                  value={formData.fotos[0] || ''}
                  onChange={(e) => setFormData({ ...formData, fotos: [e.target.value] })}
                  placeholder="https://ejemplo.com/mi-producto.jpg o file:///ruta/imagen.png"
                />
                <small className="form-helper">
                  📌 Ingresa la URL o ruta de la imagen de tu producto (acepta http://, https://, file://, data:image/..., etc.)
                </small>
              </div>

              {formData.fotos[0] && (
                <div className="imagen-preview">
                  <img src={formData.fotos[0]} alt="Vista previa" onError={(e) => e.target.src = '/placeholder.png'} />
                </div>
              )}
            </div>

            <div className="form-section">
              <h2>⚙️ Estado del Producto</h2>
              <div className="form-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    name="activo"
                    checked={formData.activo}
                    onChange={(e) => setFormData({ ...formData, activo: e.target.checked })}
                  />
                  <span>
                    {formData.activo ? '✅ Producto activo (visible para compradores)' : '⏸ Producto inactivo (oculto)'}
                  </span>
                </label>
              </div>
            </div>

            {error && (
              <div className="error-message" style={{ 
                backgroundColor: 'var(--error-light)', 
                color: 'var(--error)', 
                padding: '1rem', 
                borderRadius: '8px',
                marginBottom: '1rem'
              }}>
                ❌ {error}
              </div>
            )}

            <div className="form-actions">
              <button
                type="button"
                className="btn-cancelar"
                onClick={() => router.push('/vendedor/productos')}
              >
                ✕ Cancelar
              </button>
              <button
                type="submit"
                className="btn-guardar"
              >
                ✓ Guardar Cambios
              </button>
            </div>
          </form>
        </div>
      </main>
    </>
  );
};

export default EditarProducto;
