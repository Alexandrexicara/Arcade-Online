# Arcade Online

Plataforma de jogos retrô executados no navegador. O visitante não precisa instalar emulador ou baixar jogos no dispositivo.

## Estrutura

- Frontend React + Vite: Netlify em https://arcade-online-iotv.netlify.app
- API Node.js + Express: Render em https://arcade-online-api.onrender.com
- Neon Postgres: contas, catálogo, assinaturas e dados de jogadores.
- EmulatorJS: camada de emulação carregada no navegador a partir de CDN.
- Neon Fighters: jogo de luta original incluído no frontend e jogável sem ROM.

## Frontend (Netlify)

- Repositório: `Alexandrexicara/Arcade-Online`
- Build command: `npm run build`
- Publish directory: `dist`
- Environment variable: `VITE_API_URL=https://arcade-online-api.onrender.com`

## Backend (Render)

- Serviço correto: `arcade-online-api`
- Root directory: `backend`
- Build command: `npm install`
- Start command: `npm start`
- Health check: `/healthz`
- Environment variables:
  - `NODE_ENV=production`
  - `PORT=10000`
  - `DATABASE_URL`: connection string do projeto Neon arcade-online (manter como segredo).
  - `JWT_SECRET`: segredo aleatório com pelo menos 32 caracteres.
  - `FRONTEND_URL=https://arcade-online-iotv.netlify.app`

## Banco de dados

O schema é aplicado automaticamente na inicialização da API. Ele cria usuários, catálogo de jogos e assinaturas. O endpoint `/healthz` pode responder antes da configuração do banco; cadastro/login só funcionam depois que `DATABASE_URL` for configurada no Render.

## Autenticação

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me` (Bearer token)
- `GET /api/games`
- `GET /api/account` (Bearer token)

Senhas são armazenadas com bcrypt. Tokens JWT expiram em 7 dias. As rotas de autenticação têm limitação de tentativas.

## Pagamentos

A cobrança de manutenção está intencionalmente desativada. Não cobrar usuários até o proprietário confirmar o valor, periodicidade e provedor de pagamento. A tabela de assinaturas já está preparada para registrar o estado da contribuição.

## Street Fighter e direitos de distribuição

Street Fighter II: The World Warrior (World 910522, 1991; MAME short name `sf2`) é o jogo priorizado no catálogo. A ROM original não está incluída. Para liberar a partida em produção, é necessário obter uma cópia e autorização que permitam hospedar e distribuir o arquivo aos visitantes. Um download gratuito encontrado na internet não comprova autorização de redistribuição. Não subir ROM comercial para o GitHub.

Quando houver arquivo legalmente autorizado de Street Fighter II (1991), configure `VITE_STREET_FIGHTER_ROM_URL` como URL HTTPS do arquivo. A URL deve ser acessível pelo navegador e a hospedagem precisa permitir tráfego e uso compatíveis com a licença.

## Jogo original incluído

O catálogo inclui `Neon Fighters`, uma arena de luta original criada para o Arcade Online. Ela roda em Canvas dentro do frontend, com personagem controlado por A/D/W/F, adversário controlado pelo computador, barras de vida e efeitos visuais próprios. Esse jogo não usa personagens, código, sprites, música ou ROM de Street Fighter e não exige autorização da Capcom.

## Desenvolvimento local

Frontend:
```bash
npm install
npm run dev
```

Backend:
```bash
cd backend
npm install
npm run dev
```
