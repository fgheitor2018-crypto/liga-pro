# Liga Pro

Plataforma SaaS de gestão de campeonatos de futebol. Este pacote contém a primeira versão visual (frontend) do dashboard.

## Requisitos
- Node.js 20 ou superior
- npm

## Instalação
```bash
npm install
npm run dev
```
Abra http://localhost:3000.

## Scripts
- `npm run dev` — desenvolvimento
- `npm run build` — build de produção
- `npm run lint` — ESLint

## Variáveis de ambiente
Copie `.env.example` para `.env.local` e preencha as chaves do Supabase (usadas na próxima etapa).

## Estado atual
A tela inicial utiliza dados demonstrativos. Ainda não há autenticação, banco de dados, multi-tenant, cadastros persistentes ou integração de pagamentos. Esses recursos devem ser implementados nas próximas etapas com Supabase, validação no servidor e políticas RLS.

## Próxima etapa sugerida
Conectar este projeto a um repositório GitHub e pedir ao Claude Code para revisar a estrutura, instalar dependências, executar o build e então implementar autenticação e Supabase sem remover o layout existente.

## Identidade
- Azul-marinho: #071B35
- Verde: #20A34A
- Branco: #FFFFFF
