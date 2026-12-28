import { bindings, defineConfig } from 'cf/config'
export default defineConfig({
  worker: {
    name: 'repath-inbox',
    entrypoint: './worker.mjs',
    compatibilityDate: '2026-09-01',
    workersDev: true,
    env: {
      DB: bindings.d1({
        name: 'repath-inbox',
        id: 'ce06df32-c11a-434a-bb38-cec64bb9fb93',
      }),
    },
  },
})
