// This file contains the simple database functions for bookings.
import prisma from "../../config/prisma.js"; // Load the database connection. // Load an imported value or module
// Load the error type used to send useful messages.
import { AppError } from "../../errors/AppError.js"; // Load an imported value or module
// Load the booking data types used by this file.
import type { BookingQuery, BookingStatus, CreateBookingInput, UpdateBookingInput } from "../../types/booking.types.js"; // Load an imported value or module
// Load the helper that reads page and limit values.
import { parsePagination } from "../../utils/request.js"; // Load an imported value or module
// Blank line
// This object tells Prisma which related information to return with a booking.
const bookingIncludes = { // Store a value in a local variable
  // Include basic user information.
  user: { select: { id: true, name: true, email: true, phone: true } }, // Continue the simple backend code
  // Include basic team information.
  team: { select: { id: true, name: true } }, // Continue the simple backend code
  // Include basic service information.
  service: { select: { id: true, name: true, duration: true, price: true } }, // Continue the simple backend code
  // Include the booking review if it exists.
  review: true, // Continue the simple backend code
}; // Continue the simple backend code
// Blank line
// This function checks that a booking has valid dates and available appointment times.
async function checkBooking(data: CreateBookingInput, bookingIdToIgnore?: number) { // Define a reusable function
  // Convert the text dates into JavaScript Date objects.
  const bookingDate = new Date(data.bookingDate); // Store a value in a local variable
  const startTime = new Date(data.startTime); // Store a value in a local variable
  const endTime = new Date(data.endTime); // Store a value in a local variable
// Blank line
  // Stop if any date is invalid.
  if ([bookingDate, startTime, endTime].some((date) => Number.isNaN(date.getTime()))) { // Run this code only when the condition is true
    throw new AppError(400, "bookingDate, startTime, and endTime must be valid dates"); // Stop and report an error
  } // End a code block
// Blank line
  // Stop if the end time is not later than the start time.
  if (endTime <= startTime) { // Run this code only when the condition is true
    throw new AppError(400, "endTime must be later than startTime"); // Stop and report an error
  } // End a code block
// Blank line
  // Find the selected service and team member from the database.
  const [service, team] = await Promise.all([ // Store a value in a local variable
    prisma.service.findUnique({ where: { id: data.serviceId } }), // Continue the simple backend code
    prisma.team.findUnique({ where: { id: data.teamId } }), // Continue the simple backend code
  ]); // Continue the simple backend code
// Blank line
  // Stop if the service does not exist or is inactive.
  if (!service || !service.isActive) { // Run this code only when the condition is true
    throw new AppError(400, "The selected service is unavailable"); // Stop and report an error
  } // End a code block
// Blank line
  // Stop if the team member does not exist or is unavailable.
  if (!team || !team.isAvailable) { // Run this code only when the condition is true
    throw new AppError(400, "The selected team member is unavailable"); // Stop and report an error
  } // End a code block
// Blank line
  // Calculate the requested length in milliseconds.
  const requestedLength = endTime.getTime() - startTime.getTime(); // Store a value in a local variable
  // The service duration is stored in minutes, so convert it to milliseconds.
  const correctLength = service.duration * 60_000; // Store a value in a local variable
// Blank line
  // Stop if the requested length does not match the service duration.
  if (requestedLength !== correctLength) { // Run this code only when the condition is true
    throw new AppError(400, "The booking time must match the service duration"); // Stop and report an error
  } // End a code block
// Blank line
  // Convert all dates to YYYY-MM-DD strings for a day comparison.
  const bookingDay = bookingDate.toISOString().slice(0, 10); // Store a value in a local variable
  const startDay = startTime.toISOString().slice(0, 10); // Store a value in a local variable
  const endDay = endTime.toISOString().slice(0, 10); // Store a value in a local variable
// Blank line
  // All three dates must be on the same day.
  if (bookingDay !== startDay || bookingDay !== endDay) { // Run this code only when the condition is true
    throw new AppError(400, "The booking date and appointment times must be on the same day"); // Stop and report an error
  } // End a code block
// Blank line
  // Find this team member's working schedule for the day of the week.
  const schedule = await prisma.workingSchedule.findUnique({ // Store a value in a local variable
    where: { // Continue the simple backend code
      teamId_dayOfWeek: { // Continue the simple backend code
        teamId: data.teamId, // Continue the simple backend code
        dayOfWeek: bookingDate.getUTCDay(), // Continue the simple backend code
      }, // Continue the simple backend code
    }, // Continue the simple backend code
  }); // Continue the simple backend code
// Blank line
  // Stop if the team member is not working on this day.
  if (!schedule || !schedule.isWorking) { // Run this code only when the condition is true
    throw new AppError(409, "The selected team member does not work on that day"); // Stop and report an error
  } // End a code block
// Blank line
  // Convert appointment hours and minutes to minutes from midnight.
  const startMinutes = startTime.getUTCHours() * 60 + startTime.getUTCMinutes(); // Store a value in a local variable
  const endMinutes = endTime.getUTCHours() * 60 + endTime.getUTCMinutes(); // Store a value in a local variable
// Blank line
  // Convert the schedule start time to minutes from midnight.
  const scheduleStart = Number(schedule.startTime.slice(0, 2)) * 60 + Number(schedule.startTime.slice(3, 5)); // Store a value in a local variable
  // Convert the schedule end time to minutes from midnight.
  const scheduleEnd = Number(schedule.endTime.slice(0, 2)) * 60 + Number(schedule.endTime.slice(3, 5)); // Store a value in a local variable
// Blank line
  // Stop if the appointment is outside working hours.
  if (startMinutes < scheduleStart || endMinutes > scheduleEnd) { // Run this code only when the condition is true
    throw new AppError(409, "The appointment is outside the team member's working hours"); // Stop and report an error
  } // End a code block
// Blank line
  // Start with midnight at the beginning of the booking day.
  const dayStart = new Date(bookingDate); // Store a value in a local variable
  dayStart.setUTCHours(0, 0, 0, 0); // Continue the simple backend code
// Blank line
  // Find midnight on the next day.
  const dayEnd = new Date(dayStart); // Store a value in a local variable
  dayEnd.setUTCDate(dayEnd.getUTCDate() + 1); // Continue the simple backend code
// Blank line
  // Check whether the team member has time off that overlaps this day.
  const timeOff = await prisma.timeOff.findFirst({ // Store a value in a local variable
    where: { // Continue the simple backend code
      teamId: data.teamId, // Continue the simple backend code
      startDate: { lt: dayEnd }, // Continue the simple backend code
      endDate: { gte: dayStart }, // Continue the simple backend code
    }, // Continue the simple backend code
  }); // Continue the simple backend code
// Blank line
  // Stop if time off was found.
  if (timeOff) { // Run this code only when the condition is true
    throw new AppError(409, "The selected team member is unavailable on that date"); // Stop and report an error
  } // End a code block
// Blank line
  // Check whether another booking overlaps this appointment.
  const anotherBooking = await prisma.booking.findFirst({ // Store a value in a local variable
    where: { // Continue the simple backend code
      teamId: data.teamId, // Continue the simple backend code
      status: { not: "CANCELLED" }, // Continue the simple backend code
      startTime: { lt: endTime }, // Continue the simple backend code
      endTime: { gt: startTime }, // Continue the simple backend code
      // Ignore the booking being updated, if an ID was provided.
      ...(bookingIdToIgnore !== undefined && { id: { not: bookingIdToIgnore } }), // Continue the simple backend code
    }, // Continue the simple backend code
  }); // Continue the simple backend code
// Blank line
  // Stop if an overlapping booking was found.
  if (anotherBooking) { // Run this code only when the condition is true
    throw new AppError(409, "That appointment time is already booked"); // Stop and report an error
  } // End a code block
// Blank line
  // Return the checked dates and price for creating or updating the booking.
  return { bookingDate, startTime, endTime, totalPrice: service.price }; // Send this value back from the function
} // End a code block
// Blank line
// Create and save a new booking.
export async function createBooking(data: CreateBookingInput) { // Make this value available to other files
  // Check all booking rules first.
  const checked = await checkBooking(data); // Store a value in a local variable
// Blank line
  // Create the booking in the database.
  return prisma.booking.create({ // Send this value back from the function
    data: { // Continue the simple backend code
      userId: data.userId, // Continue the simple backend code
      teamId: data.teamId, // Continue the simple backend code
      serviceId: data.serviceId, // Continue the simple backend code
      bookingDate: checked.bookingDate, // Continue the simple backend code
      startTime: checked.startTime, // Continue the simple backend code
      endTime: checked.endTime, // Continue the simple backend code
      totalPrice: checked.totalPrice, // Continue the simple backend code
      // Include notes only when the caller supplied notes.
      ...(data.notes !== undefined && { notes: data.notes }), // Continue the simple backend code
      // Include status only when the caller supplied a status.
      ...(data.status !== undefined && { status: data.status }), // Continue the simple backend code
    }, // Continue the simple backend code
    include: bookingIncludes, // Continue the simple backend code
  }); // Continue the simple backend code
} // End a code block
// Blank line
// Get a page of bookings and the total number of matching bookings.
export async function getAllBookings(query: BookingQuery) { // Make this value available to other files
  // Read page and limit numbers.
  const { page, limit } = parsePagination(query.page, query.limit); // Store a value in a local variable
// Blank line
  // Convert optional text dates to Date objects.
  const from = query.from === undefined ? undefined : new Date(query.from); // Store a value in a local variable
  const to = query.to === undefined ? undefined : new Date(query.to); // Store a value in a local variable
// Blank line
  // Stop if the from date is invalid.
  if (from && Number.isNaN(from.getTime())) { // Run this code only when the condition is true
    throw new AppError(400, "from must be a valid date"); // Stop and report an error
  } // End a code block
// Blank line
  // Stop if the to date is invalid.
  if (to && Number.isNaN(to.getTime())) { // Run this code only when the condition is true
    throw new AppError(400, "to must be a valid date"); // Stop and report an error
  } // End a code block
// Blank line
  // Start with an empty database filter.
  const where = { // Store a value in a local variable
    // Add each filter only when it was supplied.
    ...(query.userId && { userId: Number(query.userId) }), // Continue the simple backend code
    ...(query.teamId && { teamId: Number(query.teamId) }), // Continue the simple backend code
    ...(query.serviceId && { serviceId: Number(query.serviceId) }), // Continue the simple backend code
    ...(query.status && { status: query.status }), // Continue the simple backend code
    // Add date range filters when one or both dates were supplied.
    ...((from || to) // Continue the simple backend code
      ? { // Continue the simple backend code
          bookingDate: { // Continue the simple backend code
            ...(from && { gte: from }), // Continue the simple backend code
            ...(to && { lte: to }), // Continue the simple backend code
          }, // Continue the simple backend code
        } // End a code block
      : {}), // Continue the simple backend code
  }; // Continue the simple backend code
// Blank line
  // Run the list query and count query together.
  const [bookings, total] = await prisma.$transaction([ // Store a value in a local variable
    prisma.booking.findMany({ // Continue the simple backend code
      where, // Continue the simple backend code
      include: bookingIncludes, // Continue the simple backend code
      skip: (page - 1) * limit, // Continue the simple backend code
      take: limit, // Continue the simple backend code
      orderBy: { bookingDate: "asc" }, // Continue the simple backend code
    }), // Continue the simple backend code
    prisma.booking.count({ where }), // Continue the simple backend code
  ]); // Continue the simple backend code
// Blank line
  // Return bookings and easy-to-read pagination information.
  return { // Send this value back from the function
    bookings, // Continue the simple backend code
    pagination: { total, page, limit, totalPages: Math.ceil(total / limit) }, // Continue the simple backend code
  }; // Continue the simple backend code
} // End a code block
// Blank line
// Find one booking by its ID.
export async function getBookingById(id: number) { // Make this value available to other files
  // Ask Prisma for the booking and related information.
  return prisma.booking.findUnique({ where: { id }, include: bookingIncludes }); // Send this value back from the function
} // End a code block
// Blank line
// Update an existing booking.
export async function updateBooking(id: number, data: UpdateBookingInput) { // Make this value available to other files
  // Find the booking before changing it.
  const current = await prisma.booking.findUnique({ where: { id } }); // Store a value in a local variable
// Blank line
  // Stop if the booking does not exist.
  if (!current) { // Run this code only when the condition is true
    throw new AppError(404, "Booking not found"); // Stop and report an error
  } // End a code block
// Blank line
  // Keep the current status if no new status was supplied.
  const status = data.status ?? (current.status as BookingStatus); // Store a value in a local variable
  // Keep the current notes if no new notes were supplied.
  const notes = data.notes === undefined ? current.notes : data.notes; // Store a value in a local variable
// Blank line
  // Check whether any appointment field is being changed.
  const appointmentChanged = [ // Store a value in a local variable
    data.userId, // Continue the simple backend code
    data.teamId, // Continue the simple backend code
    data.serviceId, // Continue the simple backend code
    data.bookingDate, // Continue the simple backend code
    data.startTime, // Continue the simple backend code
    data.endTime, // Continue the simple backend code
  ].some((value) => value !== undefined); // Continue the simple backend code
// Blank line
  // Build the complete next booking value using old values for missing fields.
  const nextData: CreateBookingInput = { // Store a value in a local variable
    userId: data.userId ?? current.userId, // Continue the simple backend code
    teamId: data.teamId ?? current.teamId, // Continue the simple backend code
    serviceId: data.serviceId ?? current.serviceId, // Continue the simple backend code
    bookingDate: data.bookingDate ?? current.bookingDate.toISOString(), // Continue the simple backend code
    startTime: data.startTime ?? current.startTime.toISOString(), // Continue the simple backend code
    endTime: data.endTime ?? current.endTime.toISOString(), // Continue the simple backend code
    notes, // Continue the simple backend code
    status, // Continue the simple backend code
  }; // Continue the simple backend code
// Blank line
  // Validate a changed appointment, otherwise reuse the current appointment values.
  const checked = appointmentChanged // Store a value in a local variable
    ? await checkBooking(nextData, id) // Continue the simple backend code
    : { // Continue the simple backend code
        bookingDate: current.bookingDate, // Continue the simple backend code
        startTime: current.startTime, // Continue the simple backend code
        endTime: current.endTime, // Continue the simple backend code
        totalPrice: current.totalPrice, // Continue the simple backend code
      }; // Continue the simple backend code
// Blank line
  // Save the updated booking.
  return prisma.booking.update({ // Send this value back from the function
    where: { id }, // Continue the simple backend code
    data: { // Continue the simple backend code
      userId: nextData.userId, // Continue the simple backend code
      teamId: nextData.teamId, // Continue the simple backend code
      serviceId: nextData.serviceId, // Continue the simple backend code
      bookingDate: checked.bookingDate, // Continue the simple backend code
      startTime: checked.startTime, // Continue the simple backend code
      endTime: checked.endTime, // Continue the simple backend code
      totalPrice: checked.totalPrice, // Continue the simple backend code
      notes, // Continue the simple backend code
      status, // Continue the simple backend code
    }, // Continue the simple backend code
    include: bookingIncludes, // Continue the simple backend code
  }); // Continue the simple backend code
} // End a code block
// Blank line
// Delete a booking by its ID.
export async function deleteBooking(id: number) { // Make this value available to other files
  // Ask Prisma to remove the booking.
  return prisma.booking.delete({ where: { id } }); // Send this value back from the function
} // End a code block
