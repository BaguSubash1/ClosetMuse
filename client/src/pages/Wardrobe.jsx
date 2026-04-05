import { useState, useEffect } from 'react';
import ClothingCard from '../components/ClothingCard';
import AddClothingModal from '../components/AddClothingModal';
import GenerateModal from '../components/GenerateModal';

export default function Wardrobe({ onGenerateOutfits }) {
  const [wardrobe, setWardrobe] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchWardrobe();
  }, []);

  const fetchWardrobe = async () => {
    try {
      const res = await fetch('/api/wardrobe');
      const data = await res.json();
      setWardrobe(data);
    } catch {
      setError('Failed to load wardrobe.');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = (item) => {
    setWardrobe((prev) => [...prev, item]);
    setShowAddModal(false);
  };

  const handleDelete = async (id) => {
    try {
      await fetch(`/api/wardrobe/${id}`, { method: 'DELETE' });
      setWardrobe((prev) => prev.filter((item) => item.id !== id));
    } catch {
      setError('Failed to delete item.');
    }
  };

  const handleGenerate = async (context) => {
    setGenerating(true);
    setError('');
    try {
      await onGenerateOutfits(wardrobe, context);
      setShowGenerateModal(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setGenerating(false);
    }
  };

  const categories = ['top', 'bottom', 'shoes', 'accessory'];
  const grouped = categories.reduce((acc, cat) => {
    const items = wardrobe.filter((i) => i.category === cat);
    if (items.length > 0) acc[cat] = items;
    return acc;
  }, {});

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold text-gray-800">My Wardrobe</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            {wardrobe.length} item{wardrobe.length !== 1 ? 's' : ''}
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
          >
            + Add Item
          </button>
          <button
            onClick={() => {
              if (wardrobe.length === 0) {
                setError('Add some clothing items before generating outfits.');
                return;
              }
              setError('');
              setShowGenerateModal(true);
            }}
            disabled={generating}
            className="px-5 py-2 bg-purple-600 text-white rounded-lg text-sm font-medium hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            ✨ Generate Outfits
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20 text-gray-400">Loading wardrobe…</div>
      ) : wardrobe.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="text-6xl mb-4">👔</div>
          <p className="text-gray-500 text-lg">Your wardrobe is empty.</p>
          <p className="text-gray-400 text-sm mt-1">Add some clothing items to get started.</p>
          <button
            onClick={() => setShowAddModal(true)}
            className="mt-4 px-5 py-2 bg-purple-600 text-white rounded-lg text-sm font-medium hover:bg-purple-700 transition-colors"
          >
            Add First Item
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {Object.entries(grouped).map(([category, items]) => (
            <div key={category}>
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 capitalize">
                {category}s
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {items.map((item) => (
                  <ClothingCard key={item.id} item={item} onDelete={handleDelete} />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {showAddModal && (
        <AddClothingModal onAdd={handleAdd} onClose={() => setShowAddModal(false)} />
      )}

      {showGenerateModal && (
        <GenerateModal
          onGenerate={handleGenerate}
          onClose={() => setShowGenerateModal(false)}
          generating={generating}
        />
      )}
    </div>
  );
}
