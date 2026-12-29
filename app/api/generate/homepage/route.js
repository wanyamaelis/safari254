import { connectToDB } from "@/lib/db/utilsDB";
import { PropertyType, SafariDestination } from "@/lib/db/models";
import {
  DEFAULT_PROPERTY_TYPES,
  DEFAULT_SAFARI_DESTINATIONS,
} from "@/data/homepage";

const uploadHomepageItemsDB = async () => {
  await connectToDB();

  await SafariDestination.bulkWrite(
    DEFAULT_SAFARI_DESTINATIONS.map(({ id, ...destination }, index) => ({
      updateOne: {
        filter: { slug: id },
        update: {
          $setOnInsert: {
            ...destination,
            slug: id,
            order: index,
            isActive: true,
          },
        },
        upsert: true,
      },
    })),
  );

  await PropertyType.bulkWrite(
    DEFAULT_PROPERTY_TYPES.map((type, index) => ({
      updateOne: {
        filter: { name: type.name },
        update: {
          $setOnInsert: {
            ...type,
            order: index,
            isActive: true,
          },
        },
        upsert: true,
      },
    })),
  );

  const [safariDestinations, propertyTypes] = await Promise.all([
    SafariDestination.countDocuments(),
    PropertyType.countDocuments(),
  ]);

  return { safariDestinations, propertyTypes };
};

export async function POST(req) {
  if (
    req.headers.get("Authorization") !==
    `Bearer ${process.env.API_SECRET_TOKEN}`
  ) {
    return new Response("Unauthorized", { status: 401 });
  }
  try {
    console.log("Uploading homepage items DB");
    const counts = await uploadHomepageItemsDB();
    console.log("Homepage items DB uploaded successfully");
    return Response.json({
      success: true,
      message: "Homepage items DB uploaded successfully",
      ...counts,
    });
  } catch (error) {
    console.error("Error uploading homepage items DB:", error);
    return Response.json(
      {
        success: false,
        message: "Error uploading homepage items DB",
      },
      { status: 500 },
    );
  }
}
