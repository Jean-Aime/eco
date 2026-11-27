type VehicleRouteRecord = {
  id: number;
  name: string;
};

function vehicleTitleSlug(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function vehicleRouteSlug(vehicle: VehicleRouteRecord): string {
  return `${vehicleTitleSlug(vehicle.name) || "vehicle"}-${vehicle.id}`;
}

export function vehicleIdFromRouteSlug(slug: string): number | null {
  const match = /-(\d+)$/.exec(slug);
  if (!match) return null;
  const id = Number(match[1]);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}
