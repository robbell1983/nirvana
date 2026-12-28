import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Activity, ArrowDownRight, ArrowUpRight, BarChart3, CalendarDays, Check,
  ChevronDown, CircleHelp, Download, Flame, Leaf, Plus, Settings2, ShieldCheck,
  Sparkles, Target, Trash2, Upload, X, Cigarette, Wine, Dumbbell, BookOpen,
  Droplets, Moon, Utensils, Smartphone, Heart, Pencil, Clock3
} from "lucide-react";

const STORAGE_KEY = "nirvana-v1";
const initialHabits = [
  { id: "smoke", name: "Sigaretta", type: "vice", points: 10, icon: "cigarette" },
  { id: "alcohol", name: "Alcol", type: "vice", points: 15, icon: "wine" },
  { id: "junk", name: "Junk food", type: "vice", points: 5, icon: "utensils" },
  { id: "social", name: "Social eccessivi", type: "vice", points: 5, icon: "phone" },
  { id: "procrastination", name: "Procrastinazione", type: "vice", points: 5, icon: "clock" },
  { id: "sport", name: "Allenamento", type: "virtue", points: 10, icon: "dumbbell" },
  { id: "reading", name: "Lettura", type: "virtue", points: 5, icon: "book" },
  { id: "meditation", name: "Meditazione", type: "virtue", points: 10, icon: "moon" },
  { id: "healthy", name: "Alimentazione sana", type: "virtue", points: 10, icon: "heart" },
  { id: "water", name: "Bere acqua", type: "virtue", points: 5, icon: "droplets" }
];

const icons = { cigarette: Cigarette, wine: Wine, utensils: Utensils, phone: Smartphone, clock: Clock3, dumbbell: Dumbbell, book: BookOpen, moon: Moon, heart: Heart, droplets: Droplets };
const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
};
const dateKey = (date) => {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
};
const safeLoad = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved?.habits && saved?.events) return saved;
  } catch {}
  return { habits: initialHabits, events: [] };
};
const fmtTime = (iso) => new Date(iso).toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" });
const fmtDate = (iso) => new Date(iso).toLocaleDateString("it-IT", { day: "2-digit", month: "short" });
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));

function scoreFor(events, habits) {
  const map = new Map(habits.map(h => [h.id, h]));
  const vices = events.filter(e => map.get(e.habitId)?.type === "vice").length;
  const virtues = events.filter(e => map.get(e.habitId)?.type === "virtue").length;
  return { score: clamp(70 + virtues * 5 - vices * 10, 0, 100), vices, virtues, nirvana: vices === 0 };
}
function Card({ children, className = "" }) { return <section className={`card ${className}`}>{children}</section>; }
function SectionTitle({ eyebrow, title, action }) {
  return <div className="section-title"><div><div className="eyebrow">{eyebrow}</div><h2>{title}</h2></div>{action}</div>;
}
function Metric({ label, value, detail, icon: Icon, tone }) {
  return <div className="metric"><div className={`metric-icon ${tone}`}><Icon size={18}/></div><div><div className="metric-label">{label}</div><div className="metric-value">{value}</div><div className="metric-detail">{detail}</div></div></div>;
}
function Empty({ text }) { return <div className="empty"><Sparkles size={20}/><span>{text}</span></div>; }

