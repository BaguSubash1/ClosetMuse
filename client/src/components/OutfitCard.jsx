const PALETTE = [
  'from-purple-500 to-indigo-500',
  'from-pink-500 to-rose-500',
  'from-orange-400 to-amber-500',
  'from-teal-500 to-cyan-500',
  'from-green-500 to-emerald-500',
];

export default function OutfitCard({ outfit, index }) {
  const gradient = PALETTE[index % PALETTE.length];

  return (
    <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
      <div className={`bg-gradient-to-br ${gradient} px-5 py-4`}>
        <span className="text-xs font-semibold text-white/70 uppercase tracking-wider">
          Outfit {index + 1}
        </span>
        <h3 className="text-lg font-bold text-white mt-0.5">{outfit.name}</h3>
      </div>

      <div className="p-5">
        <div className="mb-4">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
            Items
          </p>
          <ul className="space-y-1.5">
            {outfit.items.map((item, i) => (
              <li key={i} className="flex items-center gap-2 text-sm text-gray-700">
                <span className="w-1.5 h-1.5 rounded-full bg-purple-400 flex-shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="pt-4 border-t border-gray-100">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
            Style Note
          </p>
          <p className="text-sm text-gray-600 leading-relaxed">{outfit.styleNote}</p>
        </div>
      </div>
    </div>
  );
}
