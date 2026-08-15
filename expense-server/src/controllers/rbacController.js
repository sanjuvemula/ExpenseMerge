const bcrypt = require('bcryptjs');
const rbacDao = require("../dao/rbacDao");
const { generateTemporaryPassword } = require("../services/utility/passwordUtil");
const emailService = require('../services/emailService');
const { USER_ROLES, ADMIN_ROLE } = require('../services/utility/userRoles');

const rbacController = {
    create: async (request, response) => {
        try {
            const adminUser = request.user;
            const { name, email, role } = request.body;

            if (!name || !email) {
                return response.status(400).json({
                    message: 'Name and Email are required'
                });
            }

            if (!USER_ROLES.includes(role)) {
                return response.status(400).json({
                    message: 'Invalid role'
                });
            }

            const tempPassword = generateTemporaryPassword(8);
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(tempPassword, salt);

            const user = await rbacDao.create(
                email, name, role, hashedPassword, adminUser.adminId || adminUser._id
            );

            try {
                await emailService.send(
                    email, 'Temporary Password',
                    `Your temporary password is: ${tempPassword}`
                );
            } catch (error) {
                // Let the create user call succeed even though sending email
                // failed. We can offer re-trigger sending temporary password
                // functionality to the admins.
                console.log(`Error sending email, temporary password is ${tempPassword}`, error);
            }

            return response.status(200).json({
                message: 'User created!',
                user: user
            });
        } catch (error) {
            // Duplicate key error from Mongo when the email already exists.
            if (error.code === 11000) {
                return response.status(400).json({
                    message: 'User with the email already exist'
                });
            }
            console.log(error);
            response.status(500).json({ message: 'Internal server error' });
        }
    },

    update: async (request, response) => {
        try {
            const { name, role, userId } = request.body;

            if (!USER_ROLES.includes(role)) {
                return response.status(400).json({
                    message: 'Invalid role'
                });
            }

            const user = await rbacDao.update(userId, name, role);
            if (!user) {
                return response.status(404).json({ message: 'User not found' });
            }

            return response.status(200).json({
                message: 'User updated!',
                user: user
            });
        } catch (error) {
            console.log(error);
            response.status(500).json({ message: 'Internal server error' });
        }
    },

    delete: async (request, response) => {
        try {
            const { userId } = request.body;

            // An admin must not be able to delete their own account through
            // the team management screen.
            if (String(userId) === String(request.user._id)) {
                return response.status(400).json({
                    message: 'You cannot delete your own account'
                });
            }

            const user = await rbacDao.delete(userId);
            if (!user) {
                return response.status(404).json({ message: 'User not found' });
            }

            return response.status(200).json({
                message: 'User deleted!'
            });
        } catch (error) {
            console.log(error);
            response.status(500).json({ message: 'Internal server error' });
        }
    },

    getAllUsers: async (request, response) => {
        try {
            // Older tokens don't carry adminId, fall back to the user's own id
            // so admins still see the team they own.
            const adminId = request.user.adminId || request.user._id;

            // Mongoose strips undefined values from a query, which would turn
            // this into "find every user". Reject instead and make them re-login.
            if (!adminId) {
                return response.status(401).json({
                    message: 'Session is outdated, please login again'
                });
            }

            const users = await rbacDao.getUsersByAdminId(adminId);
            return response.status(200).json({
                users: users
            });
        } catch (error) {
            console.log(error);
            response.status(500).json({ message: 'Internal server error' });
        }
    }
};

module.exports = rbacController;
