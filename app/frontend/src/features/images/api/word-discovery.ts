import type { Entity, Source } from "@kotogumo/schemas/collectors";
import type { GetImageResponse } from "@kotogumo/schemas/images";
import axios from "axios";

export const listSources = (): Promise<Source[]> =>
  axios
    .get<Source[]>(`${import.meta.env.VITE_API_URL}/collectors/sources`)
    .then((response) => response.data);

export const listEntities = (sourceId: string): Promise<Entity[]> =>
  axios
    .get<Entity[]>(`${import.meta.env.VITE_API_URL}/collectors/entities`, {
      params: { sourceId },
    })
    .then((response) => response.data);

export const fetchImages = (entityId: string): Promise<Blob> =>
  axios
    .get<Blob>(`${import.meta.env.VITE_API_URL}/images/${entityId}`, {
      responseType: "blob",
    })
    .then((response) => response.data);
