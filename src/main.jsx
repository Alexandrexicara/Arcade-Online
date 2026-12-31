import React, { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Gamepad2, Search, Menu, X, Maximize2, ShieldCheck, Globe2, Joystick, ChevronRight } from 'lucide-react';
import './style.css';

const streetFighterRomUrl = import.meta.env.VITE_STREET_FIGHTER_ROM_URL?.trim() || '';

function EmulatorFrame({ romUrl }) {
  const srcDoc = useMemo(() => {
    const safeUrl = JSON.stringify(romUrl);
    return `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>
      html,body,#game{margin:0;width:100%;height:100%;background:#05040a;overflow:hidden}
    </style></head><body><div id="game"></div><script>
      window.EJS_player='#game';
      window.EJS_core='arcade';
      window.EJS_gameUrl=${safeUrl};
      window.EJS_pathtodata='https://cdn.emulatorjs.org/stable/data/';
      window.EJS_gameName='Street Fighter';
    </script><script src="https://cdn.emulatorjs.org/stable/data/loader.js"></script></body></html>`;
  }, [romUrl]);

  return <iframe className="emulator-frame" title="Emulador de Street Fighter" srcDoc={srcDoc} allow="autoplay; fullscreen; gamepad" />;
}

function App() {
  const [playing, setPlaying] = useState(false);
  const [search, setSearch] = useState('');

  const startGame = () => {
    if (!streetFighterRomUrl) {
      setPlaying(false);
      document.getElementById('rom-notice')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    setPlaying(true);
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#"><span className="brand-mark"><Gamepad2 size={24}/></span><span>ARCADE<span className="brand-accent">ONLINE</span></span></a>
        <nav><a href="#biblioteca">Biblioteca</a><a href="#como-funciona">Como funciona</a></nav>
        <button className="menu-button" aria-label="Abrir menu"><Menu size={22}/></button>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow"><span className="live-dot"/> FLIPERAMA DIRETO NO NAVEGADOR</div>
            <h1>Os clássicos<br/> estão <span>de volta.</span></h1>
            <p>Entre, escolha seu jogo e prepare-se para jogar. Sem instalar emulador no seu computador ou celular.</p>
            <a className="primary-button" href="#biblioteca">EXPLORAR JOGOS <ChevronRight size={18}/></a>
            <div className="hero-foot"><span><Globe2 size={15}/> Acesse de qualquer lugar</span><span><Joystick size={15}/> Teclado e controle</span></div>
          </div>
          <div className="hero-art" aria-label="Arte ilustrativa de fliperama">
            <div className="orbit orbit-one"/><div className="orbit orbit-two"/>
            <div className="arcade-machine"><div className="machine-top">ARCADE <b>ONLINE</b></div><div className="machine-screen"><span>PLAYER 1</span><strong>FIGHT!</strong><small>INSERT COIN</small></div><div className="machine-controls"><i/><i/><i/><b/><b/></div></div>
            <div className="floating-chip chip-left">PLAYER 01</div><div className="floating-chip chip-right">READY?</div>
          </div>
        </section>

        <section className="library section" id="biblioteca">
          <div className="section-heading"><div><div className="eyebrow">A SUA PRÓXIMA FASE</div><h2>Escolha seu <span>jogo</span></h2></div>
            <label className="search-box"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar jogo..."/></label>
          </div>
          <div className="game-grid">
            {(!search || 'street fighter street fighter ii luta arcade'.includes(search.toLowerCase())) && <article className="game-card featured">
              <div className="game-art street-art"><div className="game-art-tag">DESTAQUE</div><div className="sf-logo">STREET<br/><b>FIGHTER</b><small>ARCADE CLASSIC</small></div><div className="fighter fighter-one">龍</div><div className="fighter fighter-two">拳</div></div>
              <div className="game-info"><div><h3>Street Fighter</h3><p>Arcade • Luta • 2 jogadores</p></div><button className="play-button" onClick={startGame}>JOGAR <ChevronRight size={17}/></button></div>
            </article>}
            {(!search || 'em breve'.includes(search.toLowerCase())) && <article className="coming-card"><div className="coming-icon"><Gamepad2 size={30}/></div><strong>Mais clássicos em breve</strong><p>Estamos preparando a biblioteca.</p><span>PRÓXIMA FASE</span></article>}
          </div>
          <div className="rom-notice" id="rom-notice"><ShieldCheck size={20}/><div><strong>Sobre o jogo Street Fighter</strong><p>O emulador web já está integrado à estrutura. Para liberar a partida, precisamos configurar uma ROM com autorização de distribuição. O arquivo do jogo não está incluído neste repositório.</p></div></div>
          {playing && <div className="player-overlay"><div className="player-panel"><div className="player-heading"><div><span className="eyebrow">ARCADE ONLINE / AGORA JOGANDO</span><h2>Street Fighter</h2></div><button className="icon-button" onClick={()=>setPlaying(false)} aria-label="Fechar jogo"><X/></button></div><EmulatorFrame romUrl={streetFighterRomUrl}/><p className="player-help">Dica: conecte um controle USB ou Bluetooth compatível, ou use os controles na tela do emulador.</p></div></div>}
        </section>

        <section className="how section" id="como-funciona"><div className="eyebrow">SIMPLES ASSIM</div><h2>Jogue sem <span>instalar.</span></h2><div className="steps"><div><b>01</b><h3>Entre no site</h3><p>Abra pelo celular, tablet ou computador.</p></div><div><b>02</b><h3>Escolha o jogo</h3><p>A biblioteca mostra os jogos disponíveis.</p></div><div><b>03</b><h3>Comece a jogar</h3><p>O emulador roda no navegador, sem instalação local.</p></div></div></section>
      </main>
      <footer><a className="brand" href="#"><span className="brand-mark"><Gamepad2 size={20}/></span><span>ARCADE<span className="brand-accent">ONLINE</span></span></a><p>Um novo fliperama, direto no navegador.</p><small>Projeto independente. Não afiliado à Capcom ou aos titulares das marcas exibidas.</small></footer>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App/>);