import api from "./api";

const getClothes = async () => {
  const response = await api.get("/clothes");
  return response.data;
};

const getClothesByCategory = async (category) => {
  const response = await api.get(
    `/clothes/category/${encodeURIComponent(category)}`
  );

  return response.data;
};

const getClothesByFolder = async (folderId) => {
  const response = await api.get(`/clothes/folder/${folderId}`);
  return response.data;
};

const addClothes = async (formData) => {
  const response = await api.post("/clothes", formData);
  return response.data;
};

const deleteClothes = async (id) => {
  const response = await api.delete(`/clothes/${id}`);
  return response.data;
};

const updateClothes = async (id, formData) => {
  const response = await api.put(`/clothes/${id}`, formData);
  return response.data;
};

const clothesService = {
  getClothes,
  getClothesByCategory,
  getClothesByFolder,
  addClothes,
  deleteClothes,
  updateClothes,
};

export default clothesService;
