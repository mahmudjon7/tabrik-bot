"use client";

import type { GateProps } from "./gate";
import { CurtainCover } from "./CurtainCover";
import { ScratchCover } from "./ScratchCover";
import { EnvelopeCover } from "./EnvelopeCover";
import { DodgeCover } from "./DodgeCover";
import { CakeCover } from "./CakeCover";
import { RibbonCover } from "./RibbonCover";
import { GalaxyCover } from "./GalaxyCover";
import { TreasureCover } from "./TreasureCover";
import { WheelCover } from "./WheelCover";
import { OrigamiCover } from "./OrigamiCover";
import { HoldCover } from "./HoldCover";
import { SwipeCover } from "./SwipeCover";
import { BalloonsCover } from "./BalloonsCover";
import { RoseGardenCover } from "./RoseGardenCover";
import { MoonGate, SilkGate, ScrollGate, RoseGate, RingsGate, PearlGate, MihrabGate, KeyGate, PetalsGate, LanternGate, ButterflyGate, CordGate } from "../story/wedding";
import { BouquetGate } from "../story/birthday";
import { FlightGate, HeartsGate } from "../story/hearts";
import { EiffelGate } from "../story/eiffel";
import { LetterGate } from "../story/letter";

export function CoverGate(props: GateProps) {
  switch (props.template.mechanic) {
    case "curtains":
      return <CurtainCover {...props} />;
    case "scratch":
      return <ScratchCover {...props} />;
    case "envelope":
      return <EnvelopeCover {...props} />;
    case "dodge":
      return <DodgeCover {...props} />;
    case "cake":
      return <CakeCover {...props} />;
    case "ribbon":
      return <RibbonCover {...props} />;
    case "galaxy":
      return <GalaxyCover {...props} />;
    case "treasure":
      return <TreasureCover {...props} />;
    case "wheel":
      return <WheelCover {...props} />;
    case "origami":
      return <OrigamiCover {...props} />;
    case "hold":
      return <HoldCover {...props} />;
    case "swipe":
      return <SwipeCover {...props} />;
    case "hearts":
      return <HeartsGate {...props} />;
    case "balloons":
      return <BalloonsCover {...props} />;
    case "rose":
      return <RoseGardenCover {...props} />;
    case "moon":
      return <MoonGate {...props} />;
    case "silk":
      return <SilkGate {...props} />;
    case "scroll":
      return <ScrollGate {...props} />;
    case "bloom":
      return <RoseGate {...props} />;
    case "rings":
      return <RingsGate {...props} />;
    case "pearl":
      return <PearlGate {...props} />;
    case "mihrab":
      return <MihrabGate {...props} />;
    case "key":
      return <KeyGate {...props} />;
    case "petals":
      return <PetalsGate {...props} />;
    case "lanterns":
      return <LanternGate {...props} />;
    case "butterfly":
      return <ButterflyGate {...props} />;
    case "cord":
      return <CordGate {...props} />;
    case "bouquet":
      return <BouquetGate {...props} />;
    case "eiffel":
      return <EiffelGate {...props} />;
    case "letter":
      return <LetterGate {...props} />;
    case "flight":
      return <FlightGate {...props} />;
    default:
      return null;
  }
}
