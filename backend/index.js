import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const PORT = process.env.PORT || 5000;

const app = express();
app.use(cors());
app.use(express.json());

function isSafe(board, row, col, num) {
    for (let x = 0; x < 9; x++) {
        if (board[row][x] === num) return false;
        if (board[x][col] === num) return false;
    }

    const boxRow = row - (row % 3);
    const boxCol = col - (col % 3);

    for (let r = boxRow; r < boxRow + 3; r++) {
        for (let c = boxCol; c < boxCol + 3; c++) {
            if (board[r][c] === num) return false;
        }
    }

    return true;
}

function solve(board, row, col) {
    if (row === 9) return true;

    let nextRow = row;
    let nextCol = col + 1;

    if (nextCol === 9) {
        nextRow = row + 1;
        nextCol = 0;
    }

    if (board[row][col] !== 0) {
        return solve(board, nextRow, nextCol);
    }

    for (let num = 1; num <= 9; num++) {
        if (isSafe(board, row, col, num)) {
            board[row][col] = num;
            if (solve(board, nextRow, nextCol)) return true;
            board[row][col] = 0;
        }
    }

    return false;
}

function isValidInput(board) {
    if (!Array.isArray(board) || board.length !== 9) return false;

    return board.every(
        row =>
        Array.isArray(row) && row.length === 9 && row.every(
            n =>
            Number.isInteger(n) && n>=0 && n <=9
        )
    )
}

app.post("/solve", (req, res) => {
    console.log("req received")
    const { grid } = req.body;

    if (!isValidInput(grid)) {
        return res.status(400).json({ error: "Invalid Input For grid" })
    }

    const board = grid.map(row => [...row])

    if (!solve(board, 0, 0)) {
        return res.status(400).json({ error: "The given board is not solvable" })
    }

    res.json({ solution: board })
});

app.listen(PORT, () => {
    console.log("backend running on port 5000");
})