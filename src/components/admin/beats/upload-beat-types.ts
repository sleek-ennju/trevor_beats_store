export const FIXED_BEAT_LICENSE_PRICES = {
  basic: "50",
  standard: "145",
  unlimited: "200",
  exclusive: "1000",
} as const;

export type UploadBeatForm = {
  title: string;
  description: string;
  category: string;
  genre: string;
  mood: string;
  key_signature: string;
  bpm: string;
  duration: string;
  status: "active" | "inactive" | "deactivate";

  licenses: {
    basic: string;
    standard: string;
    unlimited: string;
    exclusive: string;
  };

  cover_image: File | null;
  audio_preview: File | null;
  audio_file: File | null;
  wave_file: File | null;
  stem_file: File | null;
};

export const initialUploadBeatForm: UploadBeatForm = {
  title: "",
  description: "",
  category: "",
  genre: "",
  mood: "",
  key_signature: "",
  bpm: "",
  duration: "",
  status: "active",

  licenses: {
    basic: FIXED_BEAT_LICENSE_PRICES.basic,
    standard: FIXED_BEAT_LICENSE_PRICES.standard,
    unlimited: FIXED_BEAT_LICENSE_PRICES.unlimited,
    exclusive: FIXED_BEAT_LICENSE_PRICES.exclusive,
  },

  cover_image: null,
  audio_preview: null,
  audio_file: null,
  wave_file: null,
  stem_file: null,
};

