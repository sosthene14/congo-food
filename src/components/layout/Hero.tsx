import { useState } from 'react';
import Select from 'react-select';
import { Search, MapPin, PackageCheck } from 'lucide-react';

import images from '../../assets/images/image';



const Hero = () => {
  // Options pour le sélecteur de mode de livraison
  const deliveryOptions = [
    { value: 'delivery', label: 'Livraison à domicile' },
    { value: 'pickup', label: 'À emporter' }
  ];

  const [deliveryMethod, setDeliveryMethod] = useState(deliveryOptions[0]);
  const [address, setAddress] = useState('');

  // Styles personnalisés pour React Select
interface CustomSelectStyles {
    control: (base: React.CSSProperties) => React.CSSProperties;
    option: (base: React.CSSProperties, state: { isFocused: boolean; isSelected: boolean }) => React.CSSProperties;
    singleValue: (base: React.CSSProperties) => React.CSSProperties;
    placeholder: (base: React.CSSProperties) => React.CSSProperties;
    indicatorSeparator: () => React.CSSProperties;
}

const customSelectStyles: CustomSelectStyles = {
    control: (base) => ({
        ...base,
        borderRadius: '0.5rem',
        borderColor: '#e5e7eb',
        boxShadow: 'none',
        '&:hover': {
            borderColor: '#f97316'
        },
        padding: '0.25rem',
        minHeight: '48px'
    }),
    option: (base, { isFocused, isSelected }) => ({
        ...base,
        backgroundColor: isSelected ? '#f97316' : isFocused ? '#ffedd5' : "white",
        color: isSelected ? 'white' : '#374151',
        '&:active': {
            backgroundColor: '#f97316'
        }
    }),
    singleValue: (base) => ({
        ...base,
        color: '#374151'
    }),
    placeholder: (base) => ({
        ...base,
        color: '#9ca3af'
    }),
    indicatorSeparator: () => ({
        display: 'none'
    })
};

  const handleSearch = () => {
    // Fonction pour gérer la recherche des restaurants
    console.log("Recherche avec:", { deliveryMethod, address });
  };

  return (
    <div className="relative overflow-hidden">
      {/* Images de fond stylisées */}
      <div className="absolute inset-0 z-0">
        <div className="grid grid-cols-2 md:grid-cols-4 h-full">
          <div className="bg-cover bg-center opacity-50" style={{ backgroundImage: `url(${images[0].src })` }}></div>
          <div className="bg-cover bg-center opacity-50" style={{ backgroundImage: `url(${images[1].src })` }}></div>
          <div className="hidden md:block bg-cover bg-center opacity-50" style={{ backgroundImage: `url(${images[2].src })` }}></div>
            <div className="hidden md:block bg-cover bg-center opacity-50" style={{ backgroundImage: `url(${images[3].src })` }}></div>
        </div>
      </div>
      
      {/* Overlay pour assurer la lisibilité du texte */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/60 to-black/70 z-0"></div>

      {/* Contenu principal du Hero */}
      <div className="relative z-10 py-16 px-4 md:py-32">
        <div className="container mx-auto max-w-5xl">
          <div className="text-center mb-10">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6">
              La <span className="text-orange-500">gastronomie</span> locale,<br />
              livrée chez vous
            </h1>
            <p className="text-lg md:text-xl text-gray-200 max-w-2xl mx-auto">
              Découvrez les meilleurs restaurants de votre quartier. Des plats authentiques préparés avec passion, 
              de la cuisine traditionnelle aux saveurs exotiques.
            </p>
          </div>

          {/* Formulaire de recherche avec React Select */}
          <div className="bg-white p-5 md:p-8 rounded-xl shadow-xl max-w-3xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-8 gap-4 items-end">
              {/* Sélecteur de mode de livraison avec React Select */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mode de commande
                </label>
                <Select
                  options={deliveryOptions}
                  value={deliveryMethod}
                  onChange={(newValue) => newValue && setDeliveryMethod(newValue)}
                  styles={customSelectStyles}
                  isSearchable={false}
                  components={{
                    DropdownIndicator: () => <PackageCheck size={20} className="text-gray-400 mr-2" />
                  }}
                />
              </div>

              {/* Champ d'adresse */}
              <div className="md:col-span-5">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {deliveryMethod.value === 'delivery' ? 'Votre adresse de livraison' : 'Restaurants à proximité de'}
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3.5 text-gray-400" size={20} />
                  <input
                    type="text"
                    placeholder={deliveryMethod.value === 'delivery' 
                      ? 'Ex: 12 rue du Commerce, Paris' 
                      : 'Entrez votre localisation'}
                    className="w-full py-3 px-4 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                  />
                </div>
              </div>

              {/* Bouton de recherche */}
              <div className="md:col-span-1">
                <button 
                  onClick={handleSearch}
                  className="w-full bg-orange-500 hover:bg-orange-600 text-white font-medium py-3 px-4 rounded-lg transition duration-200 flex items-center justify-center"
                >
                  <Search size={20} />
                </button>
              </div>
            </div>

            {/* Tags populaires */}
            <div className="mt-6">
              <p className="text-sm text-gray-500 mb-2">Recherches populaires :</p>
              <div className="flex flex-wrap gap-2">
                <span className="bg-gray-100 text-gray-800 px-3 py-1 rounded-full text-sm hover:bg-orange-100 cursor-pointer">Pizza</span>
                <span className="bg-gray-100 text-gray-800 px-3 py-1 rounded-full text-sm hover:bg-orange-100 cursor-pointer">Sushi</span>
                <span className="bg-gray-100 text-gray-800 px-3 py-1 rounded-full text-sm hover:bg-orange-100 cursor-pointer">Burger</span>
                <span className="bg-gray-100 text-gray-800 px-3 py-1 rounded-full text-sm hover:bg-orange-100 cursor-pointer">Végétarien</span>
                <span className="bg-gray-100 text-gray-800 px-3 py-1 rounded-full text-sm hover:bg-orange-100 cursor-pointer">Fast-food</span>
              </div>
            </div>
          </div>

      
        </div>
      </div>
    </div>
  );
};

export default Hero;