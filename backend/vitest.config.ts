import { defineConfig } from 'vitest/config'

// Os testes usam um banco SEPARADO (controle_validades_test), que é apagado a cada teste.
// Com o docker compose rodando, o Postgres já está em localhost:5432.
const TEST_DATABASE_URL =
    process.env.TEST_DATABASE_URL ??
    'postgresql://shelfy:shelfy@localhost:5432/controle_validades_test'

export default defineConfig({
    test: {
        env: { DATABASE_URL: TEST_DATABASE_URL, JWT_SECRET: 'segredo-so-para-testes' },
        globalSetup: './tests/setup-global.ts',
        // Todos os arquivos usam o mesmo banco: rodar em paralelo faria um apagar os dados do outro
        fileParallelism: false,
    },
})
