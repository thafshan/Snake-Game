import { useState, useEffect, useRef } from "react";
import "./App.css";

export default function App() {
  const boardRef = useRef(null);

  
  const snakeRef = useRef([{ row: 5, col: 5 }]);
  const directionRef = useRef({ row: 0, col: 1 });
  const foodRef = useRef(null);

  
  const [rows, setRows] = useState(20);
  const [cols, setCols] = useState(20);
  const [blockSize, setBlockSize] = useState(20); 
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(
    parseInt(localStorage.getItem("snake-highscore")) || 0
  );
  const [elapsedTime, setElapsedTime] = useState("00-00");
  const [, forceRender] = useState(0);

  
  useEffect(() => {
    function resizeBoard() {
      if (!boardRef.current) return;
      const w = window.innerWidth * 0.98; 
      const h = (window.innerHeight - 120); 
      const blockW = Math.floor(w / cols);
      const blockH = Math.floor(h / rows);
      setBlockSize(Math.max(10, Math.min(blockW, blockH)));
    }
    resizeBoard();
    window.addEventListener("resize", resizeBoard);
    return () => window.removeEventListener("resize", resizeBoard);
  }, [rows, cols]);

  
  useEffect(() => {
    const handleKeyDown = (e) => {
      const dir = directionRef.current;
      if (e.key === "ArrowUp" && dir.row !== 1) directionRef.current = { row: -1, col: 0 };
      if (e.key === "ArrowDown" && dir.row !== -1) directionRef.current = { row: 1, col: 0 };
      if (e.key === "ArrowLeft" && dir.col !== 1) directionRef.current = { row: 0, col: -1 };
      if (e.key === "ArrowRight" && dir.col !== -1) directionRef.current = { row: 0, col: 1 };
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

 
  useEffect(() => {
    const startTime = Date.now();
    const timer = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTime) / 1000);
      const min = String(Math.floor(elapsed / 60)).padStart(2, "0");
      const sec = String(elapsed % 60).padStart(2, "0");
      setElapsedTime(`${min}-${sec}`);
    }, 500);
    return () => clearInterval(timer);
  }, []);

  
  useEffect(() => {
    generateFood();
    
  }, [rows, cols]);

  function generateFood() {
    if (!rows || !cols) return;
    let pos;
    do {
      pos = {
        row: Math.floor(Math.random() * rows),
        col: Math.floor(Math.random() * cols),
      };
    } while (snakeRef.current.some((part) => part.row === pos.row && part.col === pos.col));
    foodRef.current = pos;
    forceRender((prev) => prev + 1);
  }

  
  useEffect(() => {
    const interval = setInterval(moveSnake, 150);
    return () => clearInterval(interval);
    
  }, [rows, cols]);

  function moveSnake() {
    if (!rows || !cols) return;
    const snake = [...snakeRef.current];
    const dir = directionRef.current;
    const head = { ...snake[0], row: snake[0].row + dir.row, col: snake[0].col + dir.col };
    if (
      head.row < 0 || head.row >= rows ||
      head.col < 0 || head.col >= cols ||
      snake.some((part) => part.row === head.row && part.col === head.col)
    ) {
      return gameOver();
    }
    snake.unshift(head);

    const food = foodRef.current;
    if (food && head.row === food.row && head.col === food.col) {
      setScore((prev) => prev + 1);
      generateFood();
    } else {
      snake.pop();
    }
    snakeRef.current = snake;
    forceRender((prev) => prev + 1);
  }

  function gameOver() {
    alert("Game Over!");
    if (score > highScore) {
      setHighScore(score);
      localStorage.setItem("snake-highscore", score);
    }
    setScore(0);
    snakeRef.current = [{ row: 5, col: 5 }];
    directionRef.current = { row: 0, col: 1 };
    generateFood();
  }

  function renderBoard() {
    const elements = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const snake = snakeRef.current;
        const food = foodRef.current;
        let bgColor = "#111";
        if (food && food.row === r && food.col === c) bgColor = "red";
        else if (snake.some((s) => s.row === r && s.col === c))
          bgColor = snake[0].row === r && snake[0].col === c ? "#00ff88" : "#0aff60";
        elements.push(
          <div
            key={`${r}-${c}`}
            className="block"
            style={{ width: blockSize, height: blockSize, backgroundColor: bgColor }}
          ></div>
        );
      }
    }
    return elements;
  }

  return (
    <main>
      <section>
        <div className="infos">
          <div className="info">
            <h3>High Score: <span>{highScore}</span></h3>
          </div>
          <div className="info">
            <h3>Score: <span>{score}</span></h3>
          </div>
          <div className="info">
            <h3>Time: <span>{elapsedTime}</span></h3>
          </div>
        </div>
        <div
          className="board"
          ref={boardRef}
          style={{
            gridTemplateColumns: `repeat(${cols}, ${blockSize}px)`,
            gridTemplateRows: `repeat(${rows}, ${blockSize}px)`,
            width: cols * blockSize,
            height: rows * blockSize,
            maxWidth: "98vw",
            maxHeight: "80vh",
          }}
        >
          {renderBoard()}
        </div>
      </section>
    </main>
  );
}
