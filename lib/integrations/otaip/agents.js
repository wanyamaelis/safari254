import "server-only";
import { AvailabilitySearch } from "@otaip/agents-search";
import { PnrBuilder } from "@otaip/agents-booking";
import { TicketIssuance } from "@otaip/agents-ticketing";
import { DuffelAdapter } from "@otaip/adapter-duffel";
import { createCatalogAdapter } from "./catalogAdapter";

export function isDuffelConfigured() {
  return Boolean(process.env.DUFFEL_API_KEY?.trim());
}

export function getOtaipAdapters() {
  const adapters = [createCatalogAdapter()];
  if (isDuffelConfigured()) {
    adapters.unshift(new DuffelAdapter(process.env.DUFFEL_API_KEY.trim()));
  }
  return adapters;
}

export async function searchFlightOffers(input) {
  const search = new AvailabilitySearch(getOtaipAdapters());
  await search.initialize();
  return search.execute({ data: input });
}

export async function priceFlightOffer(request) {
  const adapter = getOtaipAdapters().find(
    (candidate) => candidate.name === request.source,
  );
  if (!adapter?.price) return null;
  return adapter.price(request);
}

export async function buildPnr(input) {
  const agent = new PnrBuilder();
  await agent.initialize();
  return agent.execute({ data: input });
}

export async function issueTicket(input) {
  const agent = new TicketIssuance();
  await agent.initialize();
  return agent.execute({ data: input });
}
