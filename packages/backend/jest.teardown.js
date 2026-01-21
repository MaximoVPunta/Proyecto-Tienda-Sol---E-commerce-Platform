import mongoose from 'mongoose';

export default async function globalTeardown() {
  // Cerrar todas las conexiones de MongoDB después de todos los tests
  try {
    await mongoose.disconnect();
  } catch (error) {
    
  }
}
