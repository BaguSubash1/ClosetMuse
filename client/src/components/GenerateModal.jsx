import { useState, useEffect } from 'react';

const OCCASIONS = ['Casual', 'Work', 'Formal', 'Date Night', 'Outdoor', 'Party', 'Workout'];
const TIMES = ['Morning', 'Afternoon', 'Evening', 'Night'];

function getDefaultTime() {
  const h = new Date().getHours();
  if (h >= 5 && h < 12) return 'Morning';
  if (h >= 12 && h < 17) return 'Afternoon';
  if (h >= 17 && h < 21) return 'Evening';
  return 'Night';
}

export default function GenerateModal({ onGenerate, onClose, generating }) {
  const [weather, setWeather] = useState('');
  const [weatherLoading, setWeatherLoading] = useState(true);
  const [weatherManual, setWeatherManual] = useState(false);
  const [occasion, setOccasion] = useState('Casual');
  const [timeOfDay, setTimeOfDay] = useState(getDefaultTime());

  useEffect(() => {
    const fetchWeather = async () => {
      try {
        const res = await fetch('https://wttr.in/?format=j1');
        if (!res.ok) throw new Error();
        const data = await res.json();
        const cond = data.current_condition[0];
        const city = data.nearest_area[0]?.areaName[0]?.value ?? '';
        const tempF = cond.temp_F;
        const desc = cond.weatherDesc[0].value;
        const humidity = cond.humidity;
        setWeather(`${tempF}°F, ${desc}${city ? ` in ${city}` : ''}, ${humidity}% humidity`);
      } catch {
        setWeatherManual(true);
        setWeather('');
      } finally {
        setWeatherLoading(false);
      }
    };
    fetchWeather();
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    onGenerate({ weather, occasion, timeOfDay });
  };

  return (
    <div
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div>
            <h2 className="text-lg font-semibold text-gray-800">Generate Outfits</h2>
            <p className="text-xs text-gray-400 mt-0.5">Personalise suggestions for your context</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-5">

          {/* Weather */}
          <div>
            <label className="flex items-center gap-1.5 text-sm font-medium text-gray-700 mb-2">
              <span>🌤</span> Weather
            </label>
            {weatherLoading ? (
              <div className="flex items-center gap-2 px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-400">
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
                Detecting your location…
              </div>
            ) : weatherManual ? (
              <input
                type="text"
                value={weather}
                onChange={(e) => setWeather(e.target.value)}
                placeholder="e.g. 72°F, sunny and humid"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            ) : (
              <div className="flex items-center gap-2">
                <div className="flex-1 px-3 py-2 bg-blue-50 border border-blue-100 rounded-lg text-sm text-blue-800">
                  {weather}
                </div>
                <button
                  type="button"
                  onClick={() => setWeatherManual(true)}
                  className="text-xs text-gray-400 hover:text-gray-600 underline whitespace-nowrap"
                >
                  Edit
                </button>
              </div>
            )}
          </div>

          {/* Occasion */}
          <div>
            <label className="flex items-center gap-1.5 text-sm font-medium text-gray-700 mb-2">
              <span>👔</span> Occasion
            </label>
            <div className="flex flex-wrap gap-2">
              {OCCASIONS.map((occ) => (
                <button
                  key={occ}
                  type="button"
                  onClick={() => setOccasion(occ)}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                    occasion === occ
                      ? 'bg-purple-600 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {occ}
                </button>
              ))}
            </div>
          </div>

          {/* Time of day */}
          <div>
            <label className="flex items-center gap-1.5 text-sm font-medium text-gray-700 mb-2">
              <span>🕐</span> Time of Day
            </label>
            <div className="grid grid-cols-4 gap-2">
              {TIMES.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTimeOfDay(t)}
                  className={`py-2 rounded-lg text-sm font-medium transition-colors ${
                    timeOfDay === t
                      ? 'bg-purple-600 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={generating || weatherLoading}
              className="flex-1 py-2.5 bg-purple-600 text-white rounded-lg text-sm font-medium hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
            >
              {generating ? (
                <>
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                  </svg>
                  Generating…
                </>
              ) : (
                '✨ Generate'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
