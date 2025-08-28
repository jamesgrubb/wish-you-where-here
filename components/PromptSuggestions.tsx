import React from 'react';
import { SparklesIcon } from './icons';

interface PromptSuggestionsProps {
  suggestions: string[];
  onSuggestionClick: (suggestion: string) => void;
  isLoading: boolean;
}

const PromptSuggestions: React.FC<PromptSuggestionsProps> = ({ suggestions, onSuggestionClick, isLoading }) => {
  if (isLoading) {
    return (
      <div className="flex items-center gap-2 text-sm text-gray-500 animate-pulse">
        <SparklesIcon className="w-4 h-4" />
        <span>Getting ideas...</span>
      </div>
    );
  }

  if (suggestions.length === 0) {
    return null;
  }

  return (
    <div className="animate-fade-in">
      <p className="text-sm font-medium text-gray-700 mb-2">
        Need inspiration? Try one of these:
      </p>
      <div className="flex flex-wrap gap-2">
        {suggestions.map((suggestion, index) => (
          <button
            key={index}
            onClick={() => onSuggestionClick(suggestion)}
            className="px-3 py-1 bg-blue-100 text-blue-800 text-sm font-medium rounded-full hover:bg-blue-200 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-400"
            aria-label={`Use suggestion: ${suggestion}`}
          >
            {suggestion}
          </button>
        ))}
      </div>
    </div>
  );
};

export default PromptSuggestions;
