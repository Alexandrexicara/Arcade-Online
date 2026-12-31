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

function App() {
  const [playing, setPlaying] = useState(false);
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
            {(!search || 'em breve'.includes(search.toLowerCase())) && <article className="coming-card"><div className="coming-icon"><Gamepad2 size={30}/></div><strong>Mais clássicos em breve</strong><p>Estamos preparando a biblioteca.</p><span>PRÓXIMA FASE</span></article>}
          </div>
          <div className="rom-notice" id="rom-notice"><ShieldCheck size={20}/><div><strong>Street Fighter II: The World Warrior (1991)</strong><p>O emulador já está integrado. Para iniciar, selecione uma ROM ZIP que você tenha direito de usar. O arquivo será carregado somente nesta sessão do navegador; não será enviado ao site nem publicado no GitHub. Versão esperada: World 910522 (MAME: sf2).</p><label className="rom-upload">Selecionar ROM ZIP<input type="file" accept=".zip,application/zip" onChange={event=>{const file=event.target.files?.[0];if(!file)return;if(!file.name.toLowerCase().endsWith('.zip')){event.target.value='';return;}const url=URL.createObjectURL(file);setLocalRomUrl(url);setLocalRomName(file.name);if(user)setPlaying(true);else{setAuthMode('login');setAuthOpen(true);}}}/></label>{localRomName && <p className="rom-selected">Arquivo selecionado: {localRomName}</p>}{!localRomUrl && streetFighterRomUrl && <p>ROM configurada no servidor.</p>}</div></div>
          {playing && <div className="player-overlay"><div className="player-panel"><div className="player-heading"><div><span className="eyebrow">ARCADE ONLINE / AGORA JOGANDO</span><h2>Street Fighter</h2></div><button className="icon-button" onClick={()=>setPlaying(false)} aria-label="Fechar jogo"><X/></button></div><EmulatorFrame romUrl={localRomUrl || streetFighterRomUrl}/><p className="player-help">Dica: conecte um controle USB ou Bluetooth compatível, ou use os controles na tela do emulador.</p></div></div>}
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