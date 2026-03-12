
/**
 * API Validation Utilities
 * Enforces user ownership and authorization before API requests
 */

/**
 * Validates that the authenticated user owns the requested resource
 * @param {string} authenticatedUserId - Current authenticated user's ID
 * @param {string} requestedUserId - User ID being requested
 * @returns {boolean} True if ownership is valid
 */
export function validateUserOwnership(authenticatedUserId, requestedUserId) {
  if (!authenticatedUserId) {
    console.error('[Authorization] No authenticated user ID provided');
    return false;
  }

  if (!requestedUserId) {
    console.error('[Authorization] No requested user ID provided');
    return false;
  }

  const isValid = authenticatedUserId === requestedUserId;
  
  if (!isValid) {
    console.error('[Authorization] Unauthorized access attempt', {
      authenticatedUserId,
      requestedUserId,
      timestamp: new Date().toISOString()
    });
  }

  return isValid;
}

/**
 * Validates authorization before making API requests
 * @param {object} currentUser - Current authenticated user object
 * @param {string} resourceUserId - User ID of the resource owner
 * @returns {object} { authorized: boolean, error?: string }
 */
export function validateRequestAuthorization(currentUser, resourceUserId) {
  if (!currentUser || !currentUser.id) {
    return {
      authorized: false,
      error: 'You must be logged in to access this resource'
    };
  }

  if (!resourceUserId) {
    return {
      authorized: false,
      error: 'Resource owner cannot be determined'
    };
  }

  const isSuperadmin = currentUser.email === 'siggasistemas@gmail.com';
  
  if (isSuperadmin) {
    return { authorized: true };
  }

  if (currentUser.id !== resourceUserId) {
    console.error('[Authorization] Cross-user access denied', {
      currentUserId: currentUser.id,
      requestedUserId: resourceUserId,
      timestamp: new Date().toISOString()
    });

    return {
      authorized: false,
      error: 'You don\'t have permission to access this resource'
    };
  }

  return { authorized: true };
}

/**
 * Creates an authorization error object
 * @param {string} message - Error message
 * @returns {object} Standardized error object
 */
export function createAuthorizationError(message = 'Unauthorized access') {
  return {
    code: 'AUTHORIZATION_ERROR',
    message,
    status: 403
  };
}

/**
 * Validates that a perfil belongs to the current user
 * @param {string} currentUserId - Current user ID
 * @param {string} perfilUserId - Perfil's user_id
 * @returns {boolean} True if valid
 */
export function validatePerfilOwnership(currentUserId, perfilUserId) {
  if (!currentUserId || !perfilUserId) {
    console.error('[Authorization] Missing user IDs for perfil validation');
    return false;
  }

  const isValid = currentUserId === perfilUserId;

  if (!isValid) {
    console.error('[Authorization] Attempted access to another user\'s perfil', {
      currentUserId,
      perfilUserId,
      timestamp: new Date().toISOString()
    });
  }

  return isValid;
}
