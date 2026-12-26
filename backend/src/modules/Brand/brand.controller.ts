import type { Request, Response, NextFunction } from "express"; // Load an imported value or module
import { AppError } from "../../errors/AppError.js"; // Load an imported value or module
import type { BrandQuery, CreateBrandInput, UpdateBrandInput } from "../../types/brand.types.js"; // Load an imported value or module
import { parseBoolean, parseId, parseOptionalText, requireText } from "../../utils/request.js"; // Load an imported value or module
import { // Load an imported value or module
  createBrand, // Continue the simple backend code
  deleteBrand, // Continue the simple backend code
  getAllBrands, // Continue the simple backend code
  getBrandById, // Continue the simple backend code
  updateBrand, // Continue the simple backend code
} from "./brand.service.js"; // Continue the simple backend code
// Blank line
function getBrandQuery(request: Request): BrandQuery { // Define a reusable function
  const { search, page, limit, isActive } = request.query; // Store a value in a local variable
  return { // Send this value back from the function
    ...(typeof search === "string" && { search }), // Continue the simple backend code
    ...(typeof page === "string" && { page }), // Continue the simple backend code
    ...(typeof limit === "string" && { limit }), // Continue the simple backend code
    ...(typeof isActive === "string" && { isActive }), // Continue the simple backend code
  }; // Continue the simple backend code
} // End a code block
// Blank line
export async function createBrandHandler(request: Request, response: Response, next: NextFunction) { // Make this value available to other files
  try { // Try to run code that may fail
    const body = (request.body ?? {}) as CreateBrandInput; // Store a value in a local variable
    const name = requireText(body?.name, "name"); // Store a value in a local variable
    const image = body?.image === undefined ? undefined : parseOptionalText(body.image, "image"); // Store a value in a local variable
    const isActive = body?.isActive; // Store a value in a local variable
    if (isActive !== undefined && typeof isActive !== "boolean") { // Run this code only when the condition is true
      throw new AppError(400, "isActive must be true or false"); // Stop and report an error
    } // End a code block
// Blank line
    const brand = await createBrand({ // Store a value in a local variable
      name, // Continue the simple backend code
      ...(image !== undefined && { image }), // Continue the simple backend code
      ...(isActive !== undefined && { isActive }), // Continue the simple backend code
    }); // Continue the simple backend code
    response.status(201).json(brand); // Continue the simple backend code
  } catch (error) { // Continue the simple backend code
    next(error); // Continue the simple backend code
  } // End a code block
} // End a code block
// Blank line
export async function listBrands(request: Request, response: Response, next: NextFunction) { // Make this value available to other files
  try { // Try to run code that may fail
    const query = getBrandQuery(request); // Store a value in a local variable
    parseBoolean(query.isActive, "isActive"); // Continue the simple backend code
    const result = await getAllBrands(query); // Store a value in a local variable
    response.status(200).json(result); // Continue the simple backend code
  } catch (error) { // Continue the simple backend code
    next(error); // Continue the simple backend code
  } // End a code block
} // End a code block
// Blank line
export async function getBrand(request: Request, response: Response, next: NextFunction) { // Make this value available to other files
  try { // Try to run code that may fail
    const brand = await getBrandById(parseId(request.params.id)); // Store a value in a local variable
    if (!brand) { // Run this code only when the condition is true
      response.status(404).json({ success: false, message: "Brand not found" }); // Continue the simple backend code
      return; // Continue the simple backend code
    } // End a code block
    response.status(200).json(brand); // Continue the simple backend code
  } catch (error) { // Continue the simple backend code
    next(error); // Continue the simple backend code
  } // End a code block
} // End a code block
// Blank line
export async function updateBrandHandler(request: Request, response: Response, next: NextFunction) { // Make this value available to other files
  try { // Try to run code that may fail
    const body = (request.body ?? {}) as UpdateBrandInput; // Store a value in a local variable
    const data: UpdateBrandInput = {}; // Store a value in a local variable
// Blank line
    if (body?.name !== undefined) data.name = requireText(body.name, "name"); // Run this code only when the condition is true
    if (body?.image !== undefined) data.image = parseOptionalText(body.image, "image"); // Run this code only when the condition is true
    if (body?.isActive !== undefined) { // Run this code only when the condition is true
      if (typeof body.isActive !== "boolean") { // Run this code only when the condition is true
        throw new AppError(400, "isActive must be true or false"); // Stop and report an error
      } // End a code block
      data.isActive = body.isActive; // Continue the simple backend code
    } // End a code block
    if (Object.keys(data).length === 0) { // Run this code only when the condition is true
      throw new AppError(400, "Provide at least one field to update"); // Stop and report an error
    } // End a code block
// Blank line
    const brand = await updateBrand(parseId(request.params.id), data); // Store a value in a local variable
    response.status(200).json(brand); // Continue the simple backend code
  } catch (error) { // Continue the simple backend code
    next(error); // Continue the simple backend code
  } // End a code block
} // End a code block
// Blank line
export async function deleteBrandHandler(request: Request, response: Response, next: NextFunction) { // Make this value available to other files
  try { // Try to run code that may fail
    await deleteBrand(parseId(request.params.id)); // Wait for this asynchronous operation
    response.status(204).send(); // Continue the simple backend code
  } catch (error) { // Continue the simple backend code
    next(error); // Continue the simple backend code
  } // End a code block
} // End a code block
