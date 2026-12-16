import { defineConfig } from '@playwright/test';
export default defineConfig({testDir:'./tests',use:{baseURL:'http://127.0.0.1:5173/adventure-3d/'},webServer:[{command:'pnpm run dev:api',url:'http://127.0.0.1:8081/api.php',reuseExistingServer:false},{command:'pnpm dev',url:'http://127.0.0.1:5173/adventure-3d/',reuseExistingServer:false}]});
