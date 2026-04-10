import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 120000, // 2 min for AI processing
});

/**
 * Analyze resume against a job description
 * @param {File} file - PDF or DOCX file
 * @param {string} jobDescription - Job description text
 * @param {function} onUploadProgress - Progress callback
 */
export const analyzeResume = async (file, jobDescription, onUploadProgress) => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('jobDescription', jobDescription);

  const response = await api.post('/analyze-resume', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress,
  });

  return response.data;
};

/**
 * Fetch all past analyses
 */
export const getAnalyses = async () => {
  const response = await api.get('/analyses');
  return response.data;
};