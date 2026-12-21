# Plano: busca por número de peito e por rosto

Escrito em 21/12/2026. Abrange os dois repositórios: o desktop (`seupercursoclik`) e a web (`seupercursoclik-web`).

## Objetivo

O comprador acha as fotos dele em segundos, digitando o número de peito ou mandando uma selfie, sem o fotógrafo marcar foto por foto e sem pagar serviço de IA na internet.

O princípio: **quem pensa é o computador do fotógrafo.** O desktop lê os números e calcula os vetores dos rostos, localmente e sem internet. Só o resultado sobe com a publicação: texto e números. A web só guarda e compara. A VPS, que é dividida com o SeuPercurso, não roda nenhum modelo de IA.

## Como é hoje

| Onde | O que existe |
|---|---|
| Desktop, banco local | `fotos.numero_identificacao`: **um** número por foto, com índice |
| Desktop, tela | aba Fotos do ensaio: o número é digitado à mão, um `prompt` por foto (`AbaFotos.vue`) |
| Desktop, busca | `GET /fotos/ensaio/{id}/buscar?numero=`, busca exata |
| Publicação | `publicacao/service.py` manda `numeroIdentificacao` (um só) por foto |
| Web, banco | `Foto.numeroIdentificacao` + índice `(galeriaId, numeroIdentificacao)` |
| Web, vitrine | caixa "Seu número de peito" na galeria, filtro exato (`publico.service.ts`) |
| Web, painel | filtro por número na tela da galeria |

O que falta: **ler o número sozinho**, aceitar **vários números por foto** (numa largada aparecem 5 atletas), **tolerar erro de leitura** e, depois, a **busca por rosto**.

## Visão geral das fases

| Fase | O que entrega | Depende de |
|---|---|---|
| **0. Prova com fotos reais** | taxa de acerto e tempo medidos; decisão de seguir | fotos de corrida do usuário |
| **1. Leitura de números no desktop** | o programa lê, o fotógrafo confere, vários números por foto | Fase 0 aprovada |
| **2. Busca por número na web** | vários números por foto, "números parecidos", link para compartilhar | Fase 1 |
| **3. Busca por selfie** | vetores de rosto no desktop, selfie no celular, comparação na web | Fase 2 + decisões de LGPD |

A Fase 1 e a Fase 2 podem ir ao ar juntas: um desktop antigo continua funcionando, porque a web aceita o formato velho.

---

## Fase 0: prova com fotos reais

Antes de construir telas, medir se a leitura é boa o bastante nas fotos do jeito que o fotógrafo tira.

1. **Amostra:** 200 a 300 fotos de 2 ou 3 eventos diferentes (luz de manhã, sol forte, chuva ou noite, largada cheia, atleta sozinho, número dobrado ou parcialmente coberto).
2. **Gabarito:** marcar à mão os números de cada foto numa planilha (`arquivo; numeros`).
3. **Script isolado** (`scripts/poc_ocr.py`, fora do app):
   - lê com **RapidOCR** (os modelos do PaddleOCR em formato ONNX, rodando no `onnxruntime` só com o processador);
   - testa 2 tamanhos de imagem (lado maior de 1600 e de 2400 px);
   - mede, por foto: números certos, números que faltaram, números errados e tempo;
   - gera um relatório simples (acerto por evento, tempo médio, exemplos de erro).
4. **Critério para seguir:**
   - **pelo menos 85% dos números visíveis encontrados**, com a conferência do fotógrafo cobrindo o resto;
   - **até 1 segundo por foto** num notebook comum.
5. **Na mesma prova, para a Fase 3:** rodar o detector e o reconhecedor de rosto em 50 fotos e medir tempo e quantos rostos achou.
6. **Licenças:** confirmar a licença de cada modelo para uso comercial. O RapidOCR e os modelos do PaddleOCR são Apache 2.0. Para rosto, **não usar os modelos prontos do InsightFace**, que são liberados só para pesquisa. Usar o **YuNet** (detector) e o **SFace** (reconhecedor) do OpenCV Zoo, que são de uso comercial liberado; conferir as licenças na hora de baixar.

