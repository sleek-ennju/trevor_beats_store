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
  };

  cover_image: File | null;
  audio_preview: File | null;
  wave_file: File | null;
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
    basic: "",
    standard: "",
    unlimited: "",
  },

  cover_image: null,
  audio_preview: null,
  wave_file: null,
};