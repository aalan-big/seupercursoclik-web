-- Busca por número de peito: vários números por foto (docs/plano-busca-peito-e-rosto.md, Fase 2)
-- CreateTable
CREATE TABLE "foto_numeros" (
    "foto_id" UUID NOT NULL,
    "galeria_id" UUID NOT NULL,
    "numero" TEXT NOT NULL,

    CONSTRAINT "foto_numeros_pkey" PRIMARY KEY ("foto_id","numero")
);

-- CreateIndex
CREATE INDEX "foto_numeros_galeria_id_numero_idx" ON "foto_numeros"("galeria_id", "numero");

-- AddForeignKey
ALTER TABLE "foto_numeros" ADD CONSTRAINT "foto_numeros_foto_id_fkey" FOREIGN KEY ("foto_id") REFERENCES "fotos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "foto_numeros" ADD CONSTRAINT "foto_numeros_galeria_id_fkey" FOREIGN KEY ("galeria_id") REFERENCES "galerias"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Dados: o número que já existia (um por foto) vira a primeira linha, com a mesma
-- normalização do código (sem espaços, maiúsculo, sem zeros à esquerda se for só dígito)
INSERT INTO "foto_numeros" ("foto_id", "galeria_id", "numero")
SELECT "id", "galeria_id", n
FROM (
    SELECT "id", "galeria_id",
           CASE WHEN t ~ '^[0-9]+$' THEN COALESCE(NULLIF(ltrim(t, '0'), ''), '0') ELSE t END AS n
    FROM (
        SELECT "id", "galeria_id", upper(regexp_replace("numero_identificacao", '\s+', '', 'g')) AS t
        FROM "fotos"
        WHERE "numero_identificacao" IS NOT NULL
    ) limpos
    WHERE t <> ''
) normalizados
ON CONFLICT DO NOTHING;
