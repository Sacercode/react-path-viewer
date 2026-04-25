import React from 'react';
import ReactDOM from 'react-dom/client';
import Configurator from './components/Configurator/Configurator';
import reportWebVitals from './reportWebVitals';

const root = ReactDOM.createRoot(document.getElementById('path-viewer'));
root.render(
  <React.StrictMode>
    <Configurator />
  </React.StrictMode>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
