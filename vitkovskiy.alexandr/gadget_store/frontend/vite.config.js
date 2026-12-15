import {defineConfig} from 'vite';
const proxy = {
  '/api': {target: 'http://127.0.0.1:5180', rewrite: (path) => path.slice(4)},
};
export default defineConfig({
  server: {port: 5173, strictPort: true, proxy},
  preview: {proxy},
});
