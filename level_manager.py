
LEVELS = {
    "easy": {
        "name": "Easy",
        "size": 4,
        "hints": 5
    },
    "medium": {
        "name": "Medium",
        "size": 5,
        "hints": 3
    },
    "hard": {
        "name": "Hard",
        "size": 6,
        "hints": 2
    }
}


def get_level(level):
    return LEVELS.get(level, LEVELS["easy"])


def get_all_levels():
    return LEVELS
