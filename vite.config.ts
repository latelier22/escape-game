import { defineConfig } from 'vite';
export default defineConfig({base:'/adventure-3d/',server:{proxy:{'/adventure-3d/api':{target:'http://127.0.0.1:8081',rewrite:p=>p.replace('/adventure-3d/api','/api.php')}}},build:{chunkSizeWarningLimit:1800}});
