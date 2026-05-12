

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

export type BeatComment = {
  uuid: string;
  comment: string;
  created_at: string;
  time_ago: string;

  user: {
    uuid: string;
    name: string;
    avatar: string;
    is_current_user: boolean;
  };
};

type GetCommentsResponse = {
  data: {
    data: BeatComment[];

    pagination: {
      current_page: number;
      per_page: number;
      total: number;
      total_pages: number;
    };
  };
};

type CreateCommentResponse = {
  data: {
    data: BeatComment;
    message: string;
  };
};

export async function getBeatComments(
  beatUUID: string,
  page = 1,
  limit = 5,
  token?: string
) {
  const response = await fetch(
    `${BASE_URL}/beat/${beatUUID}/comments?page=${page}&limit=${limit}`,
    {
      headers: token
        ? {
            Authorization: `Bearer ${token}`,
          }
        : undefined,

      cache: "no-store",
    }
  );

  const data = (await response.json()) as GetCommentsResponse;

  if (!response.ok) {
    throw new Error("Could not fetch comments");
  }

  return data;
}

export async function createBeatComment(
  beatUUID: string,
  comment: string,
  token: string
) {
  const response = await fetch(
    `${BASE_URL}/beat/${beatUUID}/comment`,
    {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },

      body: JSON.stringify({
        comment,
      }),
    }
  );

  const data = (await response.json()) as CreateCommentResponse;

  if (!response.ok) {
    throw new Error(
      data?.data?.message || "Could not post comment"
    );
  }

  return data;
}