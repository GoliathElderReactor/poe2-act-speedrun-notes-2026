"""Per-class route notes for the speedrun companion.

Every class entry holds the route notes that differ from the shared act route
and the gems that the community route keeps for that class. Classes that came
back from the first game carry a legacy note, so a reader knows that older
guides may still describe them differently.

The notes are a community reference snapshot. They describe a route, not a
build guide, and they do not depend on anything the game process exposes.
"""

from __future__ import annotations

from dataclasses import dataclass, field

CLASS_NAMES = (
    "Marauder",
    "Ranger",
    "Witch",
    "Duelist",
    "Templar",
    "Shadow",
    "Scion",
)


@dataclass
class ClassNotes:
    """Route notes and key gems for one class."""

    class_name: str
    route_notes: list[str] = field(default_factory=list)
    key_gems: list[str] = field(default_factory=list)


_NOTES_DATA: dict[str, ClassNotes] = {
    "Marauder": ClassNotes(
        class_name="Marauder",
        route_notes=[
            "Open with Rolling Slam and keep the area support from act 1.",
            "Strength gear from the act 2 vendor is enough until the act 4 camp.",
            "Skip the act 3 side crypt: the slam clear does not need the drop.",
            "Keep one fire resistance ring for the act 5 boss room.",
        ],
        key_gems=[
            "Rolling Slam",
            "Boneshatter",
            "Tectonic Slam",
            "Concentrated Effect",
            "Persistence",
        ],
    ),
    "Ranger": ClassNotes(
        class_name="Ranger",
        route_notes=[
            "Lightning Arrow carries act 1 and act 2 with the free quiver upgrade.",
            "Buy Gas Arrow in act 2 before the Titan Grotto turn in.",
            "The act 3 jungle route is faster with the movement gem than with a second clear gem.",
            "Swap to the single target bow setup right before the act 4 boss.",
        ],
        key_gems=[
            "Lightning Arrow",
            "Gas Arrow",
            "Toxic Growth",
            "Scattershot",
            "Pierce",
        ],
    ),
    "Witch": ClassNotes(
        class_name="Witch",
        route_notes=[
            "The starter minion clears act 1 while the route walks past most packs.",
            "Keep the curse gem from the act 1 vendor and reapply it on the act 2 rare.",
            "Minion gear is cheap: buy the act 3 vendor row before the temple.",
            "The act 5 route leaves the flooded stairs, so the minion keeps the rear pack.",
        ],
        key_gems=[
            "Raise Zombie",
            "Summon Skeleton",
            "Flame Wall",
            "Controlled Destruction",
            "Clarity",
        ],
    ),
    "Duelist": ClassNotes(
        class_name="Duelist",
        route_notes=[
            "Legacy class: older guides still call the act 1 swap a bleed swap.",
            "Start with the bleed setup and keep the block gem for act 2.",
            "The act 2 vendor refresh is the first real damage jump on this route.",
            "Keep the off hand clear gem until the act 4 boss, then swap to bleed.",
        ],
        key_gems=[
            "Rending Slash",
            "Shield Charge",
            "Faster Attacks",
            "Cruelty",
            "Persistence",
        ],
    ),
    "Templar": ClassNotes(
        class_name="Templar",
        route_notes=[
            "The holy skill from act 1 covers the clear until the act 3 temple.",
            "Buy the area support in act 2 and keep the totem gem for the act 4 boss.",
            "The act 4 cathedral route is the slowest part: keep the movement flask ready.",
            "Swap to the boss setup before the act 6 gate.",
        ],
        key_gems=[
            "Explosive Shot",
            "Flameblast",
            "Frost Wall",
            "Inspiration",
            "Proliferation",
        ],
    ),
    "Shadow": ClassNotes(
        class_name="Shadow",
        route_notes=[
            "Legacy class: the original game notes describe a cold conversion route.",
            "Keep the starter fire gem until the act 2 vendor, then move to cold.",
            "The act 1 manor boss is the first swap point on this route.",
            "Cold clear is enough for act 3; add the single target support in act 4.",
            "The act 5 route skips the east camp, so the cold clear handles the key rare.",
        ],
        key_gems=[
            "Ice Nova",
            "Spark",
            "Hexblast",
            "Deadly Poison",
            "Swift Affliction",
        ],
    ),
    "Scion": ClassNotes(
        class_name="Scion",
        route_notes=[
            "Legacy class: the route starts with the shared act 1 steps and no class swap.",
            "Pick the first ascendancy note after the act 2 gate keeper turn in.",
            "The act 3 vendor row is the cheapest place to fill the missing support slot.",
            "Keep the act 4 flask refill for the boss room instead of the camp.",
        ],
        key_gems=[
            "Fireball",
            "Orb of Storms",
            "Leap Slam",
            "Elemental Focus",
            "Overabundance",
        ],
    ),
}


class ClassNotesBook:
    """Read-only lookup over the per-class notes."""

    def get_notes(self, class_name: str) -> ClassNotes | None:
        """Return the notes for one class, or None for an unknown name."""
        key = self.normalise(class_name)

        if not key:
            return None

        return _NOTES_DATA[key]

    @staticmethod
    def normalise(class_name: str) -> str:
        """Return the roster spelling for a class name, or an empty string."""
        wanted = class_name.strip().lower()

        for name in CLASS_NAMES:
            if name.lower() == wanted:
                return name

        return ""

    def list_classes(self) -> list[str]:
        """Return the class names in display order."""
        return list(CLASS_NAMES)

    def count(self) -> int:
        """Return how many class entries the book holds."""
        return len(_NOTES_DATA)

    def count_legacy(self) -> int:
        """Return how many entries carry a legacy note."""
        total = 0

        for notes in _NOTES_DATA.values():
            if any("Legacy class" in line for line in notes.route_notes):
                total += 1

        return total
