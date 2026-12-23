# Booking System API

This backend uses Express, TypeScript, PostgreSQL, and Prisma.

## Run the backend

1. Put the PostgreSQL connection string in `backend/.env` as `DATABASE_URL`.
2. From the `backend` folder, run `npx prisma migrate deploy` to apply migrations.
3. Run `npx prisma generate` to generate the Prisma client.
4. Run `npm run dev` to start the API at `http://localhost:5000`.

The TypeScript production build is `npm run build`; run it before `npm start`.

## API routes

All collection routes support `GET` and `POST`; item routes support `GET`, `PUT`, `PATCH`, and `DELETE`.

| Route | Main request fields |
| --- | --- |
| `/api/brands` | `name`, optional `image`, `isActive` |
| `/api/services` | `name`, `price`, `duration` (minutes), optional `description`, `image`, `isActive` |
| `/api/teams` | `userId`, `name`, optional `specialization`, `experience`, `bio`, `profileImage`, `isAvailable` |
| `/api/bookings` | `userId`, `teamId`, `serviceId`, `bookingDate`, `startTime`, `endTime`, optional `notes`, `status` |
| `/api/users` | `name`, `email`, `password`, optional `phone`, `role`, `isActive` |
| `/api/reviews` | `userId`, `bookingId`, `rating` (1-5), optional `comment` |
| `/api/working-schedules` | `teamId`, `dayOfWeek` (0-6, Sunday-Saturday), `startTime`, `endTime`, optional `isWorking` |
| `/api/time-off` | `teamId`, `startDate`, `endDate`, optional `reason` |

Collection endpoints accept `page` and `limit` (maximum 100). Most also support `search` and filters such as `isActive`, `teamId`, `userId`, or `status`.

Booking dates and times must be ISO 8601 values in UTC. A booking must match the service duration, fit the team member's working schedule, and not overlap another booking or time off. The submitted booking price is not trusted; the current service price is used instead.

User passwords are stored as salted hashes and are never included in user API responses. This API currently provides CRUD endpoints but does not yet authenticate or authorize requests; protect it before exposing it publicly.

Errors use a JSON response with `success: false` and a human-readable `message`.
