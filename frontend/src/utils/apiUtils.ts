import type { AxiosResponse } from 'axios';

/**
 * Safely executes an API call only if the user is authenticated
 * @param apiCall - The API function to call
 * @param fallbackValue - The value to return if user is not authenticated
 * @returns The API response data or fallback value
 */
export const safeApiCall = async <T>(
  apiCall: () => Promise<AxiosResponse<T>>,
  fallbackValue: T
): Promise<T> => {
  // Check if user is authenticated by looking for token
  const token = localStorage.getItem('token');
  if (!token) {
    console.log('Skipping API call - user not authenticated');
    return fallbackValue;
  }

  try {
    const response = await apiCall();
    return response.data;
  } catch (error) {
    console.error('API call failed:', error);
    return fallbackValue;
  }
};

