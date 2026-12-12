import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
// Relative base works on GitHub Pages under any repository name (routing uses #hashes)
export default defineConfig({base:'./',plugins:[react()]});
