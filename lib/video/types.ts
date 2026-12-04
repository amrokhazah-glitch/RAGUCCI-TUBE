export interface Video {
  id: string;
  title: string;
  channelTitle: string;
  channelId?: string;
  thumbnail: string;       // may be "" — the card then shows a RAGUCCI gradient
  channelThumbnail?: string;
  durationText?: string;
  durationSec?: number;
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

export interface Channel {
  id: string;
  title: string;
  avatar?: string;
  banner?: string;
  description?: string;
  subsText?: string;
  videoCountText?: string;
  handle?: string;
}

export type ChannelSort = "date" | "viewCount";

// A source of videos. The app only talks to this interface, so new legal
// sources can be added later without touching the UI.
export interface VideoProvider {
  trending(category?: string): Promise<Video[]>;
  search(query: string): Promise<Video[]>;
  video(id: string): Promise<VideoDetail | null>;
  related(id: string): Promise<Video[]>;
  comments(videoId: string): Promise<Comment[]>;
  channel(id: string): Promise<Channel | null>;
  channelVideos(id: string, sort?: ChannelSort): Promise<Video[]>;
  readonly playable: boolean;   // true when the embedded player can play its ids
}
