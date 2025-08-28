import React, { useRef } from 'react';
import type { Person } from '../types';
import { SparklesIcon, PlusIcon, CameraIcon } from './icons';
import PromptSuggestions from './PromptSuggestions';

interface PersonSelectorProps {
  people: Person[];
  selectedPeople: Person[];
  onSelectPerson: (person: Person) => void;
  onSubmit: () => void;
  onAddPersonClick: () => void;
  onAddPhoto: (personId: string, file: File) => void;
  isLoading: boolean;
  isReady: boolean;
  customPrompt: string;
  onCustomPromptChange: (prompt: string) => void;
  promptSuggestions: string[];
  isFetchingSuggestions: boolean;
}

const PersonCard: React.FC<{
  person: Person;
  isSelected: boolean;
  onClick: () => void;
  onAddPhoto: (file: File) => void;
  disabled: boolean;
}> = ({ person, isSelected, onClick, onAddPhoto, disabled }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAddPhotoClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onAddPhoto(file);
    }
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        relative group flex flex-col items-center p-2 rounded-lg border-2 transition-all duration-200 transform 
        focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500
        ${isSelected
          ? 'border-blue-500 bg-blue-50 shadow-md'
          : 'border-gray-200 bg-white hover:border-blue-400 hover:shadow-sm'
        }
        disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none
      `}
      aria-pressed={isSelected}
    >
      <div className="relative">
        <img
          src={person.avatarUrls[0]}
          alt={person.name}
          className="w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover border-2 border-white shadow-sm"
        />
        <button
          onClick={handleAddPhotoClick}
          className="absolute bottom-0 right-0 bg-white/80 backdrop-blur-sm rounded-full p-1 text-gray-600 hover:text-blue-600 hover:bg-white transition-all opacity-0 group-hover:opacity-100 focus:opacity-100"
          aria-label={`Add photo for ${person.name}`}
          title={`Add photo for ${person.name}`}
          disabled={disabled}
        >
          <CameraIcon className="w-5 h-5" />
        </button>
        <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
            accept="image/png, image/jpeg, image/webp"
            disabled={disabled}
        />
      </div>
      <span className="mt-2 text-sm text-center font-medium text-gray-700 truncate w-full">
        {person.name}
      </span>
    </button>
  );
};

const PersonSelector: React.FC<PersonSelectorProps> = ({
  people,
  selectedPeople,
  onSelectPerson,
  onSubmit,
  onAddPersonClick,
  onAddPhoto,
  isLoading,
  isReady,
  customPrompt,
  onCustomPromptChange,
  promptSuggestions,
  isFetchingSuggestions,
}) => {
  const isButtonDisabled = isLoading || !isReady || selectedPeople.length === 0;

  return (
    <div className="w-full flex flex-col gap-4">
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 sm:gap-4">
        {people.map((person) => (
          <PersonCard
            key={person.id}
            person={person}
            isSelected={selectedPeople.some(p => p.id === person.id)}
            onClick={() => onSelectPerson(person)}
            onAddPhoto={(file) => onAddPhoto(person.id, file)}
            disabled={isLoading}
          />
        ))}
         <button
            onClick={onAddPersonClick}
            disabled={isLoading}
            className="flex flex-col items-center justify-center p-2 rounded-lg border-2 border-dashed border-gray-300 text-gray-500 hover:border-blue-400 hover:text-blue-500 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Add new person"
        >
            <PlusIcon className="w-10 h-10" />
            <span className="mt-2 text-sm text-center font-medium">
                Add New
            </span>
        </button>
      </div>
      
      <div className="space-y-3">
        {(isFetchingSuggestions || promptSuggestions.length > 0) && isReady && (
            <PromptSuggestions 
                suggestions={promptSuggestions}
                isLoading={isFetchingSuggestions}
                onSuggestionClick={onCustomPromptChange}
            />
        )}
        <div>
          <label htmlFor="custom-prompt" className="text-sm font-medium text-gray-700">
            Placement Instructions (Optional)
          </label>
          <input
              type="text"
              id="custom-prompt"
              value={customPrompt}
              onChange={(e) => onCustomPromptChange(e.target.value)}
              placeholder="e.g., 'Place them sitting on the bench'"
              className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
              disabled={isLoading || !isReady}
          />
        </div>
      </div>

      <button
        onClick={onSubmit}
        disabled={isButtonDisabled}
        className="w-full flex items-center justify-center gap-2 px-6 py-3 text-white font-semibold bg-blue-600 rounded-lg shadow-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-300 disabled:bg-gray-400 disabled:cursor-not-allowed transform hover:scale-105 disabled:transform-none"
      >
        <SparklesIcon className="w-5 h-5" />
        {isLoading ? 'Creating Magic...' : 'Generate Postcard'}
      </button>
    </div>
  );
};

export default PersonSelector;
