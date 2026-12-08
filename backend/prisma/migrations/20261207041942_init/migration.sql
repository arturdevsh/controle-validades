-- CreateTable
CREATE TABLE "alerta" (
    "id" SERIAL NOT NULL,
    "dias_antes_vencimento" INTEGER,
    "status" VARCHAR(100),
    "data_gerado" DATE,
    "lote_id" INTEGER,

    CONSTRAINT "alerta_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "laboratorio" (
    "id" SERIAL NOT NULL,
    "nome" VARCHAR(100),
    "cnpj" VARCHAR(20),
    "representante" VARCHAR(100),

    CONSTRAINT "laboratorio_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lote" (
    "id" SERIAL NOT NULL,
    "numero_lote" VARCHAR(100),
    "quantidade" INTEGER,
    "data_recebimento" DATE,
    "data_validade" DATE,
    "medicamento_id" INTEGER,

    CONSTRAINT "lote_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "medicamento" (
    "id" SERIAL NOT NULL,
    "nome" VARCHAR(100),
    "dosagem" VARCHAR(50),
    "tipo" VARCHAR(50),
    "laboratorio_id" INTEGER,

    CONSTRAINT "medicamento_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "alerta" ADD CONSTRAINT "alerta_lote_id_fkey" FOREIGN KEY ("lote_id") REFERENCES "lote"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "lote" ADD CONSTRAINT "lote_medicamento_id_fkey" FOREIGN KEY ("medicamento_id") REFERENCES "medicamento"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "medicamento" ADD CONSTRAINT "medicamento_laboratorio_id_fkey" FOREIGN KEY ("laboratorio_id") REFERENCES "laboratorio"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;
