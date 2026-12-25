const grid = document.getElementById("puzzleGrid");
const timerDisplay = document.getElementById("timer");
const scoreDisplay = document.getElementById("score");
const message = document.getElementById("gameMessage");
const levelName = document.getElementById("levelName");
const hintsDisplay = document.getElementById("hintsLeft");

const level = window.ZIP_LEVEL || "easy";

let puzzle = window.ZIP_PUZZLE;
let size = puzzle.size;
let solution = puzzle.path;
let numbers = puzzle.numbers;

const TOTAL_HINTS = 5;
const HINT_COOLDOWN = 2000;
const CELL_POINTS = 10;
const HINT_PENALTY = 5;
const COMPLETION_BONUS = 50;

let path = [];
let hintsLeft = TOTAL_HINTS;
let hintsUsed = 0;
let seconds = 0;
let timerInterval = null;
let gameFinished = false;
let dragging = false;
let lastPointerCell = null;
let hintReady = true;
let hintCooldownTimer = null;
let hintDisplayTimer = null;
let confettiTimer = null;

let bestPathLength = 0;
let backtracks = 0;
let finalScore = 0;

// START GAME
function startGame() {
    levelName.textContent =
        level.charAt(0).toUpperCase() + level.slice(1);

    restartDisplay();
}

// GET NUMBER AT A CELL
function getNumberAtCell(index) {
    return Object.keys(numbers).find(
        number => Number(numbers[number]) === index
    );
}

// GET NEXT NUMBER REQUIRED
function getNextNumber() {
    let highestConnectedNumber = 0;

    for (const index of path) {
        const number = getNumberAtCell(index);

        if (number) {
            highestConnectedNumber = Math.max(
                highestConnectedNumber,
                Number(number)
            );
        }
    }

    return highestConnectedNumber + 1;
}

// CREATE GRID
function createGrid() {
    grid.innerHTML = "";

    grid.style.gridTemplateColumns =
        `repeat(${size}, minmax(0, 1fr))`;

    for (let i = 0; i < size * size; i++) {
        const cell = document.createElement("div");

        cell.className = "puzzle-cell";
        cell.dataset.index = i;

        for (const [number, position] of Object.entries(numbers)) {
            if (Number(position) === i) {
                cell.textContent = number;
                cell.classList.add("number");
                break;
            }
        }

        grid.appendChild(cell);
    }
}

// RESET DISPLAY
function restartDisplay() {
    path = [];
    hintsLeft = TOTAL_HINTS;
    hintsUsed = 0;
    seconds = 0;
    finalScore = 0;
    bestPathLength = 0;
    backtracks = 0;

    gameFinished = false;
    dragging = false;
    lastPointerCell = null;
    hintReady = true;

    clearInterval(timerInterval);
    clearTimeout(hintCooldownTimer);
    clearTimeout(hintDisplayTimer);
    clearTimeout(confettiTimer);

    timerInterval = null;
    hintCooldownTimer = null;
    hintDisplayTimer = null;
    confettiTimer = null;

    removeConfetti();

    const congratsScreen =
        document.getElementById("congratsScreen");

    if (congratsScreen) {
        congratsScreen.classList.remove("show");
    }

    timerDisplay.textContent = "00:00";
    scoreDisplay.textContent = "0";

    message.textContent = "Start connecting from number 1!";

    updateHintsDisplay();
    updateHintButton();
    createGrid();
}

// GENERATE A NEW PUZZLE
async function restartGame() {
    dragging = false;
    message.textContent = "Generating a new puzzle...";

    try {
        const response = await fetch(
            `/new-puzzle?level=${encodeURIComponent(level)}&t=${Date.now()}`
        );

        if (!response.ok) {
            throw new Error("Could not generate a new puzzle.");
        }

        const newPuzzle = await response.json();

        if (
            !newPuzzle.path ||
            !newPuzzle.numbers ||
            newPuzzle.path.length !== newPuzzle.size * newPuzzle.size
        ) {
            throw new Error("Invalid puzzle received.");
        }

        puzzle = newPuzzle;
        size = puzzle.size;
        solution = puzzle.path;
        numbers = puzzle.numbers;

        restartDisplay();

    } catch (error) {
        message.textContent =
            "Could not load a new puzzle. Please try again.";

        console.error(error);
    }
}

// GET NEIGHBOURING CELLS
function getNeighbors(index) {
    const row = Math.floor(index / size);
    const col = index % size;

    const neighbors = [];

    if (row > 0) neighbors.push(index - size);
    if (row < size - 1) neighbors.push(index + size);
    if (col > 0) neighbors.push(index - 1);
    if (col < size - 1) neighbors.push(index + 1);

    return neighbors;
}

