import api from "./api";

const createItemShare = async (clothesId) => {
  const response = await api.post(`/shares/item/${clothesId}`);
  return response.data;
};

const createFolderShare = async (folderId) => {
  const response = await api.post(`/shares/folder/${folderId}`);
  return response.data;
};

const revokeShare = async (shareId) => {
  const response = await api.delete(`/shares/${shareId}`);
  return response.data;
};

const getSharedContent = async (token) => {
  const response = await api.get(`/shares/${token}`);
  return response.data;
};

// Builds the public API link using the existing Axios base URL.
const getShareUrl = (token) => {
  const baseURL = api.defaults.baseURL.replace(/\/$/, "");
  return `${baseURL}/shares/${token}`;
};

const shareService = {
  createItemShare,
  createFolderShare,
  revokeShare,
  getSharedContent,
  getShareUrl,
};

export default shareService;