**Entrega:** relatório com números reais e a decisão de seguir, ajustar ou parar.

---

## Fase 1: leitura de números no desktop

### 1.1 Motor de leitura (`seupercursoclik_engine/numeros.py`)

- **Entrada:** caminho da foto (JPG ou RAW, decodificado pelo `decode.py` que já existe) e as **regras do evento**.
- **Passos:**
  1. reduz a imagem (lado maior de 1600 a 2400 px, conforme a Fase 0);
  2. o RapidOCR acha as caixas de texto e lê cada uma;
  3. fica só com o que parece número de peito: só dígitos depois de limpar (`O→0`, `I/l→1`, `S→5`, `B→8`, só quando o resto da sequência é número), de 1 a 6 dígitos;
  4. aplica as regras do evento: **faixa de numeração** (por exemplo, de 1 a 3000) e quantidade de dígitos, se informados. Isso derruba muito lixo, como horário no relógio, ano na camiseta ou placa de carro;
  5. descarta caixas minúsculas e leituras com confiança baixa;
  6. junta repetidos (o mesmo número lido duas vezes na foto).
- **Saída:** lista de `{numero, confianca, caixa: [x, y, largura, altura]}`.
- **Desempenho:** um único processo de leitura, com o modelo carregado uma vez só e usando no máximo metade dos núcleos do processador, para o fotógrafo continuar trabalhando.

### 1.2 Banco local (migração Alembic)

Tabela nova **`foto_numeros`**:

| coluna | tipo | observação |
|---|---|---|
| id | text (uuid) | |
| foto_id | FK → fotos | índice |
| numero | text | índice `(ensaio_id, numero)` via join, ou coluna `ensaio_id` repetida para busca rápida |
| confianca | real null | null quando foi digitado |
| origem | text | `leitura` ou `manual` |
| confirmado | bool | o fotógrafo conferiu |
| caixa | text null | JSON `[x,y,w,h]`, para destacar o número na foto |

Mudanças nas tabelas que já existem:
- **`fotos`:** `numeros_lidos_em` (datetime null) diz se a foto já passou pela leitura, para continuar de onde parou se o programa fechar.
- **`ensaios`:** `numeros_ativo` (bool), `numeros_min`, `numeros_max` e `numeros_digitos` (int null).
- **Dados antigos:** todo `fotos.numero_identificacao` preenchido vira uma linha `origem=manual, confirmado=1`. A coluna antiga continua sendo preenchida com o primeiro número, para o código antigo não quebrar.

### 1.3 Fila em segundo plano

- Um trabalhador (`threading`, no mesmo padrão de `nuvem/service.py` e `pedidos/sincronizar.py`) pega as fotos do ensaio com `numeros_lidos_em is null`.
- **Começa sozinho** depois da importação, se o ensaio for de evento com `numeros_ativo`. Também dá para disparar com o botão "Ler números".
- **Rotas:**
  - `POST /ensaios/{id}/numeros/ler`: enfileira;
  - `GET /ensaios/{id}/numeros/progresso`: `{total, lidas, com_numero, pendentes_conferencia}`;
  - `POST /ensaios/{id}/numeros/pausar`.
- **Erro numa foto:** registra e segue, como já é feito na importação.

### 1.4 Telas do desktop

1. **Novo ensaio, quando é evento:** caixa "Ler números de peito automaticamente" (ligada por padrão) e campos opcionais "Numeração de ___ até ___".
2. **Aba Fotos:**
   - barra de progresso "Lendo números… 1.230 de 5.000";
   - os números aparecem como etiquetas em cima de cada miniatura;
   - o filtro por número passa a buscar em `foto_numeros`.