// GET CELL FROM POINTER POSITION
function getCellFromPoint(x, y) {
    const element = document.elementFromPoint(x, y);
    const cell = element?.closest(".puzzle-cell");

    if (!cell || !grid.contains(cell)) {
        return null;
    }

    return Number(cell.dataset.index);
}

// START DRAGGING
grid.addEventListener("pointerdown", (event) => {
    const cell = event.target.closest(".puzzle-cell");

    if (!cell || gameFinished) return;

    const index = Number(cell.dataset.index);

    if (path.length === 0) {
        if (index !== Number(numbers[1])) {
            message.textContent = "Start from number 1!";
            return;
        }
    } else {
        const currentEnd = path[path.length - 1];

        if (index !== currentEnd) {
            message.textContent =
                "Start dragging from the end of your current path!";
            return;
        }
    }

    event.preventDefault();

    dragging = true;
    lastPointerCell = null;

    try {
        grid.setPointerCapture(event.pointerId);
    } catch (error) {
        // Continue without pointer capture.
    }

    processPointerCell(index);
});

// HANDLE DRAGGING MOVEMENT
grid.addEventListener("pointermove", (event) => {
    if (!dragging || gameFinished) return;

    const index = getCellFromPoint(
        event.clientX,
        event.clientY
    );

    if (index === null) return;

    processPointerCell(index);
});

// PROCESS POINTER CELL
function processPointerCell(index) {
    if (index === lastPointerCell) return;

    if (lastPointerCell !== null) {
        const oldRow = Math.floor(lastPointerCell / size);
        const oldCol = lastPointerCell % size;

        const newRow = Math.floor(index / size);
        const newCol = index % size;

        if (oldRow === newRow) {
            const direction = Math.sign(newCol - oldCol);

            for (
                let col = oldCol + direction;
                direction !== 0 && col !== newCol + direction;
                col += direction
            ) {
                selectCell(oldRow * size + col);
            }

        } else if (oldCol === newCol) {
            const direction = Math.sign(newRow - oldRow);

            for (
                let row = oldRow + direction;
                direction !== 0 && row !== newRow + direction;
                row += direction
            ) {
                selectCell(row * size + oldCol);
            }
        }
    }

    selectCell(index);
    lastPointerCell = index;
}

// STOP DRAGGING
function stopDragging() {
    dragging = false;
    lastPointerCell = null;
}

document.addEventListener("pointerup", stopDragging);
document.addEventListener("pointercancel", stopDragging);

// SCORE CALCULATION
function calculateScore() {
    const cellScore = bestPathLength * CELL_POINTS;
    const hintDeduction = hintsUsed * HINT_PENALTY;

    return Math.max(0, cellScore - hintDeduction);
}

// UPDATE GRID
function updateGrid() {
    for (const cell of grid.children) {
        cell.classList.remove("path");
    }

    for (const index of path) {
        grid.children[index].classList.add("path");
    }

    scoreDisplay.textContent = calculateScore();
}

// SELECT CELL AND HANDLE BACKTRACKING
function selectCell(index) {
    if (gameFinished) return;

    const existingIndex = path.indexOf(index);

    // BACKTRACKING
    if (existingIndex !== -1) {
        if (existingIndex === path.length - 1) return;

        const removedCells =
            path.length - existingIndex - 1;

        backtracks += removedCells;

        path = path.slice(0, existingIndex + 1);

        updateGrid();

        message.textContent =
            `Backtracked ${removedCells} cell(s). Continue from here!`;

        return;
    }

    // START FROM NUMBER 1
    if (path.length === 0) {
        if (index !== Number(numbers[1])) {
            message.textContent = "Start from number 1!";
            return;
        }

        path.push(index);

        bestPathLength = Math.max(
            bestPathLength,
            path.length
        );

        startTimer();
        updateGrid();

        message.textContent = "Great! Continue connecting.";
        return;
    }

    // ONLY EMPTY NEIGHBOURING CELLS
    const previous = path[path.length - 1];

    if (!getNeighbors(previous).includes(index)) {
        message.textContent = "Choose an adjacent cell!";
        return;
    }

    // CHECK NUMBER ORDER, NOT GENERATED SOLUTION
    const numberAtCell = getNumberAtCell(index);

    if (numberAtCell) {
        const expectedNumber = getNextNumber();

        if (Number(numberAtCell) !== expectedNumber) {
            message.textContent =
                `Connect number ${expectedNumber} next!`;
            return;
        }

        // Number 10 must be the final cell.
        if (
            Number(numberAtCell) === 10 &&
            path.length + 1 !== size * size
        ) {
            message.textContent =
                "Fill the remaining cells before reaching number 10!";
            return;
        }
    }

    // ACCEPT THE PLAYER'S OWN VALID ROUTE
    path.push(index);

    bestPathLength = Math.max(
        bestPathLength,
        path.length
    );

    updateGrid();

    if (numberAtCell) {
        message.textContent =
            `Number ${numberAtCell} connected!`;
    } else {
        message.textContent =
            "Good! Keep filling the grid.";
    }

    // COMPLETE ONLY WHEN EVERY CELL IS FILLED
    if (path.length === size * size) {
        if (getNextNumber() === 11) {
            finishGame();
        } else {
            message.textContent =
                "Connect all numbers in order to complete the puzzle!";
        }
    }
}

