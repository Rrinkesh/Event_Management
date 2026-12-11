import api from './api';

export async function downloadFile(url, filename) {
  const { data } = await api.get(url, { responseType: 'blob' });
  const objectUrl = URL.createObjectURL(data);

  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(objectUrl);
}
