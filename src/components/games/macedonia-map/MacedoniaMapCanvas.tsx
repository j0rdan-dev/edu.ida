import { useCallback, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";
import { Layers3, LocateFixed, Minus, Plus } from "lucide-react";
import { mapFeatures, projectMacedonia, type MapCategory } from "@/data/macedoniaGeography";
import { macedoniaGeometry } from "@/data/macedoniaGeometry";

type Point = readonly number[];
type Line = readonly Point[];
type Feature = (typeof mapFeatures)[number];
type Position = { x: number; y: number };
type View = { cx: number; cy: number; zoom: number };
type Pan = { kind: "pan"; clientX: number; clientY: number; view: View };
type Pinch = { kind: "pinch"; distance: number; zoom: number; anchor: Position };

export interface MacedoniaMapCanvasProps {
  category: MapCategory;
  selected: string | null;
  labels: boolean;
  onSelect: (id: string) => void;
  challengeTarget?: string;
  hideNames?: boolean;
  safeInsetBottom?: number;
}

const palette = { paper: "#e7edea", land: "#d3dfb7", neighbor: "#e3e8e2", border: "#6d8368", ink: "#263e39", river: "#4499c6", riverDark: "#146fa1", mountain: "#a68a62", city: "#244f66", selected: "#da8b3d" };
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
const point = ([lon, lat]: Point): Position => { const [x, y] = projectMacedonia(lon, lat); return { x, y }; };
const linePath = (line: Line) => line.map((coordinate, index) => { const p = point(coordinate); return `${index ? "L" : "M"}${p.x.toFixed(2)} ${p.y.toFixed(2)}`; }).join(" ");
const ringsPath = (rings: readonly Line[]) => rings.map(ring => `${linePath(ring)}Z`).join(" ");
const linesPath = (lines: readonly Line[]) => lines.map(linePath).join(" ");
const countryBounds = (() => {
  const points = macedoniaGeometry.country.flat().map(point);
  const minX = Math.min(...points.map(p => p.x)), maxX = Math.max(...points.map(p => p.x));
  const minY = Math.min(...points.map(p => p.y)), maxY = Math.max(...points.map(p => p.y));
  return { cx: (minX + maxX) / 2, cy: (minY + maxY) / 2, width: maxX - minX, height: maxY - minY };
})();

function segmentDistance(p: Position, a: Position, b: Position) {
  const dx = b.x - a.x, dy = b.y - a.y, square = dx * dx + dy * dy;
  const t = square ? clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / square, 0, 1) : 0;
  return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy);
}

function distanceToFeature(position: Position, feature: Feature) {
  if (feature.kind !== "river" || !feature.lines?.length) {
    const location = point(feature.coordinate);
    return Math.hypot(location.x - position.x, location.y - position.y);
  }
  let closest = Infinity;
  for (const line of feature.lines) for (let i = 1; i < line.length; i++) closest = Math.min(closest, segmentDistance(position, point(line[i - 1]), point(line[i])));
  return closest;
}

function useCanvasSize(ref: { current: HTMLDivElement | null }) {
  const [size, setSize] = useState({ width: 800, height: 600 });
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const measure = () => {
      const rect = element.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) setSize({ width: rect.width, height: rect.height });
    };
    measure();
    if (typeof ResizeObserver === "undefined") { window.addEventListener("resize", measure); return () => window.removeEventListener("resize", measure); }
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
  return size;
}

function Compass() {
  return <div className="mk-map-compass" aria-label="Север е нагоре" style={{ position: "absolute", top: 13, right: 15, width: 34, height: 61, pointerEvents: "none", color: palette.ink }}><svg viewBox="0 0 34 61" width="34" height="61" aria-hidden="true"><text x="17" y="14" textAnchor="middle" fill="currentColor" fontSize="14" fontWeight="850">С</text><path d="m17 21 10 27-10-6-10 6Z" fill="#516d61" stroke="#fff9e7" strokeWidth="1.5" /><path d="M17 21v21l10 6Z" fill="#a8b5a0" /><circle cx="17" cy="44" r="2.5" fill="#2c4a49" /></svg></div>;
}

