
from flask import Blueprint, render_template

levels = Blueprint("levels", __name__)

@levels.route("/levels")
def show_levels():
    return render_template("levels.html")
