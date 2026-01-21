import { ZodError } from "zod";
import ApiError, { ValidationError } from "../errors/ApiError.js";

export default function errorHandler(err, req, res, next) {
  console.error(`[ERROR] ${err.name || 'Error'}: ${err.message}`);

  let status = err.status || 500;
  let message = err.message || "Error interno del servidor";
  let details;

  if (err instanceof ZodError) {
    status = 400;
    message = "Datos inválidos";
    details = err.errors.map(e => ({
      path: e.path.join("."),
      message: e.message,
    }));
  }
  else if (err instanceof ApiError) {
    status = err.status;
    message = err.message;
  }
  else {
    console.error("Error no controlado:", err);
  }

  const response = { 
    error: message,
    status,
    name: err.name || "ErrorInterno",
  };

  if (details) response.details = details;

  res.status(status).json(response);
}
