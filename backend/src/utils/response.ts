export const createResponse = <T>(
  success: boolean,
  message: string,
  data?: T,
  error?: any
) => ({
  success,
  message,
  ...(data && { data }),
  ...(error && { error }),
  timestamp: new Date().toISOString(),
});
