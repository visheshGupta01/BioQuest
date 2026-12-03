import connectToDatabase from "./mongodb";
import CmsContent from "../models/CmsContent";

export async function getPublishedHomepageContent() {
  try {
    await connectToDatabase();
    const document = await CmsContent.findOne({ key: "homepage" })
      .select({ publishedSections: 1, sections: 1, status: 1 })
      .lean();

    return (
      document?.publishedSections ??
      (document?.status === "published" ? document?.sections : null)
    );
  } catch (error) {
    console.error("Published CMS content unavailable; using built-in content.", error);
    return null;
  }
}
