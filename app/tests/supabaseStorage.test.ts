import { uploadListingPhotos } from "@/backend/lib/supabaseStorage";
import { supabase } from "@/backend/lib/supabase";

jest.mock("@/backend/lib/supabase", () => ({
  supabase: {
    storage: {
      from: jest.fn(),
    },
  },
}));

describe("uploadListingPhotos", () => {
  const mockUpload = jest.fn();
  const mockGetPublicUrl = jest.fn();
  const mockFrom = supabase.storage.from as jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();

    mockFrom.mockReturnValue({
      upload: mockUpload,
      getPublicUrl: mockGetPublicUrl,
    });

    mockUpload.mockResolvedValue({
      error: null,
    });

    mockGetPublicUrl.mockImplementation((filePath: string) => ({
      data: {
        publicUrl: `https://example.com/${filePath}`,
      },
    }));
  });

  it("should upload a photo and return its public URL", async () => {
    const photo = new File(["test image"], "house.jpg", {
      type: "image/jpeg",
    });

    const listingId = "listing-123";

    const result = await uploadListingPhotos([photo], listingId);

    expect(mockFrom).toHaveBeenCalledWith("listing-images");

    expect(mockUpload).toHaveBeenCalledWith(
      expect.stringMatching(/^listing-123\/[0-9a-f-]+\.jpg$/),
      photo,
      {
        contentType: "image/jpeg",
        upsert: false,
      },
    );

    expect(mockGetPublicUrl).toHaveBeenCalledWith(
      expect.stringMatching(/^listing-123\/[0-9a-f-]+\.jpg$/),
    );

    expect(result).toHaveLength(1);
    expect(result[0]).toMatch(
      /^https:\/\/example\.com\/listing-123\/[0-9a-f-]+\.jpg$/,
    );
  });

  it("should upload multiple photos", async () => {
    const photos = [
      new File(["image 1"], "house.jpg", {
        type: "image/jpeg",
      }),
      new File(["image 2"], "bedroom.png", {
        type: "image/png",
      }),
    ];

    const listingId = "listing-123";

    const result = await uploadListingPhotos(photos, listingId);

    expect(mockUpload).toHaveBeenCalledTimes(2);
    expect(mockGetPublicUrl).toHaveBeenCalledTimes(2);

    expect(result).toHaveLength(2);

    expect(mockUpload).toHaveBeenNthCalledWith(
      1,
      expect.stringMatching(/^listing-123\/[0-9a-f-]+\.jpg$/),
      photos[0],
      {
        contentType: "image/jpeg",
        upsert: false,
      },
    );

    expect(mockUpload).toHaveBeenNthCalledWith(
      2,
      expect.stringMatching(/^listing-123\/[0-9a-f-]+\.png$/),
      photos[1],
      {
        contentType: "image/png",
        upsert: false,
      },
    );
  });

  it("should use jpg when the photo has no extension", async () => {
    const photo = new File(["test image"], "house", {
      type: "image/jpeg",
    });

    await uploadListingPhotos([photo], "listing-123");

    expect(mockUpload).toHaveBeenCalledWith(
      expect.stringMatching(/^listing-123\/[0-9a-f-]+\.jpg$/),
      photo,
      {
        contentType: "image/jpeg",
        upsert: false,
      },
    );
  });

  it("should throw an error when the upload fails", async () => {
    const photo = new File(["test image"], "house.jpg", {
      type: "image/jpeg",
    });

    mockUpload.mockResolvedValue({
      error: {
        message: "Storage upload failed",
      },
    });

    await expect(uploadListingPhotos([photo], "listing-123")).rejects.toThrow(
      "Failed to upload house.jpg: Storage upload failed",
    );
  });

  it("should stop uploading when an upload fails", async () => {
    const photos = [
      new File(["image 1"], "house.jpg", {
        type: "image/jpeg",
      }),
      new File(["image 2"], "bedroom.jpg", {
        type: "image/jpeg",
      }),
    ];

    mockUpload
      .mockResolvedValueOnce({
        error: {
          message: "Storage upload failed",
        },
      })
      .mockResolvedValueOnce({
        error: null,
      });

    await expect(uploadListingPhotos(photos, "listing-123")).rejects.toThrow(
      "Failed to upload house.jpg: Storage upload failed",
    );

    expect(mockUpload).toHaveBeenCalledTimes(1);
  });
});
