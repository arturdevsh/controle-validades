-- CreateEnum
CREATE TYPE "tipo_movimentacao" AS ENUM ('venda', 'perda', 'descarte', 'ajuste');

-- CreateTable
CREATE TABLE "movimentacao" (
    "id" SERIAL NOT NULL,
    "tipo" "tipo_movimentacao" NOT NULL,
    "variacao" INTEGER NOT NULL,
    "saldo" INTEGER NOT NULL,
    "observacao" VARCHAR(200),
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lote_id" INTEGER NOT NULL,

    CONSTRAINT "movimentacao_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "movimentacao_lote_id_idx" ON "movimentacao"("lote_id");

-- AddForeignKey
ALTER TABLE "movimentacao" ADD CONSTRAINT "movimentacao_lote_id_fkey" FOREIGN KEY ("lote_id") REFERENCES "lote"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;
