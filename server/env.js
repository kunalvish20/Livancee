import {config} from 'dotenv';
import {fileURLToPath} from 'node:url';

// Vite reads .env.local automatically; the Node API needs to load it too.
// Existing process variables (for example, Vercel settings) take precedence.
config({path:fileURLToPath(new URL('../.env.local', import.meta.url))});
config({path:fileURLToPath(new URL('../.env', import.meta.url))});