function App() {
  const [data, setData] = useState(safeLoad);
  const [tab, setTab] = useState("home");
  const [selectedHabit, setSelectedHabit] = useState("");
  const [eventTime, setEventTime] = useState(() => {
    const d = new Date(); return `${dateKey(d)}T${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}`;
  });
  const [period, setPeriod] = useState("month");
  const [periodDate, setPeriodDate] = useState(todayISO().slice(0,7));
  const [showHabitForm, setShowHabitForm] = useState(false);
  const [newHabit, setNewHabit] = useState({ name: "", type: "vice", points: 5 });
  const [showQuickHabitForm, setShowQuickHabitForm] = useState(false);
  const [quickHabit, setQuickHabit] = useState({ name: "", type: "vice" });
  const [editingHabit, setEditingHabit] = useState(null);
  const [editingEvent, setEditingEvent] = useState(null);
  const fileRef = useRef(null);

  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); }, [data]);
  const habitsById = useMemo(() => new Map(data.habits.map(h => [h.id, h])), [data.habits]);
  const todayEvents = useMemo(() => data.events.filter(e => dateKey(e.at) === todayISO()).sort((a,b) => new Date(b.at)-new Date(a.at)), [data.events]);
  const todayStats = scoreFor(todayEvents, data.habits);
  const totalStats = scoreFor(data.events, data.habits);
  const todayVirtues = todayEvents.filter(e => habitsById.get(e.habitId)?.type === "virtue").length;
  const streak = useMemo(() => {
    let count = 0; const d = new Date();
    // Se oggi non è ancora perfetto, la serie parte da ieri.
    if (!scoreFor(todayEvents, data.habits).nirvana) d.setDate(d.getDate()-1);
    for (let i=0; i<366; i++) {
      const key = dateKey(d);
      const day = data.events.filter(e => dateKey(e.at) === key);
      if (!scoreFor(day, data.habits).nirvana) break;
      // Conta solo giorni in cui è stato registrato almeno un evento virtuoso o una giornata esplicitamente iniziata.
      if (day.length === 0) break;
      count++; d.setDate(d.getDate()-1);
    }
    return count;
  }, [data.events, data.habits, todayEvents]);

  const addEvent = (e) => {
    e.preventDefault();
    if (!selectedHabit || !eventTime) return;
    const habit = habitsById.get(selectedHabit);
    if (!habit) return;
    const at = new Date(eventTime).toISOString();
    setData(prev => ({ ...prev, events: [...prev.events, { id: crypto.randomUUID(), habitId: selectedHabit, at }] }));
    const now = new Date();
    setEventTime(`${dateKey(now)}T${String(now.getHours()).padStart(2,"0")}:${String(now.getMinutes()).padStart(2,"0")}`);
  };
  const deleteEvent = (id) => setData(prev => ({ ...prev, events: prev.events.filter(e => e.id !== id) }));
  const createHabit = ({ name, type, points = 5 }) => {
    const id = crypto.randomUUID();
    setData(prev => ({
      ...prev,
      habits: [...prev.habits, {
        id,
        name,
        type,
        points: clamp(Number(points) || 5, 1, 100),
        icon: type === "vice" ? "clock" : "heart"
      }]
    }));
    return id;
  };
  const addHabit = (e) => {
    e.preventDefault();
    const name = newHabit.name.trim();
    if (!name) return;
    createHabit({ name, type: newHabit.type, points: newHabit.points });
    setNewHabit({ name: "", type: "vice", points: 5 }); setShowHabitForm(false);
  };
  const addQuickHabit = () => {
    const name = quickHabit.name.trim();
    if (!name) return;
    const id = createHabit({ name, type: quickHabit.type });
    setSelectedHabit(id);
    setQuickHabit({ name: "", type: "vice" });
    setShowQuickHabitForm(false);
  };
  const deleteHabit = (id) => {
    if (!window.confirm("Eliminare questa voce? Gli eventi storici resteranno salvati, ma non saranno più conteggiati nei grafici.")) return;
    setData(prev => ({ ...prev, habits: prev.habits.filter(h => h.id !== id) }));
  };
  const saveHabitName = () => {
    const name = editingHabit?.name.trim();
    if (!editingHabit || !name) return;
    setData(prev => ({
      ...prev,
      habits: prev.habits.map(h => h.id === editingHabit.id ? { ...h, name } : h)
    }));
    setEditingHabit(null);
  };
  const exportData = () => {
    const blob = new Blob([JSON.stringify({ ...data, exportedAt: new Date().toISOString() }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob); const a = document.createElement("a");
    a.href = url; a.download = `nirvana-backup-${todayISO()}.json`; a.click(); URL.revokeObjectURL(url);
  };
  const importData = async (file) => {
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (!Array.isArray(parsed.habits) || !Array.isArray(parsed.events)) throw new Error();
      if (window.confirm("Importare il backup? I dati attuali verranno sostituiti.")) setData({ habits: parsed.habits, events: parsed.events });
    } catch { alert("File non valido. Seleziona un backup NIRVANA in formato JSON."); }
    if (fileRef.current) fileRef.current.value = "";
  };

  const range = useMemo(() => {
    const [year, month] = periodDate.split("-").map(Number);
    const start = period === "month" ? new Date(year, month-1, 1) : new Date(year, 0, 1);
    const end = period === "month" ? new Date(year, month, 1) : new Date(year+1, 0, 1);
    return { start, end };
  }, [period, periodDate]);
  const filteredEvents = useMemo(() => data.events.filter(e => {
    const d = new Date(e.at); return d >= range.start && d < range.end;
  }), [data.events, range]);
  const analytics = useMemo(() => {
    const days = [];
    const count = period === "month" ? new Date(range.start.getFullYear(), range.start.getMonth()+1, 0).getDate() : 12;
    for (let i=0; i<count; i++) {
      const d = period === "month" ? new Date(range.start.getFullYear(), range.start.getMonth(), i+1) : new Date(range.start.getFullYear(), i, 1);
      const key = dateKey(d);
      const events = filteredEvents.filter(e => period === "month" ? dateKey(e.at) === key : new Date(e.at).getMonth() === i);
      const s = scoreFor(events, data.habits);
      days.push({ label: period === "month" ? String(i+1) : d.toLocaleDateString("it-IT",{month:"short"}), vices: s.vices, virtues: s.virtues, nirvana: s.nirvana });
    }
    const hours = Array.from({length:24}, (_,h) => ({ hour: h, count: filteredEvents.filter(e => new Date(e.at).getHours() === h && habitsById.get(e.habitId)?.type === "vice").length }));
    const viceEvents = filteredEvents.filter(e => habitsById.get(e.habitId)?.type === "vice");
    const virtueEvents = filteredEvents.filter(e => habitsById.get(e.habitId)?.type === "virtue");
    const activeDates = [...new Set(filteredEvents.map(e => dateKey(e.at)))];
    const nirvanaDays = activeDates.filter(key => {
      const dayEvents = filteredEvents.filter(e => dateKey(e.at) === key);
      return scoreFor(dayEvents, data.habits).nirvana;
    }).length;
    return { days, hours, viceCount: viceEvents.length, virtueCount: virtueEvents.length, nirvanaDays };
  }, [filteredEvents, period, range, data.habits, habitsById]);
  const maxDaily = Math.max(1, ...analytics.days.flatMap(d => [d.vices, d.virtues]));
  const maxHour = Math.max(1, ...analytics.hours.map(h => h.count));
  const changePeriod = (value) => setPeriodDate(value);
  const periodLabel = period === "month"
    ? new Date(`${periodDate}-02T12:00:00`).toLocaleDateString("it-IT", { month: "long", year: "numeric" })
    : periodDate.slice(0,4);

  return <div className="app-shell">
    <header className="topbar">
      <a className="brand" href="#" onClick={e=>{e.preventDefault();setTab("home");}}>
        <div className="brand-mark"><Leaf size={21}/></div><div><div className="brand-name">NIRVANA</div><div className="brand-sub">IL TUO PERCORSO</div></div>
      </a>
      <div className="top-date"><span className="live-dot"/>{new Date().toLocaleDateString("it-IT",{weekday:"short",day:"numeric",month:"short"})}</div>
    </header>

    <main>
      {tab === "home" && <>
        <div className="welcome"><div><div className="eyebrow">UN GIORNO ALLA VOLTA</div><h1>Costruisci la tua<br/><em>giornata migliore.</em></h1><p>Osserva le tue abitudini. Scegli consapevolmente. Ricomincia ogni giorno.</p></div><div className="sun-orb"><div className="sun-inner"><Leaf size={30}/></div></div></div>
        <div className="dashboard-grid">
          <Card className="score-card">
            <div className="card-topline"><span>IL TUO EQUILIBRIO OGGI</span><span className="date-chip">{new Date().toLocaleDateString("it-IT",{day:"2-digit",month:"long"})}</span></div>
            <div className="score-layout">
              <div className="score-ring" style={{"--score":`${todayStats.score}%`}}><div className="score-center"><strong>{todayStats.score}</strong><span>/ 100</span></div></div>
              <div className="score-copy"><div className="score-state">{todayStats.nirvana ? "Giornata senza vizi" : "Il percorso continua"}</div><p>{todayStats.nirvana ? "Nessun vizio registrato oggi. Continua così." : "Ogni scelta consapevole è un passo avanti."}</p><div className={`nirvana-pill ${todayStats.nirvana ? "good" : ""}`}><Sparkles size={14}/>{todayStats.nirvana ? "NIRVANA RAGGIUNTO" : "VERSO NIRVANA"}</div></div>
            </div>
            <div className="score-foot"><span><b>{todayStats.vices}</b> vizi registrati</span><span><b>{todayStats.virtues}</b> virtù completate</span><span><b>{streak}</b> giorni di fila*</span></div>
            <div className="tiny-note">*Serie calcolata sui giorni registrati con almeno un evento e nessun vizio.</div>
          </Card>
          <div className="metric-stack">
            <Card><Metric label="VIZI OGGI" value={todayStats.vices} detail="Eventi da osservare" icon={ArrowDownRight} tone="red"/></Card>
            <Card><Metric label="VIRTÙ OGGI" value={todayStats.virtues} detail="Azioni positive" icon={ArrowUpRight} tone="green"/></Card>
            <Card><Metric label="EVENTI TOTALI" value={data.events.length} detail="Nel tuo percorso" icon={Activity} tone="gold"/></Card>
          </div>
        </div>

        <div className="section-row"><SectionTitle eyebrow="TRACCIA IL MOMENTO" title="Registra un evento"/></div>
        <Card className="log-card">
          <form onSubmit={addEvent} className="event-form">
            <label>Che cosa è successo?<select value={selectedHabit} onChange={e=>{
              const value = e.target.value;
              setSelectedHabit(value);
              setShowQuickHabitForm(value === "__new__");
            }} required><option value="">Seleziona vizio o virtù…</option><optgroup label="Vizi">{data.habits.filter(h=>h.type==="vice").map(h=><option key={h.id} value={h.id}>{h.name}</option>)}</optgroup><optgroup label="Virtù">{data.habits.filter(h=>h.type==="virtue").map(h=><option key={h.id} value={h.id}>{h.name}</option>)}</optgroup><option value="__new__">+ Crea una nuova voce…</option></select></label>
            <label>Data e ora<input type="datetime-local" value={eventTime} onChange={e=>setEventTime(e.target.value)} required/></label>
            <button className="primary-btn" type="submit"><Plus size={18}/> Registra</button>
            {showQuickHabitForm && <div className="quick-habit-form">
              <label>Nome della nuova voce<input autoFocus value={quickHabit.name} onChange={e=>setQuickHabit(p=>({...p,name:e.target.value}))} placeholder="Es. Camminata" maxLength={35}/></label>
              <label>Tipo<select value={quickHabit.type} onChange={e=>setQuickHabit(p=>({...p,type:e.target.value}))}><option value="vice">Vizio</option><option value="virtue">Virtù</option></select></label>
              <button className="secondary-btn" type="button" onClick={addQuickHabit}><Plus size={16}/> Crea voce</button>
            </div>}
          </form>
          <div className="form-hint"><Clock3 size={14}/> L'orario viene impostato automaticamente, ma puoi modificarlo.</div>
        </Card>

        <div className="section-row"><SectionTitle eyebrow="IL DIARIO DI OGGI" title="Le tue attività" action={<span className="count-badge">{todayEvents.length} eventi</span>}/></div>
        <Card className="activity-card">
          {todayEvents.length === 0 ? <Empty text="Nessun evento registrato oggi. Il tuo diario inizia da qui."/> : <div className="event-list">{todayEvents.map(ev => {
            const h = habitsById.get(ev.habitId); if (!h) return null;
            const Icon = icons[h.icon] || (h.type==="vice" ? Activity : Leaf);
            return <div className="event-row" key={ev.id}><div className={`event-icon ${h.type}`}><Icon size={17}/></div><div className="event-info"><strong>{h.name}</strong><span>{fmtDate(ev.at)} · {fmtTime(ev.at)}</span></div><span className={`event-type ${h.type}`}>{h.type==="vice"?"Vizio":"Virtù"}</span><button className="icon-btn delete-btn" title="Elimina evento" onClick={()=>deleteEvent(ev.id)}><Trash2 size={16}/></button></div>;
          })}</div>}
        </Card>
      </>}

      {tab === "analytics" && <>
        <div className="page-heading"><div className="eyebrow">DATI, NON GIUDIZI</div><h1>Il tuo <em>andamento.</em></h1><p>Riconosci i pattern e osserva come cambiano nel tempo.</p></div>
        <Card className="period-card"><div className="period-tabs"><button className={period==="month"?"active":""} onClick={()=>setPeriod("month")}>Mensile</button><button className={period==="year"?"active":""} onClick={()=>setPeriod("year")}>Annuale</button></div><div className="period-control"><button className="period-arrow" onClick={()=>changePeriod(period==="month"?(()=>{const d=new Date(`${periodDate}-02`);d.setMonth(d.getMonth()-1);return dateKey(d).slice(0,7)})():`${Number(periodDate.slice(0,4))-1}-01`)} aria-label="Periodo precedente">‹</button><strong>{periodLabel}</strong><button className="period-arrow" onClick={()=>changePeriod(period==="month"?(()=>{const d=new Date(`${periodDate}-02`);d.setMonth(d.getMonth()+1);return dateKey(d).slice(0,7)})():`${Number(periodDate.slice(0,4))+1}-01`)} aria-label="Periodo successivo">›</button></div><input className="period-native" aria-label="Seleziona periodo" type={period==="month"?"month":"number"} min={period==="year"?2000:undefined} max={period==="year"?2100:undefined} value={period==="month"?periodDate:periodDate.slice(0,4)} onChange={e=>changePeriod(period==="month"?e.target.value:`${e.target.value}-01`)}/></Card>
        <div className="analytics-metrics"><Card><Metric label="VIZI REGISTRATI" value={analytics.viceCount} detail={periodLabel} icon={ArrowDownRight} tone="red"/></Card><Card><Metric label="VIRTÙ COMPLETATE" value={analytics.virtueCount} detail={periodLabel} icon={ArrowUpRight} tone="green"/></Card><Card><Metric label="GIORNI SENZA VIZI" value={analytics.nirvanaDays} detail="Giornate registrate senza vizi" icon={ShieldCheck} tone="gold"/></Card></div>
        <Card className="chart-card"><div className="chart-heading"><div><div className="eyebrow">COSTANZA</div><h3>Vizi e virtù nel tempo</h3></div><div className="legend"><span><i className="red-dot"/> Vizi</span><span><i className="green-dot"/> Virtù</span></div></div>
          {filteredEvents.length===0 ? <Empty text="Non ci sono ancora dati in questo periodo."/> : <div className="bar-chart" style={{"--max":maxDaily}}>{analytics.days.map((d,i)=><div className="bar-group" key={i}><div className="bars"><div className="bar red-bar" style={{height:`${d.vices/maxDaily*100}%`}} title={`${d.vices} vizi`}/><div className="bar green-bar" style={{height:`${d.virtues/maxDaily*100}%`}} title={`${d.virtues} virtù`}/></div><span>{d.label}</span></div>)}</div>}
          <div className="chart-footnote">{period==="month"?"Ogni colonna rappresenta un giorno del mese.":"Ogni colonna rappresenta un mese dell'anno."}</div>
        </Card>
        <Card className="chart-card"><div className="chart-heading"><div><div className="eyebrow">I MOMENTI PIÙ DELICATI</div><h3>Quando arrivano i vizi?</h3></div><span className="chart-unit">eventi</span></div>
          {analytics.viceCount===0 ? <Empty text="Nessun vizio registrato in questo periodo. Ottimo!" /> : <div className="hour-chart">{analytics.hours.map(h=><div className="hour-row" key={h.hour}><span>{String(h.hour).padStart(2,"0")}</span><div className="hour-track"><div style={{width:`${h.count/maxHour*100}%`}}/></div><b>{h.count || ""}</b></div>)}</div>}
          <div className="chart-footnote">Distribuzione per ora del giorno, basata sull'orario dei singoli eventi.</div>
        </Card>
      </>}

      {tab === "habits" && <>
        <div className="page-heading"><div className="eyebrow">IL TUO VOCABOLARIO</div><h1>Vizi e <em>virtù.</em></h1><p>Personalizza le voci che vuoi monitorare. Puoi aggiungerne o rimuoverne quando vuoi.</p></div>
        <div className="habit-columns">
          {["vice","virtue"].map(type=><Card className="habit-card" key={type}><div className="habit-card-title"><div><div className="eyebrow">{type==="vice"?"DA LASCIARE ANDARE":"DA COLTIVARE"}</div><h3>{type==="vice"?"I miei vizi":"Le mie virtù"}</h3></div><span className={`type-count ${type}`}>{data.habits.filter(h=>h.type===type).length}</span></div>
            {data.habits.filter(h=>h.type===type).map(h=><div className="habit-row" key={h.id}><div className={`habit-symbol ${type}`}>{type==="vice"?<ArrowDownRight size={17}/>:<ArrowUpRight size={17}/>}</div>
              {editingHabit?.id === h.id
                ? <div className="habit-edit"><input autoFocus value={editingHabit.name} onChange={e=>setEditingHabit(p=>({...p,name:e.target.value}))} onKeyDown={e=>{if(e.key==="Enter") saveHabitName(); if(e.key==="Escape") setEditingHabit(null);}} maxLength={35}/><button className="icon-btn" onClick={saveHabitName} title="Salva nome"><Check size={16}/></button></div>
                : <div className="habit-name"><strong>{h.name}</strong><span>{h.points} punti di peso</span></div>}
              {editingHabit?.id !== h.id && <button className="icon-btn" onClick={()=>setEditingHabit({ id:h.id, name:h.name })} title={`Modifica ${h.name}`}><Pencil size={16}/></button>}
              <button className="icon-btn" onClick={()=>deleteHabit(h.id)} title={`Elimina ${h.name}`}><Trash2 size={16}/></button>
            </div>)}
          </Card>)}
        </div>
        <Card className="add-habit-card"><div className="add-habit-heading"><div className="metric-icon gold"><Plus size={18}/></div><div><h3>Aggiungi una nuova voce</h3><p>Definisci un'abitudine che vuoi monitorare.</p></div></div>
          {showHabitForm ? <form className="habit-form" onSubmit={addHabit}><label>Nome<input autoFocus value={newHabit.name} onChange={e=>setNewHabit(p=>({...p,name:e.target.value}))} placeholder="Es. Passeggiata" maxLength={35} required/></label><div className="habit-form-row"><label>Categoria<select value={newHabit.type} onChange={e=>setNewHabit(p=>({...p,type:e.target.value}))}><option value="vice">Vizio</option><option value="virtue">Virtù</option></select></label><label>Peso punti<input type="number" min="1" max="100" value={newHabit.points} onChange={e=>setNewHabit(p=>({...p,points:e.target.value}))}/></label></div><div className="form-actions"><button type="button" className="secondary-btn" onClick={()=>setShowHabitForm(false)}>Annulla</button><button className="primary-btn" type="submit"><Plus size={16}/> Aggiungi voce</button></div></form> : <button className="outline-btn" onClick={()=>setShowHabitForm(true)}><Plus size={17}/> Crea vizio o virtù</button>}
        </Card>
      </>}

      {tab === "settings" && <>
        <div className="page-heading"><div className="eyebrow">I TUOI DATI, TUOI</div><h1>Impostazioni <em>e backup.</em></h1><p>NIRVANA salva i dati su questo dispositivo. Crea periodicamente una copia di sicurezza.</p></div>
        <Card className="settings-card"><div className="settings-line"><div className="settings-icon"><Download size={19}/></div><div className="settings-copy"><strong>Esporta i tuoi dati</strong><span>Scarica un backup JSON con vizi, virtù e storico.</span></div><button className="secondary-btn" onClick={exportData}>Esporta <Download size={15}/></button></div><div className="settings-line"><div className="settings-icon"><Upload size={19}/></div><div className="settings-copy"><strong>Importa un backup</strong><span>Ripristina un file JSON precedentemente esportato.</span></div><button className="secondary-btn" onClick={()=>fileRef.current?.click()}>Importa <Upload size={15}/></button><input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={e=>importData(e.target.files?.[0])}/></div><div className="settings-line"><div className="settings-icon"><Activity size={19}/></div><div className="settings-copy"><strong>Storico registrato</strong><span>{data.events.length} eventi · {data.habits.length} voci personalizzate</span></div></div></Card>
        <Card className="privacy-card"><ShieldCheck size={23}/><div><strong>La tua privacy</strong><p>I dati restano nel browser del dispositivo. Non vengono inviati a un server. Se cancelli i dati del browser o cambi dispositivo, usa prima Esporta i tuoi dati per conservarli.</p></div></Card>
        <Card className="formula-card"><div className="eyebrow">COME FUNZIONA IL PUNTEGGIO</div><h3>Un indicatore per orientarti.</h3><p>Il punteggio giornaliero parte da 70, aggiunge 5 punti per ogni virtù registrata e sottrae 10 punti per ogni vizio, con un minimo di 0 e un massimo di 100.</p><p><b>NIRVANA</b> viene raggiunto quando non hai registrato alcun vizio nella giornata. Il punteggio e lo stato NIRVANA sono indicatori distinti: una giornata senza vizi è un risultato importante anche se non hai completato tutte le virtù.</p><div className="formula-note">Il peso configurato sulle voci è descrittivo nella versione iniziale; la formula del punteggio è fissa. Potremo renderla personalizzabile in una versione successiva.</div></Card>
      </>}
    </main>

    <nav className="bottom-nav">
      <button className={tab==="home"?"active":""} onClick={()=>setTab("home")}><Activity size={19}/><span>Oggi</span></button>
      <button className={tab==="analytics"?"active":""} onClick={()=>setTab("analytics")}><BarChart3 size={19}/><span>Analisi</span></button>
      <button className={tab==="habits"?"active":""} onClick={()=>setTab("habits")}><Target size={19}/><span>Abitudini</span></button>
      <button className={tab==="settings"?"active":""} onClick={()=>setTab("settings")}><Settings2 size={19}/><span>Dati</span></button>
    </nav>
    <footer><span>NIRVANA</span><span>Un giorno alla volta · v1.0</span></footer>
  </div>;
}

export default App;