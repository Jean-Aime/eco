"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight } from "@/components/icons";
import type { VehicleRecord } from "@/lib/catalogue";
import { vehicleRouteSlug } from "@/lib/vehicle-routes";

type SortMode = "recommended" | "rate-asc" | "rate-desc" | "name";

function isSortMode(value: string): value is SortMode {
  return (
    value === "recommended" ||
    value === "rate-asc" ||
    value === "rate-desc" ||
    value === "name"
  );
}

function rateLabel(rateRwf: number | null) {
  return rateRwf === null
    ? "Rate on request"
    : `RWF ${rateRwf.toLocaleString("en-GB")} / day`;
}

function toggleValue(values: string[], value: string) {
  return values.includes(value)
    ? values.filter((item) => item !== value)
    : [...values, value];
}

export function VehicleBrowser({ vehicles }: { vehicles: VehicleRecord[] }) {
  const categories = [...new Set(vehicles.map((vehicle) => vehicle.category).filter(Boolean))].sort();
  const transmissions = [...new Set(vehicles.map((vehicle) => vehicle.transmission).filter(Boolean))].sort();
  const fuels = [...new Set(vehicles.map((vehicle) => vehicle.fuel).filter(Boolean))].sort();
  const maxRate = Math.max(0, ...vehicles.map((vehicle) => vehicle.rateRwf ?? 0));
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [selectedTransmissions, setSelectedTransmissions] = useState<string[]>([]);
  const [selectedFuels, setSelectedFuels] = useState<string[]>([]);
  const [maxPrice, setMaxPrice] = useState(maxRate);
  const [sortMode, setSortMode] = useState<SortMode>("recommended");

  const visibleVehicles = useMemo(() => {
    const search = query.trim().toLowerCase();
    const matches = vehicles.filter((vehicle) => {
      const searchable = [
        vehicle.name,
        vehicle.category,
        vehicle.summary,
        vehicle.transmission,
        vehicle.fuel,
      ]
        .join(" ")
        .toLowerCase();

      return (
        (!search || searchable.includes(search)) &&
        (!category || vehicle.category === category) &&
        (selectedTransmissions.length === 0 ||
          selectedTransmissions.includes(vehicle.transmission)) &&
        (selectedFuels.length === 0 || selectedFuels.includes(vehicle.fuel)) &&
        (maxRate === 0 ||
          maxPrice === maxRate ||
          (vehicle.rateRwf !== null && vehicle.rateRwf <= maxPrice))
      );
    });

    if (sortMode === "name") {
      return matches.sort((a, b) => a.name.localeCompare(b.name));
    }

    if (sortMode === "rate-asc" || sortMode === "rate-desc") {
      const direction = sortMode === "rate-asc" ? 1 : -1;
      return matches.sort((a, b) => {
        if (a.rateRwf === null) return b.rateRwf === null ? 0 : 1;
        if (b.rateRwf === null) return -1;
        return (a.rateRwf - b.rateRwf) * direction;
      });
    }

    return matches;
  }, [
    category,
    maxPrice,
    maxRate,
    query,
    selectedFuels,
    selectedTransmissions,
    sortMode,
    vehicles,
  ]);

  function resetFilters() {
    setQuery("");
    setCategory("");
    setSelectedTransmissions([]);
    setSelectedFuels([]);
    setMaxPrice(maxRate);
    setSortMode("recommended");
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
  }

  return (
    <div className="vehicle-browser" id="vehicles">
      <form className="vehicle-browser__search" onSubmit={submitSearch} role="search">
        <label className="vehicle-browser__search-icon" htmlFor="vehicle-search">
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
            <circle cx="7.8" cy="7.8" r="5.6" stroke="currentColor" strokeWidth="1.5" />
            <path d="m12 12 4 4" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </label>
        <input
          id="vehicle-search"
          type="search"
          placeholder="Search by vehicle or specification"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <button className="vehicle-browser__search-button" type="submit">
          <svg width="16" height="16" viewBox="0 0 18 18" fill="none" aria-hidden="true">
            <circle cx="7.8" cy="7.8" r="5.6" stroke="currentColor" strokeWidth="1.5" />
            <path d="m12 12 4 4" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          Search
        </button>
      </form>

      <div className="vehicle-browser__layout">
        <aside className="vehicle-browser__filters" aria-label="Filter vehicles">
          <div className="vehicle-browser__filters-heading">
            <h2>Filters</h2>
            <button type="button" onClick={resetFilters}>
              Reset
            </button>
          </div>

          <div className="vehicle-browser__filter">
            <label htmlFor="vehicle-category">Vehicle type</label>
            <select
              id="vehicle-category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              <option value="">All types</option>
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          {maxRate > 0 ? (
            <div className="vehicle-browser__filter">
              <div className="vehicle-browser__price-label">
                <label htmlFor="vehicle-max-price">Max price / day</label>
                <output htmlFor="vehicle-max-price">
                  RWF {maxPrice.toLocaleString("en-GB")}+
                </output>
              </div>
              <input
                id="vehicle-max-price"
                type="range"
                min={0}
                max={maxRate}
                step={Math.max(1000, Math.ceil(maxRate / 100))}
                value={maxPrice}
                onChange={(event) => setMaxPrice(Number(event.target.value))}
              />
              <div className="vehicle-browser__range-limits">
                <span>RWF 0</span>
                <span>RWF {maxRate.toLocaleString("en-GB")}+</span>
              </div>
            </div>
          ) : null}

          {transmissions.length > 0 ? (
            <fieldset className="vehicle-browser__filter">
              <legend>Transmission</legend>
              {transmissions.map((item) => (
                <label className="vehicle-browser__check" key={item}>
                  <input
                    type="checkbox"
                    checked={selectedTransmissions.includes(item)}
                    onChange={() =>
                      setSelectedTransmissions((current) => toggleValue(current, item))
                    }
                  />
                  <span>{item}</span>
                </label>
              ))}
            </fieldset>
          ) : null}

          {fuels.length > 0 ? (
            <fieldset className="vehicle-browser__filter">
              <legend>Fuel type</legend>
              {fuels.map((item) => (
                <label className="vehicle-browser__check" key={item}>
                  <input
                    type="checkbox"
                    checked={selectedFuels.includes(item)}
                    onChange={() => setSelectedFuels((current) => toggleValue(current, item))}
                  />
                  <span>{item}</span>
                </label>
              ))}
            </fieldset>
          ) : null}
        </aside>

        <div className="vehicle-browser__results">
          <div className="vehicle-browser__results-heading">
            <h2>
              {visibleVehicles.length} {visibleVehicles.length === 1 ? "vehicle" : "vehicles"}{" "}
              listed
            </h2>
            <label>
              <span>Sort:</span>
              <select
                value={sortMode}
                onChange={(event) => {
                  if (isSortMode(event.target.value)) {
                    setSortMode(event.target.value);
                  }
                }}
                aria-label="Sort vehicles"
              >
                <option value="recommended">Recommended</option>
                <option value="rate-asc">Price: low to high</option>
                <option value="rate-desc">Price: high to low</option>
                <option value="name">Name</option>
              </select>
            </label>
          </div>

          {visibleVehicles.length > 0 ? (
            <div className="vehicle-browser__grid">
              {visibleVehicles.map((vehicle) => (
                <article className="vehicle-browser__card" key={vehicle.id}>
                  <Link
                    className="vehicle-browser__image-link"
                    href={`/car-rental/${vehicleRouteSlug(vehicle)}`}
                    aria-label={`View ${vehicle.name} details`}
                  >
                    <figure>
                      <img
                        src={vehicle.imageUrl || "/media/fleet.jpg"}
                        alt={`${vehicle.name} vehicle`}
                        loading="lazy"
                        decoding="async"
                      />
                    </figure>
                  </Link>
                  <div className="vehicle-browser__card-content">
                    <h3>
                      <Link href={`/car-rental/${vehicleRouteSlug(vehicle)}`}>
                        {vehicle.name}
                      </Link>
                    </h3>
                    <p className="vehicle-browser__category">{vehicle.category}</p>
                    <ul>
                      {vehicle.transmission ? <li>{vehicle.transmission}</li> : null}
                      {vehicle.seats > 0 ? <li>{vehicle.seats} seats</li> : null}
                      {vehicle.fuel ? <li>{vehicle.fuel}</li> : null}
                    </ul>
                    {vehicle.summary ? <p className="vehicle-browser__summary">{vehicle.summary}</p> : null}
                    <div className="vehicle-browser__card-footer">
                      <strong>{rateLabel(vehicle.rateRwf)}</strong>
                      <Link
                        href={`/car-rental/${vehicleRouteSlug(vehicle)}`}
                        aria-label={`View ${vehicle.name} details`}
                      >
                        View details <ArrowRight />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="vehicle-browser__empty">
              <h3>{vehicles.length === 0 ? "The fleet is being updated." : "No vehicles match those filters."}</h3>
              <p>
                {vehicles.length === 0
                  ? "Contact the team to check availability for your dates."
                  : "Try changing your search or clearing one or more filters."}
              </p>
              {vehicles.length > 0 ? (
                <button type="button" onClick={resetFilters}>
                  Clear filters
                </button>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