function MountainSymbol({ x, y, units, selected, height, relief }: { x: number; y: number; units: number; selected: boolean; height?: number; relief: boolean }) {
  const r = units * (selected ? 12 : 8.5);
  if (relief) {
    const scale = units * (selected ? 1.2 : 1), h = 13 + (height || 2000) / 420;
    return <g data-map-core="true" transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx="6" cy="14" rx="25" ry="7" fill="#394b33" opacity=".18"/>
      {selected && <ellipse cy="9" rx="27" ry="19" fill="#fff2c2" fillOpacity=".65" stroke={palette.selected} strokeWidth="1.7"/>}
      <path d="M-27 12-15-5 0 12Z" fill="#b1a07b" stroke="#758064" strokeWidth=".6"/>
      <path d="m6 12 13-20 15 20Z" fill="#afa081" stroke="#788167" strokeWidth=".6"/>
      <path d={`M-21 15 0 ${-h} 21 15Z`} fill="#c1ad87" stroke="#7c8066" strokeWidth=".8" strokeLinejoin="round"/>
      <path d={`M0 ${-h} 21 15 3 9Z`} fill="#877658"/>
      <path d={`M0 ${-h} 3 9-9 15-21 15Z`} fill="#bba27b"/>
      <path d={`M0 ${-h} 8 ${-h+14} 2 ${-h+10}-4 ${-h+14}-6 ${-h+10}Z`} fill={height&&height>2200?"#f7f7eb":"#d8d3bd"}/>
      <path d={`M0 ${-h+2} 3 9`} stroke="#f6eed7" strokeWidth=".7" opacity=".7"/>
    </g>;
  }
  return <g data-map-core="true" transform={`translate(${x} ${y})`}>
    {selected && <circle r={units * 19} fill="#f8dfb6" fillOpacity=".7" stroke={palette.selected} strokeWidth="2" vectorEffect="non-scaling-stroke" pointerEvents="none" />}
    <path d={`M0 ${-r}L${r * .9} ${r * .72}H${-r * .9}Z`} fill={selected ? "#ab754a" : palette.mountain} stroke="#fcf7e3" strokeWidth="1.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    <path d={`M0 ${-r}L${r * .9} ${r * .72}H0Z`} fill="#786447" opacity=".5" />
    {(height || 1800) > 1900 && <path d={`M0 ${-r}l${r * .38} ${r * .73}-${r * .33}-${r * .08}-${r * .28} ${r * .12}Z`} fill="#f5f1df" />}
  </g>;
}

function CitySymbol({ x, y, units, selected, capital }: { x: number; y: number; units: number; selected: boolean; capital: boolean }) {
  const r = (selected ? 7 : capital ? 6 : 4.5) * units;
  return <g data-map-core="true" transform={`translate(${x} ${y})`}>
    {selected && <circle r={units * 18} fill="#f8dfb6" fillOpacity=".8" stroke={palette.selected} strokeWidth="2" vectorEffect="non-scaling-stroke" pointerEvents="none" />}
    {capital && <circle r={r + units * 3} fill="#f3efdb" stroke={palette.city} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />}
    <circle r={r} fill={selected ? palette.selected : palette.city} stroke="#fff9e8" strokeWidth="1.8" vectorEffect="non-scaling-stroke" />
    {capital && <circle r={units * 1.9} fill="#fff9e8" />}
  </g>;
}

function MountainRelief({ feature }: { feature: Feature }) {
  const p = point(feature.coordinate), radius = 32 + (feature.elevation || 2100) / 50;
  return <g transform={`translate(${p.x} ${p.y}) rotate(-24)`} pointerEvents="none" aria-hidden="true">
    <ellipse rx={radius * .65} ry={radius * 1.3} fill="#b4a17c" opacity=".08" />
    <ellipse rx={radius * .48} ry={radius} fill="#ab916e" opacity=".11" />
    <ellipse rx={radius * .3} ry={radius * .75} fill="#a18a65" opacity=".11" />
    {[-1, 1].map(side => <path key={side} d={`M${side * radius * .2} ${-radius * .94}q${-side * radius * .42} ${radius * .4} ${-side * radius * .06} ${radius * .85}t${side * radius * .12} ${radius * .9}`} fill="none" stroke="#a4916c" strokeWidth="1" strokeOpacity=".23" />)}
  </g>;
}

function BasinSymbol({ x, y, units, selected }: { x: number; y: number; units: number; selected: boolean }) {
  return <g data-map-core="true" transform={`translate(${x} ${y}) scale(${units})`}>
    {selected && <ellipse rx="24" ry="18" fill="#fff1d6" fillOpacity=".85" stroke={palette.selected} strokeWidth="2"/>}
    <ellipse rx="17" ry="11" fill="#e8e1a1" stroke="#778b4a" strokeWidth="1.5"/>
    <ellipse rx="11" ry="6.5" fill="#cbd58c" stroke="#8f9f59" strokeWidth="1"/>
    <path d="M-6 0Q0 5 6 0" fill="none" stroke="#667e40" strokeWidth="1.5" strokeLinecap="round"/>
  </g>;
}

