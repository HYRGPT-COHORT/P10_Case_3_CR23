export default function Header({ search, setSearch }) {

  return (
    <div className="w-full bg-[#161b22] border-b border-gray-700 px-8 py-4 flex justify-between items-center shadow-md">

      {/* LEFT → Search (only shown when props provided) */}
      {setSearch ? (
        <input
          type="text"
          placeholder="🔍 Search issues..."
          value={search ?? ""}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 max-w-md px-4 py-2 rounded-lg bg-[#0d1117] border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
        />
      ) : (
        <div />
      )}

      {/* RIGHT → Title */}
      <h1 className="font-semibold text-white text-lg ml-auto">
        Issue Tracking System
      </h1>

    </div>
  );
}
