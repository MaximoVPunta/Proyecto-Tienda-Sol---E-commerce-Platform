// src/pages/_app.js
import "../styles/globals.css";
import 'react-toastify/dist/ReactToastify.css';
import Head from 'next/head';
import CssBaseline from '@mui/material/CssBaseline';
import { CartProvider } from "../contextoCarrito/carritoContexto";
import { UserProvider } from "../contextoCarrito/usuarioContexto";
import { NotificacionesProvider } from "../contextoCarrito/notificacionesContexto";
import { LoadingProvider } from "../context/LoadingContext";
import { ThemeProvider, ThemeContext } from "../context/ThemeContext";
import { ToastContainer } from 'react-toastify';
import LoadingSpinner from "../componentes/LoadingSpinner";
import { useContext } from 'react';

function AppContent({ Component, pageProps }) {
  const { mode } = useContext(ThemeContext);

  return (
    <>
      <Head>
        <title>Tienda Sol</title> 
        <link rel="icon" href="/favicon.png" />
        <meta name="viewport" content="initial-scale=1, width=device-width" />
      </Head>
      <Component {...pageProps} />
      <LoadingSpinner />
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme={mode === 'light' ? 'light' : 'dark'}
        role="alert"
        aria-live="polite"
      />
    </>
  );
}

function MyApp({ Component, pageProps }) {
  return (
    <ThemeProvider>
      <UserProvider>
        <NotificacionesProvider>
          <CartProvider>
            <LoadingProvider>
              <AppContent Component={Component} pageProps={pageProps} />
            </LoadingProvider>
          </CartProvider>
        </NotificacionesProvider>
      </UserProvider>
    </ThemeProvider>
  );
}

export default MyApp;