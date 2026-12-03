export interface Video {
  id: string;
  title: string;
  channelTitle: string;
  channelId?: string;
  thumbnail: string;       // may be "" — the card then shows a RAGUCCI gradient
  channelThumbnail?: string;
  durationText?: string;
  viewsText?: string;
  publishedText?: string;
}

export interface VideoDetail extends Video {
  description: string;
  viewsText?: string;
}

export interface Comment {
  id: string;
  author: string;
  text: string;
  likesText?: string;
  publishedText?: string;
}

// A source of videos. The app only talks to this interface, so new legal
// sources can be added later without touching the UI.
export interface VideoProvider {
  trending(category?: string): Promise<Video[]>;
  search(query: string): Promise<Video[]>;
  video(id: string): Promise<VideoDetail | null>;
  related(id: string): Promise<Video[]>;
  comments(videoId: string): Promise<Comment[]>;
  readonly playable: boolean;   // true when the embedded player can play its ids
}
