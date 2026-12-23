import type { Request, Response, NextFunction } from "express";
import { AppError } from "../../errors/AppError.js";
import type { CreateTeamInput, TeamQuery, UpdateTeamInput } from "../../types/team.types.js";
import {
  parseBoolean,
  parseId,
  parseOptionalText,
  requireBoolean,
  requireNonNegativeInteger,
  requirePositiveNumber,
  requireText,
} from "../../utils/request.js";
import {
  createTeamMember,
  deleteTeamMember,
  getAllTeamMembers,
  getTeamMemberById,
  updateTeamMember,
} from "./team.service.js";

function getTeamQuery(request: Request): TeamQuery {
  const { search, page, limit, isAvailable } = request.query;
  return {
    ...(typeof search === "string" && { search }),
    ...(typeof page === "string" && { page }),
    ...(typeof limit === "string" && { limit }),
    ...(typeof isAvailable === "string" && { isAvailable }),
  };
}

function getTeamData(body: CreateTeamInput | UpdateTeamInput, required: boolean): UpdateTeamInput {
  const data: UpdateTeamInput = {};
  if (body.userId !== undefined || required) data.userId = requirePositiveNumber(body.userId, "userId");
  if (body.name !== undefined || required) data.name = requireText(body.name, "name");
  if (body.specialization !== undefined) data.specialization = parseOptionalText(body.specialization, "specialization");
  if (body.experience !== undefined) {
    if (body.experience === null) data.experience = null;
    else {
      data.experience = requireNonNegativeInteger(body.experience, "experience");
    }
  }
  if (body.bio !== undefined) data.bio = parseOptionalText(body.bio, "bio");
  if (body.profileImage !== undefined) data.profileImage = parseOptionalText(body.profileImage, "profileImage");
  if (body.isAvailable !== undefined) data.isAvailable = requireBoolean(body.isAvailable, "isAvailable");
  return data;
}

export async function createTeamMemberHandler(request: Request, response: Response, next: NextFunction) {
  try {
    const data = getTeamData((request.body ?? {}) as CreateTeamInput, true) as CreateTeamInput;
    response.status(201).json(await createTeamMember(data));
  } catch (error) {
    next(error);
  }
}

export async function listTeamMembers(request: Request, response: Response, next: NextFunction) {
  try {
    const query = getTeamQuery(request);
    parseBoolean(query.isAvailable, "isAvailable");
    response.status(200).json(await getAllTeamMembers(query));
  } catch (error) {
    next(error);
  }
}

export async function getTeamMember(request: Request, response: Response, next: NextFunction) {
  try {
    const teamMember = await getTeamMemberById(parseId(request.params.id));
    if (!teamMember) {
      response.status(404).json({ success: false, message: "Team member not found" });
      return;
    }
    response.status(200).json(teamMember);
  } catch (error) {
    next(error);
  }
}

export async function updateTeamMemberHandler(request: Request, response: Response, next: NextFunction) {
  try {
    const data = getTeamData((request.body ?? {}) as UpdateTeamInput, false);
    if (Object.keys(data).length === 0) throw new AppError(400, "Provide at least one field to update");
    response.status(200).json(await updateTeamMember(parseId(request.params.id), data));
  } catch (error) {
    next(error);
  }
}

export async function deleteTeamMemberHandler(request: Request, response: Response, next: NextFunction) {
  try {
    await deleteTeamMember(parseId(request.params.id));
    response.status(204).send();
  } catch (error) {
    next(error);
  }
}