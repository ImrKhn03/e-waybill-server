/**
 * Sanitize error messages for client responses
 * Logs full error server-side, returns safe messages to client
 */
export function sanitizeErrorForClient(error) {
  // Log full error details server-side for debugging
  console.error('Full error:', error);

  // Check for specific error patterns and return safe messages
  if (error.message?.includes('authentication failed')) {
    return 'E-way bill service authentication failed. Please contact support.';
  }

  if (error.message?.includes('Network error')) {
    return 'Unable to connect to E-way bill service. Please try again later.';
  }

  if (error.message?.includes('validation failed')) {
    return error.message; // Validation errors are safe to expose
  }

  // Generic fallback for unknown errors
  return 'E-way bill operation failed. Please contact support.';
}
