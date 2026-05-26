import React, { useState } from "react";
import { Activity, DayItinerary } from "../types";
import { Clock, Plus, Bookmark, Activity as ActivityIcon, ThumbsUp, DollarSign, Calendar, MessageSquarePlus } from "lucide-react";

interface InteractiveTimelineProps {
  itinerary: DayItinerary[];
  onAddActivity: (day: number, activity: Omit<Activity, "id" | "votes">) => void;
  onUpdateVotes: (day: number, activityId: string, currentVotes: number) => void;
  companions: string[];
}

export default function InteractiveTimeline({
  itinerary,
  onAddActivity,
  onUpdateVotes,
  companions
}: InteractiveTimelineProps) {
  const [activeDay, setActiveDay] = useState<number>(1);
  const [showAddForm, setShowAddForm] = useState<boolean>(false);
  const [newActTitle, setNewActTitle] = useState<string>("");
  const [newActTime, setNewActTime] = useState<string>("10:00");
  const [newActDesc, setNewActDesc] = useState<string>("");
  const [newActCost, setNewActCost] = useState<string>("Gratis");
  const [newActVibe, setNewActVibe] = useState<string>("🔥 5.0");

  const [notifications, setNotifications] = useState<string[]>([
    "✨ ¡Sofi acaba de unirse al tablero!",
    "💬 Lucas votó por 'Ruta de calas misteriosas'",
    "🛒 Dani sugirió llevar un altavoz impermeable"
  ]);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newActTitle.trim()) return;

    onAddActivity(activeDay, {
      time: newActTime,
      activity: newActTitle,
      description: newActDesc || "Actividad sugerida colectivamente por el grupo de amigos.",
      estimatedCost: newActCost,
      vibeScore: newActVibe
    });

    // Add simulated friend notification
    const randomFriend = companions[Math.floor(Math.random() * companions.length)] || "Lucas";
    setNotifications([
      `💡 Sugeriste "${newActTitle}". ${randomFriend} dice: '¡Me encanta la idea, contá conmigo!'`,
      ...notifications.slice(0, 4)
    ]);

    setNewActTitle("");
    setNewActDesc("");
    setNewActCost("Gratis");
    setShowAddForm(false);
  };

  const handleVoteClick = (dayNum: number, actId: string, currentVotes: number) => {
    onUpdateVotes(dayNum, actId, currentVotes + 1);
    
    // Simulate real-time reaction
    const randomFriend = companions[Math.floor(Math.random() * companions.length)] || "Sofi";
    const reactions = [
      `voto doble! ${randomFriend} se sumó al plan.`,
      `reaccionó con un 🔥 a esta actividad.`,
      `comentó: 'Planazo total, no me lo pierdo.'`
    ];
    const item = itinerary.find(d => d.day === dayNum)?.activities.find(a => a.id === actId);
    if (item) {
      setNotifications([
        `👍 ${randomFriend} ${reactions[Math.floor(Math.random() * reactions.length)]} (${item.activity})`,
        ...notifications.slice(0, 4)
      ]);
    }
  };

  const currentDayData = itinerary.find((d) => d.day === activeDay) || itinerary[0];

  return (
    <div id="interactive-timeline-panel" className="bg-white border border-editorial-charcoal/10 rounded-none p-6">
      
      {/* Real-time Friend Activity Feed Banner */}
      <div className="mb-6 bg-editorial-beige/40 border border-editorial-charcoal/10 rounded-none p-4">
        <div className="flex items-center gap-2 mb-2">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-editorial-ochre opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-editorial-ochre"></span>
          </span>
          <span className="text-[9px] font-mono font-bold text-editorial-charcoal/60 uppercase tracking-[0.2em]">Actividad en Vivo de tus Amigos</span>
        </div>
        <div className="h-12 overflow-hidden relative">
          <div className="space-y-1.5 transition-all duration-500">
            {notifications.slice(0, 2).map((note, index) => (
              <p key={index} className="text-xs text-editorial-charcoal/80 font-serif italic flex items-center gap-1.5">
                <span className="text-editorial-ochre">●</span> {note}
              </p>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-serif text-editorial-charcoal tracking-tight">Itinerario Dinámico.</h2>
          <p className="text-xs font-serif italic text-editorial-charcoal/50 mt-1">Sugerid e idead las rutas de manera coordinada.</p>
        </div>
        <button
          id="btn-show-add-activity"
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-1.5 bg-editorial-charcoal hover:bg-editorial-ochre text-white font-mono text-[10px] uppercase tracking-widest px-4 py-2.5 rounded-none transition-all"
        >
          <Plus className="w-3.5 h-3.5" />
          Proponer Plan
        </button>
      </div>

      {/* Tabs with Days */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2 scrollbar-none">
        {itinerary.map((d) => (
          <button
            id={`tab-day-${d.day}`}
            key={d.day}
            onClick={() => {
              setActiveDay(d.day);
              setShowAddForm(false);
            }}
            className={`px-4.5 py-2 rounded-none text-[10px] font-mono uppercase tracking-widest transition-all shrink-0 flex items-center gap-1.5 border ${
              activeDay === d.day
                ? "bg-editorial-charcoal text-white border-editorial-charcoal"
                : "bg-editorial-beige/40 text-editorial-charcoal/50 border-editorial-charcoal/10 hover:bg-editorial-beige/85"
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            Día {d.day}
          </button>
        ))}
      </div>

      {/* Suggest Plan Form Modal / Block */}
      {showAddForm && (
        <form onSubmit={handleAddSubmit} className="bg-editorial-beige border border-editorial-charcoal/15 rounded-none p-5 mb-6 space-y-4 anime-fade-in">
          <h4 className="text-xs font-mono uppercase tracking-widest text-editorial-charcoal flex items-center gap-1.5">
            <MessageSquarePlus className="w-4 h-4 text-editorial-ochre" />
            Sugerir una nueva actividad para el Día {activeDay}
          </h4>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[9px] font-mono text-editorial-charcoal/50 uppercase tracking-widest mb-1.5">Título de Plan</label>
              <input
                id="new-activity-title"
                type="text"
                required
                placeholder="Ej: Alquilar catamarán"
                value={newActTitle}
                onChange={(e) => setNewActTitle(e.target.value)}
                className="w-full bg-white border border-editorial-charcoal/15 px-3 py-2 rounded-none text-xs text-editorial-charcoal font-serif focus:outline-none focus:border-editorial-charcoal"
              />
            </div>
            <div>
              <label className="block text-[9px] font-mono text-editorial-charcoal/50 uppercase tracking-widest mb-1.5">Hora aproximada</label>
              <input
                id="new-activity-time"
                type="text"
                placeholder="Ej: 16:30"
                value={newActTime}
                onChange={(e) => setNewActTime(e.target.value)}
                className="w-full bg-white border border-editorial-charcoal/15 px-3 py-2 rounded-none text-xs text-editorial-charcoal font-serif focus:outline-none focus:border-editorial-charcoal"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[9px] font-mono text-editorial-charcoal/50 uppercase tracking-widest mb-1.5">Coste Estimado</label>
              <input
                id="new-activity-cost"
                type="text"
                placeholder="Ej: 30€/persona"
                value={newActCost}
                onChange={(e) => setNewActCost(e.target.value)}
                className="w-full bg-white border border-editorial-charcoal/15 px-3 py-2 rounded-none text-xs text-editorial-charcoal font-serif focus:outline-none focus:border-editorial-charcoal"
              />
            </div>
            <div>
              <label className="block text-[9px] font-mono text-editorial-charcoal/50 uppercase tracking-widest mb-1.5">Puntuación de Vibe</label>
              <input
                id="new-activity-vibe"
                type="text"
                placeholder="Ej: 🌊 4.9"
                value={newActVibe}
                onChange={(e) => setNewActVibe(e.target.value)}
                className="w-full bg-white border border-editorial-charcoal/15 px-3 py-2 rounded-none text-xs text-editorial-charcoal font-serif focus:outline-none focus:border-editorial-charcoal"
              />
            </div>
          </div>

          <div>
            <label className="block text-[9px] font-mono text-editorial-charcoal/50 uppercase tracking-widest mb-1.5">Detalles o broma del grupo</label>
            <textarea
              id="new-activity-desc"
              rows={2}
              placeholder="Ej: Sofi preparará la música del altavoz."
              value={newActDesc}
              onChange={(e) => setNewActDesc(e.target.value)}
              className="w-full bg-white border border-editorial-charcoal/15 p-3 rounded-none text-xs text-editorial-charcoal font-serif focus:outline-none focus:border-editorial-charcoal"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-editorial-charcoal/10">
            <button
              id="btn-cancel-activity"
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 border border-editorial-charcoal/20 text-editorial-charcoal rounded-none text-[9px] font-mono uppercase tracking-widest hover:bg-editorial-cream transition-all"
            >
              Cancelar
            </button>
            <button
              id="btn-submit-activity"
              type="submit"
              className="px-4 py-2 bg-editorial-charcoal hover:bg-editorial-ochre text-white rounded-none text-[9px] font-mono uppercase tracking-widest transition-all"
            >
              Proponer Plan
            </button>
          </div>
        </form>
      )}

      {/* Day Theme Slogan */}
      {currentDayData && (
        <div className="mb-8 p-4 bg-editorial-ochre/5 border-l-2 border-editorial-ochre rounded-none">
          <span className="text-[9px] font-mono text-editorial-ochre font-bold uppercase tracking-[0.2em]">
            ENFOQUE DEL DÍA {activeDay}
          </span>
          <h3 className="text-sm font-serif italic font-bold text-editorial-charcoal mt-1">{currentDayData.theme}</h3>
        </div>
      )}

      {/* Vertical Activities Timeline */}
      <div className="relative border-l border-editorial-charcoal/15 ml-4.5 pl-8 space-y-8">
        {(!currentDayData || !currentDayData.activities || currentDayData.activities.length === 0) ? (
          <p className="text-xs font-serif italic text-editorial-charcoal/40">No hay actividades planificadas para hoy. ¡Agrega una propuesta arriba!</p>
        ) : (
          currentDayData.activities.map((act) => (
            <div key={act.id} className="relative group">
              {/* Timeline Bullet Anchor (Clean simple square boxes typical of architectural designs) */}
              <div className="absolute -left-12 top-1 w-8.5 h-8.5 bg-editorial-cream border border-editorial-charcoal flex items-center justify-center text-[10px] font-mono text-editorial-charcoal shadow-2xs group-hover:bg-editorial-charcoal group-hover:text-white transition-all">
                {act.time?.split(":")[0] || "09"}
              </div>

              {/* Activity Card */}
              <div className="bg-white border border-editorial-charcoal/10 rounded-none p-5 shadow-3xs hover:border-editorial-charcoal/45 transition-all">
                <div className="flex flex-wrap justify-between items-start gap-3 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-editorial-charcoal/50">{act.time || "Todo el día"}</span>
                    <h4 className="text-base font-serif italic font-bold text-editorial-charcoal group-hover:text-editorial-ochre transition-colors">
                      {act.activity}
                    </h4>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] font-mono border border-editorial-ochre/30 text-editorial-ochre py-0.5 px-2">{act.vibeScore}</span>
                    <span className="text-[9px] font-mono border border-editorial-charcoal/10 text-editorial-charcoal/60 flex items-center gap-0.5 py-0.5 px-2">
                      <DollarSign className="w-2.5 h-2.5 text-editorial-ochre" />
                      {act.estimatedCost}
                    </span>
                  </div>
                </div>

                <p className="text-xs text-editorial-charcoal/80 font-serif leading-relaxed mb-4">
                  {act.description}
                </p>

                {/* Voter Interactions */}
                <div className="flex justify-between items-center border-t border-editorial-charcoal/10 pt-3.5 mt-2">
                  <div className="flex items-center gap-1 text-[9px] text-editorial-charcoal/50 font-mono uppercase tracking-wider">
                    <span>Aprobado por:</span>
                    <span className="text-[#C48F56] font-bold">{act.votes} amigos</span>
                  </div>
                  <button
                    id={`vote-activity-${act.id}`}
                    onClick={() => handleVoteClick(activeDay, act.id, act.votes)}
                    className="flex items-center gap-1.5 px-3 py-1.5 border border-editorial-charcoal text-editorial-charcoal font-mono uppercase tracking-wider text-[9px] hover:bg-editorial-charcoal hover:text-white transition-all active:scale-95 rounded-none"
                  >
                    <ThumbsUp className="w-3 h-3 text-[#C48F56]" />
                    Apoyar +1
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
