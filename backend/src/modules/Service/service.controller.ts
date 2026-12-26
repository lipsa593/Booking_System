import type { Request, Response, NextFunction } from "express"; // Load an imported value or module
import { AppError } from "../../errors/AppError.js"; // Load an imported value or module
import type { CreateServiceInput, ServiceQuery, UpdateServiceInput } from "../../types/service.types.js"; // Load an imported value or module
import { parseBoolean, parseId, parseOptionalText, requirePositiveNumber, requireText } from "../../utils/request.js"; // Load an imported value or module
import { // Load an imported value or module
  createService, // Continue the simple backend code
  deleteService, // Continue the simple backend code
  getAllServices, // Continue the simple backend code
  getServiceById, // Continue the simple backend code
  updateService, // Continue the simple backend code
} from "./service.service.js"; // Continue the simple backend code
// Blank line
function getServiceQuery(request: Request): ServiceQuery { // Define a reusable function
  const { search, page, limit, isActive } = request.query; // Store a value in a local variable
  return { // Send this value back from the function
    ...(typeof search === "string" && { search }), // Continue the simple backend code
    ...(typeof page === "string" && { page }), // Continue the simple backend code
    ...(typeof limit === "string" && { limit }), // Continue the simple backend code
    ...(typeof isActive === "string" && { isActive }), // Continue the simple backend code
  }; // Continue the simple backend code
} // End a code block
// Blank line
function getServiceData(body: CreateServiceInput | UpdateServiceInput, required: boolean): UpdateServiceInput { // Define a reusable function
  const data: UpdateServiceInput = {}; // Store a value in a local variable
  if (body.name !== undefined || required) data.name = requireText(body.name, "name"); // Run this code only when the condition is true
  if (body.description !== undefined) data.description = parseOptionalText(body.description, "description"); // Run this code only when the condition is true
  if (body.price !== undefined || required) data.price = requirePositiveNumber(body.price, "price"); // Run this code only when the condition is true
  if (body.duration !== undefined || required) { // Run this code only when the condition is true
    const duration = requirePositiveNumber(body.duration, "duration"); // Store a value in a local variable
    if (!Number.isInteger(duration)) throw new AppError(400, "duration must be a whole number"); // Run this code only when the condition is true
    data.duration = duration; // Continue the simple backend code
  } // End a code block
  if (body.image !== undefined) data.image = parseOptionalText(body.image, "image"); // Run this code only when the condition is true
  if (body.isActive !== undefined) { // Run this code only when the condition is true
    if (typeof body.isActive !== "boolean") throw new AppError(400, "isActive must be true or false"); // Run this code only when the condition is true
    data.isActive = body.isActive; // Continue the simple backend code
  } // End a code block
  return data; // Send this value back from the function
} // End a code block
// Blank line
export async function createServiceHandler(request: Request, response: Response, next: NextFunction) { // Make this value available to other files
  try { // Try to run code that may fail
    const data = getServiceData((request.body ?? {}) as CreateServiceInput, true) as CreateServiceInput; // Store a value in a local variable
    const service = await createService(data); // Store a value in a local variable
    response.status(201).json(service); // Continue the simple backend code
  } catch (error) { // Continue the simple backend code
    next(error); // Continue the simple backend code
  } // End a code block
} // End a code block
// Blank line
export async function listServices(request: Request, response: Response, next: NextFunction) { // Make this value available to other files
  try { // Try to run code that may fail
    const query = getServiceQuery(request); // Store a value in a local variable
    parseBoolean(query.isActive, "isActive"); // Continue the simple backend code
    response.status(200).json(await getAllServices(query)); // Continue the simple backend code
  } catch (error) { // Continue the simple backend code
    next(error); // Continue the simple backend code
  } // End a code block
} // End a code block
// Blank line
export async function getService(request: Request, response: Response, next: NextFunction) { // Make this value available to other files
  try { // Try to run code that may fail
    const service = await getServiceById(parseId(request.params.id)); // Store a value in a local variable
    if (!service) { // Run this code only when the condition is true
      response.status(404).json({ success: false, message: "Service not found" }); // Continue the simple backend code
      return; // Continue the simple backend code
    } // End a code block
    response.status(200).json(service); // Continue the simple backend code
  } catch (error) { // Continue the simple backend code
    next(error); // Continue the simple backend code
  } // End a code block
} // End a code block
// Blank line
export async function updateServiceHandler(request: Request, response: Response, next: NextFunction) { // Make this value available to other files
  try { // Try to run code that may fail
    const data = getServiceData((request.body ?? {}) as UpdateServiceInput, false); // Store a value in a local variable
    if (Object.keys(data).length === 0) throw new AppError(400, "Provide at least one field to update"); // Run this code only when the condition is true
    const service = await updateService(parseId(request.params.id), data); // Store a value in a local variable
    response.status(200).json(service); // Continue the simple backend code
  } catch (error) { // Continue the simple backend code
    next(error); // Continue the simple backend code
  } // End a code block
} // End a code block
// Blank line
export async function deleteServiceHandler(request: Request, response: Response, next: NextFunction) { // Make this value available to other files
  try { // Try to run code that may fail
    await deleteService(parseId(request.params.id)); // Wait for this asynchronous operation
    response.status(204).send(); // Continue the simple backend code
  } catch (error) { // Continue the simple backend code
    next(error); // Continue the simple backend code
  } // End a code block
} // End a code block
