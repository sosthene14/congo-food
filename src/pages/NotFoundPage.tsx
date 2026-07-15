import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const NotFoundPage: React.FC = () => {
  const [showVideo, setShowVideo] = useState(false);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 px-4">
      <div className="text-center max-w-2xl">
        <h1 className="text-orange-500 text-9xl font-bold mb-4">404</h1>
        <h2 className="text-4xl font-bold text-gray-800 mb-8">Page introuvable</h2>
        
        <div className="mb-8">
          <p className="text-gray-600 mb-2">
            La page que vous recherchez n'existe pas ou a été déplacée.
          </p>
          <p className="text-gray-600">
            Vérifiez l'URL ou choisissez votre prochaine destination.
          </p>
        </div>
        
        <div className="flex flex-col md:flex-row gap-4 justify-center">
          <Link 
            to="/" 
            className="px-6 py-3 bg-orange-500 text-white font-semibold rounded-lg shadow-md hover:bg-orange-600 transition duration-300 ease-in-out transform hover:-translate-y-1"
          >
            Retour à l'accueil
          </Link>
          
          <button 
            onClick={() => setShowVideo(!showVideo)}
            className="px-6 py-3 bg-indigo-500 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-600 transition duration-300 ease-in-out transform hover:-translate-y-1"
          >
            {showVideo ? "Masquer le clip" : "Voir un clip de Niska"}
          </button>
        </div>
        
        {/* YouTube Video */}
        {showVideo && (
          <div className="mt-8 aspect-w-16 aspect-h-9 w-full">
            <div className="relative pt-56.25 w-full overflow-hidden rounded-lg shadow-xl">
              <iframe 
                className="absolute inset-0 w-full h-full"
                src="https://www.youtube.com/embed/sDs1joM2pKo?si=vbIDUJFGnZoyEuE" 
                title="Niska - Charo"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                allowFullScreen
              ></iframe>
            </div>
            <p className="mt-2 text-gray-500 text-sm italic">
              Un peu de musique pour oublier cette erreur 404 ?
            </p>
          </div>
        )}
      </div>
      
      {/* Restaurant illustration - hidden when video is shown */}
      {!showVideo && (
        <div className="mt-12">
          <svg width="200" height="120" viewBox="0 0 200 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M40,100 L160,100 C170,100 180,90 180,80 L180,40 C180,30 170,20 160,20 L40,20 C30,20 20,30 20,40 L20,80 C20,90 30,100 40,100 Z" fill="#FFF0E6" stroke="#ED8936" strokeWidth="3"/>
            <path d="M50,20 L50,100" stroke="#ED8936" strokeWidth="2" strokeDasharray="5,5"/>
            <path d="M150,20 L150,100" stroke="#ED8936" strokeWidth="2" strokeDasharray="5,5"/>
            <path d="M20,60 L180,60" stroke="#ED8936" strokeWidth="2"/>
            <circle cx="100" cy="60" r="15" fill="#ED8936"/>
            <path d="M95,55 L105,65 M105,55 L95,65" stroke="white" strokeWidth="2"/>
            <path d="M10,100 L190,100" stroke="#333" strokeWidth="3"/>
          </svg>
        </div>
      )}
      
      <p className="mt-8 text-gray-500 text-sm">
        Congo Resto | Le meilleur des restaurants congolais
      </p>
    </div>
  );
};

export default NotFoundPage;

