import React, { useState } from "react";
import { VIBES_LIST } from "../data";
import { Plus, Trash2, ArrowRight, Compass, Users, Clock, Flame, ShieldAlert } from "lucide-react";

interface TripCreatorWizardProps {
  onGenerate: (data: {
    destination: string;
    duration: number;
    budget: 'bajo' | 'medio' | 'alto';
    vibe: string;
    groupSize: number;
    companions: string[];
  }) => void;
  isGenerating: boolean;
}

export default function TripCreatorWizard({ onGenerate, isGenerating }: TripCreatorWizardProps) {
  const [step, setStep] = useState<number>(1);
  const [destination, setDestination] = useState<string>("");
  const [duration, setDuration] = useState<number>(3);
  const [budget, setBudget] = useState<'bajo' | 'medio' | 'alto'>("medio");
  const [vibe, setVibe] = useState<string>("Aventura");
  const [companions, setCompanions] = useState<string[]>(["Lucas", "Sofi", "Dani"]);
  const [newCompanion, setNewCompanion] = useState<string>("");

  const addCompanion = (e: React.FormEvent) => {
    e.preventDefault();
    if (newCompanion.trim() && !companions.includes(newCompanion.trim())) {
      setCompanions([...companions, newCompanion.trim()]);
      setNewCompanion("");
    }
  };

  const removeCompanion = (index: number) => {
    setCompanions(companions.filter((_, i) => i !== index));
  };

  const handleNext = () => {
    if (step === 1 && !destination.trim()) return;
    setStep(step + 1);
  };

  const handlePrev = () => {
    setStep(step - 1);
  };

  const handleSubmit = () => {
    onGenerate({
      destination,
      duration,
      budget,
      vibe,
      groupSize: companions.length + 1, // list + current traveler
      companions
    });
  };

  return (
    <div id="creator-wizard" className="bg-white border border-editorial-charcoal/10 rounded-none p-6 md:p-8">
      {/* State Progress Bar */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <span className="text-[9px] font-mono font-bold text-editorial-ochre bg-editorial-beige border border-editorial-ochre/20 px-2.5 py-1">
            PASO {step} DE 3
          </span>
          <h3 className="text-xs font-mono uppercase tracking-widest text-editorial-charcoal/80">Diseña tu Bitácora</h3>
        </div>
        <div className="flex gap-1 h-1 w-32 bg-editorial-beige overflow-hidden">
          <div className={`h-full bg-editorial-charcoal transition-all duration-300 ${step === 1 ? 'w-1/3' : step === 2 ? 'w-2/3' : 'w-full'}`} />
        </div>
      </div>

      {step === 1 && (
        <div className="space-y-6">
          <div>
            <label className="block text-[10px] font-mono text-editorial-charcoal/60 uppercase tracking-[0.2em] mb-3">¿A dónde se escapan?</label>
            <div className="relative">
              <Compass className="absolute left-4 top-1/2 -translate-y-1/2 text-editorial-charcoal/50 w-5 h-5 pointer-events-none" />
              <input
                id="destination-input"
                type="text"
                placeholder="Ej: Ibiza, Barcelona, Patagonia, Kyoto..."
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="w-full pl-12 pr-4 py-3.5 bg-editorial-cream border border-editorial-charcoal/15 rounded-none text-editorial-charcoal focus:outline-none focus:border-editorial-charcoal focus:bg-white transition-all text-sm font-serif italic placeholder-editorial-charcoal/30"
              />
            </div>
            <p className="text-[10px] font-serif italic text-editorial-charcoal/50 mt-2">Escribe el destino donde viajarás con tus amigos.</p>
          </div>

          <div>
            <label className="block text-[10px] font-mono text-editorial-charcoal/60 uppercase tracking-[0.2em] mb-3">¿Cuántos días de aventura?</label>
            <div className="flex items-center gap-4 bg-editorial-beige/40 p-4 rounded-none border border-editorial-charcoal/10">
              <Clock className="text-editorial-charcoal/50 w-5 h-5" />
              <div className="flex-1 flex justify-between items-center">
                <span className="text-xs font-serif italic text-editorial-charcoal font-bold">{duration} días</span>
                <input
                  id="duration-slider"
                  type="range"
                  min="2"
                  max="10"
                  value={duration}
                  onChange={(e) => setDuration(parseInt(e.target.value))}
                  className="w-2/3 accent-editorial-charcoal"
                />
              </div>
            </div>
          </div>

          <div className="pt-4 flex justify-end">
            <button
              id="wizard-next-step-1"
              type="button"
              disabled={!destination.trim()}
              onClick={handleNext}
              className={`flex items-center gap-2 px-6 py-3 rounded-none text-[10px] uppercase tracking-widest font-mono transition-all ${
                destination.trim()
                  ? "bg-editorial-charcoal hover:bg-editorial-ochre text-white"
                  : "bg-editorial-beige text-editorial-charcoal/30 cursor-not-allowed"
              }`}
            >
              Siguiente
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-6">
          <div>
            <label className="block text-[10px] font-mono text-editorial-charcoal/60 uppercase tracking-[0.2em] mb-3">¿Quiénes se apuntan? (Tus Amigos)</label>
            <form onSubmit={addCompanion} className="flex gap-2 mb-4">
              <div className="relative flex-1">
                <Users className="absolute left-4 top-1/2 -translate-y-1/2 text-editorial-charcoal/50 w-5 h-5" />
                <input
                  id="friend-input"
                  type="text"
                  placeholder="Nombre de tu amigo(a)"
                  value={newCompanion}
                  onChange={(e) => setNewCompanion(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-editorial-cream border border-editorial-charcoal/15 rounded-none text-editorial-charcoal focus:outline-none focus:border-editorial-charcoal transition-all text-xs font-serif placeholder-editorial-charcoal/30"
                />
              </div>
              <button
                id="btn-add-friend"
                type="submit"
                className="bg-editorial-beige hover:bg-editorial-charcoal hover:text-white border border-editorial-charcoal/15 text-editorial-charcoal px-4 py-3 rounded-none flex items-center gap-1 font-mono text-[10px] uppercase tracking-widest transition-all"
              >
                <Plus className="w-4 h-4" />
                Agregar
              </button>
            </form>

            <div className="flex flex-wrap gap-2.5 py-3 min-h-12 bg-editorial-beige/30 p-4 rounded-none border border-dashed border-editorial-charcoal/15">
              {companions.length === 0 ? (
                <p className="text-xs text-editorial-charcoal/40 self-center mx-auto italic font-serif">Ningún amigo en la lista todavía. ¡Agrega algunos!</p>
              ) : (
                companions.map((comp, idx) => (
                  <span
                    key={idx}
                    className="flex items-center gap-1.5 bg-white border border-editorial-charcoal/15 text-editorial-charcoal font-serif italic text-xs px-3.5 py-1.5 rounded-none"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-editorial-ochre" />
                    <span>{comp}</span>
                    <button
                      id={`remove-friend-${idx}`}
                      type="button"
                      onClick={() => removeCompanion(idx)}
                      className="text-editorial-charcoal/40 hover:text-red-500 transition-all ml-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))
              )}
            </div>
            <p className="text-[10px] font-serif italic text-editorial-charcoal/50 mt-2">Personalizaremos los desafíos y las bromas del itinerario usando los nombres de tu grupo.</p>
          </div>

          <div className="pt-4 flex justify-between">
            <button
              id="wizard-badge-prev-2"
              type="button"
              onClick={handlePrev}
              className="px-5 py-3 border border-editorial-charcoal/15 text-editorial-charcoal rounded-none hover:bg-editorial-beige transition-all font-mono text-[10px] uppercase tracking-widest"
            >
              Atrás
            </button>
            <button
              id="wizard-next-step-2"
              type="button"
              onClick={handleNext}
              className="flex items-center gap-2 bg-editorial-charcoal hover:bg-editorial-ochre text-white px-6 py-3 rounded-none font-mono text-[10px] uppercase tracking-widest transition-all"
            >
              Siguiente
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-6">
          <div>
            <label className="block text-[10px] font-mono text-editorial-charcoal/60 uppercase tracking-[0.2em] mb-4">¿Cuál es el vibe del grupo?</label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {VIBES_LIST.map((vb) => (
                <button
                  id={`vibe-opt-${vb.id}`}
                  key={vb.id}
                  type="button"
                  onClick={() => setVibe(vb.id)}
                  className={`text-left p-4 rounded-none border transition-all flex flex-col ${
                    vibe === vb.id
                      ? "border-editorial-charcoal bg-editorial-beige/70 text-editorial-charcoal ring-1 ring-editorial-charcoal/10"
                      : "border-editorial-charcoal/15 bg-white text-editorial-charcoal/80 hover:border-editorial-charcoal/40 hover:bg-editorial-beige/25"
                  }`}
                >
                  <span className="font-serif italic text-sm font-bold">{vb.label}</span>
                  <span className="text-[10px] text-editorial-charcoal/50 mt-1 line-clamp-1">{vb.desc}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-mono text-editorial-charcoal/60 uppercase tracking-[0.2em] mb-3">Presupuesto aproximado por amigo</label>
            <div className="grid grid-cols-3 gap-2 bg-editorial-beige/40 p-2 rounded-none border border-editorial-charcoal/10">
              {(['bajo', 'medio', 'alto'] as const).map((b) => (
                <button
                  id={`budget-opt-${b}`}
                  key={b}
                  type="button"
                  onClick={() => setBudget(b)}
                  className={`py-2 rounded-none text-[9px] font-mono font-bold uppercase tracking-widest transition-all ${
                    budget === b
                      ? "bg-white text-editorial-charcoal border border-editorial-charcoal/20 shadow-xs"
                      : "text-editorial-charcoal/50 hover:text-editorial-charcoal"
                  }`}
                >
                  {b === "bajo" ? "💸 Económico" : b === "alto" ? "💎 Premium" : "⚖️ Equilibrado"}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-4 flex justify-between items-center">
            <button
              id="wizard-prev-3"
              type="button"
              onClick={handlePrev}
              className="px-5 py-3 border border-editorial-charcoal/15 text-editorial-charcoal focus:outline-none rounded-none hover:bg-editorial-beige transition-all font-mono text-[10px] uppercase tracking-widest"
            >
              Atrás
            </button>
            <button
              id="btn-trigger-ai-itinerary"
              type="button"
              disabled={isGenerating}
              onClick={handleSubmit}
              className="flex items-center gap-2 bg-editorial-charcoal hover:bg-editorial-ochre disabled:bg-editorial-charcoal/50 text-white px-7 py-3 py-3.5 rounded-none font-mono text-[10px] uppercase tracking-widest transition-all active:scale-95"
            >
              <Compass className="w-4 h-4 animate-spin-slow" />
              {isGenerating ? "Generando Bitácora..." : "¡Generar Bitácora!"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
