'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // 1. users
    await queryInterface.createTable('users', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      full_name: { type: Sequelize.STRING(120), allowNull: false },
      email: { type: Sequelize.STRING(160), allowNull: false, unique: true },
      phone: { type: Sequelize.STRING(20), allowNull: false },
      password_hash: { type: Sequelize.STRING(255), allowNull: false },
      role: { type: Sequelize.ENUM('customer', 'admin'), allowNull: false, defaultValue: 'customer' },
      is_active: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      reset_token_hash: { type: Sequelize.STRING(255), allowNull: true },
      reset_token_expires_at: { type: Sequelize.DATE, allowNull: true },
      last_login_at: { type: Sequelize.DATE, allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });

    // 2. customer_profiles
    await queryInterface.createTable('customer_profiles', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      user_id: { type: Sequelize.INTEGER, allowNull: false, unique: true, references: { model: 'users', key: 'id' }, onDelete: 'CASCADE' },
      address: { type: Sequelize.TEXT, allowNull: true },
      city: { type: Sequelize.STRING(100), allowNull: true },
      state: { type: Sequelize.STRING(100), allowNull: true, defaultValue: 'Tamil Nadu' },
      pincode: { type: Sequelize.STRING(10), allowNull: true },
      emergency_contact: { type: Sequelize.STRING(20), allowNull: true },
      driving_licence_no: { type: Sequelize.STRING(60), allowNull: true },
      date_of_birth: { type: Sequelize.DATEONLY, allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });

    // 3. admin_profiles
    await queryInterface.createTable('admin_profiles', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      user_id: { type: Sequelize.INTEGER, allowNull: false, unique: true, references: { model: 'users', key: 'id' }, onDelete: 'CASCADE' },
      designation: { type: Sequelize.STRING(100), allowNull: false, defaultValue: 'Operations Manager' },
      department: { type: Sequelize.STRING(100), allowNull: false, defaultValue: 'Fleet & Bookings' },
      is_super_admin: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });

    // 4. buses
    await queryInterface.createTable('buses', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      bus_code: { type: Sequelize.STRING(30), allowNull: false, unique: true },
      name: { type: Sequelize.STRING(150), allowNull: false },
      slug: { type: Sequelize.STRING(180), allowNull: false, unique: true },
      registration_number: { type: Sequelize.STRING(40), allowNull: false, unique: true },
      category: { type: Sequelize.STRING(80), allowNull: false },
      brand: { type: Sequelize.STRING(80), allowNull: true },
      model_year: { type: Sequelize.INTEGER, allowNull: true },
      seating_capacity: { type: Sequelize.INTEGER, allowNull: false },
      ac_type: { type: Sequelize.ENUM('AC', 'Non-AC'), allowNull: false },
      seat_type: { type: Sequelize.ENUM('Seater', 'Sleeper', 'Seater & Sleeper'), allowNull: false },
      fuel_type: { type: Sequelize.STRING(30), defaultValue: 'Diesel' },
      description: { type: Sequelize.TEXT, allowNull: true },
      main_image_url: { type: Sequelize.STRING(500), allowNull: false },
      main_image_public_id: { type: Sequelize.STRING(255), allowNull: true },
      availability_status: { type: Sequelize.ENUM('Available', 'Booked', 'Maintenance', 'Inactive'), allowNull: false, defaultValue: 'Available' },
      is_featured: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      base_location: { type: Sequelize.STRING(150), allowNull: false, defaultValue: 'Sempatti Bus Stand, Dindigul' },
      rating: { type: Sequelize.DECIMAL(3, 2), allowNull: false, defaultValue: 4.8 },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });

    // 5. bus_images
    await queryInterface.createTable('bus_images', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      bus_id: { type: Sequelize.INTEGER, allowNull: false, references: { model: 'buses', key: 'id' }, onDelete: 'CASCADE' },
      image_url: { type: Sequelize.STRING(500), allowNull: false },
      public_id: { type: Sequelize.STRING(255), allowNull: true },
      caption: { type: Sequelize.STRING(150), allowNull: true },
      is_primary: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      sort_order: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });

    // 6. bus_facilities
    await queryInterface.createTable('bus_facilities', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      bus_id: { type: Sequelize.INTEGER, allowNull: false, references: { model: 'buses', key: 'id' }, onDelete: 'CASCADE' },
      facility_name: { type: Sequelize.STRING(100), allowNull: false },
      icon_key: { type: Sequelize.STRING(60), allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });

    // 7. bus_pricing
    await queryInterface.createTable('bus_pricing', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      bus_id: { type: Sequelize.INTEGER, allowNull: false, references: { model: 'buses', key: 'id' }, onDelete: 'CASCADE' },
      pricing_type: { type: Sequelize.ENUM('one_day', 'two_day', 'three_day', 'weekly', 'custom'), allowNull: false },
      label: { type: Sequelize.STRING(100), allowNull: false },
      min_days: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 1 },
      max_days: { type: Sequelize.INTEGER, allowNull: true },
      original_price: { type: Sequelize.DECIMAL(10, 2), allowNull: false },
      offer_price: { type: Sequelize.DECIMAL(10, 2), allowNull: false },
      extra_day_rate: { type: Sequelize.DECIMAL(10, 2), allowNull: false, defaultValue: 0 },
      km_limit_per_day: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 250 },
      extra_km_charge: { type: Sequelize.DECIMAL(10, 2), allowNull: false, defaultValue: 18 },
      advance_amount: { type: Sequelize.DECIMAL(10, 2), allowNull: false, defaultValue: 1000 },
      security_deposit: { type: Sequelize.DECIMAL(10, 2), allowNull: false, defaultValue: 2000 },
      additional_deposit: { type: Sequelize.DECIMAL(10, 2), allowNull: false, defaultValue: 5000 },
      is_active: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      effective_from: { type: Sequelize.DATEONLY, allowNull: false },
      effective_to: { type: Sequelize.DATEONLY, allowNull: true },
      notes: { type: Sequelize.STRING(255), allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });

    // 8. offers
    await queryInterface.createTable('offers', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      title: { type: Sequelize.STRING(160), allowNull: false },
      code: { type: Sequelize.STRING(40), allowNull: false, unique: true },
      offer_type: { type: Sequelize.STRING(60), allowNull: false },
      description: { type: Sequelize.TEXT, allowNull: true },
      banner_text: { type: Sequelize.STRING(120), allowNull: true },
      discount_type: { type: Sequelize.ENUM('percentage', 'fixed'), allowNull: false },
      discount_value: { type: Sequelize.DECIMAL(10, 2), allowNull: false },
      min_rental_amount: { type: Sequelize.DECIMAL(10, 2), allowNull: false, defaultValue: 0 },
      max_discount_amount: { type: Sequelize.DECIMAL(10, 2), allowNull: true },
      start_date: { type: Sequelize.DATEONLY, allowNull: false },
      end_date: { type: Sequelize.DATEONLY, allowNull: false },
      is_active: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      apply_to_all_buses: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      is_seasonal_package: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      destination_tag: { type: Sequelize.STRING(120), allowNull: true },
      image_url: { type: Sequelize.STRING(500), allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });

    // 9. offer_buses
    await queryInterface.createTable('offer_buses', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      offer_id: { type: Sequelize.INTEGER, allowNull: false, references: { model: 'offers', key: 'id' }, onDelete: 'CASCADE' },
      bus_id: { type: Sequelize.INTEGER, allowNull: false, references: { model: 'buses', key: 'id' }, onDelete: 'CASCADE' },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });

    // 10. bookings
    await queryInterface.createTable('bookings', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      booking_code: { type: Sequelize.STRING(30), allowNull: false, unique: true },
      user_id: { type: Sequelize.INTEGER, allowNull: false, references: { model: 'users', key: 'id' } },
      bus_id: { type: Sequelize.INTEGER, allowNull: false, references: { model: 'buses', key: 'id' } },
      offer_id: { type: Sequelize.INTEGER, allowNull: true, references: { model: 'offers', key: 'id' }, onDelete: 'SET NULL' },
      customer_name: { type: Sequelize.STRING(120), allowNull: false },
      mobile_number: { type: Sequelize.STRING(20), allowNull: false },
      email: { type: Sequelize.STRING(160), allowNull: false },
      pickup_location: { type: Sequelize.STRING(200), allowNull: false },
      destination: { type: Sequelize.STRING(200), allowNull: false },
      journey_date: { type: Sequelize.DATEONLY, allowNull: false },
      pickup_time: { type: Sequelize.STRING(20), allowNull: false },
      return_date: { type: Sequelize.DATEONLY, allowNull: false },
      return_time: { type: Sequelize.STRING(20), allowNull: false },
      rental_days: { type: Sequelize.INTEGER, allowNull: false },
      pricing_type_used: { type: Sequelize.STRING(40), allowNull: false, defaultValue: 'one_day' },
      passengers_count: { type: Sequelize.INTEGER, allowNull: false },
      additional_requirements: { type: Sequelize.TEXT, allowNull: true },
      has_original_licence: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      is_driver_below_21: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      original_price: { type: Sequelize.DECIMAL(10, 2), allowNull: false },
      discount_amount: { type: Sequelize.DECIMAL(10, 2), allowNull: false, defaultValue: 0 },
      offer_price: { type: Sequelize.DECIMAL(10, 2), allowNull: false },
      total_rental_price: { type: Sequelize.DECIMAL(10, 2), allowNull: false },
      advance_amount: { type: Sequelize.DECIMAL(10, 2), allowNull: false, defaultValue: 1000 },
      security_deposit: { type: Sequelize.DECIMAL(10, 2), allowNull: false, defaultValue: 2000 },
      additional_deposit: { type: Sequelize.DECIMAL(10, 2), allowNull: false, defaultValue: 0 },
      remaining_balance: { type: Sequelize.DECIMAL(10, 2), allowNull: false },
      final_payable_amount: { type: Sequelize.DECIMAL(10, 2), allowNull: false },
      amount_paid: { type: Sequelize.DECIMAL(10, 2), allowNull: false, defaultValue: 0 },
      booking_status: {
        type: Sequelize.ENUM('Pending', 'Approved', 'Confirmed', 'In Progress', 'Completed', 'Rejected', 'Cancellation Requested', 'Cancelled'),
        allowNull: false,
        defaultValue: 'Pending',
      },
      payment_status: {
        type: Sequelize.ENUM('Pending', 'Advance Paid', 'Partially Paid', 'Fully Paid', 'Failed', 'Refunded'),
        allowNull: false,
        defaultValue: 'Pending',
      },
      cancellation_reason: { type: Sequelize.TEXT, allowNull: true },
      admin_notes: { type: Sequelize.TEXT, allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });

    // 11. booking_documents
    await queryInterface.createTable('booking_documents', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      booking_id: { type: Sequelize.INTEGER, allowNull: false, references: { model: 'bookings', key: 'id' }, onDelete: 'CASCADE' },
      user_id: { type: Sequelize.INTEGER, allowNull: false, references: { model: 'users', key: 'id' } },
      document_type: { type: Sequelize.ENUM('driving_licence_front', 'driving_licence_back', 'aadhaar_card'), allowNull: false },
      original_name: { type: Sequelize.STRING(255), allowNull: false },
      stored_filename: { type: Sequelize.STRING(255), allowNull: false, unique: true },
      mime_type: { type: Sequelize.STRING(100), allowNull: false },
      file_size: { type: Sequelize.INTEGER, allowNull: false },
      storage_path: { type: Sequelize.STRING(500), allowNull: false },
      verification_status: { type: Sequelize.ENUM('Pending', 'Verified', 'Rejected'), allowNull: false, defaultValue: 'Pending' },
      rejection_reason: { type: Sequelize.STRING(255), allowNull: true },
      verified_by: { type: Sequelize.INTEGER, allowNull: true },
      verified_at: { type: Sequelize.DATE, allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });

    // 12. payments
    await queryInterface.createTable('payments', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      booking_id: { type: Sequelize.INTEGER, allowNull: false, references: { model: 'bookings', key: 'id' }, onDelete: 'CASCADE' },
      user_id: { type: Sequelize.INTEGER, allowNull: false, references: { model: 'users', key: 'id' } },
      receipt_number: { type: Sequelize.STRING(40), allowNull: false, unique: true },
      payment_for: { type: Sequelize.ENUM('advance', 'balance', 'deposit', 'full', 'refund'), allowNull: false, defaultValue: 'advance' },
      amount: { type: Sequelize.DECIMAL(10, 2), allowNull: false },
      currency: { type: Sequelize.STRING(10), allowNull: false, defaultValue: 'INR' },
      payment_method: { type: Sequelize.STRING(40), allowNull: false, defaultValue: 'Razorpay' },
      gateway_order_id: { type: Sequelize.STRING(120), allowNull: true },
      gateway_payment_id: { type: Sequelize.STRING(120), allowNull: true },
      gateway_signature: { type: Sequelize.STRING(255), allowNull: true },
      is_test_mode: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      status: { type: Sequelize.ENUM('Pending', 'Success', 'Failed', 'Refunded'), allowNull: false, defaultValue: 'Pending' },
      paid_at: { type: Sequelize.DATE, allowNull: true },
      metadata: { type: Sequelize.TEXT, allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });

    // 13. security_deposits
    await queryInterface.createTable('security_deposits', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      booking_id: { type: Sequelize.INTEGER, allowNull: false, unique: true, references: { model: 'bookings', key: 'id' }, onDelete: 'CASCADE' },
      base_deposit: { type: Sequelize.DECIMAL(10, 2), allowNull: false, defaultValue: 2000 },
      additional_deposit: { type: Sequelize.DECIMAL(10, 2), allowNull: false, defaultValue: 0 },
      total_deposit: { type: Sequelize.DECIMAL(10, 2), allowNull: false, defaultValue: 2000 },
      reason: { type: Sequelize.STRING(255), allowNull: true },
      deposit_status: { type: Sequelize.ENUM('Pending', 'Collected', 'Partially Refunded', 'Refunded', 'Forfeited'), allowNull: false, defaultValue: 'Pending' },
      refund_amount: { type: Sequelize.DECIMAL(10, 2), allowNull: false, defaultValue: 0 },
      refunded_at: { type: Sequelize.DATE, allowNull: true },
      notes: { type: Sequelize.TEXT, allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });

    // 14. booking_status_history
    await queryInterface.createTable('booking_status_history', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      booking_id: { type: Sequelize.INTEGER, allowNull: false, references: { model: 'bookings', key: 'id' }, onDelete: 'CASCADE' },
      previous_status: { type: Sequelize.STRING(40), allowNull: true },
      new_status: { type: Sequelize.STRING(40), allowNull: false },
      changed_by: { type: Sequelize.INTEGER, allowNull: true, references: { model: 'users', key: 'id' }, onDelete: 'SET NULL' },
      note: { type: Sequelize.TEXT, allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });

    // 15. notifications
    await queryInterface.createTable('notifications', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      user_id: { type: Sequelize.INTEGER, allowNull: false, references: { model: 'users', key: 'id' }, onDelete: 'CASCADE' },
      booking_id: { type: Sequelize.INTEGER, allowNull: true, references: { model: 'bookings', key: 'id' }, onDelete: 'SET NULL' },
      title: { type: Sequelize.STRING(150), allowNull: false },
      message: { type: Sequelize.TEXT, allowNull: false },
      type: { type: Sequelize.ENUM('booking', 'payment', 'offer', 'system'), allowNull: false, defaultValue: 'system' },
      is_read: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });

    // 16. contact_messages
    await queryInterface.createTable('contact_messages', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      name: { type: Sequelize.STRING(120), allowNull: false },
      phone: { type: Sequelize.STRING(20), allowNull: false },
      email: { type: Sequelize.STRING(160), allowNull: true },
      subject: { type: Sequelize.STRING(180), allowNull: false },
      message: { type: Sequelize.TEXT, allowNull: false },
      status: { type: Sequelize.ENUM('New', 'In Progress', 'Resolved'), allowNull: false, defaultValue: 'New' },
      admin_reply: { type: Sequelize.TEXT, allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });
  },

  async down(queryInterface) {
    const tables = [
      'contact_messages',
      'notifications',
      'booking_status_history',
      'security_deposits',
      'payments',
      'booking_documents',
      'bookings',
      'offer_buses',
      'offers',
      'bus_pricing',
      'bus_facilities',
      'bus_images',
      'buses',
      'admin_profiles',
      'customer_profiles',
      'users',
    ];
    for (const table of tables) {
      await queryInterface.dropTable(table);
    }
  },
};
