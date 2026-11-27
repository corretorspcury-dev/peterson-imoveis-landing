import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import {initGoogleAds} from './utils/googleAds';

initGoogleAds();

createRoot(document.getElementById('root')!).render(<App />);
