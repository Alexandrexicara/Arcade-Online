import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Gamepad2, Search, Menu, X, ShieldCheck, Globe2, Joystick, ChevronRight, UserRound, LogOut, Eye, EyeOff } from 'lucide-react';
import './style.css';
import './auth.css';

const API_URL = (import.meta.env.VITE_API_URL || 'https://arcade-online-api.onrender.com').replace(/\/$/, '');
const streetFighterRomUrl = import.meta.env.VITE_STREET_FIGHTER_ROM_URL?.trim() || '';

function EmulatorFrame({ romUrl }) {
  const srcDoc = useMemo(() => {
    const safeUrl = JSON.stringify(romUrl);
    return `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body,#game{margin:0;width:100%;height:100%;background:#05040a;overflow:hidden}</style></head><body><div id="game"></div><script>
      window.EJS_player='#game'; window.EJS_core='arcade'; window.EJS_gameUrl=${safeUrl};
      window.EJS_pathtodata='https://cdn.emulatorjs.org/stable/data/'; window.EJS_gameName='Street Fighter II: The World Warrior (1991)';
    <\/script><script src="https://cdn.emulatorjs.org/stable/data/loader.js"><\/script></body></html>`;
  }, [romUrl]);
  return <iframe className="emulator-frame" title="Emulador de Street Fighter II: The World Warrior (1991)" srcDoc={srcDoc} allow="autoplay; fullscreen; gamepad" />;
}

