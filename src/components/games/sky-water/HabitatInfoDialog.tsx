import * as Dialog from "@radix-ui/react-dialog";
import { CloudSun, Leaf, MapPin, X } from "lucide-react";
import { biomes, type BiomeId } from "@/data/skyWater";
import { habitatDetails, type HabitatInfoSection } from "@/data/skyWaterHabitats";

export const habitatInfoSections = [
  { id: "characteristics", label: "Одлики", title: "Одлики на пределот", icon: CloudSun },
  { id: "wildlife", label: "Жив свет", title: "Растенија и животни", icon: Leaf },
  { id: "locations", label: "Каде?", title: "Каде во светот?", icon: MapPin },
] as const;

export function HabitatInfoButtons({ onOpen }: { onOpen: (section: HabitatInfoSection, trigger: HTMLButtonElement) => void }) {
  return <div className="sw-habitat-info-actions" role="group" aria-label="Дознај за избраниот предел">
    {habitatInfoSections.map(({ id, label, title, icon: Icon }) => <button key={id} type="button" className="sw-secondary" aria-label={title} aria-haspopup="dialog" onClick={event => onOpen(id, event.currentTarget)}><Icon aria-hidden="true"/><span>{label}</span></button>)}
  </div>;
}

export function HabitatInfoDialog({ biome, section, onClose, trigger, plants, animals, onPlantsChange, onAnimalsChange }: {
  biome: BiomeId;
  section: HabitatInfoSection | null;
  onClose: () => void;
  trigger: HTMLElement | SVGElement | null;
  plants: boolean;
  animals: boolean;
  onPlantsChange: () => void;
  onAnimalsChange: () => void;
}) {
  const info = biomes.find(item => item.id === biome)!, details = habitatDetails[biome];
  const category = habitatInfoSections.find(item => item.id === section);
  return <Dialog.Root open={section !== null} onOpenChange={open => { if (!open) onClose(); }}>
    <Dialog.Portal><Dialog.Overlay className="sw-popup-overlay"/><Dialog.Content className="sw-popup sw-habitat-popup" aria-describedby={undefined} onCloseAutoFocus={event => { event.preventDefault(); trigger?.focus(); }}>
      <header><Dialog.Title>{info.name} · {category?.title}</Dialog.Title><Dialog.Close className="sw-popup-close" aria-label="Затвори"><X aria-hidden="true"/></Dialog.Close></header>
      <div className="sw-popup-body">
        {section === "characteristics" && <><h3>Одлики</h3><p>{details.characteristics}</p><dl className="sw-habitat-conditions"><div><dt>Температура</dt><dd>{info.temperature}</dd></div><div><dt>Врнежи</dt><dd>{info.rain}</dd></div></dl></>}
        {section === "wildlife" && <><div className="sw-habitat-living"><section aria-labelledby="habitat-plants-title"><h3 id="habitat-plants-title">Растенија</h3><ul>{details.plants.map(plant => <li key={plant}>{plant}</li>)}</ul></section><section aria-labelledby="habitat-animals-title"><h3 id="habitat-animals-title">Животни</h3><ul>{details.animals.map(animal => <li key={animal}>{animal}</li>)}</ul></section></div>{details.wildlifeNote && <p className="sw-model-note">{details.wildlifeNote}</p>}<div className="sw-inline-actions"><button type="button" className="sw-secondary" aria-pressed={plants} onClick={onPlantsChange}>Истражи растенија</button><button type="button" className="sw-secondary" aria-pressed={animals} onClick={onAnimalsChange}>Пронајди животно</button></div><p className="sw-model-note">Со копчињата ги прикажуваш ознаките во пределот. Видовите се примери од различни области; не живеат сите на исто место.</p></>}
        {section === "locations" && <><h3>Примери во светот</h3><ul className="sw-habitat-locations">{details.locations.map(place => <li key={place.name}><strong>{place.name}</strong><p>{place.detail}</p></li>)}</ul>{details.locationNote && <p className="sw-model-note">{details.locationNote}</p>}</>}
        <p className="sw-popup-source">Природни науки · V одделение · стр. {details.pages}</p>
      </div>
    </Dialog.Content></Dialog.Portal>
  </Dialog.Root>;
}
