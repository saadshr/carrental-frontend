import reservationService from "./services/reservationService";
import carService from "./services/carService";
import API from "./services/api";
import { vehicleMedia } from "./services/vehicleMedia";
jest.mock("./services/api", () => ({ get: jest.fn() }));

test("booking total matches elapsed calendar days across a month boundary", () => {
  expect(
    reservationService.calculatePrice("2026-11-30", "2026-12-03", "250.00"),
  ).toEqual({ days: 3, total: 750 });
});
test("empty, same-day and reversed dates cannot produce an invalid total", () => {
  for (const dates of [
    ["", ""],
    ["2026-12-03", "2026-12-03"],
    ["2026-12-04", "2026-12-03"],
  ]) {
    expect(reservationService.calculatePrice(...dates, 250)).toEqual({
      days: 0,
      total: 0,
    });
  }
});
test("catalog removes empty fields while preserving zero and supported filters", () => {
  carService.getAll({
    search: "",
    type: null,
    status: "available",
    max_price: 0,
  });
  expect(API.get).toHaveBeenCalledWith("/cars", {
    params: { status: "available", max_price: 0 },
  });
});
test("custom vehicle images stay authoritative, demo illustrations are explicitly identified", () => {
  expect(vehicleMedia({ image: "https://agency.example/my-clio.jpg" })).toEqual(
    { src: "https://agency.example/my-clio.jpg", illustration: false },
  );
  expect(
    vehicleMedia({
      image:
        "https://commons.wikimedia.org/wiki/Special:FilePath/Renault_Clio_Greenshield.jpg?width=1400",
    }),
  ).toEqual({ src: "/images/renault-clio.jpg", illustration: true });
});

test("a malformed image URL cannot crash the vehicle interface", () => {
  const image =
    "https://commons.wikimedia.org/wiki/Special:FilePath/bad%ZZ.jpg";
  expect(vehicleMedia({ image })).toEqual({ src: image, illustration: false });
});
