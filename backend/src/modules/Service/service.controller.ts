import type { Request, Response, NextFunction } from "express";
import { AppError } from "../../errors/AppError.js";
import type { CreateServiceInput, ServiceQuery, UpdateServiceInput } from "../../types/service.types.js";
import { parseBoolean, parseId, parseOptionalText, requirePositiveNumber, requireText } from "../../utils/request.js";
import {
  createService,
  deleteService,
  getAllServices,
  getServiceById,
  updateService,
} from "./service.service.js";

function getServiceQuery(request: Request): ServiceQuery {
  const { search, page, limit, isActive } = request.query;
  return {
    ...(typeof search === "string" && { search }),
    ...(typeof page === "string" && { page }),
    ...(typeof limit === "string" && { limit }),
    ...(typeof isActive === "string" && { isActive }),
  };
}

function getServiceData(body: CreateServiceInput | UpdateServiceInput, required: boolean): UpdateServiceInput {
  const data: UpdateServiceInput = {};
  if (body.name !== undefined || required) data.name = requireText(body.name, "name");
  if (body.description !== undefined) data.description = parseOptionalText(body.description, "description");
  if (body.price !== undefined || required) data.price = requirePositiveNumber(body.price, "price");
  if (body.duration !== undefined || required) {
    const duration = requirePositiveNumber(body.duration, "duration");
    if (!Number.isInteger(duration)) throw new AppError(400, "duration must be a whole number");
    data.duration = duration;
  }
  if (body.image !== undefined) data.image = parseOptionalText(body.image, "image");
  if (body.isActive !== undefined) {
    if (typeof body.isActive !== "boolean") throw new AppError(400, "isActive must be true or false");
    data.isActive = body.isActive;
  }
  return data;
}

export async function createServiceHandler(request: Request, response: Response, next: NextFunction) {
  try {
    const data = getServiceData((request.body ?? {}) as CreateServiceInput, true) as CreateServiceInput;
    const service = await createService(data);
    response.status(201).json(service);
  } catch (error) {
    next(error);
  }
}

export async function listServices(request: Request, response: Response, next: NextFunction) {
  try {
    const query = getServiceQuery(request);
    parseBoolean(query.isActive, "isActive");
    response.status(200).json(await getAllServices(query));
  } catch (error) {
    next(error);
  }
}

export async function getService(request: Request, response: Response, next: NextFunction) {
  try {
    const service = await getServiceById(parseId(request.params.id));
    if (!service) {
      response.status(404).json({ success: false, message: "Service not found" });
      return;
    }
    response.status(200).json(service);
  } catch (error) {
    next(error);
  }
}

export async function updateServiceHandler(request: Request, response: Response, next: NextFunction) {
  try {
    const data = getServiceData((request.body ?? {}) as UpdateServiceInput, false);
    if (Object.keys(data).length === 0) throw new AppError(400, "Provide at least one field to update");
    const service = await updateService(parseId(request.params.id), data);
    response.status(200).json(service);
  } catch (error) {
    next(error);
  }
}

export async function deleteServiceHandler(request: Request, response: Response, next: NextFunction) {
  try {
    await deleteService(parseId(request.params.id));
    response.status(204).send();
  } catch (error) {
    next(error);
  }
}