import React, { useEffect } from 'react';
import Head from 'next/head';
import '../styles/globals.css';
import { useAuthStore } from '../store/authStore';
import { ThemeProvider } from '../context/ThemeContext';

export default function App({ Component, pageProps }) {
  const { initAuth } = useAuthStore();

  useEffect(() => {
    initAuth();
  }, [initAuth]);

  return (
    <ThemeProvider>
      <>
        <Head>
          <title>CampusAI — College RAG Knowledge Assistant</title>
          <meta
            name="description"
            content="Official AI-powered college knowledge assistant grounded in verified campus documents."
          />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <link rel="icon" href="/favicon.ico" />
        </Head>
        <Component {...pageProps} />
      </>
    </ThemeProvider>
  );
}
