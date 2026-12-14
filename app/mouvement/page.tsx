import { UniverseBackdrop } from "@/components/movement/backdrop";
import { Community } from "@/components/movement/community";
import { Finale } from "@/components/movement/finale";
import { MovementFooter } from "@/components/movement/footer";
import { Hero } from "@/components/movement/hero";
import { Hubs } from "@/components/movement/hubs";
import { Membership } from "@/components/movement/membership";
import { MovementNav } from "@/components/movement/nav";
import { Pillars } from "@/components/movement/pillars";
import { Problem } from "@/components/movement/problem";
import { Revelation } from "@/components/movement/revelation";
import { Year } from "@/components/movement/year";

/**
 * LOCKIN — le mouvement. Un seul univers WebGL fixe (UniverseBackdrop) que
 * chaque section pilote au scroll : nuée → isolement → réseau planétaire →
 * hubs → la Terre vue de l'espace. Tout le texte est rendu côté serveur.
 */
export default function MovementPage() {
  return (
    <>
      <UniverseBackdrop />
      <div aria-hidden className="mv-grain" />
      <MovementNav />
      <main className="relative z-10">
        <Hero />
        <Problem />
        <Revelation />
        <Pillars />
        <Hubs />
        <Community />
        <Year />
        <Membership />
        <Finale />
      </main>
      <div className="relative z-10">
        <MovementFooter />
      </div>
    </>
  );
}
