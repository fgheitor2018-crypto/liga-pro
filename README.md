# LIGA PRO — Gestão profissional de campeonatos
## Etapa 1 (concluída): estrutura, identidade visual, login e dashboard
```bash
npm install
npm run dev   # http://localhost:3000
```
Variáveis (Etapa 2): copie `.env.example` para `.env.local` e preencha com os dados do projeto Supabase.
Deploy: importe o repositório na Vercel e configure as mesmas variáveis.

## Etapa 2: Supabase, multi-tenant e permissões
1. Crie um projeto em supabase.com. Em Project Settings → API copie a URL e a chave `anon` para `.env.local`.
2. Aplique as migrations em ordem: `supabase link --project-ref <ref>` e `supabase db push` (ou cole `0001_schema.sql` e `0002_rls_and_logic.sql` no SQL Editor).
3. Authentication → URL Configuration: defina Site URL (`http://localhost:3000` e depois o domínio da Vercel).
4. Crie um usuário em Authentication → Users. Torne-o super admin: `update profiles set is_super_admin = true where id = '<uuid>';`
5. Criar uma liga (usuário autenticado): `select create_organization('Minha Liga', 'minha-liga');`
6. Testes: `npm test`.

## Etapa 3: painel com dados reais
Fluxo: `/cadastro` → entrar → criar liga (onboarding) → cadastrar campeonatos, equipes e jogadores em `/dashboard/*`.
Todo cadastro passa por Server Actions com validação Zod + checagem de papel; `organization_id` é definido no servidor e o RLS valida de novo.

## Etapa 4: inscrições, elenco, sorteios, jogos e classificação
Fluxo: Equipes/Jogadores → Inscrições (aprovar) → Elenco → Sorteios/Jogos (sortear grupos, gerar jogos, placar, gols, validar) → Classificação e Artilharia.
A classificação só muda após **Validar resultado** (recalculada no banco por trigger).

## Etapa 5: súmulas, financeiro, patrocinadores e relatórios
Aplique `supabase/migrations/0003_sheet_fields.sql`. Súmula em PDF: `/api/sumulas/<id>`. Relatórios CSV: `/api/relatorios/<tipo>`. O financeiro é manual; PIX/gateways ficam para integração futura.

## Etapa 6: portal público, PWA e deploy
Portal: `/` (início) e `/campeonato/<slug>`. Lê só o que o RLS público libera (campeonatos fora de rascunho, jogos, classificação, artilharia, patrocinadores; equipes/jogadores por views sem dados pessoais).

### Deploy na Vercel
1. Suba o projeto para um repositório no GitHub (sem `.env.local`).
2. vercel.com → Add New Project → importe o repositório (Framework: Next.js).
3. Em Environment Variables, cadastre `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY`. **Nunca** cadastre a `service_role` com prefixo `NEXT_PUBLIC_`.
4. Deploy. Depois, no Supabase → Authentication → URL Configuration: Site URL = domínio da Vercel; Redirect URLs = `https://seu-dominio/**`.
5. Reative "Confirm email" no Supabase se tiver desligado para testes.
PWA: abra o site no celular → menu do navegador → "Instalar app". Troque `public/icons/*` pela sua logo quando tiver.

## Mata-mata
Aplique `0004_knockout.sql`. Campeonato com formato "Eliminatória": Jogos → **Gerar jogos** sorteia a 1ª fase (equipes excedentes ganham folga). Registre placar (e pênaltis em caso de empate), **Validar**, e use **Avançar fase** até a final. Fases: oitavas, quartas, semifinal e final (ou 16 avos, etc., conforme o nº de equipes).
Limitação: não há fase de grupos seguida de mata-mata nem jogo de disputa de 3º lugar.

## Next.js 16
Requer Node.js 20.9+ (recomendado 22). Stack: Next 16 (Turbopack), React 19. `middleware` virou `src/proxy.ts`; `cookies()`, `params` e `searchParams` são assíncronos.

## Imagens (logos, escudos e fotos)
Aplique `0005_assets_limits.sql`. Nas telas Ligas, Campeonatos, Equipes, Jogadores e Patrocinadores, use **Enviar/Trocar** na coluna de imagem. PNG, JPG ou WebP até 2 MB; o envio vai direto ao Supabase Storage (bucket `assets`) e o RLS só permite gravar na pasta da própria organização.

## Zod 4
Validações migradas para zod 4 + @hookform/resolvers 7. `npm audit --omit=dev`: 0 vulnerabilidades.
