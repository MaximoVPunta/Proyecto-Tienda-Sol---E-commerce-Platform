import { useState, useEffect } from 'react';
import {
  Box,
  Chip,
  TextField,
  Autocomplete,
  Typography,
  CircularProgress,
  createFilterOptions
} from '@mui/material';
import { Add as AddIcon } from '@mui/icons-material';
import { getCategorias, createCategoria } from '../services/api';
import { toast } from 'react-toastify';

const filter = createFilterOptions();

const SelectorCategorias = ({ value = [], onChange, error, helperText }) => {
  const [categorias, setCategorias] = useState([]);
  const [loading, setLoading] = useState(false);

  // Cargar categorías al montar
  useEffect(() => {
    cargarCategorias();
  }, []);

  const cargarCategorias = () => {
    setLoading(true);
    getCategorias()
      .then(data => {
        // Extraer solo los nombres de las categorías
        const nombresCategorias = Array.isArray(data) 
          ? data.map(cat => cat.nombre) 
          : [];
        setCategorias(nombresCategorias);
      })
      .catch(() => {
        toast.error('Error al cargar categorías');
        setCategorias([]);
      })
      .finally(() => setLoading(false));
  };

  const normalizarNombre = (nombre) => {
    const limpio = nombre.trim();
    return limpio.charAt(0).toUpperCase() + limpio.slice(1).toLowerCase();
  };

  const handleChange = (event, newValue) => {
    // Buscar si hay algún valor que necesite ser creado
    const valoresFinales = [];
    const promesasCreacion = [];

    for (const item of newValue) {
      if (typeof item === 'string') {
        // Es una categoría existente o texto simple
        valoresFinales.push(item);
      } else if (item && item.inputValue) {
        // Es una nueva categoría a crear
        const nuevaCategoria = normalizarNombre(item.inputValue);
        
        if (nuevaCategoria.length < 2) {
          toast.error('La categoría debe tener al menos 2 caracteres');
          continue;
        }

        // Verificar si ya existe localmente
        if (categorias.includes(nuevaCategoria)) {
          toast.warning(`La categoría "${nuevaCategoria}" ya existe`);
          if (!valoresFinales.includes(nuevaCategoria)) {
            valoresFinales.push(nuevaCategoria);
          }
          continue;
        }

        // Crear en el backend
        const promesa = createCategoria(nuevaCategoria)
          .then(categoriaCreada => {
            toast.success(`✅ Categoría "${categoriaCreada.nombre}" creada`);
            // Actualizar lista local
            setCategorias(prev => [...prev, categoriaCreada.nombre].sort());
            return categoriaCreada.nombre;
          })
          .catch(error => {
            const errorMsg = error.response?.data?.error || 'Error al crear categoría';
            
            // Si ya existe en el servidor, agregarla de todos modos
            if (errorMsg.includes('ya existe')) {
              toast.info(`La categoría "${nuevaCategoria}" ya existía`);
              setCategorias(prev => {
                if (!prev.includes(nuevaCategoria)) {
                  return [...prev, nuevaCategoria].sort();
                }
                return prev;
              });
              return nuevaCategoria;
            }
            
            toast.error(errorMsg);
            return null;
          });

        promesasCreacion.push(promesa);
      }
    }

    // Si hay categorías por crear, esperar a que se creen
    if (promesasCreacion.length > 0) {
      setLoading(true);
      Promise.all(promesasCreacion)
        .then(categoriasCreadas => {
          const todasLasCategorias = [
            ...valoresFinales,
            ...categoriasCreadas.filter(Boolean)
          ];
          onChange(todasLasCategorias);
        })
        .finally(() => setLoading(false));
    } else {
      onChange(valoresFinales);
    }
  };

  return (
    <Box>
      <Typography variant="body2" fontWeight={600} gutterBottom>
        🏷️ Categorías del Producto *
      </Typography>
      
      <Autocomplete
        multiple
        freeSolo
        selectOnFocus
        clearOnBlur
        handleHomeEndKeys
        options={categorias}
        value={value}
        onChange={handleChange}
        loading={loading}
        filterSelectedOptions
        filterOptions={(options, params) => {
          const filtered = filter(options, params);

          const { inputValue } = params;
          
          // Si hay texto escrito y no coincide con ninguna opción
          const isExisting = options.some((option) => 
            inputValue.toLowerCase() === option.toLowerCase()
          );

          if (inputValue !== '' && !isExisting && inputValue.length >= 2) {
            const normalizado = normalizarNombre(inputValue);
            filtered.push({
              inputValue: inputValue,
              label: `Crear "${normalizado}"`,
            });
          }

          return filtered;
        }}
        getOptionLabel={(option) => {
          // Para opciones de tipo string (categorías existentes o seleccionadas)
          if (typeof option === 'string') {
            return option;
          }
          // Para opciones de crear nueva
          if (option.label) {
            return option.label;
          }
          return option;
        }}
        renderOption={(props, option) => {
          // Si es una opción para crear nueva
          if (option.inputValue) {
            return (
              <li {...props}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <AddIcon fontSize="small" color="primary" />
                  <Typography>{option.label}</Typography>
                </Box>
              </li>
            );
          }
          // Opción normal
          return <li {...props}>{option}</li>;
        }}
        renderTags={(tagValue, getTagProps) =>
          tagValue.map((option, index) => (
            <Chip
              label={option}
              {...getTagProps({ index })}
              color="primary"
              variant="outlined"
              size="small"
            />
          ))
        }
        renderInput={(params) => (
          <TextField
            {...params}
            placeholder={value.length === 0 ? "Selecciona o crea categorías..." : "Agregar más..."}
            error={error}
            helperText={helperText}
            InputProps={{
              ...params.InputProps,
              endAdornment: (
                <>
                  {loading ? <CircularProgress color="inherit" size={20} /> : null}
                  {params.InputProps.endAdornment}
                </>
              ),
            }}
          />
        )}
      />
      
      <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
        💡 Selecciona categorías existentes o escribe para crear nuevas (mínimo 2 caracteres)
      </Typography>
    </Box>
  );
};

export default SelectorCategorias;
