import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import {initGoogleAds} from './utils/googleAds';
import {initMetaPixel} from './utils/metaPixel';
import {flushOutbox} from './utils/leadDelivery';

initGoogleAds();
initMetaPixel();
void flushOutbox();

createRoot(document.getElementById('root')!).render(<App />);
