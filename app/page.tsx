import {
  Activity, Bell, CalendarDays, ChevronDown, ChevronRight, CircleHelp,
  ClipboardList, Clock3, Goal, LayoutDashboard, Menu, MoreHorizontal,
  Plus, Search, Settings, Shield, ShieldCheck, Trophy, Users, Wallet,
  ArrowUpRight, MapPin, TrendingUp
} from "lucide-react";

const fixtures = [
  { time: "09:00", group: "GRUPO A · 3ª RODADA", home: "Atlético do Vale", away: "Real União", score: "2 — 1", status: "Encerrado", color: "done" },
  { time: "14:00", group: "GRUPO B · 3ª RODADA", home: "Unidos FC", away: "Estrela Azul", score: "— : —", status: "Hoje", color: "today" },
  { time: "16:00", group: "GRUPO A · 3ª RODADA", home: "Barcelona Bairro", away: "Juventude", score: "— : —", status: "Agendado", color: "upcoming" }
];
const standings = [
  ["1", "Atlético do Vale", "3", "9", "+7", "100%"],
  ["2", "Real União", "3", "6", "+3", "67%"],
  ["3", "Barcelona Bairro", "3", "3", "0", "33%"],
  ["4", "Juventude", "3", "0", "-10", "0%"]
];

