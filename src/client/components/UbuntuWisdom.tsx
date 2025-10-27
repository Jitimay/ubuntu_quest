import { useState, useEffect } from 'react';
import ubuntuWisdom from '../../shared/data/ubuntu-wisdom.json';

export const UbuntuWisdom = () => {
  const [currentPrinciple, setCurrentPrinciple] = useState(ubuntuWisdom.ubuntu_principles[0] || null);
  const [currentQuote, setCurrentQuote] = useState(ubuntuWisdom.wisdom_quotes[0] || null);
  const [currentReflection, setCurrentReflection] = useState(ubuntuWisdom.daily_reflections[0] || null);

  useEffect(() => {
    // Rotate content daily
    const today = new Date().getDate();
    
    if (ubuntuWisdom.ubuntu_principles.length > 0) {
      const principleIndex = today % ubuntuWisdom.ubuntu_principles.length;
      const selectedPrinciple = ubuntuWisdom.ubuntu_principles[principleIndex];
      if (selectedPrinciple) {
        setCurrentPrinciple(selectedPrinciple);
      }
    }
    
    if (ubuntuWisdom.wisdom_quotes.length > 0) {
      const quoteIndex = today % ubuntuWisdom.wisdom_quotes.length;
      const selectedQuote = ubuntuWisdom.wisdom_quotes[quoteIndex];
      if (selectedQuote) {
        setCurrentQuote(selectedQuote);
      }
    }
    
    if (ubuntuWisdom.daily_reflections.length > 0) {
      const reflectionIndex = today % ubuntuWisdom.daily_reflections.length;
      const selectedReflection = ubuntuWisdom.daily_reflections[reflectionIndex];
      if (selectedReflection) {
        setCurrentReflection(selectedReflection);
      }
    }
  }, []);

  // Fallback content if no data is available
  if (!currentPrinciple && !currentQuote && !currentReflection) {
    return (
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6 mb-6 border border-blue-200">
        <h3 className="text-lg font-bold text-blue-900 mb-4 flex items-center">
          <span className="mr-2">🌍</span>
          Ubuntu Wisdom
        </h3>
        <div className="text-center">
          <p className="text-blue-700 italic mb-2">
            "A person is a person through other people"
          </p>
          <p className="text-blue-600 text-sm">
            Your individual actions strengthen the entire Ubuntu community
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6 mb-6 border border-blue-200">
      <h3 className="text-lg font-bold text-blue-900 mb-4 flex items-center">
        <span className="mr-2">🌍</span>
        Daily Ubuntu Wisdom
      </h3>
      
      {/* Ubuntu Principle */}
      {currentPrinciple && (
        <div className="mb-4">
          <h4 className="font-semibold text-blue-900 mb-2">{currentPrinciple.principle}</h4>
          <p className="text-blue-700 text-sm mb-2">{currentPrinciple.description}</p>
          <div className="bg-white bg-opacity-50 rounded p-3">
            <p className="text-blue-600 text-sm mb-1">
              <strong>In the game:</strong> {currentPrinciple.application}
            </p>
            <p className="text-blue-600 text-sm">
              <strong>Example:</strong> {currentPrinciple.example}
            </p>
          </div>
        </div>
      )}

      {/* Daily Quote */}
      {currentQuote && (
        <div className="border-t border-blue-200 pt-4 mb-4">
          <div className="text-blue-800 font-medium italic mb-2">
            "{currentQuote.quote}"
          </div>
          <div className="text-blue-600 text-sm mb-1">
            — {currentQuote.source}
          </div>
          <div className="text-blue-600 text-sm">
            {currentQuote.meaning}
          </div>
        </div>
      )}

      {/* Daily Reflection */}
      {currentReflection && (
        <div className="border-t border-blue-200 pt-4">
          <div className="flex items-start space-x-3">
            <div className="text-2xl">🤔</div>
            <div>
              <h4 className="font-semibold text-blue-900 mb-1">Today's Reflection</h4>
              <p className="text-blue-700 text-sm mb-1 italic">"{currentReflection.question}"</p>
              <p className="text-blue-600 text-xs">
                {currentReflection.purpose}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};