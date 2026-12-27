import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import MadePage from './MadePage';
import '../index.css';
import './made.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MadePage />
  </StrictMode>
);
