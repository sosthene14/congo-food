import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Modal, message } from 'antd';
import { Dish } from '../../../types/dish';
import { useDishStore } from '../../../store/useDishStore';
import { useCategoryStore } from '../../../store/useCategoryStore';
import { AddDishModal } from './AddDishModal';

// Interface pour un commentaire
interface Comment {
  id: string;
  userName: string;
  rating: number; // Note de 1 à 5
  comment: string;
  date: string; // Date au format ISO ou texte lisiable
}

// Données mockées pour les commentaires
const mockComments: Comment[] = [
  {
    id: '1',
    userName: 'Jean Dupont',
    rating: 4,
    comment: 'Excellent plat, la viande était tendre et savoureuse. Un peu cher cependant.',
    date: '2025-04-25T14:30:00Z',
  },
  {
    id: '2',
    userName: 'Marie Lefèvre',
    rating: 5,
    comment: 'Parfait ! Les saveurs sont bien équilibrées, je recommande vivement.',
    date: '2025-04-20T09:15:00Z',
  },
  {
    id: '3',
    userName: 'Ahmed Traoré',
    rating: 3,
    comment: 'Correct, mais la portion était un peu petite pour le prix.',
    date: '2025-04-15T18:45:00Z',
  },
];

// Interface for modal props
interface DishModalProps {
  isOpen: boolean;
  onClose: () => void;
  dish: Dish;
}

