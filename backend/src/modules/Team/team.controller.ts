import type { Request, Response, NextFunction } from "express"; // Load an imported value or module
import { AppError } from "../../errors/AppError.js"; // Load an imported value or module
import type { CreateTeamInput, TeamQuery, UpdateTeamInput } from "../../types/team.types.js"; // Load an imported value or module
import { // Load an imported value or module
  parseBoolean, // Continue the simple backend code
  parseId, // Continue the simple backend code
  parseOptionalText, // Continue the simple backend code
  requireBoolean, // Continue the simple backend code
  requireNonNegativeInteger, // Continue the simple backend code
  requirePositiveNumber, // Continue the simple backend code
  requireText, // Continue the simple backend code
} from "../../utils/request.js"; // Continue the simple backend code
import { // Load an imported value or module
  createTeamMember, // Continue the simple backend code
  deleteTeamMember, // Continue the simple backend code
  getAllTeamMembers, // Continue the simple backend code
  getTeamMemberById, // Continue the simple backend code
  updateTeamMember, // Continue the simple backend code
} from "./team.service.js"; // Continue the simple backend code
// Blank line
function getTeamQuery(request: Request): TeamQuery { // Define a reusable function
  const { search, page, limit, isAvailable } = request.query; // Store a value in a local variable
  return { // Send this value back from the function
    ...(typeof search === "string" && { search }), // Continue the simple backend code
    ...(typeof page === "string" && { page }), // Continue the simple backend code
    ...(typeof limit === "string" && { limit }), // Continue the simple backend code
    ...(typeof isAvailable === "string" && { isAvailable }), // Continue the simple backend code
  }; // Continue the simple backend code
} // End a code block
// Blank line
function getTeamData(body: CreateTeamInput | UpdateTeamInput, required: boolean): UpdateTeamInput { // Define a reusable function
  const data: UpdateTeamInput = {}; // Store a value in a local variable
  if (body.userId !== undefined || required) data.userId = requirePositiveNumber(body.userId, "userId"); // Run this code only when the condition is true
  if (body.name !== undefined || required) data.name = requireText(body.name, "name"); // Run this code only when the condition is true
  if (body.specialization !== undefined) data.specialization = parseOptionalText(body.specialization, "specialization"); // Run this code only when the condition is true
  if (body.experience !== undefined) { // Run this code only when the condition is true
    if (body.experience === null) data.experience = null; // Run this code only when the condition is true
    else { // Run this code when the condition above is false
      data.experience = requireNonNegativeInteger(body.experience, "experience"); // Continue the simple backend code
    } // End a code block
  } // End a code block
  if (body.bio !== undefined) data.bio = parseOptionalText(body.bio, "bio"); // Run this code only when the condition is true
  if (body.profileImage !== undefined) data.profileImage = parseOptionalText(body.profileImage, "profileImage"); // Run this code only when the condition is true
  if (body.isAvailable !== undefined) data.isAvailable = requireBoolean(body.isAvailable, "isAvailable"); // Run this code only when the condition is true
  return data; // Send this value back from the function
} // End a code block
// Blank line
export async function createTeamMemberHandler(request: Request, response: Response, next: NextFunction) { // Make this value available to other files
  try { // Try to run code that may fail
    const data = getTeamData((request.body ?? {}) as CreateTeamInput, true) as CreateTeamInput; // Store a value in a local variable
    response.status(201).json(await createTeamMember(data)); // Continue the simple backend code
  } catch (error) { // Continue the simple backend code
    next(error); // Continue the simple backend code
  } // End a code block
} // End a code block
// Blank line
export async function listTeamMembers(request: Request, response: Response, next: NextFunction) { // Make this value available to other files
  try { // Try to run code that may fail
    const query = getTeamQuery(request); // Store a value in a local variable
    parseBoolean(query.isAvailable, "isAvailable"); // Continue the simple backend code
    response.status(200).json(await getAllTeamMembers(query)); // Continue the simple backend code
  } catch (error) { // Continue the simple backend code
    next(error); // Continue the simple backend code
  } // End a code block
} // End a code block
// Blank line
export async function getTeamMember(request: Request, response: Response, next: NextFunction) { // Make this value available to other files
  try { // Try to run code that may fail
    const teamMember = await getTeamMemberById(parseId(request.params.id)); // Store a value in a local variable
    if (!teamMember) { // Run this code only when the condition is true
      response.status(404).json({ success: false, message: "Team member not found" }); // Continue the simple backend code
      return; // Continue the simple backend code
    } // End a code block
    response.status(200).json(teamMember); // Continue the simple backend code
  } catch (error) { // Continue the simple backend code
    next(error); // Continue the simple backend code
  } // End a code block
} // End a code block
// Blank line
export async function updateTeamMemberHandler(request: Request, response: Response, next: NextFunction) { // Make this value available to other files
  try { // Try to run code that may fail
    const data = getTeamData((request.body ?? {}) as UpdateTeamInput, false); // Store a value in a local variable
    if (Object.keys(data).length === 0) throw new AppError(400, "Provide at least one field to update"); // Run this code only when the condition is true
    response.status(200).json(await updateTeamMember(parseId(request.params.id), data)); // Continue the simple backend code
  } catch (error) { // Continue the simple backend code
    next(error); // Continue the simple backend code
  } // End a code block
} // End a code block
// Blank line
export async function deleteTeamMemberHandler(request: Request, response: Response, next: NextFunction) { // Make this value available to other files
  try { // Try to run code that may fail
    await deleteTeamMember(parseId(request.params.id)); // Wait for this asynchronous operation
    response.status(204).send(); // Continue the simple backend code
  } catch (error) { // Continue the simple backend code
    next(error); // Continue the simple backend code
  } // End a code block
} // End a code block
