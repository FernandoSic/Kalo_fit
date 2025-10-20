'use strict';

module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.bulkInsert('Users', [{
      name: 'System Data',
      email: 'system@kalo.fit',
      hashPassword: 'no-password-required',
      isConfirmed: true,
      createdAt: new Date(),
      updatedAt: new Date()
    }], {});
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Users', { email: 'system@kalo.fit' });
  }
};
