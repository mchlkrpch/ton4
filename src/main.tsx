import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx';
import { TonConnectUIProvider } from '@tonconnect/ui-react';
import { ChakraProvider, defaultSystem } from '@chakra-ui/react';
import WebApp from '@twa-dev/sdk';

try {
  WebApp.ready();
} catch (e) {
  console.log("WebApp запускается вне Telegram");
}

const manifestUrl = 'https://ton-connect.github.io/demo-dapp-with-react-ui/tonconnect-manifest.json';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ChakraProvider value={defaultSystem}>
      <TonConnectUIProvider manifestUrl={'https://resume-supper-racoon.ngrok-free.dev/tonconnect-manifest.json'}>
        <App />
      </TonConnectUIProvider>
    </ChakraProvider>
  </React.StrictMode>,
)