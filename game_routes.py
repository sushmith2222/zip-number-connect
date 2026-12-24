
from flask import Blueprint, render_template, request, jsonify

from app.game_logic.puzzle import generate_puzzle
from app.game_logic.level_manager import get_level

game = Blueprint("game", __name__)


@game.route("/game")
def play_game():
    level_key = request.args.get("level", "easy").lower()

    if level_key not in ("easy", "medium", "hard"):
        level_key = "easy"

    level_info = get_level(level_key)
    puzzle = generate_puzzle(level_key)

    return render_template(
        "game.html",
        level_key=level_key,
        level_info=level_info,
        puzzle=puzzle
    )


@game.route("/new-puzzle")
def new_puzzle():
    level_key = request.args.get("level", "easy").lower()

    if level_key not in ("easy", "medium", "hard"):
        level_key = "easy"

    puzzle = generate_puzzle(level_key)

    return jsonify(puzzle)