// FIND AVAILABLE NEXT CELLS FOR HINTS
function getHintCell() {
    if (path.length === 0) {
        return Number(numbers[1]);
    }

    const currentEnd = path[path.length - 1];

    const availableCells = getNeighbors(currentEnd).filter(index => {
        if (path.includes(index)) return false;

        const numberAtCell = getNumberAtCell(index);

        if (
            numberAtCell &&
            Number(numberAtCell) !== getNextNumber()
        ) {
            return false;
        }

        if (
            numberAtCell === "10" &&
            path.length + 1 !== size * size
        ) {
            return false;
        }

        return true;
    });

    // Prefer the generated solution's next cell when it is available.
    const solutionCell = solution[path.length];

    if (availableCells.includes(solutionCell)) {
        return solutionCell;
    }

    // Otherwise suggest an available neighbouring cell.
    if (availableCells.length > 0) {
        return availableCells[0];
    }

    // If no next move is available, highlight the next number.
    const nextNumber = getNextNumber();

    if (nextNumber <= 10) {
        return Number(numbers[nextNumber]);
    }

    return null;
}

// SHOW HINT
function showHint() {
    if (gameFinished) return;

    if (!hintReady) {
        message.textContent =
            "Please wait 2 seconds for your next hint!";
        return;
    }

    if (hintsLeft <= 0) {
        message.textContent = "You have used all 5 hints!";
        return;
    }

    const nextCell = getHintCell();

    if (nextCell === null || nextCell === undefined) {
        message.textContent =
            "No available next move. Try backtracking!";
        return;
    }

    hintsLeft--;
    hintsUsed++;
    hintReady = false;

    updateHintsDisplay();
    updateHintButton();
    updateGrid();

    for (const cell of grid.children) {
        cell.classList.remove("hint-cell");
    }

    const cell = grid.children[nextCell];
    cell.classList.add("hint-cell");

    const numberAtCell = getNumberAtCell(nextCell);

    if (path.length === 0) {
        message.textContent = "Hint: Start at number 1!";
    } else if (numberAtCell) {
        message.textContent =
            `Hint: Your next number is ${numberAtCell}.`;
    } else {
        const row = Math.floor(nextCell / size) + 1;
        const column = (nextCell % size) + 1;

        message.textContent =
            `Hint: Look at row ${row}, column ${column}.`;
    }

    hintDisplayTimer = setTimeout(() => {
        cell.classList.remove("hint-cell");
    }, 2000);

    hintCooldownTimer = setTimeout(() => {
        hintReady = true;
        updateHintButton();

        if (!gameFinished) {
            message.textContent =
                "You can use your next hint now!";
        }
    }, HINT_COOLDOWN);
}

// UPDATE HINT DISPLAY
function updateHintsDisplay() {
    hintsDisplay.textContent = hintsLeft;
}

// UPDATE HINT BUTTON
function updateHintButton() {
    const hintButton = document.querySelector(
        '.game-buttons button[onclick="showHint()"]'
    );

    if (!hintButton) return;

    hintButton.disabled =
        !hintReady || hintsLeft <= 0 || gameFinished;

    hintButton.textContent = !hintReady
        ? "Wait 2 seconds..."
        : `💡 Hint (${hintsLeft})`;
}

// START TIMER
function startTimer() {
    if (timerInterval) return;

    timerInterval = setInterval(() => {
        seconds++;

        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;

        timerDisplay.textContent =
            String(minutes).padStart(2, "0") + ":" +
            String(remainingSeconds).padStart(2, "0");

    }, 1000);
}

// FINISH GAME
function finishGame() {
    if (gameFinished) return;

    gameFinished = true;
    stopDragging();

    clearInterval(timerInterval);
    timerInterval = null;

    clearTimeout(hintCooldownTimer);
    clearTimeout(hintDisplayTimer);

    const baseScore = calculateScore();

    finalScore = baseScore + COMPLETION_BONUS;

    scoreDisplay.textContent = finalScore;

    hintReady = false;
    updateHintButton();

    message.textContent = "🎉 Puzzle completed!";

    showCongratulations();
}

