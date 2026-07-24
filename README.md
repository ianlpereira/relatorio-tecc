# Relatorio TECC

Dashboard que le o PDF "Relacao de NF de Saida" (TECC Empreendimentos) direto no
navegador e mostra clientes, periodo, valores e quantidade de notas.

Tudo roda no cliente: o PDF nunca sai do navegador, nada e enviado a um
servidor, e os dados somem ao fechar ou recarregar a aba (sem banco de dados).

## Estrutura (monorepo, npm workspaces)

```
apps/web         React + Vite + TypeScript, a interface do dashboard
packages/parser  Extracao de texto do PDF (pdf.js), parsing das linhas e agregacoes
```

`packages/parser` e consumido diretamente como codigo-fonte por `apps/web`
(sem etapa de build separada).

## Como os dados sao tratados

- **Clientes**: cada nota traz um codigo e um CNPJ. O agrupamento usa a raiz do
  CNPJ (8 primeiros digitos), que identifica a empresa independente da filial —
  isso tambem absorve variacoes de grafia do mesmo cliente (ex.: "TECC
  EMPREENDIMENTOS", "TECC EMPRENDIMENTOS", "TECC EMPREENDIMETOS" caem no mesmo
  grupo por compartilharem o mesmo CNPJ raiz).
- **Data**: filtro de periodo (de/ate) sobre a data de emissao.
- **Valor**: soma e media do valor total (Vl.Total) por cliente, por dia e por
  forma de pagamento.
- **Quantidade**: numero de notas por cliente/periodo/forma de pagamento.

## Funcionalidades

- **Tabela de clientes expansivel**: clicar em um cliente mostra as notas
  fiscais individuais por tras daquele grupo.
- **Concentracao de receita**: indicador de quanto os 3 maiores clientes
  representam do valor total.
- **Grafico por forma de pagamento**: valor e quantidade agrupados por F.PG
  (VEND, DINH, DUPL, S.RE, CART, etc.).
- **Exportar CSV**: baixa a tabela de clientes (agregada) para abrir em Excel.
- **Adicionar arquivo**: acrescenta notas de outro PDF ao conjunto atual,
  ignorando notas fiscais duplicadas (mesmo numero de NF).
- **Comparar periodos**: envie um segundo PDF (outro mes/periodo) para ver a
  variacao de valor, quantidade e clientes novos/perdidos lado a lado.

## Rodando localmente

```bash
npm install
npm run dev
```

Abra o endereco local exibido pelo Vite e arraste o PDF na tela inicial.

## Testes

```bash
npm test        # testes do parser (vitest)
npm run typecheck
```

## Deploy

`.github/workflows/deploy.yml` builda `apps/web` e publica em GitHub Pages a
cada push em `main` (Settings > Pages > Source: GitHub Actions precisa estar
habilitado uma vez no repositorio).
