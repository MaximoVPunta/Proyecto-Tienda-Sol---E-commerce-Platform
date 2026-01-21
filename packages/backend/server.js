import dotenv from 'dotenv';
import app from './index.js'; 
import { connectDB } from './main/config/database.js'; 
dotenv.config();

const PORT = process.env.PORT || process.env.SERVER_PORT || 3000;

// Solo iniciar el servidor si no estamos en modo test
if (process.env.NODE_ENV !== 'test') {
  connectDB();
  app.listen(PORT, () => {
    console.log(`Servidor corriendo en puerto ${PORT}`);
  });
}
