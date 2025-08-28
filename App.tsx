import React, { useState } from 'react';
import ImageUploader from './components/ImageUploader';
import PostcardDisplay from './components/PostcardDisplay';
import Loader from './components/Loader';
import { addPersonToImage, describeImage, getSceneSuggestions } from './services/geminiService';
import type { ImageData, Person } from './types';
import { people as initialPeople } from './data/people';
import PersonSelector from './components/PersonSelector';
import { AddPersonModal } from './components/AddPersonModal';
import { fileToGenerativePart, imageDataToDataUrl, dataUrlToImageData } from './utils/fileUtils';

const App: React.FC = () => {
  const [image, setImage] = useState<ImageData | null>(null);
  const [people, setPeople] = useState<Person[]>(initialPeople);
  const [selectedPeople, setSelectedPeople] = useState<Person[]>([]);
  const [customPrompt, setCustomPrompt] = useState<string>('');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingMessage, setLoadingMessage] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [promptSuggestions, setPromptSuggestions] = useState<string[]>([]);
  const [isFetchingSuggestions, setIsFetchingSuggestions] = useState<boolean>(false);

  const handleImageUpload = async (imageData: ImageData) => {
    setImage(imageData);
    setGeneratedImage(null);
    setError(null);
    setPromptSuggestions([]);
    setIsFetchingSuggestions(true);
    try {
        const suggestions = await getSceneSuggestions(imageData);
        setPromptSuggestions(suggestions);
    } catch (err) {
        console.error("Failed to get prompt suggestions:", err);
        // Fail gracefully, don't show an error to the user for this feature
    } finally {
        setIsFetchingSuggestions(false);
    }
  };

  const handleSelectPerson = (person: Person) => {
    setSelectedPeople(prev =>
      prev.find(p => p.id === person.id)
        ? prev.filter(p => p.id !== person.id)
        : [...prev, person]
    );
  };

  const handleGenerate = async () => {
    if (!image || selectedPeople.length === 0) {
      setError('Please upload an image and select at least one person to add.');
      return;
    }
    setLoadingMessage(''); // Use default messages in Loader
    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);

    try {
      const personImagesData = selectedPeople.map(p => dataUrlToImageData(p.avatarUrls[0]));
      const personDescriptions = selectedPeople.map(p => p.description);
      const result = await addPersonToImage(image, personImagesData, personDescriptions, customPrompt);
      setGeneratedImage(result);
    } catch (err: any) {
        console.error("Generation failed:", err);
        let errorMessage = 'An unexpected error occurred while generating the image. Please try again.';

        if (err instanceof Error) {
          if (err.message.toLowerCase().includes('api key not valid')) {
            errorMessage = 'The application is not configured correctly. (Invalid API key)';
          } else if (err.message.includes('No image was generated')) {
            errorMessage = 'The model could not process this request, possibly due to safety filters. Please try a different image or person.';
          } else {
            errorMessage = 'Image processing failed. Please try a different photo or try again later.';
          }
        }
        
        setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleReset = () => {
    setImage(null);
    setSelectedPeople([]);
    setGeneratedImage(null);
    setError(null);
    setIsLoading(false);
    setCustomPrompt('');
    setPromptSuggestions([]);
  }

  const handleAddPhoto = async (personId: string, file: File) => {
    setLoadingMessage('Analyzing new photo...');
    setIsLoading(true);
    try {
      const imageData = await fileToGenerativePart(file);
      const newDescription = await describeImage(imageData);
      
      setPeople(prevPeople => prevPeople.map(p => {
        if (p.id === personId) {
          return {
            ...p,
            avatarUrls: [...p.avatarUrls, imageDataToDataUrl(imageData)],
            description: `${p.description}. Additional details: ${newDescription}`
          };
        }
        return p;
      }));
    } catch (err) {
      console.error("Failed to add photo:", err);
      setError("Could not analyze the new photo. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveNewPerson = async (data: { name: string; description: string; imageFile: File }) => {
    setLoadingMessage('Creating new person...');
    setIsLoading(true);
    setIsModalOpen(false);
    try {
      const imageData = await fileToGenerativePart(data.imageFile);
      const aiDescription = await describeImage(imageData);
      const combinedDescription = `${data.description}. ${aiDescription}`;

      const newPerson: Person = {
        id: new Date().toISOString(),
        name: data.name,
        description: combinedDescription,
        avatarUrls: [imageDataToDataUrl(imageData)],
      };

      setPeople(prevPeople => [...prevPeople, newPerson]);
    } catch (err) {
      console.error("Failed to create person:", err);
      setError("Could not create the new person. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };


  return (
    <>
      <div className="min-h-screen bg-gray-100 text-gray-800" style={{ backgroundImage: `url('https://picsum.photos/seed/holidaybg/1920/1080')`, backgroundSize: 'cover', backgroundPosition: 'center', backgroundAttachment: 'fixed' }}>
        <div className="min-h-screen bg-white bg-opacity-80 backdrop-blur-md flex flex-col items-center p-4 sm:p-6 lg:p-8">
          {isLoading && <Loader message={loadingMessage} />}
          <main className="w-full max-w-5xl mx-auto flex flex-col lg:flex-row gap-8 lg:gap-12 items-start justify-center mt-8">

            {/* Left Column: Input */}
            <div className="w-full lg:w-1/2 bg-white/70 backdrop-blur-lg p-6 sm:p-8 rounded-2xl shadow-lg border border-gray-200 flex flex-col gap-6">
              <div className="text-center">
                <h1 className="text-3xl sm:text-4xl font-bold text-gray-800">Wish You Were Here</h1>
                <p className="mt-2 text-gray-600">Add anyone to your holiday photos in seconds!</p>
              </div>
              
              <div className="space-y-2">
                  <h2 className="text-lg font-semibold text-gray-700">1. Upload your photo</h2>
                  <ImageUploader onImageUpload={handleImageUpload} disabled={isLoading} />
              </div>

              <div className="space-y-2">
                  <h2 className="text-lg font-semibold text-gray-700">2. Choose or add friends</h2>
                  <PersonSelector 
                      people={people}
                      selectedPeople={selectedPeople}
                      onSelectPerson={handleSelectPerson}
                      onSubmit={handleGenerate}
                      onAddPersonClick={() => setIsModalOpen(true)}
                      onAddPhoto={handleAddPhoto}
                      isLoading={isLoading}
                      isReady={!!image}
                      customPrompt={customPrompt}
                      onCustomPromptChange={setCustomPrompt}
                      promptSuggestions={promptSuggestions}
                      isFetchingSuggestions={isFetchingSuggestions}
                  />
              </div>
              {error && (
                  <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-md" role="alert">
                      <p className="font-bold">Oh no!</p>
                      <p>{error}</p>
                  </div>
              )}
            </div>
            
            {/* Right Column: Output */}
            <div className="w-full lg:w-1/2 flex flex-col items-center justify-center">
              {generatedImage ? (
                  <div className="w-full flex flex-col gap-4">
                      <PostcardDisplay imageSrc={generatedImage} />
                      <button 
                          onClick={handleReset}
                          className="mt-4 px-6 py-2 text-gray-600 font-semibold bg-gray-200 rounded-lg shadow-sm hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400 transition-all duration-300"
                      >
                          Create Another
                      </button>
                  </div>
              ) : (
                <div className="w-full h-full min-h-[400px] flex items-center justify-center bg-white/50 backdrop-blur-md border-2 border-dashed border-gray-300 rounded-2xl text-center p-8">
                  <div className="text-gray-500">
                      <h3 className="text-xl font-semibold">Your postcard will appear here</h3>
                      <p className="mt-2">Follow the steps to create your magical memory.</p>
                  </div>
                </div>
              )}
            </div>
          </main>
          <footer className="w-full text-center mt-auto py-4 text-white text-opacity-80 text-shadow">
            <p>Powered by Gemini API</p>
          </footer>
        </div>
      </div>
      <AddPersonModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveNewPerson}
      />
    </>
  );
};

export default App;
