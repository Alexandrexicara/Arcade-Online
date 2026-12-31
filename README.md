# Arcade Online

Portal de jogos retrô executados no navegador, sem exigir que o visitante instale um emulador.

## Stack inicial

- Vite + React
- EmulatorJS carregado no navegador para a experiência arcade
- Netlify para publicar o frontend
- Integração futura com Render/Neon caso sejam necessários contas, favoritos e ranking

## Desenvolvimento

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Street Fighter

A interface inicial já apresenta Street Fighter como primeiro destaque. O player usa EmulatorJS em um iframe e espera uma URL pública de ROM autorizada.

Configure `VITE_STREET_FIGHTER_ROM_URL` no ambiente de build do Netlify somente quando houver um arquivo que o projeto tenha direito de hospedar e distribuir. Não envie ROM comercial ao GitHub e não use links de cópias não autorizadas.

**Importante:** a ROM de Street Fighter não está incluída. O fato de um arquivo estar disponível gratuitamente para download em algum site não significa que possa ser redistribuído ou hospedado publicamente. Consulte as regras do titular dos direitos e as licenças específicas.

## Netlify

- Build command: `npm run build`
- Publish directory: `dist`

O arquivo `netlify.toml` já contém essas configurações.

## Observação

O emulador é carregado de um CDN externo do EmulatorJS; visitantes não precisam baixar ou instalar o emulador. A disponibilidade e os termos do serviço externo devem ser verificados antes de uma operação pública em escala.