interface LabelPosition { feature: Feature; x: number; y: number; width: number; height: number }
interface MapRect { x: number; y: number; width: number; height: number }
function placeLabels(features: readonly Feature[], selected: string | null, hovered: string | null, view: MapRect, units: number, obstacles: readonly MapRect[]) {
  const placed: LabelPosition[] = [];
  const points = features.filter(feature => feature.kind !== "river").map(feature => point(feature.coordinate));
  const ordered = [...features].sort((a, b) => Number(b.id === selected) * 2 + Number(b.id === hovered) - Number(a.id === selected) * 2 - Number(a.id === hovered) || Number(b.id === "skopje") - Number(a.id === "skopje") || Number(b.kind === "city") - Number(a.kind === "city"));
  const intersects = (a: { x: number; y: number; width: number; height: number }, b: { x: number; y: number; width: number; height: number }) => a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
  for (const feature of ordered) {
    const p = point(feature.coordinate), width = (feature.name.length * 6.6 + 14) * units, height = 22 * units;
    if (p.x < view.x - width || p.x > view.x + view.width + width || p.y < view.y - height || p.y > view.y + view.height + height) continue;
    const candidates = [[13,-12], [13,10], [-13,-12], [-13,10], [0,-26], [0,24], [0,-46], [0,45], [-24,-36], [24,-36], [-24,36], [24,36]];
    for (let i = 0; i < candidates.length; i++) {
      const [dx, dy] = candidates[i], x = p.x + dx * units - (dx < 0 ? width : dx === 0 ? width / 2 : 0), y = p.y + dy * units - height / 2;
      const rect = { feature, x, y, width, height };
      const outside = x < view.x + 5 * units || x + width > view.x + view.width - 5 * units || y < view.y + 5 * units || y + height > view.y + view.height - 5 * units;
      const occupied = [...placed, ...obstacles].some(other => intersects({ x: x - 4 * units, y: y - 2 * units, width: width + 8 * units, height: height + 4 * units }, other));
      const coversMarker = points.some(other => Math.hypot(other.x - p.x, other.y - p.y) > units && intersects(rect, { x: other.x - 8 * units, y: other.y - 8 * units, width: 16 * units, height: 16 * units }));
      if (!outside && !occupied && !coversMarker) { placed.push(rect); break; }
      if (feature.id === selected && i === candidates.length - 1) {
        const fallback = { ...rect, x: clamp(x, view.x + 6 * units, view.x + view.width - width - 6 * units), y: clamp(y, view.y + 6 * units, view.y + view.height - height - 6 * units) };
        if (!obstacles.some(obstacle => intersects(fallback, obstacle))) placed.push(fallback);
      }
    }
  }
  return placed;
}

