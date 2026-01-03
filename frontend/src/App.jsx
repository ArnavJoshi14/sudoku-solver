import { useState } from "react";
import "./App.css";

const emptyGrid = () =>
  Array.from({length: 9}, () => 
    Array.from({length: 9}, () => ({
      value: 0,
      isOriginal: false
    }))
  )

function App() {
  const [grid, setGrid] = useState(emptyGrid());
  const [error, setError] = useState("");

  function handleChange(row, col, input) {
    if(!/^[1-9]?$/.test(input)) return;

    setGrid(prev => {
      const copy = structuredClone(prev);
      copy[row][col] = {
        value: input === "" ? 0 : Number(input),
        isOriginal: input !== ""
      }
      return copy;
    })
  }

  function isValidGrid() {
    const seen = new Set();

    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        const val = grid[r][c].value;
        if (val === 0) continue;

        const rowKey = `r${r}-${val}`
        const colKey = `c${c}-${val}`
        const boxKey = `b${Math.floor(r/3)}${Math.floor(c/3)}-${val}`

        if (seen.has(rowKey) || seen.has(colKey) || seen.has(boxKey)) {
          return false;
        }

        seen.add(rowKey);
        seen.add(colKey);
        seen.add(boxKey);
      }
    }

    return true;
  }

  async function solveSudoku() {
    setError("");

    const numericGrid = grid.map(row => row.map(cell => cell.value));

    try { 
      const res = await fetch(`${import.meta.env.VITE_API_URL}/solve`, 
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ grid: numericGrid })
        }
      );

      const data = await res.json();

      if (!res.ok) {
        setError(data.error);
        return;
      }

      setGrid(prev => {
        const copy = structuredClone(prev);

        for (let r=0; r<9; r++) {
          for (let c=0; c<9; c++) {
            if (copy[r][c].value === 0) {
              copy[r][c] = {
                value: data.solution[r][c],
                isOriginal: false
              }
            }
          }
        }

        return copy;
      })
    } catch(err) {
      setError(err.message || "server error");
    }
  }

  return (
    <div className="container">
      <h1>Sudoku Solver</h1>

      <div className="grid">
        {grid.map((row, r) =>
          row.map((cell, c) => (
            <input 
              key={`${r}-${c}`}
              value={cell.value === 0 ? "" : cell.value}
              onChange={e => handleChange(r, c, e.target.value)}
              style={{color: cell.isOriginal ? "black" : "red"}}
            />
          ))
        )}
      </div>

      <button onClick={solveSudoku} disabled={!isValidGrid()}>
        Solve
      </button>

      {error && <p className="error">{error}</p>}
    </div>
  )
}

export default App;