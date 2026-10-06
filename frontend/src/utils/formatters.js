/**
 * Format a role string into a title-cased badge/display label.
 */
export function formatRole(role) {
  if (!role) return '';
  const map = {
    student: 'Student Innovator',
    organization: 'Organization Partner',
    mentor: 'Industry Mentor',
    admin: 'Platform Admin',
  };
  return map[role.toLowerCase()] || role.charAt(0).toUpperCase() + role.slice(1);
}

/**
 * Extract clean, human-readable error messages from Axios / FastAPI error payloads.
 */
export function getErrorMessage(error, defaultMessage = 'An unexpected error occurred') {
  if (!error) return defaultMessage;

  if (error.response?.data?.detail) {
    const detail = error.response.data.detail;
    if (typeof detail === 'string') {
      return detail;
    }
    if (Array.isArray(detail)) {
      // Pydantic validation error array
      return detail.map((err) => err.msg || err.message).join(', ');
    }
  }

  if (error.message === 'Network Error') {
    return 'Unable to reach backend server. Please verify the API is running.';
  }

  return error.message || defaultMessage;
}
