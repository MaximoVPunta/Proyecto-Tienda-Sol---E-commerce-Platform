import { useState } from 'react';
import {
  Box,
  TextField,
  Button,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Typography,
  Stack,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormControlLabel,
  Checkbox,
  InputAdornment,
  IconButton,
  Chip,
  Divider,
} from '@mui/material';
import {
  Search as SearchIcon,
  Clear as ClearIcon,
  ExpandMore as ExpandMoreIcon,
  FilterList as FilterIcon,
} from '@mui/icons-material';

const Buscador = ({ searchValue, onInputChange, onSearch, onFilterChange, categorias }) => {
  const [busqueda, setBusqueda] = useState('');
  const [filtrosAbiertos, setFiltrosAbiertos] = useState(false);
  const [filtros, setFiltros] = useState({
    categoria: '',
    precioMin: '',
    precioMax: '',
    soloConStock: false,
    ordenar: 'relevancia'
  });
  const [precioMinTemp, setPrecioMinTemp] = useState('');
  const [precioMaxTemp, setPrecioMaxTemp] = useState('');
  const [ultimosAplicados, setUltimosAplicados] = useState({
    categoria: '',
    precioMin: '',
    precioMax: '',
    soloConStock: false,
    ordenar: 'relevancia'
  });

 
  const handleChangeBusqueda = (e) => {
    const valor = e.target.value;
    setBusqueda(valor);
    onInputChange(valor);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();  
      onSearch(busqueda);
    }
  };

  // Ejecutar búsqueda con botón
  const handleClickBuscar = () => {
    onSearch(busqueda);
  };

  const handleFiltroChange = (campo, valor) => {
    const nuevosFiltros = { ...filtros, [campo]: valor };
    setFiltros(nuevosFiltros);
  };

  // Aplicar filtros de precio manualmente
  const aplicarFiltrosPrecios = () => {
    const nuevosFiltros = {
      ...filtros,
      precioMin: precioMinTemp,
      precioMax: precioMaxTemp
    };
    setFiltros(nuevosFiltros);
  };

  const limpiarFiltros = () => {
    const filtrosVacios = {
      categoria: '',
      precioMin: '',
      precioMax: '',
      soloConStock: false,
      ordenar: 'relevancia'
    };
    setFiltros(filtrosVacios);
    setPrecioMinTemp('');
    setPrecioMaxTemp('');
    setBusqueda('');
    onFilterChange(filtrosVacios);
    onSearch('');
  };

  const contarFiltrosActivos = () => {
    let count = 0;
    if (filtros.categoria) count++;
    if (filtros.precioMin || filtros.precioMax) count++;
    if (filtros.soloConStock) count++;
    if (filtros.ordenar !== 'relevancia') count++;
    return count;
  };

  return (
    <Box sx={{ mb: 3 }}>
      {/* Barra de Búsqueda */}
      <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
          <TextField
          fullWidth
          variant="outlined"
          placeholder="Buscar productos por nombre o descripción..."
          value={searchValue}
          onChange={handleChangeBusqueda}
          onKeyDown={handleKeyPress}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon color="action" />
              </InputAdornment>
            ),
            endAdornment: searchValue && (
              <InputAdornment position="end">
                <IconButton
                  size="small"
                  onClick={() => {
                    setBusqueda('');
                    onInputChange('');
                    onSearch('');
                  }}
                  aria-label="Limpiar búsqueda"
                >
                  <ClearIcon />
                </IconButton>
              </InputAdornment>
            ),
          }}
        />

        <Button
          variant="contained"
          onClick={handleClickBuscar}
          sx={{ minWidth: 120 }}
          startIcon={<SearchIcon />}
        >
          Buscar
        </Button>

        <Button
          variant={filtrosAbiertos ? 'contained' : 'outlined'}
          startIcon={<FilterIcon />}
          onClick={() => setFiltrosAbiertos(!filtrosAbiertos)}
          sx={{ minWidth: 140 }}
          endIcon={
            contarFiltrosActivos() > 0 && (
              <Chip
                label={contarFiltrosActivos()}
                size="small"
                color="error"
                sx={{ height: 20, fontSize: '0.75rem' }}
              />
            )
          }
        >
          Filtros
        </Button>
      </Stack>

      {/* Panel de Filtros */}
      <Accordion expanded={filtrosAbiertos} onChange={() => setFiltrosAbiertos(!filtrosAbiertos)}>
        <AccordionSummary expandIcon={<ExpandMoreIcon />} sx={{ display: 'none' }} />
        <AccordionDetails>
          <Stack spacing={3}>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography variant="h6" fontWeight={600}>Filtros</Typography>
              <Button size="small" onClick={limpiarFiltros}>Limpiar todo</Button>
            </Stack>

            <Divider />

            <Stack spacing={2}>

              {/* Categoría */}
              <FormControl fullWidth size="small">
                <InputLabel>Categoría</InputLabel>
                <Select
                  value={filtros.categoria}
                  label="Categoría"
                  onChange={(e) => handleFiltroChange('categoria', e.target.value)}
                >
                  <MenuItem value="">Todas las categorías</MenuItem>
                  {categorias.map((cat) => (
                    <MenuItem key={cat} value={cat}>{cat}</MenuItem>
                  ))}
                </Select>
              </FormControl>

              {/* Rango de Precio */}
              <Box>
                <Typography variant="body2" fontWeight={600} gutterBottom>Rango de Precio</Typography>
                <Stack spacing={1}>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <TextField
                      size="small"
                      type="number"
                      placeholder="Mín"
                      value={precioMinTemp}
                      onChange={(e) => setPrecioMinTemp(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          aplicarFiltrosPrecios();
                        }
                      }}
                      InputProps={{
                        startAdornment: <InputAdornment position="start">$</InputAdornment>,
                      }}
                      inputProps={{ min: 0 }}
                    />
                    <Typography variant="body2" color="text.secondary">-</Typography>
                    <TextField
                      size="small"
                      type="number"
                      placeholder="Máx"
                      value={precioMaxTemp}
                      onChange={(e) => setPrecioMaxTemp(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          aplicarFiltrosPrecios();
                        }
                      }}
                      InputProps={{
                        startAdornment: <InputAdornment position="start">$</InputAdornment>,
                      }}
                      inputProps={{ min: 0 }}
                    />
                  </Stack>
                  <Button
                    size="small"
                    variant="outlined"
                    onClick={aplicarFiltrosPrecios}
                    disabled={!precioMinTemp && !precioMaxTemp}
                  >
                    Aplicar Rango
                  </Button>
                </Stack>
              </Box>

              {/* Stock */}
              <FormControlLabel
                control={
                  <Checkbox
                    checked={filtros.soloConStock}
                    onChange={(e) => handleFiltroChange('soloConStock', e.target.checked)}
                  />
                }
                label="Solo productos con stock"
              />

              {/* Ordenar */}
              <FormControl fullWidth size="small">
                <InputLabel>Ordenar por</InputLabel>
                <Select
                  value={filtros.ordenar}
                  label="Ordenar por"
                  onChange={(e) => handleFiltroChange('ordenar', e.target.value)}
                >
                  <MenuItem value="relevancia">Relevancia</MenuItem>
                  <MenuItem value="mas-vendido">Más Vendidos</MenuItem>
                  <MenuItem value="precio-asc">Precio: Menor a Mayor</MenuItem>
                  <MenuItem value="precio-desc">Precio: Mayor a Menor</MenuItem>
                  <MenuItem value="nombre-asc">Nombre: A-Z</MenuItem>
                  <MenuItem value="nombre-desc">Nombre: Z-A</MenuItem>
                  <MenuItem value="stock-desc">Mayor Stock</MenuItem>
                </Select>
              </FormControl>

            </Stack>
          </Stack>
        </AccordionDetails>
        {/* Botones de acción para aplicar o cancelar filtros */}
        <Stack direction="row" spacing={2} justifyContent="flex-end" sx={{ mt: 2 }}>
          <Button
            size="small"
            variant="outlined"
            onClick={() => {
              // Revertir cambios locales a los últimos aplicados
              setFiltros(ultimosAplicados);
              setPrecioMinTemp(ultimosAplicados.precioMin || '');
              setPrecioMaxTemp(ultimosAplicados.precioMax || '');
            }}
          >
            Cancelar
          </Button>
          <Button
            size="small"
            variant="contained"
            onClick={() => {
              const aplicar = {
                ...filtros,
                precioMin: precioMinTemp,
                precioMax: precioMaxTemp
              };
              setFiltros(aplicar);
              setUltimosAplicados(aplicar);
              onFilterChange(aplicar);
              setFiltrosAbiertos(false);
            }}
          >
            Aplicar filtros
          </Button>
        </Stack>
      </Accordion>
    </Box>
  );
};

export default Buscador;