3. **Tela "Conferir números"**, nova e acessada por um botão na aba Fotos:
   - mostra primeiro as fotos com **leitura de confiança baixa** e as **sem número**;
   - foto grande com a caixa do número destacada e os números como etiquetas editáveis: apagar, corrigir, adicionar;
   - atalhos de teclado: Enter confirma e vai para a próxima, Delete apaga a etiqueta, N adiciona;
   - contador "faltam 84 para conferir". Conferir não é obrigatório para publicar, mas aparece como aviso no modal de publicação.
4. **Busca do fotógrafo:** a busca da aba Fotos usa os vários números.

### 1.5 Publicação

- Em `publicacao/service.py`, cada foto passa a mandar `numeros: ["108", "1043"]` e continua mandando `numeroIdentificacao` com o primeiro, por compatibilidade.
- Vão os números **confirmados** e os **lidos com confiança acima do corte** definido na Fase 0. Leitura duvidosa e não conferida não vai, para não mostrar a foto errada ao comprador.
- **Ao republicar:** os números da foto são substituídos pelos novos.

### 1.6 Instalador

- No `seupercursoclik-backend.spec`, incluir o `onnxruntime` e o `rapidocr` com `collect_all`, e os modelos ONNX em `datas`.
- O instalador deve crescer uns 30 a 50 MB; medir na Fase 1.
- Testar em Windows 10 com 8 GB de RAM e sem placa de vídeo.

### 1.7 Testes (pytest)

- **Limpeza e regras:** `1O8 → 108`, faixa, dígitos, repetidos. Sem modelo: entrada simulada.
- **Motor:** 5 fotos pequenas de exemplo em `test/fixtures`, comparadas com o gabarito.
- **Fila:** continua de onde parou, pausa, erro numa foto não trava o resto.
- **Migração:** `numero_identificacao` antigo vira `foto_numeros`.
- **Publicação:** o corpo do envio leva `numeros[]`.

---

## Fase 2: busca por número na web

### 2.1 Contrato (`packages/contratos/src/sync/sync.ts`)

- Foto do lote: `numeros?: string[]` (no máximo 20 por foto, até 10 caracteres cada).
- `numeroIdentificacao?` continua aceito. Se vier só ele, vale como `numeros: [ele]`, e assim o desktop antigo continua funcionando.

### 2.2 Banco (migração Prisma)

Tabela nova **`foto_numeros`**:

| coluna | tipo |
|---|---|
| foto_id | uuid FK → fotos (cascade) |
| galeria_id | uuid (repetido, para busca sem join) |
| numero | text |

- Chave primária `(foto_id, numero)`, índice `(galeria_id, numero)`.
- Preencher com o `numeroIdentificacao` que já existe (migração de dados).
- `Foto.numeroIdentificacao` fica por enquanto (download e pedidos usam). Depois passa a ser derivado.

### 2.3 Servidor

- **`sync.service.ts`:** na confirmação do lote, grava `foto_numeros`, apagando e regravando os números de cada foto atualizada, dentro da mesma transação.
- **`publico.service.ts` / repositório:**
  - **busca exata:** `WHERE galeria_id = ? AND numero = ?` → fotos;
  - **nada encontrado:** busca **números parecidos** na própria galeria. Lista os números distintos (poucos milhares no máximo), calcula a diferença de 1 dígito (troca, falta ou sobra) e devolve até 5 sugestões com a quantidade de fotos de cada uma: "Não achamos o 1085. Você quis dizer **1086** (12 fotos) ou **1035** (4 fotos)?". Sem extensão nova no Postgres.
- **Painel e pedidos:** o filtro de número do painel usa a tabela nova. O nome do arquivo baixado continua usando o primeiro número.

### 2.4 Vitrine

