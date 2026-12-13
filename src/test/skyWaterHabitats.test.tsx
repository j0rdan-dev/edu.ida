import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import SkyActivity from "@/components/games/sky-water/SkyActivities";
import { biomes, type BiomeId } from "@/data/skyWater";
import { habitatDetails, type HabitatInfoSection } from "@/data/skyWaterHabitats";

const sections: {id:HabitatInfoSection;title:string}[] = [
  {id:"characteristics",title:"Одлики на пределот"},
  {id:"wildlife",title:"Растенија и животни"},
  {id:"locations",title:"Каде во светот?"},
];
beforeEach(()=>{localStorage.clear();vi.spyOn(window,"scrollTo").mockImplementation(()=>{});});
afterEach(()=>{cleanup();vi.restoreAllMocks();});

const click=(name:string)=>fireEvent.click(screen.getByRole("button",{name}));
const select=(id:BiomeId)=>fireEvent.click(screen.getByRole("radio",{name:biomes.find(biome=>biome.id===id)!.name}));
const sceneState=(container:HTMLElement)=>{
  const scene=container.querySelector("[data-biome]")!;
  return ["data-biome","data-biome-season","data-biome-plants","data-biome-animals"].map(attribute=>scene.getAttribute(attribute));
};
async function close(opener?:HTMLElement,escape=false) {
  if(escape)fireEvent.keyDown(screen.getByRole("dialog"),{key:"Escape"});
  else click("Затвори");
  await waitFor(()=>expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  if(opener)await waitFor(()=>expect(opener).toHaveFocus());
}

describe("habitat field guides",()=>{
  it("retains the plant and animal examples printed on textbook pages 32–34",()=>{
    // Independent source anchors: these come from the printed textbook, rather
    // than being derived from the UI's own current record.
    const anchors:Partial<Record<BiomeId,{plants:string[];animals:string[]}>>={
      rainforest:{plants:["палм","лијан","бамбус","тиков"],animals:["мајмун","крокодил","зми","птиц","инсект"]},
      savanna:{plants:["високи трев"],animals:["слон","жираф","лав","зебр"]},
      desert:{plants:["кактус"],animals:["камил","лисиц","хиен","зми","скорпи"]},
      deciduous:{plants:["даб","бук","костен","јавор","брез"],animals:["вол","лисиц","диви свињ","вервериц","птиц"]},
      taiga:{plants:["бор","елк"],animals:["мечк","вол"]},
      tundra:{plants:["мов","лиша","поларни брез","поларни врб"],animals:["поларни меч","поларни лисиц","поларни заја"]},
    };
    for(const [id,examples] of Object.entries(anchors)) {
      const info=habitatDetails[id as BiomeId];
      const plants=info.plants.join(" ").toLowerCase(),animals=[...info.animals,info.wildlifeNote??""].join(" ").toLowerCase();
      for(const plant of examples.plants)expect(plants,`${id}: textbook plant ${plant}`).toContain(plant);
      for(const animal of examples.animals)expect(animals,`${id}: textbook animal ${animal}`).toContain(animal);
    }
    expect(habitatDetails.steppe.plants.join(" ").toLowerCase()).toContain("ниски трев");
    expect(habitatDetails.steppe.wildlifeNote).toMatch(/учебник/i);
    expect(habitatDetails.desert.wildlifeNote).toMatch(/Америка/);
    expect(habitatDetails.tundra.wildlifeNote).toMatch(/пингвин/i);
  });

  it("gives usable world examples and identifies places added beyond the textbook",()=>{
    const examples:Record<BiomeId,string[]>={
      rainforest:["Јужна Америка","Средишна Африка","Јужните делови на Азија"],
      savanna:["Серенгети, Танзанија"],
      steppe:["Сарјарка, Казахстан"],
      desert:["Сахара, северна Африка","Сонорска Пустина, Северна Америка"],
      deciduous:["Македонија"],
      taiga:["Северна Америка","Европа","Азија"],
      tundra:["Северна Аљаска, Северна Америка"],
    };
    for(const biome of biomes) {
      const info=habitatDetails[biome.id];
      for(const name of examples[biome.id])expect(info.locations.map(location=>location.name)).toContain(name);
      expect(info.locations.every(location=>location.detail.trim().length>15)).toBe(true);
    }
    for(const id of ["savanna","steppe","desert","tundra"] as const)
      expect(habitatDetails[id].locationNote).toMatch(/дополнител/i);
  });

  for(const biome of biomes)for(const section of sections) {
    it(`shows ${biome.id} ${section.id} from its own textbook record`,async()=>{
      const earned=vi.fn(),view=render(<SkyActivity topic="biomes" onDiscover={earned}/>);
      select(biome.id);
      const before=sceneState(view.container),info=habitatDetails[biome.id];
      const opener=screen.getByRole("button",{name:section.title});
      opener.focus();fireEvent.click(opener);
      const dialog=within(screen.getByRole("dialog",{name:`${biome.name} · ${section.title}`}));
      expect(dialog.getByText(`Природни науки · V одделение · стр. ${info.pages}`)).toBeVisible();
      if(section.id==="characteristics") {
        expect(dialog.getByRole("heading",{name:"Одлики"})).toBeVisible();
        expect(dialog.getByText(info.characteristics,{exact:true})).toBeVisible();
      } else if(section.id==="wildlife") {
        expect(dialog.getByRole("heading",{name:"Растенија"})).toBeVisible();
        expect(dialog.getByRole("heading",{name:"Животни"})).toBeVisible();
        for(const text of [...info.plants,...info.animals])expect(dialog.getByText(text,{exact:true})).toBeVisible();
        if(info.wildlifeNote)expect(dialog.getByText(info.wildlifeNote,{exact:true})).toBeVisible();
      } else {
        expect(dialog.getByRole("heading",{name:"Примери во светот"})).toBeVisible();
        for(const location of info.locations) {
          expect(dialog.getByText(location.name,{exact:true})).toBeVisible();
          expect(dialog.getByText(location.detail,{exact:true})).toBeVisible();
        }
        if(info.locationNote)expect(dialog.getByText(info.locationNote,{exact:true})).toBeVisible();
      }
      await close(opener,true);
      expect(sceneState(view.container)).toEqual(before);
      expect(screen.getByRole("radio",{name:biome.name})).toBeChecked();
      expect(screen.getByRole("button",{name:"Зачувај откритие"})).toBeDisabled();
      expect(earned).not.toHaveBeenCalled();
    });
  }

  it("updates all three guides when selecting another habitat, without stale content",async()=>{
    render(<SkyActivity topic="biomes" onDiscover={vi.fn()}/>);
    for(const biome of [...biomes].reverse()) {
      select(biome.id);
      for(const section of sections) {
        click(section.title);
        expect(screen.getByRole("dialog")).toHaveAccessibleName(`${biome.name} · ${section.title}`);
        const info=habitatDetails[biome.id];
        const text=section.id==="characteristics"?info.characteristics:section.id==="wildlife"?info.plants[0]:info.locations[0].name;
        expect(within(screen.getByRole("dialog")).getByText(text,{exact:true})).toBeVisible();
        await close();
      }
    }
  },15000);

  for(const [index,section] of sections.entries()) {
    it(`opens ${section.id} from the illustration with ${["touch","Enter","Space"][index]} and restores focus`,async()=>{
      const view=render(<SkyActivity topic="biomes" onDiscover={vi.fn()}/>);
      select("taiga");
      const opener=screen.getByRole("button",{name:`Во пределот: ${section.title}`});
      expect(opener).toHaveAttribute("tabindex","0");
      expect(opener).toHaveAttribute("data-biome-info-target",section.id);
      const before=sceneState(view.container);opener.focus();
      if(index===0)fireEvent.click(opener);
      else fireEvent.keyDown(opener,{key:index===1?"Enter":" "});
      expect(screen.getByRole("dialog",{name:`Тајга · ${section.title}`})).toBeVisible();
      await close(opener,true);expect(sceneState(view.container)).toEqual(before);
    });
  }

  it("preserves seasons and existing plant/animal overlays across every reading panel",async()=>{
    const earned=vi.fn(),view=render(<SkyActivity topic="biomes" onDiscover={earned}/>);
    select("deciduous");fireEvent.click(screen.getByRole("radio",{name:"Зима"}));
    click("Растенија и животни");click("Истражи растенија");click("Пронајди животно");await close();
    expect(sceneState(view.container)).toEqual(["deciduous","3","true","true"]);
    for(const section of sections) {
      click(section.title);await close();
      expect(sceneState(view.container)).toEqual(["deciduous","3","true","true"]);
      expect(screen.getByRole("radio",{name:"Зима"})).toBeChecked();
    }
    click("Растенија и животни");
    expect(screen.getByRole("button",{name:"Истражи растенија"})).toHaveAttribute("aria-pressed","true");
    expect(screen.getByRole("button",{name:"Пронајди животно"})).toHaveAttribute("aria-pressed","true");
    click("Истражи растенија");await close();
    expect(sceneState(view.container)).toEqual(["deciduous","3","false","true"]);
    expect(earned).not.toHaveBeenCalled();
  });

  it("requires explicit exploration actions rather than reading to enable an optional discovery",async()=>{
    const earned=vi.fn();render(<SkyActivity topic="biomes" onDiscover={earned}/>);
    for(const biome of biomes) {
      select(biome.id);
      for(const section of sections){click(section.title);await close();}
    }
    const record=screen.getByRole("button",{name:"Зачувај откритие"});
    expect(record).toBeDisabled();expect(earned).not.toHaveBeenCalled();
    click("Растенија и животни");click("Истражи растенија");await close();expect(record).toBeDisabled();
    click("Растенија и животни");click("Пронајди животно");await close();expect(record).toBeEnabled();
    fireEvent.click(record);expect(earned).toHaveBeenCalledTimes(1);
  },15000);
});
