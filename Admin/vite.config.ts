import { defineConfig } from 'vite'

export default defineConfig(() => {
  // load plugin react via dynamic import at runtime
  const reactPlugin = require('@vitejs/plugin-react').default
  return {
    plugins: [reactPlugin()],
  }
})
