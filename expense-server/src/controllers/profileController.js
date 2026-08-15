const userDao = require("../dao/userDao");

const profileController = {
    getUserInfo: async (request, response) => {
        try {
            const email = request.user.email;

            const user = await userDao.findByEmail(email);
            if (!user) {
                return response.status(404).json({ message: 'User not found' });
            }

            // Never send the password hash back to the client.
            const { password, ...safeUser } = user.toObject();

            return response.json({ user: safeUser });
        } catch (error) {
            console.log(error);
            return response.status(500).json({ message: 'Internal server error' });
        }
    },
};

module.exports = profileController;
