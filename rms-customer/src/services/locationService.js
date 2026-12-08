
export const getAddressFromCoordinates = async (latitude, longitude) => {
  const url = new URL(
    "https://nominatim.openstreetmap.org/reverse"
  );

  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("lat", latitude);
  url.searchParams.set("lon", longitude);
  url.searchParams.set("zoom", "18");
  url.searchParams.set("addressdetails", "1");

  const response = await fetch(url.toString());

  if (!response.ok) {
    throw new Error("Unable to fetch address.");
  }

  const data = await response.json();

  const address = data.address || {};

  const area =
    address.suburb ||
    address.neighbourhood ||
    address.residential ||
    address.village ||
    address.town ||
    address.city_district ||
    "";

  const city =
    address.city ||
    address.town ||
    address.village ||
    address.county ||
    "";

  const state = address.state || "";
  const pincode = address.postcode || "";

  const displayAddress = [
    area,
    city,
    state,
    pincode,
  ]
    .filter(Boolean)
    .filter((value, index, arr) => arr.indexOf(value) === index)
    .join(", ");

  return {
    latitude,
    longitude,
    area,
    city,
    state,
    pincode,
    fullAddress: displayAddress || data.display_name,
  };
};
