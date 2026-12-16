"use client";

import type { GateProps } from "./gate";
import { CurtainCover } from "./CurtainCover";
import { ScratchCover } from "./ScratchCover";
import { EnvelopeCover } from "./EnvelopeCover";
import { CakeCover } from "./CakeCover";
import { RibbonCover } from "./RibbonCover";
import { TreasureCover } from "./TreasureCover";
import { WheelCover } from "./WheelCover";
import { OrigamiCover } from "./OrigamiCover";
import { HoldCover } from "./HoldCover";
import { SwipeCover } from "./SwipeCover";
import { BalloonsCover } from "./BalloonsCover";
import { MoonGate, SilkGate, ScrollGate, RoseGate, RingsGate, PearlGate, MihrabGate, KeyGate, PetalsGate, LanternGate, ButterflyGate, CordGate } from "../story/wedding";
import { BouquetGate } from "../story/birthday";
import { ClockGate, CrownGate, LettersGate, SumalakGate } from "../story/greeting";

export function CoverGate(props: GateProps) {
  switch (props.template.mechanic) {
    case "curtains":
      return <CurtainCover {...props} />;
    case "scratch":
      return <ScratchCover {...props} />;
    case "envelope":
      return <EnvelopeCover {...props} />;
    case "cake":
      return <CakeCover {...props} />;
    case "ribbon":
      return <RibbonCover {...props} />;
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
    case "balloons":
      return <BalloonsCover {...props} />;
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
    case "letters":
      return <LettersGate {...props} />;
    case "crown":
      return <CrownGate {...props} />;
    case "clock":
      return <ClockGate {...props} />;
    case "sumalak":
      return <SumalakGate {...props} />;
    default:
      return null;
  }
}
