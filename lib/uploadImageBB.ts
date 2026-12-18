interface ImageBBResponse {
  success: boolean;
  data?: {
    display_url?: string;
    url?: string;
  };
  error?: {
    message?: string;
  };
}

export async function uploadToImageBB(file: File): Promise<string> {
  const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;

  if (!apiKey) {
    throw new Error("ImageBB API key is missing in environment variables.");
  }

  const formData = new FormData();
  formData.append("image", file);

  const response = await fetch(
    `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      body: formData,
    }
  );

  const result: ImageBBResponse = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.error?.message || "Failed to upload image to ImageBB."
    );
  }

  const imageUrl = result.data?.display_url || result.data?.url;
  if (!imageUrl) {
    throw new Error("ImageBB did not return an image URL.");
  }

  return imageUrl;
}