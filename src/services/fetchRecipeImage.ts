// src/services/fetchRecipeImage.ts
export async function fetchUnsplashImage(query: string, unsplashKey: string) {
  const url = `https://api.unsplash.com/search/photos?query=${encodeURIComponent(
    query
  )}&per_page=1`;
  const res = await fetch(url, {
    headers: {
      Authorization: `Client-ID ${"_tfSXrfQhFQW87F7GGe3KQAxdS2SHaQn3-lsTorgNJU"}`,
    },
  });
  const json = await res.json();
  return json?.results?.[0]?.urls?.regular ?? null;
}

export async function fetchPexelsImage(query: string, pexelsKey: string) {
  const url = `https://api.pexels.com/v1/search?query=${encodeURIComponent(
    query
  )}&per_page=1`;
  const res = await fetch(url, {
    headers: {
      Authorization: "41w1Q44TMz78JgwcnVi1YOkXjtsMyMfZI3ZUl19Fl2IjzBEYHeqKo6vg",
    },
  });
  const json = await res.json();
  return json?.photos?.[0]?.src?.medium ?? null;
}

export async function getRecipeImage(
  recipeData,
  { unsplashKey, pexelsKey } = {}
) {
  const queryParts = [
    recipeData.title?.replace(/recipe|dish|food/gi, ""),
    recipeData.ingredients?.[0] ?? "",
    "food dish cooked",
  ].filter(Boolean);

  const query = queryParts.join(" ");

  if (unsplashKey) {
    const img1 = await fetchUnsplashImage(query, unsplashKey);
    if (img1) return img1;
  }

  if (pexelsKey) {
    const img2 = await fetchPexelsImage(query, pexelsKey);
    if (img2) return img2;
  }

  return "https://images.unsplash.com/photo-1551218808-94e220e084d2?w=1200&q=80&auto=format&fit=crop";
}
