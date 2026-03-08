import CrosswordBoard from "@/components/CrosswordBoard";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* ── Section 1: Title ── */}
      <header className="text-center py-3 px-4">
        <h1
          style={{ fontFamily: "'Montserrat', sans-serif", color: "#1D4ED8" }}
          className="text-2xl sm:text-3xl font-black leading-tight tracking-tight"
        >
          Ô CHỮ LỊCH SỬ
        </h1>
        <p
          style={{ fontFamily: "'Poppins', sans-serif", color: "#1D4ED8" }}
          className="mt-0.5 text-sm sm:text-base font-semibold"
        >
          Kháng chiến chống Pháp (1946 – 1950)
        </p>
        <p
          style={{ fontFamily: "'Poppins', sans-serif" }}
          className="mt-1 text-slate-500 text-xs max-w-2xl mx-auto"
        >
          Nhấp vào <strong>số hàng</strong> rồi gõ đáp án trực tiếp · Nhấp vào{" "}
          <strong style={{ color: "#ca8a04" }}>ô vàng</strong> rồi gõ từ khóa theo cột dọc
        </p>
      </header>

      {/* ── Section 2: Crossword Grid (center, flex-1) ── */}
      <main className="flex-1 flex items-start justify-center px-3 pb-2">
        <CrosswordBoard />
      </main>
    </div>
  );
}
