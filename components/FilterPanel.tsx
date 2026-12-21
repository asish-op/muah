import { useEffect, useState } from 'react';
import { RotateCcw, Save, SlidersHorizontal, Sparkles } from 'lucide-react';
import { all, save, Stores } from '@/lib/model';
import { groups, knobs, original, Recipe } from '@/lib/filters';
import { Range, Thumbs } from './Controls';
export default function FilterPanel({
  live,
  recipe,
  set,
  notify
}: {
  live: React.RefObject<HTMLCanvasElement | null>;
  recipe: Recipe;
  set: (r: Recipe) => void;
  notify: (s: string) => void;
}) {
  const [adjust, tab] = useState(false),
    [group, pick] = useState<keyof typeof groups>('Digital'),
    [presets, list] = useState<Stores['presets'][]>([]);
  useEffect(() => {
    all('presets').then(list).catch(() => {});
  }, []);
  useEffect(() => {
    const g = (Object.keys(groups) as (keyof typeof groups)[]).find(k => recipe.name in groups[k]);
    if (g) pick(g);
  }, [recipe.name]);
  async function savePreset() {
    const id = prompt('Name this look')?.trim();
    if (!id) return;
    try {
      await save('presets', {
        id,
        recipe
      });
      list(await all('presets'));
      notify('Preset saved.');
    } catch {
      notify('Could not save in this browser.');
    }
  }
  return <aside className="window filters">
    <div className="bar"><Sparkles size={17} /> Filter lab<button aria-label="Reset all adjustments" onClick={() => set(original)}><RotateCcw size={16} /></button></div>
    <div className="panel">
      <div className="tabs">
        <button aria-pressed={!adjust} onClick={() => tab(false)}>Filters</button>
        <button aria-pressed={adjust} onClick={() => tab(true)}><SlidersHorizontal size={14} /> Adjust</button>
      </div>
      <div className="flex gap-2 items-center">
        <select aria-label="Filter category" value={group} onChange={e => {
          pick(e.target.value as keyof typeof groups);
          tab(false);
        }}>{Object.keys(groups).map(g => <option key={g}>{g}</option>)}</select>
        {presets.length > 0 && <select aria-label="Saved presets" value="" onChange={e => {
          const v = presets.find(p => p.id === e.target.value);
          if (v) set(v.recipe);
        }}>
          <option value="">Presets</option>
          {presets.map(p => <option key={p.id}>{p.id}</option>)}
        </select>}
      </div>
      {adjust ? <div className="knobs">{knobs.map((k, i) => <Range key={k} title={k} min={i < 8 ? -100 : 0} value={recipe.values[k] || 0} onChange={v => set({
          ...recipe,
          values: {
            ...recipe.values,
            [k]: v
          }
        })} />)}</div> : <>
        <Thumbs names={Object.keys(groups[group])} current={recipe.name} choose={name => set({
          ...recipe,
          name
        })} live={live} />
        <Range title="Intensity" value={recipe.intensity} onChange={intensity => set({
          ...recipe,
          intensity
        })} />
      </>}
      <div className="line">
        <button className="smallBtn mobileReset" onClick={() => set(original)} aria-label="Reset adjustments"><RotateCcw size={14} /></button>
        <button className="smallBtn" onClick={savePreset}><Save size={14} /> Save preset</button>
      </div>
    </div>
  </aside>;
}