function NeonFighters({ onClose }) {
  const canvasRef = React.useRef(null);
  const keys = React.useRef({});
  const [round, setRound] = useState('FIGHT!');
  const [playerHealth, setPlayerHealth] = useState(100);
  const [enemyHealth, setEnemyHealth] = useState(100);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const state = { player: { x: 170, y: 0, vx: 0, vy: 0, hp: 100, attack: 0, hit: 0 }, enemy: { x: 660, y: 0, vx: 0, vy: 0, hp: 100, attack: 0, hit: 0 }, frame: 0, over: false };
    const down = event => { keys.current[event.key.toLowerCase()] = true; if (['ArrowLeft','ArrowRight','ArrowUp',' '].includes(event.key)) event.preventDefault(); };
    const up = event => { keys.current[event.key.toLowerCase()] = false; };
    window.addEventListener('keydown', down); window.addEventListener('keyup', up);
    const hit = (attacker, defender, damage) => { if (attacker.attack > 0 && attacker.attack < 12 && Math.abs(attacker.x - defender.x) < 100 && defender.hit <= 0) { defender.hp = Math.max(0, defender.hp - damage); defender.hit = 16; defender.vx = attacker.x < defender.x ? 7 : -7; } };
    const drawFighter = (fighter, color, accent, flip = false) => {
      const x = fighter.x, y = 340 - fighter.y; ctx.save(); ctx.translate(x, y); if (flip) ctx.scale(-1, 1); ctx.globalAlpha = fighter.hit % 4 < 2 ? 1 : .55;
      ctx.fillStyle = '#05040a'; ctx.beginPath(); ctx.ellipse(0, 17, 45, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = color; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-10, -28); ctx.lineTo(-18, 12); ctx.moveTo(10, -28); ctx.lineTo(20, 12); ctx.stroke();
      ctx.fillStyle = color; ctx.fillRect(-27, -95, 54, 68); ctx.fillStyle = accent; ctx.fillRect(-27, -54, 54, 12);
      ctx.fillStyle = '#f5c5a7'; ctx.beginPath(); ctx.arc(0, -116, 25, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(0, -125, 26, Math.PI, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = color; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(-25, -78); ctx.lineTo(-55, -53); ctx.moveTo(25, -78); ctx.lineTo(55, -53); ctx.stroke();
      if (fighter.attack > 0 && fighter.attack < 12) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(62, -59, 24, -.8, .8); ctx.stroke(); } ctx.restore();
    };
    const loop = () => {
      state.frame += 1; const p = state.player, e = state.enemy;
      if (!state.over) {
        p.vx = 0; if (keys.current.a) p.vx = -4.5; if (keys.current.d) p.vx = 4.5; if (keys.current.w && p.y === 0) p.vy = 13; if (keys.current.f && p.attack <= 0) p.attack = 18;
        if (state.frame % 70 === 0 && Math.abs(p.x - e.x) < 155) e.attack = 18; else if (Math.abs(p.x - e.x) > 115) e.vx = p.x < e.x ? -2.1 : 2.1; else e.vx = 0;
        [p, e].forEach(f => { f.x += f.vx; f.x += f.vx === 0 ? (f === e ? e.vx : 0) : 0; f.y += f.vy; f.vy -= .7; if (f.y < 0) { f.y = 0; f.vy = 0; } f.x = Math.max(55, Math.min(775, f.x)); if (f.attack > 0) f.attack--; if (f.hit > 0) f.hit--; });
        hit(p, e, 8); hit(e, p, 6); setPlayerHealth(p.hp); setEnemyHealth(e.hp); if (p.hp <= 0 || e.hp <= 0) { state.over = true; setRound(e.hp <= 0 ? 'YOU WIN!' : 'TRY AGAIN'); }
      }
      const gradient = ctx.createLinearGradient(0, 0, 0, 390); gradient.addColorStop(0, '#15102b'); gradient.addColorStop(1, '#090711'); ctx.fillStyle = gradient; ctx.fillRect(0, 0, 830, 390);
      ctx.strokeStyle = '#8c5bff55'; ctx.lineWidth = 1; for (let x = 0; x < 830; x += 42) { ctx.beginPath(); ctx.moveTo(415, 265); ctx.lineTo(x, 390); ctx.stroke(); } for (let y = 280; y < 390; y += 22) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(830, y); ctx.stroke(); }
      ctx.fillStyle = '#211536'; ctx.fillRect(0, 340, 830, 50); drawFighter(p, '#ff3e9d', '#ffd65a'); drawFighter(e, '#6d59ff', '#70e8ff', true);
      ctx.fillStyle = '#fff'; ctx.font = '900 28px Barlow Condensed, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(round, 415, 55); ctx.font = '700 12px Inter, sans-serif'; ctx.fillText('A/D mover  •  W saltar  •  F golpear', 415, 80);
      ctx.fillStyle = '#ff3e9d'; ctx.fillRect(32, 25, 270 * (p.hp / 100), 12); ctx.strokeStyle = '#fff8'; ctx.strokeRect(32, 25, 270, 12); ctx.fillStyle = '#6d59ff'; ctx.fillRect(528, 25, 270 * (e.hp / 100), 12); ctx.strokeStyle = '#fff8'; ctx.strokeRect(528, 25, 270, 12);
      requestAnimationFrame(loop);
    }; loop();
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); };
  }, [round]);
  return <div className="player-overlay"><div className="player-panel original-game-panel"><div className="player-heading"><div><span className="eyebrow">ARCADE ONLINE / JOGO ORIGINAL</span><h2>Neon Fighters</h2></div><button className="icon-button" onClick={onClose} aria-label="Fechar jogo"><X/></button></div><div className="health-labels"><span>PLAYER 1</span><span>CPU</span></div><canvas ref={canvasRef} width="830" height="390" className="fight-canvas"/><p className="player-help">Jogo original do Arcade Online. Use A/D para mover, W para saltar e F para atacar.</p></div></div>;
}