export function MacedoniaMapCanvas({ category, selected, labels, onSelect, challengeTarget, hideNames = false, safeInsetBottom = 0 }: MacedoniaMapCanvasProps) {
  const wrapper = useRef<HTMLDivElement>(null), svg = useRef<SVGSVGElement>(null), uid = useId().replace(/:/g, "");
  const size = useCanvasSize(wrapper), [viewport, setViewport] = useState<View>(()=>({ cx:countryBounds.cx, cy:countryBounds.cy, zoom:typeof window!=="undefined"&&window.innerWidth<=650?1.45:1 })), [panning, setPanning] = useState(false);
  const [relief,setRelief] = useState(true), [hovered,setHovered] = useState<string|null>(null);
  const [measuredControls, setMeasuredControls] = useState<MapRect[]>([]);
  const currentView = useRef(viewport), pointers = useRef(new Map<number, Position>()), gesture = useRef<Pan | Pinch | null>(null), dragged = useRef(false);
  const bottomInset = clamp(safeInsetBottom, 0, Math.max(0, size.height - 140));
  const usableHeight = size.height - bottomInset, baseUnits = Math.max(countryBounds.width / Math.max(1,size.width-24), countryBounds.height / Math.max(140,size.height-24));
  const baseWidth = baseUnits * size.width, baseHeight = baseUnits * size.height, baseCX=countryBounds.cx, baseCY = countryBounds.cy;
  const width = baseWidth / viewport.zoom, height = baseHeight / viewport.zoom, units = width / size.width;
  const view = useMemo(() => ({ x: viewport.cx - width / 2, y: viewport.cy - height / 2, width, height }), [viewport.cx, viewport.cy, width, height]);
  const visible = useMemo(() => mapFeatures.filter(feature => category === "all" || feature.kind === category), [category]);
  useEffect(() => {
    const area = wrapper.current?.closest(".mk-map-area");
    if (!area) return;
    const elements = Array.from(area.querySelectorAll(".mk-floating-layers,.mk-map-tools,.mk-map-zoom,.mk-map-compass,.mk-field-note,.mk-mission"));
    const measure = () => {
      const rect = wrapper.current?.getBoundingClientRect();
      if (!rect) return;
      const next = elements.map(element => { const box = element.getBoundingClientRect(); return { x: box.left - rect.left, y: box.top - rect.top, width: box.width, height: box.height }; }).filter(box => box.width > 0 && box.height > 0);
      setMeasuredControls(old => old.length === next.length && old.every((box, i) => Math.abs(box.x - next[i].x) < .5 && Math.abs(box.y - next[i].y) < .5 && Math.abs(box.width - next[i].width) < .5 && Math.abs(box.height - next[i].height) < .5) ? old : next);
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    elements.forEach(element => observer.observe(element));
    return () => observer.disconnect();
  }, [size.width, size.height, selected, hideNames, bottomInset]);
  const controls = useMemo<MapRect[]>(() => {
    const pods = measuredControls.length ? measuredControls : [{ x: 8, y: 8, width: Math.min(335, size.width - 76), height: 54 }, { x: 8, y: 68, width: 240, height: 52 }, { x: size.width - 56, y: 84, width: 44, height: 176 }];
    return [...pods, { x: Math.max(0, size.width - 130), y: size.height - bottomInset - 45, width: 118, height: 36 }];
  }, [measuredControls, size.width, size.height, bottomInset]);
  const labelPositions = useMemo(() => hideNames ? [] : placeLabels(labels ? visible : visible.filter(feature => feature.id === selected || feature.id === hovered), selected, hovered, { ...view, height: view.height - bottomInset * units }, units, controls.map(rect => ({ x: view.x + rect.x * units, y: view.y + rect.y * units, width: rect.width * units, height: rect.height * units }))), [visible, selected, hovered, labels, hideNames, view, units, bottomInset, controls]);
  const keepWithinMap = useCallback((next: View): View => {
    const zoom = clamp(next.zoom, 1, 4), w = baseWidth / zoom, h = baseHeight / zoom;
    const extra = zoom > 1.001 ? 56 * w / size.width : 0;
    return { zoom, cx: clamp(next.cx, baseCX - baseWidth / 2 + w / 2 - extra, baseCX + baseWidth / 2 - w / 2 + extra), cy: clamp(next.cy, baseCY - baseHeight / 2 + h / 2 - extra, baseCY + baseHeight / 2 - h / 2 + extra) };
  }, [baseWidth, baseHeight, baseCX, baseCY, size.width]);
  const updateView = useCallback((next: View) => { const bounded = keepWithinMap(next); currentView.current = bounded; setViewport(bounded); }, [keepWithinMap]);
  const clientToMap = useCallback((clientX: number, clientY: number, state = currentView.current): Position => {
    const rect = svg.current?.getBoundingClientRect(), w = baseWidth / state.zoom, h = baseHeight / state.zoom;
    if (!rect?.width || !rect.height) return { x: state.cx, y: state.cy };
    return { x: state.cx - w / 2 + (clientX - rect.left) / rect.width * w, y: state.cy - h / 2 + (clientY - rect.top) / rect.height * h };
  }, [baseWidth, baseHeight]);
  const zoomAt = useCallback((zoom: number, clientX?: number, clientY?: number) => {
    const state = currentView.current, nextZoom = clamp(zoom, 1, 4), rect = svg.current?.getBoundingClientRect();
    if (clientX === undefined || clientY === undefined || !rect?.width || !rect.height) {
      const oldUnits = baseWidth / state.zoom / size.width, nextUnits = baseWidth / nextZoom / size.width;
      updateView({ ...state, zoom: nextZoom, cy: state.cy - bottomInset * oldUnits / 2 + bottomInset * nextUnits / 2 }); return;
    }
    const anchor = clientToMap(clientX, clientY), fx = (clientX - rect.left) / rect.width, fy = (clientY - rect.top) / rect.height;
    updateView({ zoom: nextZoom, cx: anchor.x + (.5 - fx) * baseWidth / nextZoom, cy: anchor.y + (.5 - fy) * baseHeight / nextZoom });
  }, [updateView, clientToMap, baseWidth, baseHeight, size.width, bottomInset]);
  useEffect(() => { updateView(currentView.current); }, [updateView]);
  useEffect(() => {
    const element = svg.current;
    if (!element) return;
    const wheel = (event: WheelEvent) => { event.preventDefault(); zoomAt(currentView.current.zoom * Math.exp(-event.deltaY * .0015), event.clientX, event.clientY); };
    element.addEventListener("wheel", wheel, { passive: false });
    return () => element.removeEventListener("wheel", wheel);
  }, [zoomAt]);
  useEffect(() => {
    const cancel = () => { pointers.current.clear(); gesture.current = null; setPanning(false); };
    const releaseOutside = (event: globalThis.PointerEvent) => {
      if (svg.current?.contains(event.target as Node)) return;
      pointers.current.delete(event.pointerId);
      if (!pointers.current.size) { gesture.current = null; setPanning(false); }
    };
    window.addEventListener("blur", cancel);
    window.addEventListener("pointerup", releaseOutside);
    window.addEventListener("pointercancel", releaseOutside);
    return () => { window.removeEventListener("blur", cancel); window.removeEventListener("pointerup", releaseOutside); window.removeEventListener("pointercancel", releaseOutside); };
  }, []);
  useEffect(() => {
    const feature = mapFeatures.find(item => item.id === selected);
    if (!feature) return;
    const p = point(feature.coordinate), state = currentView.current, w = baseWidth / state.zoom, h = baseHeight / state.zoom;
    const currentUnits = w / Math.max(1, size.width), margin = 35 * currentUnits;
    const screenX = (p.x - state.cx + w / 2) / currentUnits, screenY = (p.y - state.cy + h / 2) / currentUnits;
    const obscured = controls.some(rect => screenX > rect.x - 13 && screenX < rect.x + rect.width + 13 && screenY > rect.y - 13 && screenY < rect.y + rect.height + 13);
    if (obscured || p.x < state.cx - w / 2 + margin || p.x > state.cx + w / 2 - margin || p.y < state.cy - h / 2 + margin || p.y > state.cy + h / 2 - bottomInset * currentUnits - margin) {
      const zoom = Math.max(1.35, state.zoom), nextUnits = baseWidth / zoom / Math.max(1, size.width);
      updateView({ zoom, cx: p.x, cy: p.y + bottomInset * nextUnits / 2 });
    }
  }, [selected, baseWidth, baseHeight, size.width, bottomInset, updateView, controls]);

  const onPointerDown = (event: PointerEvent<SVGSVGElement>) => {
    if (event.button !== 0 && event.pointerType === "mouse") return;
    if (!pointers.current.size) dragged.current = false;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.current.size === 1) gesture.current = { kind: "pan", clientX: event.clientX, clientY: event.clientY, view: { ...currentView.current } };
    else if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()], middle = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      gesture.current = { kind: "pinch", distance: Math.hypot(a.x - b.x, a.y - b.y), zoom: currentView.current.zoom, anchor: clientToMap(middle.x, middle.y) };
      dragged.current = true;
      setPanning(true);
      for (const id of pointers.current.keys()) event.currentTarget.setPointerCapture(id);
    }
  };
  const onPointerMove = (event: PointerEvent<SVGSVGElement>) => {
    if (!pointers.current.has(event.pointerId) || !gesture.current) return;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const movement = gesture.current, rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    if (movement.kind === "pinch" && pointers.current.size >= 2) {
      const [a, b] = [...pointers.current.values()], zoom = clamp(movement.zoom * Math.hypot(a.x - b.x, a.y - b.y) / Math.max(1, movement.distance), 1, 4);
      const fx = ((a.x + b.x) / 2 - rect.left) / rect.width, fy = ((a.y + b.y) / 2 - rect.top) / rect.height;
      updateView({ zoom, cx: movement.anchor.x + (.5 - fx) * baseWidth / zoom, cy: movement.anchor.y + (.5 - fy) * baseHeight / zoom });
    } else if (movement.kind === "pan") {
      const dx = event.clientX - movement.clientX, dy = event.clientY - movement.clientY;
      if (!dragged.current && Math.hypot(dx, dy) < 5) return;
      dragged.current = true;
      setPanning(true);
      event.currentTarget.setPointerCapture(event.pointerId);
      updateView({ ...movement.view, cx: movement.view.cx - dx / rect.width * baseWidth / movement.view.zoom, cy: movement.view.cy - dy / rect.height * baseHeight / movement.view.zoom });
    }
  };
  const onPointerEnd = (event: PointerEvent<SVGSVGElement>) => {
    pointers.current.delete(event.pointerId);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    const remaining = [...pointers.current.values()][0];
    gesture.current = remaining ? { kind: "pan", clientX: remaining.x, clientY: remaining.y, view: { ...currentView.current } } : null;
    if (!remaining) setPanning(false);
  };
  const choose = (feature: Feature, event?: MouseEvent<SVGGElement | SVGPathElement>) => {
    if (dragged.current && event?.detail !== 0) return;
    if (!event || !event.detail || (event.target as Element).closest("[data-map-core],[data-map-label]")) { onSelect(feature.id); return; }
    const p = clientToMap(event.clientX, event.clientY), maxDistance = 23 * units;
    const closest = visible.map(item => ({ feature: item, distance: distanceToFeature(p, item) })).sort((a, b) => a.distance - b.distance)[0];
    onSelect(closest && closest.distance <= maxDistance ? closest.feature.id : feature.id);
  };
  const activateFeature = (feature: Feature, event: KeyboardEvent<SVGGElement>) => {
    if (event.key === "Enter" || event.key === " ") { event.preventDefault(); event.stopPropagation(); onSelect(feature.id); }
  };
  const onKeyDown = (event: KeyboardEvent<SVGSVGElement>) => {
    const state = currentView.current, amount = 65 * units;
    if (["+", "="].includes(event.key)) { event.preventDefault(); zoomAt(state.zoom + .5); }
    else if (event.key === "-") { event.preventDefault(); zoomAt(state.zoom - .5); }
    else if (event.key === "0" || event.key === "Home") { event.preventDefault(); updateView({ cx: baseCX, cy: baseCY, zoom: 1 }); }
    else if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) {
      event.preventDefault(); updateView({ ...state, cx: state.cx + (event.key === "ArrowLeft" ? -amount : event.key === "ArrowRight" ? amount : 0), cy: state.cy + (event.key === "ArrowUp" ? -amount : event.key === "ArrowDown" ? amount : 0) });
    }
  };

  const latitudeUnit = Math.abs(projectMacedonia(21.73, 41.6)[1] - projectMacedonia(21.73, 42.6)[1]);
  const kmPerPixel = 111.195 * units / latitudeUnit, scaleKm = [5, 10, 20, 50, 100].find(value => value / kmPerPixel >= 55) || 100, scalePixels = scaleKm / kmPerPixel;
  const buttonStyle = { width: 44, height: 44, minWidth: 44, minHeight: 44, display: "grid", placeItems: "center", border: "1px solid #b6bca5", background: "#fffaeaf2", color: palette.ink, cursor: "pointer" } as const;
  return <div ref={wrapper} className="mk-map-canvas" data-map-relief={relief} data-map-zoom={viewport.zoom.toFixed(3)} data-map-usable-height={usableHeight} data-challenge={Boolean(challengeTarget)} style={{ position: "relative", width: "100%", height: "100%", minHeight: 260, background: palette.paper, overflow: "hidden", borderRadius: "inherit" }}>
    <svg ref={svg} className="mk-geography-svg" viewBox={`${view.x} ${view.y} ${width} ${height}`} role="group" aria-label="Географска карта на Македонија со планини, реки, градови и котлини" aria-describedby={`${uid}-help`} tabIndex={0} onKeyDown={onKeyDown} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerEnd} onPointerCancel={onPointerEnd} style={{ display: "block", width: "100%", height: "100%", touchAction: "none", cursor: panning ? "grabbing" : "grab", userSelect: "none", outlineOffset: -4 }}>
      <style>{".mk-map-feature:focus-visible{outline:3px solid #bf783c;outline-offset:3px}.mk-map-canvas button:focus-visible{outline:3px solid #bf783c;outline-offset:-4px}.mk-map-canvas button:disabled{opacity:.45;cursor:default!important}"}</style>
      <desc id={`${uid}-help`}>Допри обележје за да го истражиш. Повлечи за поместување. Приближи со два прста, тркалцето или копчињата. Со тастатура користи стрелки за поместување, плус и минус за зум, и нула за цела карта.</desc>
      <defs><linearGradient id={`${uid}-land`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#c9d8ae"/><stop offset=".5" stopColor="#dce5ba"/><stop offset="1" stopColor="#c4d5ab"/></linearGradient><filter id={`${uid}-shadow`} x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy={5*units} stdDeviation={5*units} floodColor="#415c46" floodOpacity=".22"/></filter><clipPath id={`${uid}-country`}><path d={ringsPath(macedoniaGeometry.country)} /></clipPath><pattern id={`${uid}-paper`} width="17" height="17" patternUnits="userSpaceOnUse"><circle cx="3" cy="5" r=".55" fill="#887b53" opacity=".1" /><circle cx="12" cy="13" r=".35" fill="#887b53" opacity=".12" /></pattern></defs>
      <rect x="-2500" y="-2500" width="6000" height="6000" fill={palette.paper} />
      <rect x="-2500" y="-2500" width="6000" height="6000" fill={`url(#${uid}-paper)`} />
      <g pointerEvents="none" aria-hidden="true">{macedoniaGeometry.neighbors.map(neighbor => <path key={neighbor.name} d={ringsPath(neighbor.rings)} fill={palette.neighbor} stroke="#c4c6b2" strokeWidth="1" vectorEffect="non-scaling-stroke" />)}{relief&&<path d={ringsPath(macedoniaGeometry.country)} transform={`translate(0 ${7*units})`} fill="#95a785" stroke="#889c7b" strokeWidth="2" vectorEffect="non-scaling-stroke" filter={`url(#${uid}-shadow)`}/>}<path data-country-surface="true" d={ringsPath(macedoniaGeometry.country)} fill={`url(#${uid}-land)`} stroke="#f5f8e9" strokeWidth="3" vectorEffect="non-scaling-stroke" /><path d={ringsPath(macedoniaGeometry.country)} fill="none" stroke={palette.border} strokeWidth="2" vectorEffect="non-scaling-stroke" /></g>
      <g clipPath={`url(#${uid}-country)`} pointerEvents="none" aria-hidden="true">{mapFeatures.filter(feature => feature.kind === "mountain").map(feature => <MountainRelief key={feature.id} feature={feature} />)}</g>
      <g pointerEvents="none" aria-hidden="true">{[20.5, 21, 21.5, 22, 22.5, 23].map(lon => <path key={lon} d={linePath([[lon, 39], [lon, 44]])} stroke="#87977e" strokeWidth=".7" strokeDasharray="3 8" vectorEffect="non-scaling-stroke" opacity=".25" />)}{[40.5, 41, 41.5, 42, 42.5, 43].map(lat => <path key={lat} d={linePath([[19, lat], [24, lat]])} stroke="#87977e" strokeWidth=".7" strokeDasharray="3 8" vectorEffect="non-scaling-stroke" opacity=".25" />)}{macedoniaGeometry.lakes.map(lake => <path key={lake.name} d={ringsPath(lake.rings)} fill="#96c9df" stroke="#508fb0" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />)}</g>
      <g>{visible.filter(feature => feature.kind === "river" && feature.lines?.length).map(feature => <g key={feature.id} role="button" tabIndex={0} aria-label={`На картата: ${feature.name}`} aria-pressed={selected === feature.id} onMouseEnter={()=>setHovered(feature.id)} onMouseLeave={()=>setHovered(null)} onClick={event => choose(feature, event)} onKeyDown={event => activateFeature(feature, event)} className="mk-map-feature"><path d={linesPath(feature.lines!)} fill="none" stroke="transparent" strokeWidth="44" vectorEffect="non-scaling-stroke" pointerEvents="stroke" /><path d={linesPath(feature.lines!)} fill="none" stroke="#faf7e6" strokeWidth={selected === feature.id ? 11 : 4.5} vectorEffect="non-scaling-stroke" pointerEvents="none" /><path d={linesPath(feature.lines!)} fill="none" stroke={selected === feature.id ? palette.riverDark : palette.river} strokeWidth={selected === feature.id ? 5.5 : 2.1} vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" pointerEvents="none" /></g>)}</g>
      <g>{visible.filter(feature => feature.kind !== "river").map(feature => { const p = point(feature.coordinate); return <g key={feature.id} role="button" tabIndex={0} aria-label={`На картата: ${feature.name}`} aria-pressed={selected === feature.id} onMouseEnter={()=>setHovered(feature.id)} onMouseLeave={()=>setHovered(null)} onClick={event => choose(feature, event)} onKeyDown={event => activateFeature(feature, event)} className="mk-map-feature" data-map-feature={feature.id}><circle cx={p.x} cy={p.y} r={22 * units} fill="transparent" /></g>; })}</g>
      <g aria-hidden="true">{visible.filter(feature => feature.kind === "river" && feature.lines?.length).map(feature => <path key={feature.id} data-map-core="true" onMouseEnter={()=>setHovered(feature.id)} onMouseLeave={()=>setHovered(null)} onClick={event => choose(feature, event)} d={linesPath(feature.lines!)} fill="none" stroke={selected === feature.id ? palette.riverDark : palette.river} strokeWidth={selected === feature.id ? 5.5 : 2.1} vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" style={{ cursor: "pointer" }} />)}{visible.filter(feature => feature.kind !== "river").sort((a, b) => Number(a.kind === "city") - Number(b.kind === "city")).map(feature => { const p = point(feature.coordinate); return <g key={feature.id} data-map-core="true" style={{ cursor: "pointer" }} onMouseEnter={()=>setHovered(feature.id)} onMouseLeave={()=>setHovered(null)} onClick={event => choose(feature, event)}>{feature.kind === "mountain" ? <MountainSymbol x={p.x} y={p.y} units={units} selected={selected === feature.id} height={feature.elevation} relief={relief} /> : feature.kind === "basin" ? <BasinSymbol x={p.x} y={p.y} units={units} selected={selected === feature.id} /> : <CitySymbol x={p.x} y={p.y} units={units} selected={selected === feature.id} capital={feature.id === "skopje"} />}</g>; })}</g>
      <g aria-hidden="true">{labelPositions.map(({ feature, x, y, width: labelWidth, height: labelHeight }) => <g key={feature.id} data-map-label={feature.id} pointerEvents="all" style={{ cursor: "pointer" }} onClick={event => choose(feature, event)}><rect x={x} y={y} width={labelWidth} height={labelHeight} rx={5 * units} fill={selected === feature.id ? "#fff1d6" : "#f8f5e5"} fillOpacity={selected === feature.id ? .98 : .83} stroke={selected === feature.id ? palette.selected : "none"} strokeWidth="1" vectorEffect="non-scaling-stroke" /><text x={x + labelWidth / 2} y={y + labelHeight * .69} fill={feature.kind === "river" ? palette.riverDark : palette.ink} fontSize={12 * units} fontWeight={selected === feature.id ? 850 : 700} textAnchor="middle" fontFamily="Nunito,system-ui,sans-serif">{feature.name}</text></g>)}</g>
    </svg>
    <div className="mk-map-zoom" role="group" aria-label="Зум на картата" style={{ position: "absolute", right: 12, top: 84, display: "grid", borderRadius: 10, overflow: "hidden", boxShadow: "0 2px 8px #384b3620" }}><button type="button" aria-label="Приближи ја картата" disabled={viewport.zoom >= 4} onClick={() => zoomAt(currentView.current.zoom + .5)} style={buttonStyle}><Plus size={20} aria-hidden="true" /></button><button type="button" aria-label="Оддалечи ја картата" disabled={viewport.zoom <= 1} onClick={() => zoomAt(currentView.current.zoom - .5)} style={buttonStyle}><Minus size={20} aria-hidden="true" /></button><button type="button" aria-label="Цела карта" onClick={() => updateView({ cx: baseCX, cy: baseCY, zoom: 1 })} style={buttonStyle}><LocateFixed size={20} aria-hidden="true" /></button><button type="button" aria-label="Прикажи 3D релјеф" aria-pressed={relief} onClick={()=>setRelief(old=>!old)} style={{...buttonStyle,background:relief?"#d6e6cc":"#ffffff"}}><Layers3 size={20} aria-hidden="true"/></button></div>
    <Compass />
    <div className="mk-map-scale" aria-label={`Приближна мерка ${scaleKm} километри`} style={{ position: "absolute", right: 13, bottom: 11 + bottomInset, padding: "3px 7px", background: "#f8f5e5e8", borderRadius: 5, color: palette.ink, font: "700 11px Nunito,system-ui,sans-serif", pointerEvents: "none" }}><span style={{ display: "block", width: scalePixels, height: 7, border: `1.5px solid ${palette.ink}`, borderTop: 0 }} /><span style={{ display: "block", textAlign: "center", marginTop: 2 }}>≈ {scaleKm} km</span></div>
    <span className="mk-map-zoom-status" aria-live="polite" style={{ position: "absolute", width: 1, height: 1, padding: 0, margin: -1, overflow: "hidden", clipPath: "inset(50%)", whiteSpace: "nowrap" }}>Зум {Math.round(viewport.zoom * 100)} проценти.</span>
  </div>;
}

export default MacedoniaMapCanvas;
