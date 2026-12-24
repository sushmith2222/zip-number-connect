
import random


def get_neighbors(position, size):
    row, col = divmod(position, size)

    neighbors = []

    if row > 0:
        neighbors.append(position - size)

    if row < size - 1:
        neighbors.append(position + size)

    if col > 0:
        neighbors.append(position - 1)

    if col < size - 1:
        neighbors.append(position + 1)

    return neighbors


def generate_random_path(size):
    total_cells = size * size

    def search(position, visited, path):
        if len(path) == total_cells:
            return path.copy()

        candidates = [
            cell for cell in get_neighbors(position, size)
            if cell not in visited
        ]

        random.shuffle(candidates)

        # Prefer cells with fewer available onward moves.
        candidates.sort(
            key=lambda cell: sum(
                neighbor not in visited
                for neighbor in get_neighbors(cell, size)
            )
        )

        for cell in candidates:
            visited.add(cell)
            path.append(cell)

            result = search(cell, visited, path)

            if result:
                return result

            path.pop()
            visited.remove(cell)

        return None

    # Try different starting cells if a route gets stuck.
    starts = list(range(total_cells))
    random.shuffle(starts)

    for start in starts:
        result = search(start, {start}, [start])

        if result:
            return result

    raise RuntimeError("Could not generate a valid puzzle path.")


def generate_puzzle(level="easy"):
    sizes = {
        "easy": 4,
        "medium": 5,
        "hard": 6
    }

    size = sizes.get(level, 4)

    # Generate a new random path covering every cell.
    path = generate_random_path(size)

    # Place numbers 1 to 10 at different positions.
    positions = {}

    for number in range(1, 11):
        path_index = round(
            (number - 1) * (len(path) - 1) / 9
        )

        positions[number] = path[path_index]

    return {
        "size": size,
        "path": path,
        "numbers": positions
    }
