# ZIP Number Connect 🎮

**An Interactive Number-Connecting Puzzle Game**

## About the Project

ZIP Number Connect is an interactive web-based puzzle game developed using Python and Flask.

The objective is to connect numbered cells in the correct order while filling every cell in the grid exactly once. Players can choose difficulty levels, use hints, backtrack, and track their scores.

## Technologies Used

- Python 3.13
- Flask
- HTML5
- CSS3
- JavaScript

## Project Structure

```text
zip_number_connect/
│
├── app/
│   ├── __init__.py
│   ├── config.py
│   │
│   ├── game_logic/
│   │   ├── level_manager.py
│   │   └── puzzle.py
│   │
│   └── routes/
│       ├── game_routes.py
│       ├── level_routes.py
│       └── main_routes.py
│
├── static/
│   ├── css/
│   │   └── style.css
│   │
│   ├── images/
│   │
│   └── js/
│       └── game.js
│
├── templates/
│   ├── about.html
│   ├── game.html
│   ├── index.html
│   └── levels.html
│
├── .gitignore
├── app.py
├── requirements.txt
└── README.md
```

## Features

- Three difficulty levels: Easy, Medium and Hard.
- Interactive drag-and-connect gameplay.
- Number sequence validation.
- Every grid cell must be filled exactly once.
- Backtracking support.
- Five hints per game.
- Two-second hint cooldown.
- Timer and score tracking.
- Score deductions for hints.
- Completion bonus.
- Congratulations screen with confetti.
- Restart with a newly generated puzzle.

## Difficulty Levels

| Level  | Grid Size | Maximum Score |
| ------ | --------- | ------------: |
| Easy   | 4 × 4     |           210 |
| Medium | 5 × 5     |           300 |
| Hard   | 6 × 6     |           410 |

## Scoring System

| Activity            | Points |
| ------------------- | -----: |
| Each completed cell |    +10 |
| Each hint used      |     -5 |
| Puzzle completion   |    +50 |

## Installation and Setup

**1. Install Python 3.13.**

**2. Clone the repository:**

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

**3. Open the project folder in VS Code.**

**4. Install the required packages:**

```bash
pip install -r requirements.txt
```

**5. Run the application:**

```bash
py -3.13 app.py
```

**6. Open the game in your browser:**

```text
http://127.0.0.1:5000
```

## How to Play

1. Select a difficulty level.
2. Start connecting from number 1.
3. Drag through adjacent cells.
4. Connect numbered cells in the correct order.
5. Fill every cell in the grid.
6. Use hints when needed.
7. Complete the puzzle and view your final score.

## Future Enhancements

- Player leaderboard.
- Player progress tracking.
- Additional puzzle variations.
- More game statistics.

## Developer

Developed as a learning project to explore Python web development, Flask, JavaScript game logic, puzzle generation, and interactive user interfaces.
