import type { Request, Response, NextFunction } from "express";
import { AppError } from "../../errors/AppError.js";
import type { BrandQuery, CreateBrandInput, UpdateBrandInput } from "../../types/brand.types.js";
import { parseBoolean, parseId, parseOptionalText, requireText } from "../../utils/request.js";
import {
  createBrand,
  deleteBrand,
  getAllBrands,
  getBrandById,
  updateBrand,
} from "./brand.service.js";

function getBrandQuery(request: Request): BrandQuery {
  const { search, page, limit, isActive } = request.query;
  return {
    ...(typeof search === "string" && { search }),
    ...(typeof page === "string" && { page }),
    ...(typeof limit === "string" && { limit }),
    ...(typeof isActive === "string" && { isActive }),
  };
}

export async function createBrandHandler(request: Request, response: Response, next: NextFunction) {
  try {
    const body = (request.body ?? {}) as CreateBrandInput;
    const name = requireText(body?.name, "name");
    const image = body?.image === undefined ? undefined : parseOptionalText(body.image, "image");
    const isActive = body?.isActive;
    if (isActive !== undefined && typeof isActive !== "boolean") {
      throw new AppError(400, "isActive must be true or false");
    }

    const brand = await createBrand({
      name,
      ...(image !== undefined && { image }),
      ...(isActive !== undefined && { isActive }),
    });
    response.status(201).json(brand);
  } catch (error) {
    next(error);
  }
}

export async function listBrands(request: Request, response: Response, next: NextFunction) {
  try {
    const query = getBrandQuery(request);
    parseBoolean(query.isActive, "isActive");
    const result = await getAllBrands(query);
    response.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export async function getBrand(request: Request, response: Response, next: NextFunction) {
  try {
    const brand = await getBrandById(parseId(request.params.id));
    if (!brand) {
      response.status(404).json({ success: false, message: "Brand not found" });
      return;
    }
    response.status(200).json(brand);
  } catch (error) {
    next(error);
  }
}

export async function updateBrandHandler(request: Request, response: Response, next: NextFunction) {
  try {
    const body = (request.body ?? {}) as UpdateBrandInput;
    const data: UpdateBrandInput = {};

    if (body?.name !== undefined) data.name = requireText(body.name, "name");
    if (body?.image !== undefined) data.image = parseOptionalText(body.image, "image");
    if (body?.isActive !== undefined) {
      if (typeof body.isActive !== "boolean") {
        throw new AppError(400, "isActive must be true or false");
      }
      data.isActive = body.isActive;
    }
    if (Object.keys(data).length === 0) {
      throw new AppError(400, "Provide at least one field to update");
    }

    const brand = await updateBrand(parseId(request.params.id), data);
    response.status(200).json(brand);
  } catch (error) {
    next(error);
  }
}

export async function deleteBrandHandler(request: Request, response: Response, next: NextFunction) {
  try {
    await deleteBrand(parseId(request.params.id));
    response.status(204).send();
  } catch (error) {
    next(error);
  }
}
