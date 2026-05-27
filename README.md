# 🌿 GreenCart Haven

> E-commerce de mercearia construído com arquitetura **Micro-Frontend**, usando Webpack 5 Module Federation, React 18, Redux Toolkit e TanStack Query — com design fiel ao Figma via **MCP** e setup automatizado via **Claude Code Agent**.

---

## Sumário

- [Por que Micro-Frontends?](#por-que-micro-frontends)
- [Arquitetura](#arquitetura)
- [Tecnologias e Por Que Cada Uma](#tecnologias-e-por-que-cada-uma)
- [Figma MCP — Design como Código](#figma-mcp--design-como-código)
- [Como Iniciar o Projeto](#como-iniciar-o-projeto)
  - [Com Claude Code (recomendado)](#com-claude-code-recomendado)
  - [Com o Setup Agent](#com-o-setup-agent)
  - [Manualmente](#manualmente)
- [Estrutura de Pastas](#estrutura-de-pastas)
- [Testes](#testes)
- [Variáveis de Ambiente](#variáveis-de-ambiente)

---

## Por que Micro-Frontends?

Em aplicações tradicionais (monolíticas), todo o frontend vive num único bundle. Isso funciona para projetos pequenos, mas escala mal: qualquer alteração pode afetar toda a aplicação, times diferentes brigam pelo mesmo código, e um bug num componente pode derrubar a página inteira.

**Micro-Frontends** dividem a UI em partes independentes — cada uma com seu próprio repositório lógico, build e ciclo de deploy. O GreenCart Haven aplica esse padrão com quatro unidades separadas:

| Micro-Frontend | Porta | Responsabilidade |
|---------------|-------|-----------------|
| `shell`  | 3000 | Host principal — orquestra os demais, gerencia o estado global |
| `header` | 3001 | Navegação, badge do carrinho, modal de carrinho |
| `footer` | 3002 | Rodapé informativo |
| `cards`  | 3003 | Hero, categorias, promoções e grid de produtos |

O `shell` carrega os outros três em tempo de execução (runtime), sem saber nada do código-fonte deles em tempo de build.

---

## Arquitetura

```
┌──────────────────────────────────────────────────────────────┐
│                         BROWSER                              │
│                                                              │
│  ┌────────────────────────────────────────────────────────┐  │
│  │                SHELL (Host)  :3000                     │  │
│  │                                                        │  │
│  │  Redux Store ─────────────────────────────────────┐   │  │
│  │  (cartSlice exposto via Module Federation)        │   │  │
│  │                                                   │   │  │
│  │  ┌─────────────────┐  consome: shell/store        │   │  │
│  │  │  HEADER  :3001  │◄──────────────────────────   │   │  │
│  │  │  Nav + CartModal│  badge do carrinho           │   │  │
│  │  └─────────────────┘                              │   │  │
│  │                                                   │   │  │
│  │  ┌─────────────────┐  consome: shell/store        │   │  │
│  │  │  CARDS   :3003  │◄──────────────────────────   │   │  │
│  │  │  Hero, Cat., Grid│  despacha addToCart         │   │  │
│  │  └─────────────────┘                              │   │  │
│  │                                                   │   │  │
│  │  ┌─────────────────┐                              │   │  │
│  │  │  FOOTER  :3002  │  (autônomo)                  │   │  │
│  │  └─────────────────┘                              │   │  │
│  └────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────┘

Singletons compartilhados (Module Federation):
  react · react-dom · @reduxjs/toolkit · react-redux
  @tanstack/react-query · axios
```

O ponto-chave é o **singleton pattern**: React, Redux e TanStack Query são declarados como `singleton: true` na configuração do Module Federation. Isso garante que todos os micro-frontends usem a mesma instância dessas bibliotecas — sem duplicar bundle nem quebrar o contexto do React.

---

## Tecnologias e Por Que Cada Uma

### Webpack 5 — Module Federation

**O que é:** Plugin nativo do Webpack 5 que permite que uma aplicação JavaScript carregue código de outra aplicação em tempo de execução.

**Por que foi escolhido:** É a solução mais madura para Micro-Frontends no ecossistema React. Permite que o `shell` importe `Header`, `Footer` e `Cards` como se fossem pacotes npm — mas sem precisar publicá-los. O contrato entre os remotes é feito via URL (`http://localhost:3001/remoteEntry.js`).

```js
// shell/webpack.config.js — declara os remotes
remotes: {
  header: 'header@http://localhost:3001/remoteEntry.js',
  footer: 'footer@http://localhost:3002/remoteEntry.js',
  cards:  'cards@http://localhost:3003/remoteEntry.js',
},
```

---

### React 18 + TypeScript

**O que é:** Biblioteca UI declarativa com hooks. TypeScript adiciona tipagem estática.

**Por que foi escolhido:** React é o padrão de mercado para SPAs. O TypeScript é indispensável em projetos com múltiplos times — ele documenta contratos entre componentes e elimina erros de integração na hora do build, não em produção. Configurado com `strict: true` em todos os pacotes.

---

### Redux Toolkit + react-redux

**O que é:** Biblioteca de gerenciamento de estado global com slice pattern, immer built-in e DevTools integrado.

**Por que foi escolhido:** O carrinho de compras precisa ser acessado por dois micro-frontends distintos: `header` (exibe o badge e o modal) e `cards` (dispara `addToCart`). Sem um estado global compartilhado, precisaríamos de um event bus customizado ou prop drilling entre aplicações separadas.

A solução elegante do Module Federation é expor o store do `shell`:

```js
// shell/webpack.config.js — expõe o store
exposes: {
  './store':     './src/store/index',
  './hooks':     './src/store/hooks',
  './cartSlice': './src/store/cartSlice',
},
```

Os remotes importam esses módulos como se fossem locais:

```ts
// header/src/CartModal.tsx
import { useAppDispatch } from 'shell/hooks';
import { removeFromCart }  from 'shell/cartSlice';
```

---

### TanStack Query v5 (react-query)

**O que é:** Biblioteca de data fetching que gerencia cache, loading, refetch e paginação infinita.

**Por que foi escolhido:** A grid de produtos usa paginação infinita (`useInfiniteQuery`). Sem uma biblioteca dedicada, precisaríamos implementar manualmente: cache, deduplicação de requisições, estados de loading/error, e revalidação. O TanStack Query entrega tudo isso com configuração mínima.

```ts
// cards/src/hooks/useProducts.ts
export const useProducts = (category?: string) =>
  useInfiniteQuery<ProductsResponse>({
    queryKey: ['products', category],
    queryFn: async ({ pageParam = 0 }) => { ... },
    getNextPageParam: (lastPage) => { ... },
    staleTime: 5 * 60 * 1000, // cache de 5 min
  });
```

---

### pnpm Workspaces

**O que é:** Gerenciador de pacotes com suporte nativo a monorepos, usando hard links para economizar espaço em disco.

**Por que foi escolhido:** Com quatro pacotes (`shell`, `header`, `footer`, `cards`), precisamos de uma ferramenta que:
- Instale as dependências de todos os pacotes com um único `pnpm install`
- Permita rodar scripts em todos os pacotes com `pnpm -r run <script>`
- Não duplique `node_modules` — o pnpm usa symlinks, o npm não

```yaml
# pnpm-workspace.yaml
packages:
  - 'packages/*'
```

---

### Jest + React Testing Library

**O que é:** Jest é o test runner; RTL testa componentes React da perspectiva do usuário (o que aparece na tela, não a implementação interna).

**Por que foi escolhido:** A RTL força boas práticas: você acessa elementos pelos seus papéis semânticos (`role`, `aria-label`, `text`) em vez de seletores CSS frágeis. Isso garante que os testes continuem válidos mesmo após refatorações visuais.

```
Pacote         Testes
──────────────────────
cartSlice        10
Header + Modal    7
Footer            7
ProductCard      13
Total            37
```

---

## Figma MCP — Design como Código

### O que é MCP?

**MCP (Model Context Protocol)** é um protocolo aberto criado pela Anthropic que permite que ferramentas de IA (como o Claude) se conectem a sistemas externos — arquivos, bancos de dados, APIs — de forma padronizada.

O **Figma MCP** é um servidor MCP oficial do Figma que expõe o conteúdo de um arquivo de design diretamente para o Claude. Em vez de descrever o design em palavras ou copiar valores manualmente, o Claude consegue "ler" o Figma e extrair tokens, medidas e estilos com precisão.

### Como foi usado neste projeto

Durante o desenvolvimento, o Claude se conectou ao arquivo Figma do GreenCart Haven via MCP e extraiu os design tokens diretamente:

```json
// packages/shell/src/design-tokens.json
{
  "_meta": {
    "source": "Figma MCP — Green Cart Haven (Ahh4S1wPinzrSUVmTgqSkq)",
    "figmaUrl": "https://www.figma.com/design/Ahh4S1wPinzrSUVmTgqSkq/...",
    "extractedAt": "2026-05-26",
    "method": "Figma MCP get_design_context"
  },
  "colors": {
    "primary":    "#0b6434",
    "secondary":  "#FAB528",
    "accent":     "#F95B3B",
    "backgroundFooter": "#c6ead7"
  },
  "typography": {
    "fontFamily": { "heading": "'Montserrat', sans-serif" },
    "fontSize":   { "navLink": "20px", "sectionHeading": "48px" }
  }
}
```

**O benefício prático:** Em vez de ir e vir entre o Figma e o editor, o Claude leu os valores diretamente do arquivo de design e os aplicou no código. Isso elimina erros de digitação de hex codes, garante fidelidade ao design e acelera o processo de implementação.

Os tokens são usados em dois lugares:
- **`tailwind.config.js`** de cada pacote — estendem o tema do Tailwind
- **CSS direto** — nos arquivos `.css` de cada componente

---

## Como Iniciar o Projeto

### Com Claude Code (recomendado)

Se você tem o **Claude Code** instalado, existe um comando personalizado que executa o setup completo:

```bash
# Na raiz do projeto, abra o Claude Code e digite:
/iniciar
```

O agente vai:
1. Verificar se Node.js e pnpm estão instalados
2. Instalar todas as dependências do workspace
3. Subir os 4 servidores em paralelo
4. Abrir `http://localhost:3000` no navegador automaticamente

> **Como o comando `/iniciar` funciona?**
> Ele está definido em `.claude/commands/iniciar.md`. Quando você digita `/iniciar` no Claude Code, ele lê as instruções desse arquivo e executa o `scripts/setup.js` para você.

---

### Com o Setup Agent

Não tem Claude Code? Rode o script de setup diretamente — ele faz tudo automaticamente:

**Linux / macOS:**
```bash
sh setup.sh
```

**Windows (PowerShell):**
```powershell
.\setup.ps1
```

**Qualquer OS (se Node.js já estiver instalado):**
```bash
node scripts/setup.js
```

O script verifica e instala o que falta, depois abre o navegador quando o app estiver pronto.

---

### Manualmente

Prefere controle total? Siga os passos:

**Pré-requisitos:**
- Node.js 18 ou superior → [nodejs.org](https://nodejs.org)
- pnpm 8 ou superior → `npm install -g pnpm`

```bash
# 1. Clone o repositório
git clone https://github.com/<seu-usuario>/greencart-haven.git
cd greencart-haven

# 2. Instale todas as dependências (todos os pacotes de uma vez)
pnpm install

# 3. Suba todos os 4 servidores em paralelo
pnpm start
```

Acesse **http://localhost:3000** — o shell carrega os demais micro-frontends automaticamente.

| Serviço | URL | Papel |
|---------|-----|-------|
| Shell   | http://localhost:3000 | Host / ponto de entrada |
| Header  | http://localhost:3001 | Remote — nav + modal do carrinho |
| Footer  | http://localhost:3002 | Remote — rodapé |
| Cards   | http://localhost:3003 | Remote — hero, categorias, produtos |

> Todos os 4 serviços precisam estar rodando ao mesmo tempo. O shell em `:3000` orquestra os demais.

---

## Estrutura de Pastas

```
greencart-haven/
│
├── scripts/
│   └── setup.js              # Setup Agent — verifica, instala e abre o navegador
│
├── .claude/
│   └── commands/
│       └── iniciar.md        # Comando personalizado do Claude Code (/iniciar)
│
├── packages/
│   ├── shell/                # Host :3000 — Redux store, layout, CartLoader
│   │   └── src/
│   │       ├── App.tsx             # Carrega Header, Footer, Cards via lazy()
│   │       ├── CartLoader.tsx      # Alimenta o store com GET /carts/1
│   │       ├── ErrorBoundary.tsx   # Fallback por remote
│   │       ├── design-tokens.json  # Tokens extraídos via Figma MCP
│   │       └── store/
│   │           ├── cartSlice.ts    # addToCart, removeFromCart, clearCart
│   │           ├── index.ts        # configureStore
│   │           └── hooks.ts        # useAppDispatch, useAppSelector
│   │
│   ├── header/               # Remote :3001
│   │   └── src/
│   │       ├── Header.tsx          # Nav (Home/About/Service/Product/Contact), badge
│   │       └── CartModal.tsx       # Drawer lateral com lista de itens
│   │
│   ├── footer/               # Remote :3002
│   │   └── src/
│   │       └── Footer.tsx          # Grid 4 colunas (About, Help, Contact, Follow)
│   │
│   └── cards/                # Remote :3003
│       └── src/
│           ├── Cards.tsx           # Compõe Hero + Categorias + Promoções + Grid
│           ├── HeroSection.tsx     # Banner principal verde
│           ├── CategorySection.tsx # Tiles de categoria com imagens circulares
│           ├── FeaturedSection.tsx # Banners promocionais (Big Sale, Super Sale, 20%)
│           ├── ProductCard.tsx     # Card individual com rating e addToCart
│           ├── ProductGrid.tsx     # Infinite scroll com IntersectionObserver
│           └── hooks/
│               ├── useProducts.ts  # useInfiniteQuery + useCategories
│               └── useCart.ts      # GET /carts/1
│
├── setup.sh                  # Wrapper Linux/macOS para o Setup Agent
├── setup.ps1                 # Wrapper Windows para o Setup Agent
├── pnpm-workspace.yaml       # Define packages/* como workspace
└── package.json              # Scripts raiz: setup, start, build, test
```

---

## Testes

```bash
# Roda os testes de todos os pacotes
pnpm test

# Com relatório de cobertura
pnpm test -- --coverage

# Apenas um pacote
pnpm --filter header test
pnpm --filter cards  test
pnpm --filter footer test
```

### Estratégia de testes

| Pacote | Abordagem | O que testa |
|--------|-----------|-------------|
| `shell/cartSlice` | Testes unitários puros (sem DOM) | Lógica do reducer: add, remove, clear, totais |
| `header` | RTL com Redux store real | Links de nav, badge, abrir/fechar modal, itens no carrinho |
| `footer` | RTL estrutural | Seções, links, copyright |
| `cards` | RTL + mocks de hooks | Renderização do card, dispatch do addToCart, skeleton, rating |

> Os remotes usam `moduleNameMapper` no Jest para redirecionar `shell/*` para mocks locais — necessário porque os imports do Module Federation não existem no ambiente de testes.

---

## Variáveis de Ambiente

Crie um `.env` na raiz (copie de `.env.example`). Os valores padrão já funcionam sem modificação:

| Variável | Padrão | Descrição |
|----------|--------|-----------|
| `REACT_APP_API_BASE_URL` | `https://dummyjson.com` | URL base da API de produtos |
| `REACT_APP_SHELL_PORT`   | `3000` | Porta do shell |
| `REACT_APP_HEADER_PORT`  | `3001` | Porta do header remote |
| `REACT_APP_FOOTER_PORT`  | `3002` | Porta do footer remote |
| `REACT_APP_CARDS_PORT`   | `3003` | Porta do cards remote |

---

## Build para Produção

```bash
pnpm build
```

Cada pacote gera seu bundle em `packages/<nome>/dist/`:
- `remoteEntry.js` — manifesto do Module Federation (necessário para o shell carregar o remote)
- Chunks de vendor (React, Redux…) separados para cache eficiente
- CSS extraído por bundle

---

*Projeto desenvolvido com ❤️ usando Claude Code + Figma MCP.*