function Logo() {
  return <div className="brand-mark"><Trophy size={22} strokeWidth={2.4}/></div>;
}
function Sidebar() {
  const nav = [
    { icon: LayoutDashboard, label: "Visão geral", active: true },
    { icon: Trophy, label: "Campeonatos" },
    { icon: Shield, label: "Equipes" },
    { icon: Users, label: "Jogadores" },
    { icon: ClipboardList, label: "Inscrições" },
    { icon: CalendarDays, label: "Jogos e rodadas" },
    { icon: Activity, label: "Classificação" },
    { icon: Goal, label: "Artilharia" },
    { icon: Wallet, label: "Financeiro" }
  ];
  return <aside className="sidebar">
    <div className="brand"><Logo/><div><strong>LIGA <span>PRO</span></strong><small>GESTÃO ESPORTIVA</small></div></div>
    <div className="workspace"><div className="workspace-icon">CP</div><div><b>Copa do Povo</b><small>Organização</small></div><ChevronDown size={15}/></div>
    <div className="nav-label">MENU PRINCIPAL</div>
    <nav>{nav.map(({icon: Icon,label,active})=><a className={active?"nav-item active":"nav-item"} href="#" key={label}><Icon size={18}/><span>{label}</span>{label==="Campeonatos"&&<span className="nav-count">4</span>}</a>)}</nav>
    <div className="nav-label management-label">GESTÃO</div>
    <a className="nav-item" href="#"><Settings size={18}/><span>Configurações</span></a>
    <a className="nav-item" href="#"><CircleHelp size={18}/><span>Ajuda e suporte</span></a>
    <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><ShieldCheck size={18}/></div><b>Precisa de ajuda?</b><p>Acesse nossa central de suporte.</p><a href="#">Acessar suporte <ChevronRight size={13}/></a></div><div className="profile"><div className="avatar">FR</div><div><b>Felipe Rodrigues</b><small>Administrador</small></div><MoreHorizontal size={18}/></div></div>
  </aside>;
}
function StatCard({label,value,change,icon:Icon,positive=true}:any) {
  return <div className="stat-card"><div className="stat-top"><span>{label}</span><div className="stat-icon"><Icon size={19}/></div></div><div className="stat-value">{value}</div><div className={positive?"stat-change":"stat-change neutral"}><TrendingUp size={13}/>{change}</div></div>;
}
export default function Home() {
  return <div className="app-shell">
    <Sidebar/>
    <main className="main">
      <header className="topbar"><button className="mobile-menu" aria-label="Abrir menu"><Menu/></button><div className="breadcrumb">Painel <ChevronRight size={14}/> <b>Visão geral</b></div><div className="top-actions"><div className="search"><Search size={16}/><input placeholder="Buscar campeonato, equipe..."/><kbd>⌘ K</kbd></div><button className="icon-button" aria-label="Notificações"><Bell size={18}/><i/></button><div className="top-avatar">FR</div></div></header>
      <div className="content">
        <section className="welcome-row"><div><div className="eyebrow"><span className="live-dot"/> PAINEL DO ORGANIZADOR</div><h1>Bom dia, Felipe! <span>👋</span></h1><p>Acompanhe o desempenho dos seus campeonatos em um só lugar.</p></div><button className="primary-button"><Plus size={17}/> Novo campeonato</button></section>
        <section className="stats-grid">
          <StatCard label="Campeonatos ativos" value="04" change="+1 neste mês" icon={Trophy}/>
          <StatCard label="Equipes inscritas" value="32" change="+8% em relação ao mês passado" icon={Shield}/>
          <StatCard label="Atletas cadastrados" value="486" change="+12 novos atletas" icon={Users}/>
          <StatCard label="Partidas realizadas" value="28" change="72% dos jogos concluídos" icon={Activity}/>
        </section>
        <section className="feature-grid">
          <div className="panel current-panel"><div className="panel-heading"><div><div className="section-kicker">DESTAQUE</div><h2>Campeonato Municipal 2026</h2><p className="muted">Temporada 2026 · Futebol de campo</p></div><span className="status-pill"><i/> Em andamento</span></div>
            <div className="champ-banner"><div className="banner-orb orb-one"/><div className="banner-orb orb-two"/><div className="banner-copy"><span className="banner-label">COMPETIÇÃO PRINCIPAL</span><h3>O futebol da nossa<br/>cidade acontece aqui.</h3><p>32 equipes disputando o título.</p><button>Gerenciar campeonato <ArrowUpRight size={15}/></button></div><div className="banner-trophy"><Trophy size={84}/></div></div>
            <div className="progress-row"><div><b>Progresso do campeonato</b><span>28 de 40 partidas realizadas</span></div><strong>70%</strong></div><div className="progress-track"><div/></div>
            <div className="quick-stats"><div><small>Equipes</small><b>32</b></div><div><small>Grupos</small><b>04</b></div><div><small>Rodadas</small><b>08</b></div><div><small>Próxima fase</small><b>Quartas</b></div></div>
          </div>
          <div className="panel next-panel"><div className="panel-heading"><div><div className="section-kicker">ACOMPANHAMENTO</div><h2>Próxima partida</h2></div><button className="dots"><MoreHorizontal/></button></div><div className="match-date"><CalendarDays size={15}/> Domingo, 14 de junho · 14:00</div><div className="match-teams"><div className="team"><div className="team-crest crest-blue">AV</div><b>Atlético<br/>do Vale</b></div><div className="versus"><span>VS</span><small>GRUPO A</small></div><div className="team"><div className="team-crest crest-green">RU</div><b>Real<br/>União</b></div></div><div className="match-place"><MapPin size={14}/> Estádio Municipal · Campo 1</div><button className="outline-button">Ver detalhes da partida <ChevronRight size={15}/></button></div>
        </section>
        <section className="lower-grid">
          <div className="panel fixtures-panel"><div className="panel-heading"><div><div className="section-kicker">AGENDA</div><h2>Jogos recentes e próximos</h2></div><a className="text-link" href="#">Ver todos <ChevronRight size={14}/></a></div><div className="fixture-list">{fixtures.map((f)=><div className="fixture" key={f.home}><div className="fixture-time"><b>{f.time}</b><small>{f.group}</small></div><div className="fixture-match"><b>{f.home}</b><span>{f.away}</span></div><div className="fixture-score"><b>{f.score}</b><small className={"fixture-status "+f.color}>{f.status}</small></div></div>)}</div></div>
          <div className="panel table-panel"><div className="panel-heading"><div><div className="section-kicker">GRUPO A</div><h2>Classificação</h2></div><a className="text-link" href="#">Completa <ChevronRight size={14}/></a></div><table><thead><tr><th>#</th><th>Equipe</th><th>J</th><th>PTS</th><th>SG</th></tr></thead><tbody>{standings.map((r,i)=><tr key={r[1]}><td><span className={i===0?"rank first":"rank"}>{r[0]}</span></td><td className="team-name">{r[1]}</td><td>{r[2]}</td><td><b>{r[3]}</b></td><td className={i===0?"green-text":""}>{r[4]}</td></tr>)}</tbody></table><div className="table-legend"><span><i/> Classificados para próxima fase</span><span>Atualizado há 5 min</span></div></div>
        </section>
        <footer><span>© 2026 Liga Pro. Gestão esportiva simplificada.</span><span>Feito para quem vive o futebol. <span className="heart">♥</span></span></footer>
      </div>
    </main>
  </div>;
}