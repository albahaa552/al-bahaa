import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';

const hideNetlifyBadge = () => {
  document.querySelectorAll('iframe, [class*="netlify"], [id*="netlify"], [data-nf-variant]').forEach((element) => {
    const content = element.textContent || '';
    const source = element.getAttribute('src') || '';
    if (content.includes('Powered by') || content.includes('Netlify') || source.includes('netlify')) {
      element.style.setProperty('display', 'none', 'important');
    }
  });

  document.querySelectorAll('a').forEach((link) => {
    if (link.href.includes('netlify.com') && link.textContent.includes('Netlify')) {
      link.style.setProperty('display', 'none', 'important');
    }
  });
};

hideNetlifyBadge();
new MutationObserver(hideNetlifyBadge).observe(document.documentElement, { childList: true, subtree: true });

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
