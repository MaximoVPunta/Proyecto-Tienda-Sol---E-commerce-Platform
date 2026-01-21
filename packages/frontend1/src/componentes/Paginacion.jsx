import { Box, Typography, Pagination, Stack } from '@mui/material';

const Paginacion = ({ paginaActual, totalPaginas, onPageChange, totalItems, itemsPorPagina }) => {
  const startItem = (paginaActual - 1) * itemsPorPagina + 1;
  const endItem = Math.min(paginaActual * itemsPorPagina, totalItems);

  if (totalPaginas <= 1) {
    return null;
  }

  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      justifyContent="space-between"
      alignItems="center"
      spacing={2}
      sx={{ mt: 4 }}
    >
      <Typography variant="body2" color="text.secondary">
        Mostrando <strong>{startItem}</strong> - <strong>{endItem}</strong> de{' '}
        <strong>{totalItems}</strong> productos
      </Typography>

      <Pagination
        count={totalPaginas}
        page={paginaActual}
        onChange={(event, page) => onPageChange(page)}
        color="primary"
        size="large"
        showFirstButton
        showLastButton
      />
    </Stack>
  );
};

export default Paginacion;
