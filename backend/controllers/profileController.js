const { Profile, User } = require("../models");
const logger = require("../config/logger");

module.exports = {
  // Get user profile
  async getProfile(req, res) {
    try {
      const userId = req.user.id;

      const profile = await Profile.findOne({
        where: { userId },
        include: [
          {
            model: User,
            as: "user",
            attributes: ['id', 'name', 'email']
          }
        ]
      });

      if (!profile) {
        return res.status(404).json({ message: "Profile not found" });
      }

      res.json(profile);
    } catch (error) {
      logger.error(`Error fetching profile: ${error.message}`);
      res.status(500).json({ error: "Internal server error" });
    }
  },

  // Update user profile
  async updateProfile(req, res) {
    try {
      const userId = req.user.id;
      const {
        name,
        dailyKcalGoal,
        dailyWaterGoal,
        birthDate,
        weight,
        height,
        gender,
        activityLevel
      } = req.body;

      // Si se subió una imagen, construir la URL pública
      let photoUrl = undefined;
      if (req.file) {
        // Asume que el servidor sirve /public como estático
        photoUrl = `/uploads/${req.file.filename}`;
      }

      // Update User name if provided
      if (name) {
        await User.update(
          { name },
          { where: { id: userId } }
        );
      }

      // Update or create Profile
      let profile = await Profile.findOne({ where: { userId } });

      const updateData = {
        dailyKcalGoal: dailyKcalGoal || (profile && profile.dailyKcalGoal),
        dailyWaterGoal: dailyWaterGoal || (profile && profile.dailyWaterGoal) || 3000,
        birthDate: birthDate || (profile && profile.birthDate),
        weight: weight || (profile && profile.weight),
        height: height || (profile && profile.height),
        gender: gender || (profile && profile.gender),
        activityLevel: activityLevel || (profile && profile.activityLevel),
      };
      if (photoUrl) updateData.photo = photoUrl;

      if (profile) {
        // Update existing profile
        await profile.update(updateData);
      } else {
        // Create new profile
        updateData.userId = userId;
        if (!updateData.dailyWaterGoal) updateData.dailyWaterGoal = 3000;
        profile = await Profile.create(updateData);
      }

      // Fetch updated profile with user data
      const updatedProfile = await Profile.findOne({
        where: { userId },
        include: [
          {
            model: User,
            as: "user",
            attributes: ['id', 'name', 'email']
          }
        ]
      });

      res.json(updatedProfile);
    } catch (error) {
      logger.error(`Error updating profile: ${error.message}`);
      const pg = error?.parent || {};
      res.status(400).json({
        message: error.message,
        code: pg.code,
        detail: pg.detail,
        constraint: pg.constraint,
      });
    }
  },
};
