'use strict';

const { seedDatabase } = require('../seed');

module.exports = {
  async up() {
    await seedDatabase({ onlyIfEmpty: false });
  },
  async down(queryInterface) {
    await queryInterface.bulkDelete('offer_buses', null, {});
    await queryInterface.bulkDelete('offers', null, {});
    await queryInterface.bulkDelete('bus_pricing', null, {});
    await queryInterface.bulkDelete('bus_facilities', null, {});
    await queryInterface.bulkDelete('bus_images', null, {});
    await queryInterface.bulkDelete('buses', null, {});
  },
};
