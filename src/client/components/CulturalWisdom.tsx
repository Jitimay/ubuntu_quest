import { useState, useEffect } from 'react';
import culturalContent from '../../shared/data/cultural-content.json';

export const CulturalWisdom = () => {
  const [currentProverb, setCurrentProverb] = useState(culturalContent.kirundi_proverbs[0] || null);
  const [currentValue, setCurrentValue] = useState(culturalContent.cultural_values[0] || null);
  const [showKirundi, setShowKirundi] = useState(false);

  useEffect(() => {
    // Rotate proverb daily
    const today = new Date().getDate();

    if (culturalContent.kirundi_proverbs.length > 0) {
      const proverbIndex = today % culturalContent.kirundi_proverbs.length;
      const selectedProverb = culturalContent.kirundi_proverbs[proverbIndex];
      if (selectedProverb) {
        setCurrentProverb(selectedProverb);
      }
    }

    if (culturalContent.cultural_values.length > 0) {
      const valueIndex = today % culturalContent.cultural_values.length;
      const selectedValue = culturalContent.cultural_values[valueIndex];
      if (selectedValue) {
        setCurrentValue(selectedValue);
      }
    }
  }, []);

  // Fallback content if no data is available
  if (!currentProverb && !currentValue) {
    return (
      <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl p-6 mb-6 border border-amber-200">
        <h3 className="text-lg font-bold text-amber-900 mb-4 flex items-center">
          <span className="mr-2">🌟</span>
          Ubuntu Wisdom
        </h3>
        <p className="text-amber-700 text-center italic">
          "I am because we are" - Ubuntu Philosophy
        </p>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl p-6 mb-6 border border-amber-200">
      <h3 className="text-lg font-bold text-amber-900 mb-4 flex items-center">
        <span className="mr-2">🌟</span>
        Daily Ubuntu Wisdom
      </h3>

      {/* Ubuntu Wisdom */}
      {currentProverb && (
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-semibold text-amber-900">Ubuntu Proverb</h4>
            <button
              onClick={() => setShowKirundi(!showKirundi)}
              className="text-xs text-amber-700 hover:text-amber-900 underline"
            >
              {showKirundi ? 'Hide Kirundi' : 'Show Kirundi'}
            </button>
          </div>

          {showKirundi && (
            <div className="text-amber-800 font-medium mb-1 italic">
              "{currentProverb.kirundi}"
            </div>
          )}

          <div className="text-amber-700 text-sm mb-2 font-medium">
            "{currentProverb.english}"
          </div>
          <div className="text-amber-600 text-sm">
            {currentProverb.meaning}
          </div>
        </div>
      )}

      {/* Cultural Value */}
      {currentValue && (
        <div className="border-t border-amber-200 pt-4">
          <div className="flex items-start space-x-3">
            <div className="text-2xl">🏛️</div>
            <div>
              <h4 className="font-semibold text-amber-900 mb-1">{currentValue.value}</h4>
              <p className="text-amber-700 text-sm mb-2">{currentValue.description}</p>
              <p className="text-amber-600 text-xs italic">
                Application: {currentValue.application}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};