export const DishDetailModal = ({ isOpen, onClose, dish }: DishModalProps) => {
  const [activeTab, setActiveTab] = useState<'general' | 'nutrition' | 'ingredients' | 'allergens' | 'comments'>('general');
  const { deleteDish } = useDishStore();
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const cancelButtonRef = useRef<HTMLButtonElement>(null);


  // Calculer la note moyenne des commentaires
  const averageRating =
    mockComments.length > 0
      ? (mockComments.reduce((sum, comment) => sum + comment.rating, 0) / mockComments.length).toFixed(1)
      : 'N/A';

  // Format price function
  const formatPrice = (dish: Dish) => {
    if (dish.multiPrice && dish.multiPrice.length > 0) {
      return dish.multiPrice
        .map((size) =>
          `${size.name}: ${new Intl.NumberFormat('fr-FR', {
            style: 'currency',
            currency: 'XOF',
          }).format(size.price)}`
        )
        .join(', ');
    }
    if (dish.price !== undefined && dish.price > 0) {
      return new Intl.NumberFormat('fr-FR', {
        style: 'currency',
        currency: 'XOF',
      }).format(dish.price);
    }
    return 'N/A';
  };

  const handleDelete = async () => {
    try {
      await deleteDish(dish.id);
      setIsDeleteConfirmOpen(false);
        message.success(`Plat "${dish.name}" supprimé avec succès.`);
      
      onClose();
    } catch (error) {
      message.error('Erreur lors de la suppression du plat');
      console.error(error);
    }
  };

  const { categories } = useCategoryStore();

  // Fonction pour afficher les étoiles
  const renderStars = (rating: number) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <svg
          key={i}
          className={`w-5 h-5 ${i <= rating ? 'text-yellow-400' : 'text-gray-300'}`}
          fill="currentColor"
          viewBox="0 0 20 20"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.97a1 1 0 00.95.69h4.15c.969 0 1.371 1.24.588 1.81l-3.357 2.44a1 1 0 00-.364 1.118l1.287 3.97c.3.921-.755 1.688-1.54 1.118l-3.357-2.44a1 1 0 00-1.175 0l-3.357 2.44c-.784.57-1.84-.197-1.54-1.118l1.287-3.97a1 1 0 00-.364-1.118L2.734 9.397c-.783-.57-.38-1.81.588-1.81h4.15a1 1 0 00.95-.69l1.286-3.97z" />
        </svg>
      );
    }
    return stars;
  };

  return (
    <>
      <AddDishModal isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} dish={dish} />

      {/* Main Modal */}
      <Modal
        title={null}
        open={isOpen}
        onCancel={onClose}
        footer={null}
        width={'90%'}
        style={{ maxHeight: '90vh', overflowY: 'auto' }}
        centered
        styles={{
          body:{
            padding: 0,
          }
        }}
      >
        <div className="bg-white rounded-lg w-full max-h-[90vh] overflow-hidden">
          {/* Modal Header with background image */}
          <div
            className="relative h-64 bg-cover bg-center"
            style={{ backgroundImage: `url(${dish.imageUrl || '/placeholder-dish.jpg'})` }}
          >
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex flex-col justify-end p-6">
              <div className="flex justify-between items-end">
                <div>
                  <span className="bg-red-600 text-white px-3 py-1 rounded-full text-sm">
                    {categories?.find((i) => i.id === dish?.categoryId)?.name || 'Non catégorisé'}
                  </span>
                  <h2 className="text-3xl font-bold text-white mt-2">{dish.name}</h2>
                  <p className="text-white/80 line-clamp-2">{dish.description}</p>
                </div>
                <div className="flex space-x-2">
                  <span className="bg-white text-gray-800 px-4 py-2 rounded-lg font-bold max-w-xs truncate">
                    {formatPrice(dish)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Modal tabs */}
          <div className="border-b border-gray-200">
            <nav className="flex overflow-x-auto hide-scrollbar">
              {['general', 'ingredients', 'comments'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab as any)}
                  className={`px-6 py-4 text-sm font-medium whitespace-nowrap ${
                    activeTab === tab ? 'border-b-2 border-red-600 text-red-600' : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {tab === 'comments' ? 'Commentaires' : tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </nav>
          </div>

          {/* Modal content - scrollable */}
          <div className="p-6 overflow-y-auto max-h-[calc(90vh-400px)]">
            {/* General Info Tab */}
            {activeTab === 'general' && (
              <div className="space-y-6">
                <div className="flex flex-wrap gap-4">
                  {/* Difficulty */}
                  <div className="flex items-center bg-gray-50 p-4 rounded-lg">
                    <div className="mr-3 text-gray-500">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                        ></path>
                      </svg>
                    </div>
                 
                  </div>

                  {/* Health Score */}
                  <div className="flex items-center bg-gray-50 p-4 rounded-lg">
                    <div className="mr-3 text-gray-500">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                        ></path>
                      </svg>
                    </div>
                  
                  </div>

                  {/* Preparation Time */}
                  <div className="flex items-center bg-gray-50 p-4 rounded-lg">
                    <div className="mr-3 text-gray-500">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                      </svg>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Temps de préparation</p>
                      <p className="font-medium">{dish.preparationTime || 'N/A'} min</p>
                    </div>
                  </div>

                  {/* Order Count */}
                  <div className="flex items-center bg-gray-50 p-4 rounded-lg">
                    <div className="mr-3 text-gray-500">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                        ></path>
                      </svg>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Nombre de commandes</p>
                      <p className="font-medium">{dish.orderCount || 0}</p>
                    </div>
                  </div>
                </div>

                {/* Availability Status */}
                <div className="mt-6">
                  <h3 className="text-lg font-medium text-gray-900">Disponibilité</h3>
                  <div className="flex items-center mt-2">
                    <span
                      className={`inline-flex rounded-full h-3 w-3 ${dish.isAvailable ? 'bg-green-500' : 'bg-red-500'}`}
                    ></span>
                    <span className="ml-2 text-sm text-gray-700">
                      {dish.isAvailable ? 'Disponible' : 'Non disponible'}
                        {!dish.isAvailable && (<span className="text-green-500 font-semibold"> {dish.reason}</span>)}
                    </span>
                  </div>
                </div>

                {/* Certifications */}
                {dish.certifications && dish.certifications.length > 0 && (
                  <div className="mt-6">
                    <h3 className="text-lg font-medium text-gray-900">Certifications</h3>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {dish.certifications.map((cert, index) => (
                        <span key={index} className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm">
                          {cert}
                        </span>
                      ))}
                    </div>
                  </div>
                )}


                {/* Dates */}
                <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h3 className="text-sm font-medium text-gray-500">Créé le</h3>
                    <p className="mt-1">{dish.createdAt}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500">Mis à jour le</h3>
                    <p className="mt-1">{(dish.updatedAt)}</p>
                  </div>
           
                </div>
              </div>
            )}


            {/* Ingredients Tab */}
            {activeTab === 'ingredients' && (
              <div className="space-y-6">
                {dish.ingredients && dish.ingredients.length > 0 ? (
                  <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th
                            scope="col"
                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                          >
                            Nom
                          </th>
                      
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {dish.ingredients.map((ingredient, index) => {
                          // Find full ingredient info if available
                          return (
                            <tr key={index}>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex items-center">
                               
                                  <div>
                                    <div className="text-sm font-medium text-gray-900">{ingredient}</div>
                                  </div>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-12">
                    <svg
                      className="w-16 h-16 text-gray-300"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                      ></path>
                    </svg>
                    <p className="mt-4 text-gray-500">Aucun ingrédient listé pour ce plat.</p>
                  </div>
                )}

                {/* Customization Options */}
                {dish.customizationOptions && dish.customizationOptions.length > 0 && (
                  <div className="mt-8">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Options de personnalisation</h3>
                    <div className="space-y-6">
                      {dish.customizationOptions.map((option, index) => (
                        <div key={index} className="bg-gray-50 p-4 rounded-lg">
                          <div className="flex justify-between items-center mb-3">
                            <h4 className="text-md font-medium text-gray-900">{option.name}</h4>
                            {option.isRequired && (
                              <span className="bg-red-100 text-red-700 text-xs px-2 py-1 rounded">Obligatoire</span>
                            )}
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {option.options.map((opt, idx) => (
                              <div
                                key={idx}
                                className="flex justify-between items-center bg-white p-3 rounded border border-gray-200"
                              >
                                <span className="text-sm text-gray-700">{opt.name}</span>
                                {opt.price !== undefined && opt.price > 0 && (
                                  <span className="text-sm font-medium text-gray-900">+{formatPrice({ price: opt.price } as Dish)}</span>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

         

            {/* Comments Tab */}
            {activeTab === 'comments' && (
              <div className="space-y-6">
                {/* Average Rating */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="text-lg font-medium text-gray-900">Note moyenne</h3>
                  <div className="flex items-center mt-2">
                    <div className="flex">{renderStars(Math.round(parseFloat(averageRating)))}</div>
                    <span className="ml-2 text-sm font-medium text-gray-700">{averageRating} / 5</span>
                    <span className="ml-2 text-sm text-gray-500">({mockComments.length} avis)</span>
                  </div>
                </div>

                {/* Comments List */}
                {mockComments.length > 0 ? (
                  <div className="space-y-4">
                    {mockComments.map((comment) => (
                      <div key={comment.id} className="bg-white p-4 rounded-lg border border-gray-200">
                        <div className="flex justify-between items-center">
                          <div className="flex items-center">
                            <h4 className="text-sm font-medium text-gray-900">{comment.userName}</h4>
                            <div className="ml-2 flex">{renderStars(comment.rating)}</div>
                          </div>
                          <span className="text-xs text-gray-500">
                            {new Date(comment.date).toLocaleDateString('fr-FR', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                            })}
                          </span>
                        </div>
                        <p className="mt-2 text-sm text-gray-600">{comment.comment}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-12">
                    <svg
                      className="w-16 h-16 text-gray-300"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                      ></path>
                    </svg>
                    <p className="mt-4 text-gray-500">Aucun commentaire pour ce plat pour le moment.</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Modal Footer */}
          <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex justify-end space-x-3">
            <button
              onClick={() => setIsEditOpen(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-xl shadow hover:bg-blue-700 transition duration-200"
            >
              Modifier
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-300 text-gray-800 rounded-xl shadow hover:bg-gray-400 transition duration-200"
            >
              Fermer
            </button>
            <button
              onClick={() => setIsDeleteConfirmOpen(true)}
              className="px-4 py-2 bg-red-600 text-white rounded-xl shadow hover:bg-red-700 transition duration-200"
            >
              Supprimer
            </button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        title="Confirmer la suppression"
        open={isDeleteConfirmOpen}
        onCancel={() => setIsDeleteConfirmOpen(false)}
        footer={null}
        width={448}
        centered
      >
        <div className="p-6">
          <p className="text-sm text-gray-600">
            Voulez-vous vraiment supprimer <strong>{dish.name}</strong> ? Cette action est irréversible.
          </p>
          <div className="mt-4 flex justify-end gap-3">
            <motion.button
              type="button"
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setIsDeleteConfirmOpen(false)}
              ref={cancelButtonRef}
              aria-label="Annuler la suppression"
            >
              Annuler
            </motion.button>
            <motion.button
              type="button"
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleDelete}
              aria-label="Confirmer la suppression"
            >
              Supprimer
            </motion.button>
          </div>
        </div>
      </Modal>
    </>
  );
};