"use client";

import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { questions, KEYWORD, MAX_KEY_IDX } from "@/data/questions";

/* ── Design tokens (academic blue theme) ── */
const CELL = 40;
const GAP = 3;
const LABEL_W = 40;
const RADIUS = 5;

const C = {
  pageBg: "#EEF2FF",
  cellBg: "#CBD5F5",
  cellBorder: "#b4bce4",
  cellActiveBorder: "#6366f1",
  solved: "#4ADE80",
  solvedBorder: "#22c55e",
  keyword: "#FDE047",
  keywordBorder: "#eab308",
  keywordSolvedBg: "#facc15",
  title: "#1D4ED8",
  labelBg: "#dbeafe",
  labelActive: "#1D4ED8",
  wrongBg: "#fee2e2",
  wrongBorder: "#f87171",
};

export default function CrosswordBoard() {
  const [solved, setSolved] = useState<Record<number, true>>({});
  /* Row direct-input mode */
  const [activeRow, setActiveRow] = useState<number | null>(null);
  const [rowInput, setRowInput] = useState("");
  const [rowWrongFlash, setRowWrongFlash] = useState<number | null>(null);
  /* Keyword direct-input mode (vertical, skips solved rows) */
  const [kwMode, setKwMode] = useState(false);
  const [kwInput, setKwInput] = useState(""); // only unsolved positions
  const [kwWrongFlash, setKwWrongFlash] = useState(false);
  /* Win */
  const [gameWon, setGameWon] = useState(false);
  const [winReason, setWinReason] = useState("");

  const containerRef = useRef<HTMLDivElement>(null);
  const winRef = useRef<HTMLDivElement>(null);

  const solvedCount = Object.keys(solved).length;

  /* Unsolved keyword indices (0-based row indices that are NOT yet solved) */
  const unsolvedKwIndices = useMemo(
    () => questions.filter((q) => !solved[q.id]).map((q) => q.id - 1),
    [solved],
  );

  /* Build the full 17-char keyword from solved letters + kwInput for unsolved */
  const buildFullKw = useCallback(
    (typed: string) => {
      let ui = 0; // pointer into typed (unsolved letters)
      return questions
        .map((q) => {
          if (solved[q.id]) return q.answerNorm[q.keyLetterIdx];
          return typed[ui++] || "";
        })
        .join("");
    },
    [solved],
  );

  /* ── Win ── */
  const triggerWin = useCallback((reason: string) => {
    const all: Record<number, true> = {};
    questions.forEach((q) => {
      all[q.id] = true;
    });
    setSolved(all);
    setActiveRow(null);
    setKwMode(false);
    setRowInput("");
    setKwInput("");
    setGameWon(true);
    setWinReason(reason);
    setTimeout(
      () =>
        winRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        }),
      100,
    );
  }, []);

  /* ── Check row answer (called with the full typed string) ── */
  const checkRow = useCallback(
    (rowId: number, typed: string, currentSolved: Record<number, true>) => {
      const q = questions.find((x) => x.id === rowId)!;
      if (typed === q.answerNorm) {
        const ns = { ...currentSolved, [q.id]: true as const };
        setSolved(ns);
        setActiveRow(null);
        setRowInput("");
        if (Object.keys(ns).length === questions.length)
          setTimeout(
            () => triggerWin("Bạn đã trả lời đúng tất cả 17 câu hỏi!"),
            400,
          );
      } else {
        setRowWrongFlash(rowId);
        setTimeout(() => {
          setRowWrongFlash(null);
          setRowInput("");
        }, 600);
      }
    },
    [triggerWin],
  );

  /* ── Check keyword (called with the typed-for-unsolved string) ── */
  const checkKw = useCallback(
    (typed: string) => {
      const full = buildFullKw(typed);
      if (full === KEYWORD) {
        triggerWin("Bạn đã đoán đúng từ khóa bí mật!");
      } else {
        setKwWrongFlash(true);
        setTimeout(() => {
          setKwWrongFlash(false);
          setKwInput("");
        }, 600);
      }
    },
    [buildFullKw, triggerWin],
  );

  /* ── Keyboard handler ── */
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (gameWon) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      /* Row mode */
      if (activeRow !== null && rowWrongFlash === null) {
        const q = questions.find((x) => x.id === activeRow)!;
        const max = q.answerNorm.length;
        if (e.key === "Escape") {
          e.preventDefault();
          setActiveRow(null);
          setRowInput("");
          return;
        }
        if (e.key === "Backspace") {
          e.preventDefault();
          setRowInput((p) => p.slice(0, -1));
          return;
        }
        if (/^[a-zA-Z]$/.test(e.key) && rowInput.length < max) {
          e.preventDefault();
          const next = rowInput + e.key.toUpperCase();
          setRowInput(next);
          /* Auto-check when last letter is typed */
          if (next.length === max) {
            setTimeout(() => checkRow(activeRow, next, solved), 120);
          }
        }
        return;
      }

      /* Keyword mode */
      if (kwMode && !kwWrongFlash) {
        const maxKw = unsolvedKwIndices.length;
        if (maxKw === 0) return;
        if (e.key === "Escape") {
          e.preventDefault();
          setKwMode(false);
          setKwInput("");
          return;
        }
        if (e.key === "Backspace") {
          e.preventDefault();
          setKwInput((p) => p.slice(0, -1));
          return;
        }
        if (/^[a-zA-Z]$/.test(e.key) && kwInput.length < maxKw) {
          e.preventDefault();
          const next = kwInput + e.key.toUpperCase();
          setKwInput(next);
          /* Auto-check when all unsolved positions are filled */
          if (next.length === maxKw) {
            setTimeout(() => checkKw(next), 120);
          }
        }
      }
    }

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [
    activeRow,
    rowInput,
    rowWrongFlash,
    kwMode,
    kwInput,
    kwWrongFlash,
    gameWon,
    solved,
    unsolvedKwIndices,
    checkRow,
    checkKw,
  ]);

  /* ── Actions ── */
  function selectRow(id: number) {
    if (solved[id] || gameWon) return;
    if (activeRow === id) {
      setActiveRow(null);
      setRowInput("");
      return;
    }
    setKwMode(false);
    setKwInput("");
    setActiveRow(id);
    setRowInput("");
    containerRef.current?.focus();
  }

  function activateKw() {
    if (gameWon) return;
    if (unsolvedKwIndices.length === 0) return;
    if (kwMode) {
      setKwMode(false);
      setKwInput("");
      return;
    }
    setActiveRow(null);
    setRowInput("");
    setKwMode(true);
    setKwInput("");
    containerRef.current?.focus();
  }

  return (
    <div
      ref={containerRef}
      tabIndex={-1}
      style={{
        width: "100%",
        fontFamily: "'Poppins', sans-serif",
        outline: "none",
      }}
    >
      {/* ── Win Banner ── */}
      {gameWon && (
        <div
          ref={winRef}
          className="animate-pop"
          style={{
            background: "linear-gradient(135deg, #bbf7d0, #86efac)",
            border: "2px solid #4ade80",
            borderRadius: 16,
            padding: "28px 20px",
            marginBottom: 20,
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: 48, marginBottom: 8 }}>🏆</div>
          <p
            style={{
              color: "#14532d",
              fontWeight: 900,
              fontSize: 28,
              fontFamily: "'Montserrat', sans-serif",
            }}
          >
            CHÚC MỪNG!
          </p>
          <p style={{ color: "#166534", fontSize: 15, marginTop: 4 }}>
            {winReason}
          </p>
          <div
            style={{
              display: "inline-block",
              marginTop: 12,
              background: "#fff",
              borderRadius: 12,
              padding: "10px 28px",
              fontSize: 26,
              fontWeight: 900,
              fontFamily: "'Montserrat', sans-serif",
              color: C.title,
              letterSpacing: "0.15em",
            }}
          >
            KHÁNG CHIẾN TOÀN DÂN
          </div>
        </div>
      )}

      {/* ── Crossword Grid ── */}
      <div style={{ overflowX: "auto", paddingBottom: 8 }}>
        <div style={{ display: "inline-block", minWidth: "max-content" }}>
          {questions.map((q) => {
            const isSolved = !!solved[q.id];
            const isActive = activeRow === q.id && !isSolved && !gameWon;
            const isWrong = rowWrongFlash === q.id;
            const leftPad = MAX_KEY_IDX - q.keyLetterIdx;
            const letters = q.answerNorm.split("");

            return (
              <div key={q.id} style={{ marginBottom: GAP }}>
                <div
                  style={{ display: "flex", alignItems: "center", gap: GAP }}
                >
                  {/* Row label */}
                  <button
                    onClick={(e) => {
                      e.currentTarget.blur();
                      selectRow(q.id);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") e.stopPropagation();
                    }}
                    disabled={isSolved || gameWon}
                    title={isSolved ? q.answer : `Câu ${q.id}`}
                    style={{
                      width: LABEL_W,
                      minWidth: LABEL_W,
                      height: CELL,
                      borderRadius: RADIUS,
                      fontSize: 13,
                      fontWeight: 800,
                      fontFamily: "'Montserrat', sans-serif",
                      flexShrink: 0,
                      border: isActive
                        ? `2.5px solid ${C.labelActive}`
                        : "2px solid transparent",
                      background: isActive
                        ? "#dbeafe"
                        : isSolved
                          ? "#dcfce7"
                          : C.labelBg,
                      color: isActive
                        ? C.labelActive
                        : isSolved
                          ? "#166534"
                          : "#475569",
                      cursor: isSolved || gameWon ? "default" : "pointer",
                      transition: "all 0.15s",
                    }}
                  >
                    {q.id}
                  </button>

                  {/* Left padding spacers */}
                  {Array.from({ length: leftPad }).map((_, i) => (
                    <div
                      key={`p${i}`}
                      style={{ width: CELL, height: CELL, flexShrink: 0 }}
                    />
                  ))}

                  {/* Answer cells */}
                  {letters.map((letter, ci) => {
                    const isKey = ci === q.keyLetterIdx;
                    /* For keyword mode: map this row to its position in kwInput
                       (only unsolved rows participate) */
                    const kwIdx = q.id - 1; // 0-based row index
                    const unsolvedPos = unsolvedKwIndices.indexOf(kwIdx);

                    let displayLetter = "";
                    let bg: string, border: string, color: string;
                    let cursorClass = "";

                    if (gameWon || isSolved) {
                      /* Solved / won — show answer */
                      displayLetter = letter;
                      if (isKey) {
                        bg = C.keywordSolvedBg;
                        border = C.keywordBorder;
                        color = "#422006";
                      } else {
                        bg = C.solved;
                        border = C.solvedBorder;
                        color = "#fff";
                      }
                    } else if (isActive) {
                      /* Row is being typed into — show typed letters in cells */
                      displayLetter = rowInput[ci] || "";
                      const isCursor = ci === rowInput.length && !isWrong;
                      if (isWrong) {
                        bg = C.wrongBg;
                        border = C.wrongBorder;
                      } else if (isCursor) {
                        bg = isKey ? "#fef9c3" : "#e0e7ff";
                        border = isKey ? "#d97706" : "#818cf8";
                        cursorClass = isKey ? "kw-cell-cursor" : "cell-cursor";
                      } else if (isKey) {
                        bg = displayLetter ? "#fef9c3" : C.keyword;
                        border = C.keywordBorder;
                      } else {
                        bg = displayLetter ? "#dbeafe" : "#dbeafe";
                        border = C.cellActiveBorder;
                      }
                      color = displayLetter ? "#1e293b" : "transparent";
                    } else if (isKey && kwMode && unsolvedPos !== -1) {
                      /* Keyword mode — this is an unsolved keyword cell */
                      displayLetter = kwInput[unsolvedPos] || "";
                      const isCursor =
                        unsolvedPos === kwInput.length && !kwWrongFlash;
                      if (kwWrongFlash) {
                        bg = C.wrongBg;
                        border = C.wrongBorder;
                      } else if (isCursor) {
                        bg = "#fef9c3";
                        border = "#d97706";
                        cursorClass = "kw-cell-cursor";
                      } else if (displayLetter) {
                        bg = "#fef9c3";
                        border = C.keywordBorder;
                      } else {
                        bg = C.keyword;
                        border = C.keywordBorder;
                      }
                      color = displayLetter ? "#422006" : "transparent";
                    } else if (isKey) {
                      bg = C.keyword;
                      border = C.keywordBorder;
                      color = "transparent";
                    } else {
                      bg = C.cellBg;
                      border = C.cellBorder;
                      color = "transparent";
                    }

                    return (
                      <div
                        key={ci}
                        onClick={() => {
                          if (gameWon) return;
                          if (isKey && !isActive) activateKw();
                          else selectRow(q.id);
                        }}
                        className={
                          (gameWon || isSolved ? "animate-cell-reveal" : "") +
                          (cursorClass ? ` ${cursorClass}` : "")
                        }
                        style={{
                          width: CELL,
                          height: CELL,
                          flexShrink: 0,
                          borderRadius: RADIUS,
                          border: `2px solid ${border}`,
                          background: bg,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontFamily: "'Montserrat', sans-serif",
                          fontSize: "0.78rem",
                          fontWeight: 800,
                          color,
                          cursor: gameWon ? "default" : "pointer",
                          transition:
                            "background 0.2s, border-color 0.2s, color 0.15s",
                          animationDelay:
                            gameWon || isSolved ? `${ci * 40}ms` : "0ms",
                        }}
                      >
                        {displayLetter}
                      </div>
                    );
                  })}

                  {/* Solved badge */}
                  {isSolved && !gameWon && (
                    <span style={{ marginLeft: 6, color: "#16a34a", fontSize: 11, fontWeight: 700, whiteSpace: "nowrap" }}>
                      ✓ {q.answer}
                    </span>
                  )}
                </div>
              </div>
            );
          })}

          {/* Keyword column indicator */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: GAP,
              marginTop: 4,
            }}
          >
            <div style={{ width: LABEL_W, flexShrink: 0 }} />
            {Array.from({ length: MAX_KEY_IDX }).map((_, i) => (
              <div key={i} style={{ width: CELL, flexShrink: 0 }} />
            ))}
            <button
              onClick={(e) => {
                e.currentTarget.blur();
                activateKw();
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") e.stopPropagation();
              }}
              disabled={gameWon}
              style={{
                width: CELL,
                height: 22,
                flexShrink: 0,
                borderRadius: RADIUS,
                background: kwMode ? "#eab308" : C.keyword,
                border: "none",
                color: "#713f12",
                fontSize: 8,
                fontWeight: 800,
                cursor: gameWon ? "default" : "pointer",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                lineHeight: 1.2,
                transition: "background 0.15s",
              }}
              onMouseEnter={(e) =>
                !gameWon && (e.currentTarget.style.background = "#eab308")
              }
              onMouseLeave={(e) =>
                !gameWon &&
                (e.currentTarget.style.background = kwMode
                  ? "#eab308"
                  : C.keyword)
              }
              title="Nhấp để đoán từ khóa"
            >
              <span>▲</span>
              <span>TỪ KHÓA</span>
            </button>
          </div>
        </div>
      </div>

      {/* ── Status Bar ── */}
      <div
        style={{
          marginTop: 8,
          background: "#fff",
          borderRadius: 8,
          border: "1.5px solid #e2e8f0",
          padding: "8px 14px",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: 10,
        }}
      >
        {/* Progress */}
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span
            style={{
              fontWeight: 800,
              fontSize: 17,
              color: C.title,
              fontFamily: "'Montserrat', sans-serif",
            }}
          >
            {solvedCount}
          </span>
          <span style={{ color: "#94a3b8", fontSize: 12 }}>/ 17</span>
          <div
            style={{
              width: 110,
              height: 6,
              background: "#e2e8f0",
              borderRadius: 6,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                height: "100%",
                width: `${(solvedCount / 17) * 100}%`,
                background: solvedCount === 17 ? C.solved : C.title,
                borderRadius: 6,
                transition: "width 0.5s ease",
              }}
            />
          </div>
        </div>
        {/* Legend */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            fontSize: 11,
            color: "#64748b",
            marginLeft: "auto",
          }}
        >
          <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <span
              style={{
                width: 14,
                height: 14,
                borderRadius: 4,
                background: C.cellBg,
                border: `1.5px solid ${C.cellBorder}`,
                display: "inline-block",
              }}
            />
            Chưa giải
          </span>
          <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <span
              style={{
                width: 14,
                height: 14,
                borderRadius: 4,
                background: C.solved,
                display: "inline-block",
              }}
            />
            Đã giải
          </span>
          <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <span
              style={{
                width: 14,
                height: 14,
                borderRadius: 4,
                background: C.keyword,
                border: `1.5px solid ${C.keywordBorder}`,
                display: "inline-block",
              }}
            />
            Từ khóa
          </span>
        </div>
      </div>

      {/* ── Hint: keyboard instructions (subtle) ── */}
      {(activeRow !== null || kwMode) && !gameWon && (
        <div
          style={{
            marginTop: 8,
            textAlign: "center",
            fontSize: 12,
            color: "#94a3b8",
            fontStyle: "italic",
          }}
        >
          Gõ chữ cái để nhập · Tự động kiểm tra khi nhập đủ ·{" "}
          <strong>Backspace</strong> để xóa · <strong>Esc</strong> để hủy
        </div>
      )}
    </div>
  );
}
