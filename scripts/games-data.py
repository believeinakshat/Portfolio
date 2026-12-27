"""Makes public/games.json, the dots on the Game Sales card, from data.csv in the original project.

python scripts/games-data.py path/to/data.csv
"""
import json
import sys
from pathlib import Path

import pandas as pd

GENRES = ["Action", "Sports", "Shooter", "Role-Playing", "Platform", "Misc", "Racing", "Fighting", "Simulation", "Puzzle", "Adventure", "Strategy"]

games = pd.read_csv(sys.argv[1]).sort_values("Global_Sales", ascending=False, kind="stable").reset_index(drop=True)
copies = (games.Global_Sales * 100).round().astype(int)  # in ten thousands
half = int((copies.cumsum() < copies.sum() / 2).sum()) + 1  # the fewest games that make up half of all copies
japan = games.JP_Sales > games[["NA_Sales", "EU_Sales", "Other_Sales"]].max(axis=1)

data = {
    "half": half,
    "years": games.Year.fillna(0).astype(int).tolist(),
    "genres": [GENRES.index(genre) for genre in games.Genre],
    "copies": copies.tolist(),
    "japan": japan.astype(int).tolist(),
    "nintendo": (games.Publisher == "Nintendo").astype(int).tolist(),
    "names": [f"{name} ({platform})" for name, platform in zip(games.Name[:half], games.Platform[:half])],
}
Path(__file__).parent.parent.joinpath("public/games.json").write_text(json.dumps(data, separators=(",", ":"), ensure_ascii=False), encoding="utf-8")

# The numbers the card says out loud.
role = games[games.Genre == "Role-Playing"]
rest = games.Global_Sales.sum() - games.JP_Sales.sum()
print("games", len(games), "| half of all copies:", half, f"{half / len(games):.1%}")
print("sold a million:", f"{(copies >= 100).mean():.1%}", (copies >= 100).groupby(games.Genre).mean().round(3).to_dict())
print("Japan's biggest buys:", japan.groupby(games.Genre).mean().round(3).to_dict())
print("role-play share, Japan:", f"{role.JP_Sales.sum() / games.JP_Sales.sum():.1%}", "elsewhere:", f"{(role.Global_Sales.sum() - role.JP_Sales.sum()) / rest:.1%}")
nintendo = games[games.Publisher == "Nintendo"]
print("Nintendo:", len(nintendo), "games, 1 in", round(len(games) / len(nintendo)), "| copies:", f"{nintendo.Global_Sales.sum() / games.Global_Sales.sum():.1%}")
print("2008:", (games.Year == 2008).sum(), "games,", round(games[games.Year == 2008].Global_Sales.sum()), "million copies")
