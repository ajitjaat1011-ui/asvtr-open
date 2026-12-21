import { createRoot } from 'react-dom/client';
import App from './app.jsx';

const mount = () => createRoot(document.getElementById('root')).render(<App />);
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
else mount();
