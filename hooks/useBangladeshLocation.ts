/*
 * Nixbird - A modern, full-stack e-commerce platform
 * Copyright (C) 2026 Md. Mehadi Hasan
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 *
 * Licensed under the GNU AGPL-3.0-only, with additional terms under
 * Section 7 of the AGPL-3.0. See LICENSE and NOTICE for details.
 *
 * Original Author: Md. Mehadi Hasan
 */

// @/hooks/useBangladeshLocation.ts
import { useState, useEffect } from "react";

type RawDivision = {
  id: string;
  name: string;
  bn_name: string;
  url: string;
};

type RawDistrict = {
  id: string;
  division_id: string;
  name: string;
  bn_name: string;
  lat: string;
  lon: string;
  url: string;
};

type RawUpazila = {
  id: string;
  district_id: string;
  name: string;
  bn_name: string;
  url: string;
};

type RawUnion = {
  id: string;
  upazilla_id: string; // double-l in source JSON
  name: string;
  bn_name: string;
  url: string;
};

// ─────────────────────────────────────────
// Public types
// ─────────────────────────────────────────
type LocationItem = { id: string; name: string; bn_name: string };

export type LocationState = {
  divisionId: string;
  districtId: string;
  upazilaId: string;
  unionId: string;
  division: string;
  district: string;
  upazila: string;
  union_name: string; // 'union' is a reserved SQL keyword
};

const EMPTY: LocationState = {
  divisionId: "",
  districtId: "",
  upazilaId: "",
  unionId: "",
  division: "",
  district: "",
  upazila: "",
  union_name: "",
};

// ─────────────────────────────────────────
// Hook
// ─────────────────────────────────────────
export function useBangladeshLocation(initial?: Partial<LocationState>) {
  const [location, setLocation] = useState<LocationState>({
    ...EMPTY,
    ...initial,
  });

  const [divisions, setDivisions] = useState<LocationItem[]>([]);
  const [districts, setDistricts] = useState<LocationItem[]>([]);
  const [upazilas, setUpazilas] = useState<LocationItem[]>([]);
  const [unions, setUnions] = useState<LocationItem[]>([]);

  const [loadingDivisions, setLoadingDivisions] = useState(false);
  const [loadingDistricts, setLoadingDistricts] = useState(false);
  const [loadingUpazilas, setLoadingUpazilas] = useState(false);
  const [loadingUnions, setLoadingUnions] = useState(false);

  // ── Load divisions once ──
  useEffect(() => {
    setLoadingDivisions(true);
    fetch("/data/divisions.json")
      .then((r) => r.json())
      .then((data: RawDivision[]) => {
        setDivisions(
          data.map((d) => ({ id: d.id, name: d.name, bn_name: d.bn_name })),
        );
        setLoadingDivisions(false);
      })
      .catch(() => setLoadingDivisions(false));
  }, []);

  // ── Load districts when division changes ──
  useEffect(() => {
    if (!location.divisionId) {
      setDistricts([]);
      setUpazilas([]);
      setUnions([]);
      return;
    }
    setLoadingDistricts(true);
    fetch("/data/districts.json")
      .then((r) => r.json())
      .then((data: RawDistrict[]) => {
        setDistricts(
          data
            .filter((d) => d.division_id === location.divisionId)
            .map((d) => ({ id: d.id, name: d.name, bn_name: d.bn_name })),
        );
        setLoadingDistricts(false);
      })
      .catch(() => setLoadingDistricts(false));
  }, [location.divisionId]);

  // ── Load upazilas when district changes ──
  useEffect(() => {
    if (!location.districtId) {
      setUpazilas([]);
      setUnions([]);
      return;
    }
    setLoadingUpazilas(true);
    fetch("/data/upazilas.json")
      .then((r) => r.json())
      .then((data: RawUpazila[]) => {
        setUpazilas(
          data
            .filter((u) => u.district_id === location.districtId)
            .map((u) => ({ id: u.id, name: u.name, bn_name: u.bn_name })),
        );
        setLoadingUpazilas(false);
      })
      .catch(() => setLoadingUpazilas(false));
  }, [location.districtId]);

  // ── Load unions when upazila changes ──
  useEffect(() => {
    if (!location.upazilaId) {
      setUnions([]);
      return;
    }
    setLoadingUnions(true);
    fetch("/data/unions.json")
      .then((r) => r.json())
      .then((data: RawUnion[]) => {
        setUnions(
          data
            .filter((u) => u.upazilla_id === location.upazilaId)
            .map((u) => ({ id: u.id, name: u.name, bn_name: u.bn_name })),
        );
        setLoadingUnions(false);
      })
      .catch(() => setLoadingUnions(false));
  }, [location.upazilaId]);

  // ── Selectors ──
  const selectDivision = (id: string) => {
    const item = divisions.find((d) => d.id === id);
    setLocation({ ...EMPTY, divisionId: id, division: item?.name ?? "" });
    setDistricts([]);
    setUpazilas([]);
    setUnions([]);
  };

  const selectDistrict = (id: string) => {
    const item = districts.find((d) => d.id === id);
    setLocation((prev) => ({
      ...prev,
      districtId: id,
      district: item?.name ?? "",
      upazilaId: "",
      upazila: "",
      unionId: "",
      union_name: "",
    }));
    setUpazilas([]);
    setUnions([]);
  };

  const selectUpazila = (id: string) => {
    const item = upazilas.find((u) => u.id === id);
    setLocation((prev) => ({
      ...prev,
      upazilaId: id,
      upazila: item?.name ?? "",
      unionId: "",
      union_name: "",
    }));
    setUnions([]);
  };

  const selectUnion = (id: string) => {
    const item = unions.find((u) => u.id === id);
    setLocation((prev) => ({
      ...prev,
      unionId: id,
      union_name: item?.name ?? "",
    }));
  };

  const reset = () => {
    setLocation(EMPTY);
    setDistricts([]);
    setUpazilas([]);
    setUnions([]);
  };

  return {
    location,
    divisions,
    districts,
    upazilas,
    unions,
    loadingDivisions,
    loadingDistricts,
    loadingUpazilas,
    loadingUnions,
    selectDivision,
    selectDistrict,
    selectUpazila,
    selectUnion,
    reset,
  };
}
