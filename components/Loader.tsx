import React from 'react';

const defaultMessages = [
  "Painting them into the picture...",
  "Finding the perfect spot...",
  "Adjusting the lighting...",
  "Making memories together...",
  "Sending holiday vibes...",
  "It's almost postcard-perfect...",
];

interface LoaderProps {
    message?: string;
}

const Loader: React.FC<LoaderProps> = ({ message: customMessage }) => {
  const [message, setMessage] = React.useState(customMessage || defaultMessages[0]);

  React.useEffect(() => {
    if (customMessage) {
        setMessage(customMessage);
        return;
    }

    setMessage(defaultMessages[0]);
    const intervalId = setInterval(() => {
      setMessage(defaultMessages[Math.floor(Math.random() * defaultMessages.length)]);
    }, 2500);

    return () => clearInterval(intervalId);
  }, [customMessage]);

  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-75 flex flex-col items-center justify-center z-50 backdrop-blur-sm">
      <div className="w-16 h-16 border-4 border-t-4 border-t-blue-500 border-gray-200 rounded-full animate-spin"></div>
      <p className="text-white text-xl mt-4 font-medium">{message}</p>
    </div>
  );
};

export default Loader;
