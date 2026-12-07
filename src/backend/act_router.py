"""Act route data for the speedrun companion.

The router returns one route per act with the step order, the zones that the
community route leaves out and the point where the build swaps to its next
setup.

The routes are a community reference snapshot. A balance patch can move a swap
point or turn a skipped zone into a required one.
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

_Routes = dict[int, dict[str, object]]


@dataclass
class ActRoute:
    """One act of the route."""

    act: int
    quest_order: list[str] = field(default_factory=list)
    zones_to_skip: list[str] = field(default_factory=list)
    swap_point: str = ""


_ROUTE_DATA: _Routes = {
    1: {
        "quest_order": [
            "Riverbank: take the first skill gem and clear the beach path.",
            "Clearfell: talk to Renly, take the free support gem, leave the side camp.",
            "The Grim Tangle: clear the three packs by the entrance, leave the far branch.",
            "Cemetery of the Eternals: light the two braziers on the main path.",
            "Ogham Farmlands: kill the rare mob for the quest drop.",
            "Ogham Village: open the waypoint, then take the short cut behind the inn.",
            "Ogham Manor: boss fight, then the act exit.",
        ],
        "zones_to_skip": [
            "The Grelwood side path",
            "Clearfell cellar",
            "Cemetery crypt wing",
        ],
        "swap_point": "After the Ogham Manor boss: swap the level 1 gems for the act 2 setup.",
    },
    2: {
        "quest_order": [
            "The Vastiri Outskirts: take the caravan quest and the free gem.",
            "The Traitor's Passage: clear the two packs, leave the lower tunnel.",
            "The Halani Gates: talk to the gate keeper and keep the waypoint.",
            "The Mastodon Badlands: kill the camp rare for the quest item.",
            "The Bone Pits: short loop, leave the third chamber.",
            "The Titan Grotto: boss fight, then the act exit.",
        ],
        "zones_to_skip": [
            "Halani Gates side room",
            "Bone Pits third chamber",
            "Mastodon Badlands north camp",
        ],
        "swap_point": "Before the Titan Grotto: swap to the single target setup.",
    },
    3: {
        "quest_order": [
            "The Jungle Ruins: take the waypoint and the free support gem.",
            "The Venom Crypts: clear the entrance pack, leave the flooded wing.",
            "The Azcapa Village: buy the vendor gems before the quest turn in.",
            "The Temple of Kopec: light the four braziers.",
            "The Drowned City: short route along the wall.",
            "The Kopec boss: fight, then take the act exit.",
        ],
        "zones_to_skip": [
            "Venom Crypts flooded wing",
            "Drowned City inner ring",
        ],
        "swap_point": "After the Kopec boss: swap to the map setup before the portal out.",
    },
    4: {
        "quest_order": [
            "The Ashen Fields: clear the first camp for the quest drop.",
            "The Ruined Cathedral: take the waypoint, leave the choir loft.",
            "The Frozen Vault: two packs, then the door lever.",
            "The Siege Camp: vendor refresh before the boss.",
            "The Warden's Keep: boss fight, then the act exit.",
        ],
        "zones_to_skip": [
            "Cathedral choir loft",
            "Frozen Vault side vaults",
        ],
        "swap_point": "Before the Warden: swap the clear skill for the boss skill.",
    },
    5: {
        "quest_order": [
            "The Salt Flats: take the waypoint and the free gem.",
            "The Sunken Bazaar: buy the support gems from the vendor.",
            "The Coral Throne: kill the rare for the key.",
            "The Tidal Vault: short loop, leave the flooded stairs.",
            "The Leviathan Gate: boss fight, then the act exit.",
        ],
        "zones_to_skip": [
            "Tidal Vault flooded stairs",
            "Salt Flats east camp",
        ],
        "swap_point": "After the Leviathan: swap to the act 6 setup.",
    },
    6: {
        "quest_order": [
            "The Broken Rampart: take the waypoint, leave the tower climb.",
            "The Ember Court: clear the two packs for the quest item.",
            "The Forge of Ash: vendor refresh and flask refill.",
            "The Last Gate: boss fight, then the epilogue.",
        ],
        "zones_to_skip": [
            "Broken Rampart tower climb",
            "Ember Court east gallery",
        ],
        "swap_point": "Before the Last Gate: swap to the final boss setup.",
    },
}

_CLASS_SWAPS: dict[str, dict[int, str]] = {
    "Shadow": {
        1: "After the manor boss: swap to the cold conversion setup and keep the starter fire gem until the act 2 vendor.",
        2: "Before the Titan Grotto: keep the clear gem and add the single target support.",
        3: "After the Kopec boss: swap to the cold map setup and keep one fire gem for the next act.",
    },
    "Duelist": {
        1: "After the manor boss: swap to the bleed setup once the act 2 vendor refreshes.",
        2: "Before the Titan Grotto: swap to the block setup and keep the clear gem in the off hand.",
        3: "After the Kopec boss: swap to the bleed map setup.",
    },
    "Marauder": {
        1: "After the manor boss: keep the slam gem and add the area support from the act 2 vendor.",
        2: "Before the Titan Grotto: swap to the single target slam.",
    },
    "Witch": {
        1: "After the manor boss: swap the starter minion for the act 2 minion and keep the curse gem.",
    },
}


class ActRouter:
    """Read-only lookup over the act routes."""

    def get_route(self, act_number: int, class_name: str) -> ActRoute:
        """Return the route for one act, with the class swap note.

        An act outside the table raises ValueError so the API can answer with a
        400. A class name outside the roster falls back to the shared route.
        """
        if act_number not in _ROUTE_DATA:
            raise ValueError("unknown act: " + str(act_number))

        base = _ROUTE_DATA[act_number]
        key = self.normalise_class(class_name)
        swaps = _CLASS_SWAPS.get(key, {}) if key else {}

        return ActRoute(
            act=act_number,
            quest_order=list(base["quest_order"]),
            zones_to_skip=list(base["zones_to_skip"]),
            swap_point=swaps.get(act_number, str(base["swap_point"])),
        )

    @staticmethod
    def normalise_class(class_name: str) -> str:
        """Return the roster spelling for a class name, or an empty string."""
        wanted = class_name.strip().lower()

        for name in CLASS_NAMES:
            if name.lower() == wanted:
                return name

        return ""

    def list_classes(self) -> list[str]:
        """Return the roster in display order."""
        return list(CLASS_NAMES)

    def list_acts(self) -> list[int]:
        """Return the act numbers in reading order."""
        return sorted(_ROUTE_DATA)
