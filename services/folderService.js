import api from "./api";

const createFolder = async (name, category) => {
  const response = await api.post("/folders", { name, category });
  return response.data;
};

const getFoldersByCategory = async (category) => {
  const response = await api.get(
    `/folders/category/${encodeURIComponent(category)}`
  );
  return response.data;
};

const renameFolder = async (id, name) => {
  const response = await api.put(`/folders/${id}`, { name });
  return response.data;
};

const deleteFolder = async (id) => {
  const response = await api.delete(`/folders/${id}`);
  return response.data;
};

const folderService = {
  createFolder,
  getFoldersByCategory,
  renameFolder,
  deleteFolder,
};

export default folderService;
