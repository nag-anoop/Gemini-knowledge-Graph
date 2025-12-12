
/**
 * A utility for retrying an async function with exponential backoff.
 * This is useful for handling API rate limits (HTTP 429).
 * 
 * @param fn The async function to execute.
 * @param retries The number of retries left.
 * @param delay The delay in ms before the next retry.
 * @returns The result of the async function.
 */
export const callWithRetry = async <T>(fn: () => Promise<T>, retries = 3, delay = 2000): Promise<T> => {
  try {
    return await fn();
  } catch (error: any) {
    // Check for 429 or "RESOURCE_EXHAUSTED" which indicate rate limiting
    if (retries > 0 && (
        error?.status === 429 || 
        error?.code === 429 || 
        error?.message?.includes('429') || 
        error?.message?.includes('RESOURCE_EXHAUSTED')
    )) {
      console.warn(`Rate limit hit (429). Retrying in ${delay}ms... (${retries} retries left)`);
      // Wait for the delay period
      await new Promise(resolve => setTimeout(resolve, delay));
      // Recursively call with one less retry and doubled delay (exponential backoff)
      return callWithRetry(fn, retries - 1, delay * 2); 
    }
    // If it's not a rate limit error or retries are exhausted, throw the error
    throw error;
  }
};
