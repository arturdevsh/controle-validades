import { execSync } from 'node:child_process'

// Roda uma vez antes de todos os testes: cria o banco de teste (se não existir)
// e aplica as migrations, igual ao que acontece em produção.
export default function setup() {
    const url =
        process.env.TEST_DATABASE_URL ??
        'postgresql://shelfy:shelfy@localhost:5432/controle_validades_test'
    execSync('npx prisma migrate deploy', {
        env: { ...process.env, DATABASE_URL: url },
        stdio: 'inherit',
    })
}
