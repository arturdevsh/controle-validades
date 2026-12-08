// Ensina o TypeScript que a requisição do Express pode carregar o id do usuário logado
declare global {
    namespace Express {
        interface Request {
            usuarioId?: number
        }
    }
}

export {}
