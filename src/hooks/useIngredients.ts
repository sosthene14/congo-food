import api from "../services/api";

export const useIngredients = () => {

   const getIngredients=  async () => {
          const response = await api.get('/ingredients');

          console.log(response.data)

        }
    return {
      getIngredients
    };
};