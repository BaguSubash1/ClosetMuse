const CATEGORY_COLORS = {
  top: 'bg-blue-100 text-blue-700',
  bottom: 'bg-green-100 text-green-700',
  shoes: 'bg-orange-100 text-orange-700',
  accessory: 'bg-pink-100 text-pink-700',
};

export default function ClothingCard({ item, onDelete }) {
  return (
    <div className="group relative bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
      <div className="aspect-square bg-gray-100 flex items-center justify-center overflow-hidden">
        {item.imageUrl ? (
          <img
            src={item.imageUrl}
            alt={item.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="flex flex-col items-center gap-1 text-gray-300">
            <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
            <span className="text-xs">No image</span>
          </div>
        )}
      </div>

      <div className="p-3">
        <p className="text-sm font-medium text-gray-800 truncate">{item.name}</p>
        <div className="flex items-center justify-between mt-1.5">
          <span
            className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${
              CATEGORY_COLORS[item.category] || 'bg-gray-100 text-gray-600'
            }`}
          >
            {item.category}
          </span>
          <span className="text-xs text-gray-500 italic truncate max-w-[90px]">
            {item.color || 'no photo'}
          </span>
        </div>
      </div>

      <button
        onClick={() => onDelete(item.id)}
        className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-white border border-gray-200 rounded-full p-1 shadow-sm hover:bg-red-50 hover:border-red-200 hover:text-red-600"
        title="Remove item"
      >
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
}
