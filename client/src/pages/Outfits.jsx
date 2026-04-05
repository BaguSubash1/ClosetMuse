import { useNavigate } from 'react-router-dom';
import OutfitCard from '../components/OutfitCard';

export default function Outfits({ outfits, context }) {
  const navigate = useNavigate();

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl font-semibold text-gray-800">Generated Outfits</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            {outfits.length > 0
              ? `${outfits.length} outfit suggestion${outfits.length !== 1 ? 's' : ''} from Claude`
              : 'No outfits generated yet'}
          </p>
        </div>
        <button
          onClick={() => navigate('/')}
          className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
        >
          ← Back to Wardrobe
        </button>
      </div>

      {/* Context badges */}
      {context && outfits.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-6">
          {context.weather && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 border border-blue-100 text-blue-700 rounded-full text-xs font-medium">
              🌤 {context.weather}
            </span>
          )}
          {context.occasion && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-purple-50 border border-purple-100 text-purple-700 rounded-full text-xs font-medium">
              👔 {context.occasion}
            </span>
          )}
          {context.timeOfDay && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 border border-amber-100 text-amber-700 rounded-full text-xs font-medium">
              🕐 {context.timeOfDay}
            </span>
          )}
        </div>
      )}

      {outfits.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="text-6xl mb-4">✨</div>
          <p className="text-gray-500 text-lg">No outfits generated yet.</p>
          <p className="text-gray-400 text-sm mt-1">
            Go to your wardrobe and click "Generate Outfits".
          </p>
          <button
            onClick={() => navigate('/')}
            className="mt-4 px-5 py-2 bg-purple-600 text-white rounded-lg text-sm font-medium hover:bg-purple-700 transition-colors"
          >
            Go to Wardrobe
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {outfits.map((outfit, index) => (
            <OutfitCard key={index} outfit={outfit} index={index} />
          ))}
        </div>
      )}
    </div>
  );
}
