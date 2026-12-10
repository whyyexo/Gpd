export type GoogleReview = {
  id: string;
  author: string;
  rating: number;
  text: string;
  relativeTime: string;
  authorUrl?: string;
  profilePhotoUrl?: string;
};

export type GoogleReviewsPayload = {
  rating: number;
  total: number;
  mapsUrl: string;
  /** Lien direct « Écrire un avis » Google (comme le bouton officiel). */
  writeReviewUrl: string;
  reviews: GoogleReview[];
  source: "places" | "fallback";
};

/** Place ID Google Maps — Passion Detailing, 8007 Émilien-Letarte, Saint-Hyacinthe */
export const GOOGLE_PLACE_ID =
  process.env.GOOGLE_PLACE_ID?.trim() || "ChIJG9aOmiBPyEwRCV1k6TkfGMo";

export const GOOGLE_MAPS_URL = `https://www.google.com/maps/place/?q=place_id:${GOOGLE_PLACE_ID}`;

export const GOOGLE_WRITE_REVIEW_URL = `https://search.google.com/local/writereview?placeid=${GOOGLE_PLACE_ID}`;

/** Avis Google publics (secours si Places API n’est pas configurée). */
const FALLBACK_REVIEWS: GoogleReview[] = [
  {
    id: "christina-grimard",
    author: "Christina Grimard",
    rating: 5,
    relativeTime: "il y a 2 mois",
    text: "Excellent service et travail impeccable! On voit rapidement que vous avez le souci du détail. Le véhicule ressort propre, protégé et avec l’allure d’un neuf. Je recommande sans hésitation!",
  },
];

type PlacesReview = {
  name?: string;
  rating?: number;
  text?: { text?: string };
  relativePublishTimeDescription?: string;
  authorAttribution?: {
    displayName?: string;
    uri?: string;
    photoUri?: string;
  };
};

type PlacesResponse = {
  rating?: number;
  userRatingCount?: number;
  reviews?: PlacesReview[];
};

async function fetchPlacesReviews(): Promise<GoogleReviewsPayload | null> {
  const key = process.env.GOOGLE_PLACES_API_KEY?.trim();
  if (!key) return null;

  const url = `https://places.googleapis.com/v1/places/${encodeURIComponent(GOOGLE_PLACE_ID)}`;
  const res = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": key,
      "X-Goog-FieldMask": "rating,userRatingCount,reviews",
    },
    next: { revalidate: 60 * 60 * 12 },
  });

  if (!res.ok) return null;
  const data = (await res.json()) as PlacesResponse;
  const reviews = (data.reviews ?? [])
    .map((review, index): GoogleReview | null => {
      const text = review.text?.text?.trim();
      const author = review.authorAttribution?.displayName?.trim();
      if (!text || !author) return null;
      return {
        id: review.name ?? `places-${index}`,
        author,
        rating: review.rating ?? 5,
        text,
        relativeTime: review.relativePublishTimeDescription ?? "",
        authorUrl: review.authorAttribution?.uri,
        profilePhotoUrl: review.authorAttribution?.photoUri,
      };
    })
    .filter((review): review is GoogleReview => Boolean(review));

  if (reviews.length === 0) return null;

  return {
    rating: data.rating ?? 4.9,
    total: data.userRatingCount ?? reviews.length,
    mapsUrl: GOOGLE_MAPS_URL,
    writeReviewUrl: GOOGLE_WRITE_REVIEW_URL,
    reviews,
    source: "places",
  };
}

export async function getGoogleReviews(): Promise<GoogleReviewsPayload> {
  try {
    const live = await fetchPlacesReviews();
    if (live) return live;
  } catch {
    // Places API indisponible — secours ci-dessous
  }

  return {
    rating: 4.9,
    total: 185,
    mapsUrl: GOOGLE_MAPS_URL,
    writeReviewUrl: GOOGLE_WRITE_REVIEW_URL,
    reviews: FALLBACK_REVIEWS,
    source: "fallback",
  };
}