- **Caixa de busca:** mais destacada em galeria de evento, logo no topo e em cima das fotos no celular.
- **Resultado:** "12 fotos com o número **108**", com botão **"Comprar todas"** (o pacote por número, se o fotógrafo tiver pacote) e as sugestões quando não achar nada.
- **Link para compartilhar:** `clik.seupercurso.esp.br/@fotografo/evento?numero=108`, que o fotógrafo pode mandar no grupo da corrida.
- Busca sem login. Limite de 60 buscas por minuto por IP, só por segurança.

### 2.5 Painel do fotógrafo

- Na tela da galeria: "**4.812 de 5.000 fotos com número**" e o filtro aceitando vários números.

### 2.6 Testes

- **Unidade:** "números parecidos" (troca, falta, sobra, sem repetir).
- **e2e:** um lote com `numeros[]` grava a tabela; um lote antigo só com `numeroIdentificacao` continua funcionando; a busca exata e as sugestões na rota pública.

---

## Fase 3: busca por selfie (vetores)

> **Antes de começar:** decidir as questões de LGPD abaixo. Rosto é **dado biométrico, que a lei trata como dado pessoal sensível** (art. 11). Precisa de **consentimento** específico e de cuidado com guarda e exclusão.

### 3.1 Desktop: rostos e vetores

- **Modelos** (OpenCV Zoo, uso comercial liberado):
  - **YuNet**, que acha os rostos;
  - **SFace**, que transforma cada rosto num vetor de 128 números.
  - Rodam no `onnxruntime`, que já entra na Fase 1.
- **Fila:** a mesma da Fase 1, com um passo a mais ("Procurando rostos…").
- **Banco local, tabela `foto_rostos`:**
  - `id`, `foto_id`, `vetor` (blob de 512 bytes = 128 × float32, normalizado), `caixa`, `qualidade`;
  - descarta rostos muito pequenos (menos de uns 40 px) ou de perfil demais.
- **Ensaio:** `rostos_ativo` (bool), **desligado por padrão**. Ligar é uma escolha do fotógrafo, com o texto de responsabilidade sobre o consentimento dos fotografados (ver 3.5).
- **Publicação:** os vetores sobem com a foto (`rostos: [{vetor: base64, caixa}]`).

### 3.2 Web: guardar e comparar

- **Tabela `foto_rostos`:** `foto_id`, `galeria_id`, `vetor` (bytea de 512 bytes), `caixa`, com índice por `galeria_id`.
- **Comparação na memória do servidor:**
  - carrega os vetores da galeria uma vez e guarda em cache por alguns minutos;
  - 20 mil rostos × 128 números = uns 10 MB e alguns milissegundos por busca;
  - **não precisa do pgvector** nem de trocar a imagem do Postgres na VPS.
- **Rota:** `POST /publico/galerias/:conta/:slug/busca-rosto`, com corpo `{vetor: base64}`. Devolve as fotos com semelhança acima do corte, ordenadas.
- **Limite:** 10 buscas por minuto por IP. A rota só funciona se a galeria tiver `rostos_ativo`.

### 3.3 Celular do comprador: a selfie não sai do aparelho

- A página carrega o YuNet e o SFace com o **onnxruntime-web** (WebAssembly). É um download único de uns 40 MB que fica guardado no navegador. Medir na Fase 0; se for pesado demais no 4G, ver 3.4.
- **Fluxo:**
  1. aviso e consentimento;
  2. a câmera abre (ou escolhe uma foto da galeria);
  3. acha o rosto e confere se está nítido e de frente;
  4. calcula o vetor;
  5. manda **só o vetor**;
  6. mostra "Encontramos 9 fotos suas".
- **A selfie nunca é enviada nem guardada.**

### 3.4 Plano B, se o modelo for pesado demais para o celular

- A selfie vai para a VPS, é processada **só na memória** (sem gravar em disco) e descartada, devolvendo o vetor.
- Custa uns 100 a 200 ms de processador por selfie. Tem limite por IP e roda com prioridade baixa, para não disputar com o SeuPercurso.
- **Só usar se a Fase 0 mostrar que o plano principal não serve.** Muda o texto de privacidade: a selfie passa a sair do aparelho, mesmo sem ser guardada.

