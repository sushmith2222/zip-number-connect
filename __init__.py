
from flask import Flask
from app.config import Config

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    from app.routes.main_routes import main
    from app.routes.game_routes import game
    from app.routes.level_routes import levels

    app.register_blueprint(main)
    app.register_blueprint(game)
    app.register_blueprint(levels)

    return app