// CONGRATULATIONS SCREEN
function showCongratulations() {
    const congratsScreen =
        document.getElementById("congratsScreen");

    if (!congratsScreen) {
        message.textContent =
            "🎉 Congratulations! Your final score is " + finalScore;
        return;
    }

    const maximumScore =
        (size * size * CELL_POINTS) + COMPLETION_BONUS;

    const cellPoints = bestPathLength * CELL_POINTS;
    const hintDeduction = hintsUsed * HINT_PENALTY;

    const finalScoreDisplay =
        document.getElementById("finalScore");

    const finalTimeDisplay =
        document.getElementById("finalTime");

    const finalHintsDisplay =
        document.getElementById("finalHints");

    if (finalScoreDisplay) {
        finalScoreDisplay.textContent =
            `${finalScore} / ${maximumScore}`;
    }

    if (finalTimeDisplay) {
        finalTimeDisplay.textContent = timerDisplay.textContent;
    }

    if (finalHintsDisplay) {
        finalHintsDisplay.textContent =
            `${hintsUsed} / ${TOTAL_HINTS}`;
    }

    // Show exactly how the final score was calculated.
    const card =
        congratsScreen.querySelector(".congrats-card");

    if (card) {
        let breakdown =
            document.getElementById("finalScoreBreakdown");

        if (!breakdown) {
            breakdown = document.createElement("div");
            breakdown.id = "finalScoreBreakdown";
            breakdown.style.marginTop = "16px";
            breakdown.style.padding = "12px";
            breakdown.style.borderRadius = "12px";
            breakdown.style.background = "rgba(255, 255, 255, 0.08)";
            breakdown.style.textAlign = "left";

            const scoreHeading = document.createElement("h3");
            scoreHeading.textContent = "Score Breakdown";
            scoreHeading.style.marginBottom = "10px";
            breakdown.appendChild(scoreHeading);

            const rows = [
                ["Cell points", "finalCellPoints"],
                ["Hint deductions", "finalHintDeduction"],
                ["Completion bonus", "finalCompletionBonus"],
                ["Maximum possible score", "finalMaximumScore"]
            ];

            rows.forEach(([label, id]) => {
                const row = document.createElement("p");
                row.style.display = "flex";
                row.style.justifyContent = "space-between";
                row.style.gap = "12px";
                row.style.margin = "6px 0";

                const labelSpan = document.createElement("span");
                labelSpan.textContent = label;

                const valueSpan = document.createElement("strong");
                valueSpan.id = id;

                row.appendChild(labelSpan);
                row.appendChild(valueSpan);
                breakdown.appendChild(row);
            });

            card.appendChild(breakdown);
        }

        document.getElementById("finalCellPoints").textContent =
            `+${cellPoints}`;

        document.getElementById("finalHintDeduction").textContent =
            `-${hintDeduction}`;

        document.getElementById("finalCompletionBonus").textContent =
            `+${COMPLETION_BONUS}`;

        document.getElementById("finalMaximumScore").textContent =
            maximumScore;
    }

    let finalBacktracksDisplay =
        document.getElementById("finalBacktracks");

    if (!finalBacktracksDisplay) {
        if (card) {
            const row = document.createElement("p");

            row.innerHTML =
                'Backtracks: <span id="finalBacktracks">0</span>';

            card.appendChild(row);

            finalBacktracksDisplay =
                document.getElementById("finalBacktracks");
        }
    }

    if (finalBacktracksDisplay) {
        finalBacktracksDisplay.textContent = backtracks;
    }

    congratsScreen.classList.add("show");

    createConfetti();
}

// CREATE CONFETTI
function createConfetti() {
    removeConfetti();

    const colors = [
        "#a78bfa",
        "#38bdf8",
        "#34d399",
        "#facc15",
        "#fb7185",
        "#ffffff"
    ];

    for (let i = 0; i < 45; i++) {
        const piece = document.createElement("div");

        piece.className = "confetti";

        piece.style.left = Math.random() * 100 + "vw";

        piece.style.backgroundColor =
            colors[Math.floor(Math.random() * colors.length)];

        piece.style.animationDuration =
            (2 + Math.random() * 2) + "s";

        piece.style.animationDelay =
            (Math.random() * 0.8) + "s";

        document.body.appendChild(piece);
    }

    confettiTimer = setTimeout(() => {
        removeConfetti();
    }, 5000);
}

// REMOVE CONFETTI
function removeConfetti() {
    document.querySelectorAll(".confetti").forEach(piece => {
        piece.remove();
    });
}

// GO TO LEVELS
function goToLevels() {
    window.location.href = "/levels";
}

// START
startGame();
