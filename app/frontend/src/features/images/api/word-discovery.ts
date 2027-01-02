import type { Entity, Source } from "@kotogumo/schemas/collectors";
import type { PublicationPeriod } from "@kotogumo/schemas/images";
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

export type ImageRequest = { entityId: string } & PublicationPeriod;

export const fetchImages = ({
  entityId,
  ...period
}: ImageRequest): Promise<Blob> =>
  axios
    .post<Blob>(`${import.meta.env.VITE_API_URL}/images/${entityId}`, period, {
      responseType: "blob",
    })
    .then((response) => response.data);
