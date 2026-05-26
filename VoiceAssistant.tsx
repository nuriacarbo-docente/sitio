import React, { useState } from "react";
import { PackingItem } from "../types";
import { CheckSquare, Plus, UserPlus, ToggleLeft, Grid, Filter, CheckCircle } from "lucide-react";

interface PackingChecklistProps {
  initialItems: PackingItem[];
  companions: string[];
  onItemsChange?: (items: PackingItem[]) => void;
}

export default function PackingChecklist({ initialItems, companions, onItemsChange }: PackingChecklistProps) {
  const allParticipants = ["Yo", ...companions];
  
  const [items, setItems] = useState<PackingItem[]>(initialItems);

  React.useEffect(() => {
    if (onItemsChange) {
      onItemsChange(items);
    }
  }, [items, onItemsChange]);

  const [filter, setFilter] = useState<string>("todos");
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set(["pack-4"])); // Default completed
  
  const [newItemText, setNewItemText] = useState<string>("");
  const [newItemCat, setNewItemCat] = useState<PackingItem["category"]>("general");
  const [newItemAssignee, setNewItemAssignee] = useState<string>("");

  const handleToggleChecked = (id: string) => {
    const next = new Set(completedIds);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    setCompletedIds(next);
  };

  const handleAssigneeChange = (id: string, name: string) => {
    setItems(items.map(item => item.id === id ? { ...item, assignedTo: name } : item));
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemText.trim()) return;

    const added: PackingItem = {
      id: `pack-${Date.now()}`,
      item: newItemText.trim(),
      category: newItemCat,
      assignedTo: newItemAssignee
    };

    setItems([...items, added]);
    setNewItemText("");
  };

  const filteredItems = items.filter(i => {
    if (filter === "todos") return true;
    return i.category === filter;
  });

  return (
    <div id="packing-checklist-card" className="bg-white border border-editorial-charcoal/10 rounded-none p-6">
      
      <div className="flex items-center gap-2 mb-4">
        <span className="text-[9px] font-mono font-bold text-editorial-ochre uppercase tracking-[0.2em]">
          checklists grupales
        </span>
        <h3 className="text-xs font-serif italic text-editorial-charcoal/50">¿Quién lleva qué?</h3>
      </div>

      <div className="mb-5">
        <h2 className="text-2xl font-serif text-editorial-charcoal tracking-tight">Equipaje Compartido.</h2>
        <p className="text-xs font-serif italic text-editorial-charcoal/50 mt-1">Asigna utensilios grupales, tecnología y diversión para viajar ligeros.</p>
      </div>

      {/* Categories filter chips */}
      <div className="flex gap-1.5 flex-wrap mb-5">
        {["todos", "ropa", "tecnología", "documentos", "diversión", "general"].map((cat) => (
          <button
            id={`filter-chip-${cat}`}
            key={cat}
            onClick={() => setFilter(cat)}
            className={`px-3 py-1.5 border rounded-none text-[9px] font-mono font-bold uppercase tracking-[0.15em] transition-all shrink-0 ${
              filter === cat
                ? "bg-editorial-charcoal text-white border-editorial-charcoal"
                : "bg-editorial-beige/45 text-editorial-charcoal/50 border-editorial-charcoal/10 hover:bg-editorial-beige/85"
            }`}
          >
            {cat === "todos" ? "📁 Todos" : cat === "tecnología" ? "🔌 Tech" : cat === "diversión" ? "🎲 Ocio" : cat}
          </button>
        ))}
      </div>

      {/* Simple Inline Form to propose a new checklist packing task */}
      <form onSubmit={handleAddItem} className="space-y-3 mb-5 p-4 bg-editorial-beige border border-editorial-charcoal/15 rounded-none">
        <div className="flex gap-2">
          <input
            id="newpack-text"
            type="text"
            required
            placeholder="Añadir artículo colectivo (ej: Altavoz)"
            value={newItemText}
            onChange={(e) => setNewItemText(e.target.value)}
            className="flex-1 bg-white border border-editorial-charcoal/15 px-3.5 py-2 rounded-none text-xs text-editorial-charcoal font-serif focus:outline-none placeholder-editorial-charcoal/45"
          />
          <button
            id="btn-add-packitem"
            type="submit"
            className="bg-editorial-charcoal hover:bg-editorial-ochre text-white p-2.5 rounded-none flex items-center justify-center transition-all shrink-0"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <select
            id="newpack-cat"
            value={newItemCat}
            onChange={(e) => setNewItemCat(e.target.value as PackingItem["category"])}
            className="bg-white border border-editorial-charcoal/15 px-2 py-1.5 rounded-none text-[9px] font-mono font-bold uppercase tracking-wider text-editorial-charcoal focus:outline-none cursor-pointer"
          >
            <option value="general">📁 General</option>
            <option value="tecnología">🔌 Tecnología</option>
            <option value="ropa">👔 Ropa</option>
            <option value="documentos">📄 Documentos</option>
            <option value="diversión">🎲 Diversión</option>
          </select>
          <select
            id="newpack-assignee"
            value={newItemAssignee}
            onChange={(e) => setNewItemAssignee(e.target.value)}
            className="bg-white border border-editorial-charcoal/15 px-2 py-1.5 rounded-none text-[9px] font-mono font-bold uppercase tracking-wider text-editorial-charcoal focus:outline-none cursor-pointer"
          >
            <option value="">👤 Nadie (Libre)</option>
            {allParticipants.map((p, idx) => (
              <option key={idx} value={p}>{p === "Yo" ? "Tú" : p}</option>
            ))}
          </select>
        </div>
      </form>

      {/* Checklist List */}
      <div className="space-y-2.5 max-h-[225px] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-editorial-charcoal/15">
        {filteredItems.length === 0 ? (
          <p className="text-xs text-center font-serif italic text-editorial-charcoal/40 py-6">No hay artículos cargados en esta categoría.</p>
        ) : (
          filteredItems.map((item) => {
            const isCompleted = completedIds.has(item.id);
            return (
              <div
                key={item.id}
                className={`flex gap-3 justify-between items-center p-3 border transition-all rounded-none ${
                  isCompleted
                    ? "bg-[#FAF9F6]/80 border-editorial-charcoal/5 opacity-40 line-through text-editorial-charcoal/40"
                    : "bg-white border-editorial-charcoal/10 text-editorial-charcoal"
                }`}
              >
                <div className="flex items-center gap-2.5 flex-1 min-w-0">
                  <input
                    id={`checkbox-pkg-${item.id}`}
                    type="checkbox"
                    checked={isCompleted}
                    onChange={() => handleToggleChecked(item.id)}
                    className="w-4 h-4 accent-editorial-ochre cursor-pointer"
                  />
                  <div className="truncate">
                    <span className="text-xs font-serif italic font-bold block leading-snug">{item.item}</span>
                    <span className="text-[9px] uppercase font-mono tracking-widest text-[#C48F56]">{item.category}</span>
                  </div>
                </div>

                {/* Assignment Dropdown Selector */}
                <div className="shrink-0 flex items-center gap-1 bg-[#FAF9F6] border border-editorial-charcoal/10 px-2.5 py-1 rounded-none">
                  <select
                    id={`assignee-pkg-${item.id}`}
                    value={item.assignedTo}
                    onChange={(e) => handleAssigneeChange(item.id, e.target.value)}
                    className="bg-transparent border-none text-[9px] font-mono uppercase font-bold text-editorial-charcoal/80 focus:outline-none cursor-pointer"
                  >
                    <option value="">Llevar libre...</option>
                    {allParticipants.map((p, idx) => (
                      <option key={idx} value={p}>{p === "Yo" ? "Tú" : p}</option>
                    ))}
                  </select>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
