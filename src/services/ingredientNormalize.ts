export function normalizeIngredient(raw: string) {
  return (
    raw
      .toLowerCase()

      // remove quantity part after dash
      .split("-")[0]
      // remove text inside brackets
      .replace(/\(.*?\)/g, "")

      // singularize basic plurals
      .replace(/\bonions\b/g, "onion")
      .replace(/\btomatoes\b/g, "tomato")
      .replace(/\bchilies\b/g, "chilli")
      .replace(/\bchillies\b/g, "chilli")

      // cleanup
      .replace(/[^a-z\s]/g, "")
      .replace(
        /\b(chopped|sliced|finely|fresh|ripe|pureed|cut|into|pieces)\b/g,
        ""
      )
      .replace(/\s+/g, " ")
      .trim()
  );
}
