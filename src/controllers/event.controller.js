const { Event, Organiser, Ticket, User } = require('../models');
const { asyncHandler, AppError } = require('../utils/error.util');
const { Op } = require('sequelize');

/**
 * Get all events
 */
const getAllEvents = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, organiser_id, is_live, search } = req.query;
  const offset = (page - 1) * limit;

  const where = {
    account_id: req.accountId
  };

  if (organiser_id) {
    where.organiser_id = organiser_id;
  }

  if (is_live !== undefined) {
    where.is_live = is_live === 'true';
  }

  if (search) {
    where[Op.or] = [
      { title: { [Op.like]: `%${search}%` } },
      { description: { [Op.like]: `%${search}%` } }
    ];
  }

  const events = await Event.findAndCountAll({
    where,
    include: [
      { model: Organiser, as: 'organiser' },
      { model: User, as: 'user', attributes: ['id', 'first_name', 'last_name', 'email'] }
    ],
    limit: parseInt(limit),
    offset: parseInt(offset),
    order: [['created_at', 'DESC']]
  });

  res.json({
    success: true,
    data: {
      events: events.rows,
      pagination: {
        total: events.count,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(events.count / limit)
      }
    }
  });
});

/**
 * Get event by ID
 */
const getEventById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const event = await Event.findOne({
    where: {
      id,
      account_id: req.accountId
    },
    include: [
      { model: Organiser, as: 'organiser' },
      { model: User, as: 'user', attributes: ['id', 'first_name', 'last_name', 'email'] },
      { model: Ticket, as: 'tickets' }
    ]
  });

  if (!event) {
    throw new AppError('Event not found', 404);
  }

  res.json({
    success: true,
    data: { event }
  });
});

/**
 * Create new event
 */
const createEvent = asyncHandler(async (req, res) => {
  const {
    title,
    description,
    start_date,
    end_date,
    organiser_id,
    venue_name,
    location_address_line_1,
    location_state,
    location_post_code,
    location_country,
    currency_id,
    is_live
  } = req.body;

  // Validate required fields
  if (!title || !description || !organiser_id || !venue_name) {
    throw new AppError('Title, description, organiser_id, and venue_name are required', 400);
  }

  // Verify organiser belongs to account
  const organiser = await Organiser.findOne({
    where: {
      id: organiser_id,
      account_id: req.accountId
    }
  });

  if (!organiser) {
    throw new AppError('Organiser not found', 404);
  }

  const event = await Event.create({
    title,
    description,
    start_date: start_date || null,
    end_date: end_date || null,
    account_id: req.accountId,
    user_id: req.userId,
    organiser_id,
    venue_name,
    location_address_line_1: location_address_line_1 || '',
    location_state: location_state || '',
    location_post_code: location_post_code || '',
    location_country: location_country || '',
    currency_id: currency_id || null,
    is_live: is_live || false
  });

  res.status(201).json({
    success: true,
    message: 'Event created successfully',
    data: { event }
  });
});

/**
 * Update event
 */
const updateEvent = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const updateData = req.body;

  const event = await Event.findOne({
    where: {
      id,
      account_id: req.accountId
    }
  });

  if (!event) {
    throw new AppError('Event not found', 404);
  }

  // If organiser_id is being updated, verify it belongs to account
  if (updateData.organiser_id && updateData.organiser_id !== event.organiser_id) {
    const organiser = await Organiser.findOne({
      where: {
        id: updateData.organiser_id,
        account_id: req.accountId
      }
    });

    if (!organiser) {
      throw new AppError('Organiser not found', 404);
    }
  }

  await event.update(updateData);

  res.json({
    success: true,
    message: 'Event updated successfully',
    data: { event }
  });
});

/**
 * Delete event
 */
const deleteEvent = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const event = await Event.findOne({
    where: {
      id,
      account_id: req.accountId
    }
  });

  if (!event) {
    throw new AppError('Event not found', 404);
  }

  await event.destroy();

  res.json({
    success: true,
    message: 'Event deleted successfully'
  });
});

module.exports = {
  getAllEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent
};