function App() {
  const [playing, setPlaying] = useState(false);
  const [originalGame, setOriginalGame] = useState(false);
  const [localRomUrl, setLocalRomUrl] = useState('');
  const [localRomName, setLocalRomName] = useState('');

  useEffect(() => () => { if (localRomUrl) URL.revokeObjectURL(localRomUrl); }, [localRomUrl]);
  const [search, setSearch] = useState('');
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('arcade_token') || '');
  const [accountOpen, setAccountOpen] = useState(false);

  useEffect(() => {
    if (!token) return;
    fetch(`${API_URL}/api/auth/me`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.ok ? r.json() : Promise.reject())
      .then(data => setUser(data.user))
      .catch(() => { localStorage.removeItem('arcade_token'); setToken(''); setUser(null); });
  }, [token]);

  const submitAuth = async (event) => {
    event.preventDefault();
    setAuthBusy(true); setAuthError('');
    try {
      const endpoint = authMode === 'register' ? '/api/auth/register' : '/api/auth/login';
      const payload = authMode === 'register' ? { name, email, password } : { email, password };
      const response = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Não foi possível entrar.');
      localStorage.setItem('arcade_token', data.token);
      setToken(data.token); setUser(data.user); setAuthOpen(false);
      setName(''); setEmail(''); setPassword('');
    } catch (error) { setAuthError(error.message || 'Falha de conexão. Tente novamente.'); }
    finally { setAuthBusy(false); }
  };

  const logout = () => {
    localStorage.removeItem('arcade_token'); setToken(''); setUser(null); setAccountOpen(false);
  };

  const startGame = () => {
    if (!user) { setAuthMode('login'); setAuthOpen(true); return; }
    if (!streetFighterRomUrl && !localRomUrl) {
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
        <div className="header-actions">
          {user ? <button className="account-button" onClick={()=>setAccountOpen(v=>!v)}><UserRound size={16}/>{user.name.split(' ')[0]}</button> : <button className="account-button" onClick={()=>{setAuthMode('login');setAuthOpen(true)}}>ENTRAR / CADASTRAR</button>}
          <button className="menu-button" aria-label="Abrir menu"><Menu size={22}/></button>
          {accountOpen && user && <div className="account-popover"><strong>{user.name}</strong><small>{user.email}</small><span>Conta de jogador</span><button onClick={logout}><LogOut size={15}/> Sair</button></div>}
        </div>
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
              <div className="game-art street-art"><div className="game-art-tag">CLÁSSICO • 1991</div><div className="sf-logo">STREET<br/><b>FIGHTER II</b><small>THE WORLD WARRIOR</small></div><div className="fighter fighter-one">龍</div><div className="fighter fighter-two">拳</div></div>
              <div className="game-info"><div><h3>Street Fighter II: The World Warrior</h3><p>1991 • Capcom • Arcade • 2 jogadores</p></div><button className="play-button" onClick={startGame}>JOGAR <ChevronRight size={17}/></button></div>
            </article>}
            {(!search || 'neon fighters luta original arcade'.includes(search.toLowerCase())) && <article className="game-card featured original-card">
              <div className="game-art neon-art"><div className="game-art-tag">ORIGINAL • 2026</div><div className="neon-logo">NEON<br/><b>FIGHTERS</b><small>ARCADE ONLINE</small></div><div className="neon-spark spark-one">✦</div><div className="neon-spark spark-two">✦</div></div>
              <div className="game-info"><div><h3>Neon Fighters</h3><p>2026 • Arcade Online • 1 jogador</p></div><button className="play-button" onClick={()=>setOriginalGame(true)}>JOGAR <ChevronRight size={17}/></button></div>
            </article>}
            {(!search || 'em breve'.includes(search.toLowerCase())) && <article className="coming-card"><div className="coming-icon"><Gamepad2 size={30}/></div><strong>Mais clássicos em breve</strong><p>Estamos preparando a biblioteca.</p><span>PRÓXIMA FASE</span></article>}
          </div>
          <div className="rom-notice" id="rom-notice"><ShieldCheck size={20}/><div><strong>Street Fighter II: The World Warrior (1991)</strong><p>O emulador já está integrado. Para iniciar, selecione uma ROM ZIP que você tenha direito de usar. O arquivo será carregado somente nesta sessão do navegador; não será enviado ao site nem publicado no GitHub. Versão esperada: World 910522 (MAME: sf2).</p><label className="rom-upload">Selecionar ROM ZIP<input type="file" accept=".zip,application/zip" onChange={event=>{const file=event.target.files?.[0];if(!file)return;if(!file.name.toLowerCase().endsWith('.zip')){event.target.value='';return;}const url=URL.createObjectURL(file);setLocalRomUrl(url);setLocalRomName(file.name);if(user)setPlaying(true);else{setAuthMode('login');setAuthOpen(true);}}}/></label>{localRomName && <p className="rom-selected">Arquivo selecionado: {localRomName}</p>}{!localRomUrl && streetFighterRomUrl && <p>ROM configurada no servidor.</p>}</div></div>
          {playing && <div className="player-overlay"><div className="player-panel"><div className="player-heading"><div><span className="eyebrow">ARCADE ONLINE / AGORA JOGANDO</span><h2>Street Fighter</h2></div><button className="icon-button" onClick={()=>setPlaying(false)} aria-label="Fechar jogo"><X/></button></div><EmulatorFrame romUrl={localRomUrl || streetFighterRomUrl}/><p className="player-help">Dica: conecte um controle USB ou Bluetooth compatível, ou use os controles na tela do emulador.</p></div></div>}
          {originalGame && <NeonFighters onClose={()=>setOriginalGame(false)} />}
        </section>

        <section className="how section" id="como-funciona"><div className="eyebrow">SIMPLES ASSIM</div><h2>Jogue sem <span>instalar.</span></h2><div className="steps"><div><b>01</b><h3>Crie sua conta</h3><p>Faça seu cadastro gratuito para acessar sua área de jogador.</p></div><div><b>02</b><h3>Escolha o jogo</h3><p>A biblioteca mostra os jogos disponíveis para jogar online.</p></div><div><b>03</b><h3>Comece a jogar</h3><p>O emulador roda no navegador, sem instalação local.</p></div></div></section>
      </main>
      <footer><a className="brand" href="#"><span className="brand-mark"><Gamepad2 size={20}/></span><span>ARCADE<span className="brand-accent">ONLINE</span></span></a><p>Um novo fliperama, direto no navegador.</p><small>Projeto independente. Não afiliado à Capcom ou aos titulares das marcas exibidas.</small></footer>

      {authOpen && <div className="auth-backdrop" onClick={()=>setAuthOpen(false)}><section className="auth-card" onClick={e=>e.stopPropagation()}>
        <button className="auth-close" onClick={()=>setAuthOpen(false)} aria-label="Fechar"><X size={20}/></button>
        <div className="auth-logo"><Gamepad2 size={24}/></div>
        <div className="eyebrow">BEM-VINDO AO ARCADE ONLINE</div>
        <h2>{authMode==='register'?'Crie sua conta':'Entre para jogar'}</h2>
        <p className="auth-subtitle">Seu perfil de jogador, em qualquer dispositivo.</p>
        <form onSubmit={submitAuth}>
          {authMode==='register' && <label>Nome<input autoComplete="name" value={name} onChange={e=>setName(e.target.value)} placeholder="Seu nome" required minLength={2} maxLength={80}/></label>}
          <label>E-mail<input type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="voce@email.com" required/></label>
          <label>Senha<div className="password-wrap"><input type={showPassword?'text':'password'} autoComplete={authMode==='register'?'new-password':'current-password'} value={password} onChange={e=>setPassword(e.target.value)} placeholder="Mínimo de 8 caracteres" required minLength={8}/><button type="button" onClick={()=>setShowPassword(v=>!v)} aria-label={showPassword?'Ocultar senha':'Mostrar senha'}>{showPassword?<EyeOff size={18}/>:<Eye size={18}/>}</button></div></label>
          {authError && <div className="auth-error">{authError}</div>}
          <button className="auth-submit" type="submit" disabled={authBusy}>{authBusy?'AGUARDE...':authMode==='register'?'CRIAR CONTA':'ENTRAR'}</button>
        </form>
        <p className="auth-switch">{authMode==='register'?'Já tem conta?':'Ainda não tem conta?'} <button onClick={()=>{setAuthMode(authMode==='register'?'login':'register');setAuthError('')}}>{authMode==='register'?'Entrar':'Cadastrar grátis'}</button></p>
        <small className="auth-legal">Não haverá cobrança automática. Qualquer contribuição de manutenção será informada antes e dependerá da sua confirmação.</small>
      </section></div>}
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App/>);
