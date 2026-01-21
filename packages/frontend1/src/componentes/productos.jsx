import { useState, useEffect, useCallback, useContext } from 'react';
import { Box, Container, Grid, CircularProgress, Typography, Alert } from '@mui/material';
import ProductoBase from './productoBase';
import Buscador from './Buscador';
import Paginacion from './Paginacion';
import { getProducts, getCategorias } from '../services/api';
import { ThemeContext } from '../context/ThemeContext';

function Productos() {
  const { mode } = useContext(ThemeContext);
  
  // Estados para productos y paginación desde backend
  const [productos, setProductos] = useState([]);
  const [paginaActual, setPaginaActual] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [totalProductos, setTotalProductos] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Categorías dinámicas desde BD
  const [categorias, setCategorias] = useState([]);

  // Estados de filtros
  const [busqueda, setBusqueda] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [filtros, setFiltros] = useState({
    categoria: '',
    precioMin: '',
    precioMax: '',
    soloConStock: false,
    ordenar: 'relevancia'
  });

  const productosPorPagina = 12;
  
  // Cargar categorías al montar el componente
  useEffect(() => {
    getCategorias()
      .then(data => {
        const nombresCategorias = Array.isArray(data) 
          ? data.map(cat => cat.nombre) 
          : [];
        setCategorias(nombresCategorias);
      })
      .catch(error => {
        console.error('Error al cargar categorías:', error);
        setCategorias([]);
      });
  }, []);

  const cargarProductos = useCallback(() => {
    setIsLoading(true);
    setError(null);

    const mapearOrden = (orden) => {
      const mapaOrden = {
        'precio-asc': 'precio-asc',
        'precio-desc': 'precio-desc',
        'nombre-asc': 'nombre-asc',
        'nombre-desc': 'nombre-desc',
        'stock-desc': 'stock-desc',
        'mas-vendido': 'mas-vendido',
        'relevancia': null
      };
      return mapaOrden[orden] || null;
    };

    // Construir parámetros para la API
    const params = {
      page: paginaActual,
      limit: productosPorPagina
    };

    if (busqueda.trim()) {
      params.termino = busqueda.trim();
    }

    if (filtros.categoria) {
      params.categoria = filtros.categoria;
    }

    // Mapear precioMin/precioMax del frontend a minPrecio/maxPrecio del backend
    if (filtros.precioMin) {
      params.minPrecio = parseFloat(filtros.precioMin);
    }

    if (filtros.precioMax) {
      params.maxPrecio = parseFloat(filtros.precioMax);
    }

    // Agregar filtro de stock
    if (filtros.soloConStock) {
      params.soloConStock = true;
    }

    // Agregar ordenamiento
    const ordenPrimario = mapearOrden(filtros.ordenar);
    if (ordenPrimario) {
      params.ordenPrimario = ordenPrimario;
    }

    console.log('📡 Parámetros de búsqueda enviados al backend:', params);

    // Llamada a la API con promesas
    getProducts(params)
      .then(response => {
        console.log('✅ Respuesta del backend:', response);
        
        // El backend devuelve: { pagina, porPagina, total, totalPaginas, data }
        if (response && response.data) {
          setProductos(response.data);
          setTotalPaginas(response.totalPaginas || 1);
          setTotalProductos(response.total || 0);
        } else {
          setProductos([]);
          setTotalPaginas(1);
          setTotalProductos(0);
        }
        setIsLoading(false);
      })
      .catch(err => {
        console.error('❌ Error al cargar productos:', err);
        setError('No se pudieron cargar los productos. Por favor, intenta nuevamente.');
        setProductos([]);
        setIsLoading(false);
      });
  }, [paginaActual, busqueda, filtros]);

  useEffect(
    () => {
      cargarProductos();
    },
    [cargarProductos]
  );

  // Handlers
 const handleBusqueda = (termino) => {
    setBusqueda(termino);
    setPaginaActual(1); 
  };

  const handleFiltrosChange = (nuevosFiltros) => {
    setFiltros(nuevosFiltros);
    setPaginaActual(1); 
  };

  const handlePageChange = (nuevaPagina) => {
    setPaginaActual(nuevaPagina);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  
  if (isLoading) {
    return (
      <Container sx={{ py: 4, textAlign: 'center' }}>
        <CircularProgress size={60} role="status" aria-label="Cargando productos" />
        <Typography variant="body1" sx={{ mt: 2 }}>
          Cargando productos...
        </Typography>
      </Container>
    );
  }

  if (error) {
    return (
      <Container sx={{ py: 4 }}>
        <Alert 
          severity="error" 
          role="alert" 
          aria-live="assertive"
          sx={{ mb: 2 }}
        >
          <Typography variant="h6" gutterBottom>
            Error al cargar productos
          </Typography>
          <Typography variant="body2">{error}</Typography>
        </Alert>
        <Box sx={{ textAlign: 'center' }}>
          <button 
            onClick={cargarProductos} 
            className="retry-button"
            aria-label="Reintentar cargar productos"
          >
            Reintentar
          </button>
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg">
      <Buscador
        searchValue={searchInput}
        onInputChange={setSearchInput}
        onSearch={() => {
          setBusqueda(searchInput);
          setPaginaActual(1);
        }}
        onFilterChange={handleFiltrosChange}
        categorias={categorias}
      />
      
      {productos.length === 0 ? (
        <Box 
          sx={{ 
            py: 8, 
            textAlign: 'center',
            bgcolor: mode === 'dark' ? 'grey.900' : 'grey.50',
            borderRadius: 3,
            mt: 3,
          }} 
          role="status" 
          aria-live="polite"
        >
          <Typography 
            variant="h4" 
            component="h2" 
            gutterBottom 
            sx={{ 
              mb: 2,
              color: mode === 'dark' ? 'grey.100' : 'text.primary'
            }}
          >
            🔍 No se encontraron productos
          </Typography>
          <Typography 
            variant="body1" 
            sx={{
              color: mode === 'dark' ? 'grey.400' : 'text.secondary'
            }}
          >
            Intenta ajustar los filtros o realizar otra búsqueda.
          </Typography>
        </Box>
      ) : (
        <>
          <Grid
            container
            spacing={3}
            component="section"
            aria-label="Lista de productos"
            role="region"
            sx={{ 
              mt: 1,
              '& .MuiGrid-item': {
                display: 'flex',
              }
            }}
          >
            {productos.map(product => (
              <Grid 
                item 
                xs={12} 
                sm={6} 
                md={3} 
                lg={3} 
                key={product._id}
                sx={{
                  display: 'flex',
                  alignItems: 'stretch',
                  flexBasis: { xs: '100%', sm: '50%', md: '25%', lg: '25%' },
                  maxWidth: { xs: '100%', sm: '50%', md: '25%', lg: '25%' },
                  '& > *': {
                    width: '100%',
                    height: '580px',
                    minHeight: '580px',
                    maxHeight: '580px',
                  }
                }}
              >
                <ProductoBase product={product} />
              </Grid>
            ))}
          </Grid>
          <Box sx={{ mt: 4 }}>
            <Paginacion
              paginaActual={paginaActual}
              totalPaginas={totalPaginas}
              onPageChange={handlePageChange}
              totalItems={totalProductos}
              itemsPorPagina={productosPorPagina}
            />
          </Box>
        </>
      )}
    </Container>
  );
}

export default Productos;