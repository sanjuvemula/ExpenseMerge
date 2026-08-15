const permission = require('../services/utility/permissions');
const { ADMIN_ROLE } = require('../services/utility/userRoles');

const authorize = (requiredPermission) => {

    return (request, response, next) => {
        // AuthMiddleware must run before this middleware so that
        // we can have access to user object.
        const user = request.user;

        if (!user) {
            return response.status(401).json({ message: 'Unauthorized access' });
        }

        // Tokens issued before roles were introduced don't carry a role.
        // Treat those users as admins to stay backward compatible.
        const role = user.role || ADMIN_ROLE;

        const userPermissions = permission[role] || [];
        if (!userPermissions.includes(requiredPermission)) {
            return response.status(403).json({
                message: 'Forbidden: Insufficient Permissions'
            });
        }

        next();
    };
};

module.exports = authorize;
