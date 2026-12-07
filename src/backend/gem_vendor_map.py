"""Gem vendor map for the speedrun companion.

Each act lists the vendors that sell skill and support gems, with the stock that
the community route buys from each one. The table is a reference snapshot and
is updated by hand when a patch changes a vendor row.
"""

from __future__ import annotations

from dataclasses import dataclass, field


@dataclass
class GemVendor:
    """One vendor and the gems bought from that vendor in this act."""

    vendor_name: str
    gems: list[str] = field(default_factory=list)


_VENDOR_DATA: dict[int, list[GemVendor]] = {
    1: [
        GemVendor(
            vendor_name="Renly, Clearfell",
            gems=[
                "Fireball",
                "Ice Nova",
                "Lightning Arrow",
                "Rolling Slam",
                "Explosive Shot",
            ],
        ),
        GemVendor(
            vendor_name="The Hooded One, camp",
            gems=[
                "Martial Tempo",
                "Considered Casting",
                "Persistence",
                "Concentrated Effect",
            ],
        ),
    ],
    2: [
        GemVendor(
            vendor_name="Zalmar, Vastiri Outskirts",
            gems=[
                "Flame Wall",
                "Orb of Storms",
                "Gas Arrow",
                "Shield Charge",
            ],
        ),
        GemVendor(
            vendor_name="Sekhema, Halani Gates",
            gems=[
                "Scattershot",
                "Pierce",
                "Elemental Focus",
            ],
        ),
    ],
    3: [
        GemVendor(
            vendor_name="Farrow, Jungle Ruins",
            gems=[
                "Toxic Growth",
                "Spark",
                "Leap Slam",
                "Boneshatter",
            ],
        ),
        GemVendor(
            vendor_name="Iksa, Azcapa Village",
            gems=[
                "Controlled Destruction",
                "Deadly Poison",
                "Faster Attacks",
            ],
        ),
    ],
    4: [
        GemVendor(
            vendor_name="Orun, Ashen Fields",
            gems=[
                "Hexblast",
                "Volcanic Fissure",
                "Frost Wall",
            ],
        ),
        GemVendor(
            vendor_name="Vey, Siege Camp",
            gems=[
                "Inspiration",
                "Proliferation",
                "Swift Affliction",
            ],
        ),
    ],
    5: [
        GemVendor(
            vendor_name="Neris, Salt Flats",
            gems=[
                "Storm Wave",
                "Rending Slash",
                "Flameblast",
            ],
        ),
        GemVendor(
            vendor_name="Kol, Sunken Bazaar",
            gems=[
                "Greater Volley",
                "Cruelty",
                "Overabundance",
            ],
        ),
    ],
    6: [
        GemVendor(
            vendor_name="Ashra, Broken Rampart",
            gems=[
                "Sunblast",
                "Tectonic Slam",
                "Soulrend",
            ],
        ),
        GemVendor(
            vendor_name="Dorn, Forge of Ash",
            gems=[
                "Empowered Damage",
                "Persistence",
                "Clarity",
            ],
        ),
    ],
}


class GemVendorMap:
    """Read-only lookup over the vendor map."""

    def get_vendor_gems(self, act_number: int) -> list[GemVendor]:
        """Return the vendors for one act.

        An act outside the table raises ValueError so the API can answer with a
        400 instead of an empty list.
        """
        if act_number not in _VENDOR_DATA:
            raise ValueError("unknown act: " + str(act_number))

        return list(_VENDOR_DATA[act_number])

    def count(self) -> int:
        """Return how many vendor rows the map holds."""
        return len([item for rows in _VENDOR_DATA.values() for item in rows])

    def acts(self) -> list[int]:
        """Return the act numbers in reading order."""
        return sorted(_VENDOR_DATA)
