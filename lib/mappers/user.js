// mapeo de usuario del api al formato de la sesión local
export function mapUser(data) {
    const username = data.username || '';
    const initials = username.slice(0, 2).toUpperCase() || 'U';
    return {
        id: String(data.userId),
        userId: data.userId,
        username,
        email: data.email,
        role: String(data.role || 'user').toLowerCase(),
        createdAt: data.createdAt,
        initials,
        firstName: username,
        lastName: '',
        savedCount: 0,
    };
}

export function isModeratorRole(role) {
    return role === 'moderador' || role === 'admin';
}

export function isAdminRole(role) {
    return role === 'admin';
}

export function getPostAuthPath(user) {
    return isAdminRole(user?.role) ? '/admin/analytics' : '/home';
}