### 3.5 LGPD: o que precisa estar pronto antes de ligar

1. **Fotógrafo:** ao ligar a busca por rosto, aceita um termo dizendo que tem base para tratar a imagem dos participantes (aviso no regulamento do evento ou da assessoria).
2. **Comprador:** consentimento explícito antes da selfie, explicando que a foto fica no aparelho e só a "impressão" numérica é comparada.
3. **Guarda:** os vetores da web são **apagados quando a galeria é encerrada** (ou em até 30 dias depois, junto com o prazo de download). Os do desktop seguem a exclusão do ensaio.
4. **Direito de pedir exclusão:** um participante pode pedir para sair; o fotógrafo apaga os rostos dele pela tela de conferência.
5. **Textos:** páginas de **Privacidade** e **Termos** atualizadas; registro dessa atividade de tratamento.
6. **Recomendação:** um advogado revisa os textos e o fluxo antes de ligar em produção.

### 3.6 Testes

- **Desktop:** detector e vetor nas fotos de exemplo; descarte de rosto pequeno; vetor normalizado.
- **Web:** comparação (o vetor idêntico vem primeiro, o diferente fica abaixo do corte); rota recusa galeria sem `rostos_ativo`; limite por IP; vetores apagados ao encerrar.
- **Navegador:** o vetor calculado no navegador bate com o do desktop para a mesma imagem (diferença menor que 0,01). Isso garante que os dois lados usam o mesmo modelo.

---

## Quanto cabe em cada plano (decidir)

- **Sugestão:** a leitura de **números** liberada em **todos os planos**, porque é o que vende evento, e a **busca por selfie** como **recurso PRO/Business**.
- Isso entraria em `permite_busca_rosto` no plano, seguindo o mesmo padrão dos outros recursos.

## Riscos e como lidar

| Risco | Como lidar |
|---|---|
| Leitura erra em foto difícil (número dobrado, de lado, molhado) | conferência no desktop; "números parecidos" na web; só publica leitura confiável |
| PC fraco fica lento | um processo só, metade dos núcleos, pausa; roda enquanto o fotógrafo trata as fotos |
| Instalador maior | medir; se passar de 100 MB, baixar os modelos na primeira vez que ligar o recurso |
| Modelo de rosto pesado no celular | plano B (3.4), ou um modelo menor |
| LGPD na busca por rosto | desligado por padrão, consentimento dos dois lados, apagar ao encerrar, revisão jurídica |
| Desktop antigo publicando | a web aceita `numeroIdentificacao` sozinho |
| VPS compartilhada | a VPS nunca roda modelo (no plano principal); comparação em memória e com limite |

## Ordem de trabalho e tamanho

| Etapa | Tamanho estimado |
|---|---|
| Fase 0: script, gabarito e relatório | 1 a 2 dias, mais o tempo para separar e marcar as fotos |
| Fase 1: motor, fila, banco, telas, publicação e instalador | 4 a 6 dias |
| Fase 2: contrato, banco, servidor, vitrine e painel | 2 a 3 dias |
| Fase 3: rostos no desktop, web e navegador | 5 a 8 dias, mais a revisão jurídica |

As Fases 1 e 2 saem juntas, numa versão nova do desktop (0.6.0) e numa publicação da web. A Fase 3 sai depois, ligada galeria por galeria.

## Decisões pendentes

1. **Fotos para a Fase 0:** 200 a 300 fotos reais de 2 ou 3 eventos.
2. **Corte de confiança e o que publicar sem conferência**, definidos com os números da Fase 0.
3. **Números por plano:** todos os planos ou só alguns?
4. **Selfie:** recurso PRO? Plano principal no celular ou plano B na VPS (depende da Fase 0)?
5. **LGPD:** texto do termo do fotógrafo e do consentimento do comprador; revisão jurídica.
